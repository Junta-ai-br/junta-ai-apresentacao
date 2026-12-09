import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import jsQR from "jsqr";
import { execFileSync } from "node:child_process";
import { startServer, offlineAssets } from "./browser-support.mjs";

const out = new URL(process.env.DECK_ARTIFACTS_DIR ? `${process.env.DECK_ARTIFACTS_DIR}/validation/` : "../artifacts/validation/", import.meta.url);
await mkdir(out, { recursive: true });
const { server, url } = await startServer();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const results = [],
  errors = [];
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await offlineAssets(context);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  const historical = execFileSync("git", ["show", "237619f:index.html"], {
    encoding: "utf8",
  });
  const currentHtml = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  assert.equal(currentHtml, historical, "Full academic document must equal 237619f, including styles/scripts");
  await page.goto(url + "/");
  await page.waitForFunction(() => window.Reveal?.isReady());
  assert.equal(await page.locator('.slides > section').count(), 7);
  assert.equal(await page.locator('.deck-header,.architecture-description').count(), 0);
  await page.evaluate(() => Reveal.slide(5));
  assert(await page.locator('.architecture-diagram svg').isVisible());
  results.push({academicContent:"entire document byte-identical to 237619f; original diagram visible; no commercial runtime"});
  // The academic deck deliberately has no commercial reading mode. Replace its
  // seven former reflow checks with seven comparisons against the real baseline.
  const baseline = await context.newPage();
  await baseline.route("**/academic-baseline.html", (r) => r.fulfill({ contentType: "text/html", body: historical }));
  await baseline.goto(url + "/academic-baseline.html");
  await baseline.waitForFunction(() => window.Reveal?.isReady());
  await Promise.all([page.evaluate(() => document.fonts.ready), baseline.evaluate(() => document.fonts.ready)]);
  const academicState = () => {
    const slide = Reveal.getCurrentSlide();
    return [...slide.querySelectorAll('h1,h2,h3,p,a,svg,.card,.notes,.fragment')].map(e => {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      return {tag:e.tagName,html:e.outerHTML,font:s.font,color:s.color,background:s.backgroundImage,display:s.display,
        box:[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)};
    });
  };
  for (let i = 0; i < 7; i++) {
    for (const target of [page, baseline]) await target.evaluate(i => {
      Reveal.configure({transition:'none'}); Reveal.slide(i,0,999);
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = 1800; });
    }, i);
    await page.waitForTimeout(50);
    assert.deepEqual(await page.evaluate(academicState), await baseline.evaluate(academicState), `Academic slide ${i+1} structure/styles/geometry`);
    results.push({academicSlide:i+1,baseline:"237619f",structureStylesGeometry:true});
  }
  await baseline.close();
  await page.evaluate(() => Reveal.slide(0));
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => Reveal.getIndices().h), 1);
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('.present .fragment.visible').count(), 1);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('.present .fragment.visible').count(), 0);
  results.push({academicNavigation:"original keyboard and inverse fragments preserved"});
  const sizes = [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1920, 1080],
  ];
  for (const route of ["/investor/"])
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.goto(url + route);
      await page.waitForFunction(
        () => window.deckNavigation && Reveal.isReady(),
      );
      await page.evaluate(() => document.fonts.ready);
      const expectedReading = width <= 1100;
      assert.equal(
        await page.evaluate(() => deckNavigation.reading),
        expectedReading,
      );
      if (!expectedReading)
        await page.evaluate(() => deckNavigation.setMode("reading"));
      await page.waitForTimeout(80);
      const layout = await page.evaluate(() => {
        const body = document.documentElement;
        const paragraphs = [...document.querySelectorAll(".slides p")].filter(
          (e) => !e.closest(".notes") && !e.matches(".avatar-note") && e.getClientRects().length,
        );
        const fragments = [...document.querySelectorAll(".fragment")];
        const overflow = [...document.querySelectorAll(".slides section *")]
          .filter((e) => !e.closest(".notes") && e.getClientRects().length)
          .map((e) => ({
            tag: e.tagName,
            cls: e.getAttribute("class"),
            rect: e.getBoundingClientRect(),
          }))
          .filter((e) => e.rect.left < -1 || e.rect.right > innerWidth + 1)
          .map((e) => ({
            tag: e.tag,
            cls: e.cls,
            left: e.rect.left,
            right: e.rect.right,
          }));
        return {
          scrollWidth: body.scrollWidth,
          width: innerWidth,
          minParagraph: Math.min(
            ...paragraphs.map((e) => parseFloat(getComputedStyle(e).fontSize)),
          ),
          fragments: fragments.every(
            (e) =>
              getComputedStyle(e).opacity === "1" &&
              getComputedStyle(e).visibility === "visible",
          ),
          overflow,
        };
      });
      assert(
        layout.scrollWidth <= width + 1,
        JSON.stringify({ route, width, layout }),
      );
      assert.equal(
        layout.overflow.length,
        0,
        JSON.stringify({ route, width, overflow: layout.overflow }),
      );
      assert(layout.minParagraph >= 16);
      assert(layout.fragments);
      const accessibility = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const serious = accessibility.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact),
      );
      assert.deepEqual(
        serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
        [],
        `${route} ${width}: accessibility`,
      );
      await page.evaluate(() => deckNavigation.go(0));
      await page.waitForTimeout(80);
      await page.screenshot({
        path: fileURLToPath(
          new URL(
            `${route === "/" ? "academic" : "investor"}-${width}x${height}.png`,
            out,
          ),
        ),
      });
      results.push({
        route,
        width,
        height,
        defaultMode: expectedReading ? "reading" : "presentation",
        layout,
        axeViolations: accessibility.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
        })),
      });
    }
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const [route, count] of [
    ["/investor/", 15],
  ]) {
    await page.goto(`${url}${route}?mode=presentation#/0`);
    await page.waitForFunction(() => window.deckNavigation && Reveal.isReady());
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => Reveal.getIndices().h), 1);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator(".present .fragment.visible").count(), 1);
    await page.locator("#deck-next").evaluate((e) => e.click());
    assert.equal(await page.evaluate(() => Reveal.getIndices().h), 1);
    assert.equal(await page.locator('.present .fragment.visible').count(), 2);
    await page.locator('#deck-next').click();
    assert.equal(await page.locator('.present .fragment.visible').count(), 3);
    await page.locator('#deck-next').click();
    assert.equal(await page.evaluate(() => Reveal.getIndices().h), 2);
    await page.locator(".deck-header summary").click();
    await page.selectOption("#deck-index", String(count - 1));
    assert.equal(await page.evaluate(() => deckNavigation.current), count - 1);
    assert(await page.locator("#deck-next").isDisabled());
    await page.locator(".deck-header summary").click();
    await page.selectOption("#deck-mode", "reading");
    assert(await page.evaluate(() => deckNavigation.reading));
    await page.goto(`${url}${route}#/3`);
    await page.waitForFunction(() => window.deckNavigation && Reveal.isReady());
    assert.equal(await page.evaluate(() => Reveal.getIndices().h), 3);
    // Every slide's meaningful content must fit above navigation in presentation mode.
    await page.goto(`${url}${route}?mode=presentation`);
    await page.waitForFunction(() => window.deckNavigation && Reveal.isReady());
    for (let i = 0; i < count; i++) {
      await page.evaluate((i) => Reveal.slide(i, 0, 999), i);
      await page.waitForTimeout(30);
      const clipped = await page.evaluate(() =>
        [
          ...Reveal.getCurrentSlide().querySelectorAll(
            "h1,h2,h3,p,.card,.person,img,.source",
          ),
        ]
          .filter((e) => !e.closest(".notes") && e.getClientRects().length)
          .map((e) => ({
            tag: e.tagName,
            cls: e.className,
            r: e.getBoundingClientRect(),
          }))
          .filter(
            (e) =>
              e.r.left < 0 ||
              e.r.right > innerWidth ||
              e.r.top < 60 ||
              e.r.bottom > innerHeight - 64,
          )
          .map((e) => ({
            tag: e.tag,
            cls: e.cls,
            top: e.r.top,
            bottom: e.r.bottom,
          })),
      );
      if (route === "/investor/")
        assert.deepEqual(clipped, [], `Slide ${i + 1} presentation overflow`);
    }
    if (route === "/investor/") {
      const a11y = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(a11y.violations, []);
      await page.evaluate(() => Reveal.slide(0));
      await page.screenshot({
        path: fileURLToPath(new URL("investor-desktop-presentation.png", out)),
      });
      await page.evaluate(() => Reveal.slide(13));
      await page.screenshot({
        path: fileURLToPath(new URL("investor-team-desktop.png", out)),
      });
      assert.deepEqual(await page.locator(".team-grid h3").allTextContents(), [
        "Danieli Dutra",
        "Daniel Ferreira",
        "Thais Rodrigues",
        "Simone Frez",
        "Jordan Fischer",
        "Larissa Gama",
        "Livia Ribas",
      ]);
      await page.locator(".deck-header summary").click();
      await page.locator("#deck-fullscreen").click();
      await page.waitForFunction(() => !!document.fullscreenElement);
      assert(await page.evaluate(() => !!document.fullscreenElement));
      await page.evaluate(() => document.exitFullscreen());
    }
    results.push({
      route,
      navigation:
        "keyboard, fragments, buttons, index, mode switch, deep link passed",
      count,
    });
  }
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [768, 1024],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${url}/investor/#/13`);
    await page.waitForFunction(() => window.deckNavigation);
    await page.evaluate(() => deckNavigation.go(13));
    await page.waitForTimeout(100);
    await page.screenshot({
      path: fileURLToPath(new URL(`investor-team-${width}x${height}.png`, out)),
    });
  }
  // CSS reflow equivalent to 200% desktop browser zoom (1280 -> 640 CSS px).
  await page.setViewportSize({ width: 640, height: 450 });
  await page.goto(`${url}/investor/`);
  await page.waitForFunction(() => window.deckNavigation);
  assert(
    await page.evaluate(
      () =>
        deckNavigation.reading &&
        document.documentElement.scrollWidth === innerWidth,
    ),
  );
  results.push({
    zoom: "200% equivalent reflow at 640 CSS px passed; browser zoom UI not exercised",
  });
  // Coarse pointer initializes reading; horizontal touch navigates explicit presentation mode.
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  await offlineAssets(touch);
  const tp = await touch.newPage();
  await tp.goto(`${url}/investor/`);
  await tp.waitForFunction(() => window.deckNavigation);
  assert(await tp.evaluate(() => deckNavigation.reading));
  await tp.goto(`${url}/investor/?mode=presentation#/0`);
  await tp.waitForFunction(() => window.deckNavigation);
  const cdp = await touch.newCDPSession(tp);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 320, y: 350 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: 100, y: 350 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await tp.waitForTimeout(150);
  assert.equal(await tp.evaluate(() => Reveal.getIndices().h), 1);
  await touch.close();
  results.push({
    touch: "smartphone default reading and horizontal swipe passed",
  });
  // A failed graphics context must leave content and navigation usable.
  const fallback = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  await offlineAssets(fallback);
  const fp = await fallback.newPage();
  await fp.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes("webgl") ? null : original.call(this, type, ...args);
    };
  });
  await fp.goto(`${url}/investor/`);
  await fp.waitForFunction(() =>
    document.body.classList.contains("static-background"),
  );
  await fp.locator("#deck-next").click();
  assert.equal(await fp.evaluate(() => Reveal.getIndices().h), 1);
  await fallback.close();
  results.push({ webglFallback: "content and navigation passed" });
  const qr = await sharp(
    await readFile(new URL("../assets/images/site-qr.svg", import.meta.url)),
  )
    .resize(580, 580)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const decoded = jsQR(
    new Uint8ClampedArray(qr.data),
    qr.info.width,
    qr.info.height,
  );
  assert.equal(decoded?.data, "https://junta-ai.com");
  results.push({ qr: decoded.data });
  assert.deepEqual(errors, []);
  await writeFile(
    new URL("results.json", out),
    JSON.stringify({ results, errors }, null, 2),
  );
  console.log(
    `${results.length} verificações concluídas. Evidências em artifacts/validation/.`,
  );
} finally {
  await browser.close();
  server.close();
}
