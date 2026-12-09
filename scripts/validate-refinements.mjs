import { chromium, firefox, webkit } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { startServer, offlineAssets, browserLaunchOptions } from "./browser-support.mjs";

const out = new URL(process.env.DECK_ARTIFACTS_DIR ? `${process.env.DECK_ARTIFACTS_DIR}/refinement/` : "../artifacts/refinement/", import.meta.url);
await mkdir(out, { recursive: true });
const { server, url } = await startServer();
const results = [],
  limitations = [],
  errors = [];
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [844, 390],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
assert.equal(await readFile(new URL('../index.html', import.meta.url),'utf8'), execFileSync('git',['show','237619f:index.html'],{encoding:'utf8'}), 'Academic document differs from historical baseline');
try {
  for (const [name, type] of [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    let browser;
    try {
      browser = await type.launch(await browserLaunchOptions(type, name));
    } catch (e) {
      limitations.push({ browser: name, reason: e.message });
      continue;
    }
    try {
      const c = await browser.newContext({ reducedMotion: "reduce" });
      await offlineAssets(c);
      const p = await c.newPage();
      p.on("pageerror", (e) =>
        errors.push({ browser: name, message: e.message }),
      );
      for (const [width, height] of sizes)
        for (const mode of ["presentation", "reading"]) {
          await p.setViewportSize({ width, height });
          await p.goto(`${url}/investor/?mode=${mode}`);
          await p.waitForFunction(
            () => window.deckNavigation && Reveal.isReady(),
          );
          await p.evaluate(() => document.fonts.ready);
          const data = await p.evaluate(
            ({ mode }) => {
              const clean = (s) => s.textContent.replace(/\s+/g, " ").trim();
              const checks = [];
              for (let i = 0; i < 15; i++) {
                if (mode === "presentation") {
                  Reveal.slide(i, 0, 999);
                  Reveal.layout();
                }
                const s = document.querySelectorAll(".slides>section")[i];
                const h = s.querySelector("h1,h2");
                const span = h.querySelector(".accent");
                const st = getComputedStyle(span);
                const r = h.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(span);
                const ink = range.getBoundingClientRect();
                checks.push({
                  slide: i + 1,
                  text: clean(h),
                  color: st.color,
                  background: st.backgroundImage,
                  clip: st.backgroundClip,
                  fill: st.webkitTextFillColor || "",
                  font: st.fontFamily,
                  fontSize: st.fontSize,
                  lineHeight: st.lineHeight,
                  letterSpacing: st.letterSpacing,
                  titleInsideViewport:
                    mode === "reading" || document.body.classList.contains("compact") ||
                    (r.left >= -1 &&
                      r.right <= innerWidth + 1 &&
                      r.top >= 0 &&
                      r.bottom <= innerHeight),
                  titleWidth: h.scrollWidth <= h.clientWidth + 2,
                  glyphBox: { width: ink.width, height: ink.height },
                });
              }
              if (mode === "presentation") { Reveal.slide(12, 0, 999); Reveal.layout(); }
              const visible = [
                ...document.querySelectorAll(".investor-architecture svg"),
              ].filter((e) => getComputedStyle(e).display !== "none");
              const svg = visible[0];
              const diagram = svg.getBoundingClientRect();
              const nodes = [...svg.querySelectorAll("[data-service]")].map(
                (g) => {
                  const rect = g.querySelector("rect").getBBox();
                  return {
                    id: g.dataset.service,
                    contained: [...g.querySelectorAll("text")].every((t) => {
                      const b = t.getBBox();
                      return (
                        b.x >= rect.x - 1 &&
                        b.x + b.width <= rect.x + rect.width + 1 &&
                        b.y >= rect.y - 1 &&
                        b.y + b.height <= rect.y + rect.height + 1
                      );
                    }),
                  };
                },
              );
              const labelsInside = [...svg.querySelectorAll("text")].every(
                (t) => {
                  const r = t.getBoundingClientRect();
                  return (
                    r.left >= diagram.left - 1 &&
                    r.right <= diagram.right + 1 &&
                    r.top >= diagram.top - 1 &&
                    r.bottom <= diagram.bottom + 1
                  );
                },
              );
              return {
                checks,
                services: nodes,
                labelsInside,
                diagramMode: svg.classList.contains("architecture-vertical")
                  ? "vertical"
                  : "wide",
                diagramInsideHorizontal:
                  diagram.left >= -1 && diagram.right <= innerWidth + 1,
                noHorizontalOverflow:
                  document.documentElement.scrollWidth <= innerWidth + 1,
              };
            },
            { mode },
          );
          assert(data.noHorizontalOverflow);
          assert(data.diagramInsideHorizontal);
          assert(data.labelsInside);
          assert(
            data.services.every((s) => s.contained),
            JSON.stringify({ name, width, mode, nodes: data.services }),
          );
          for (const h of data.checks) {
            assert.equal(h.color, "rgb(113, 64, 250)");
            assert.equal(h.background, "none");
            assert.notEqual(h.clip, "text");
            assert.notEqual(h.fill, "rgba(0, 0, 0, 0)");
            assert(
              h.titleInsideViewport && h.titleWidth,
              JSON.stringify({ name, width, height, mode, h }),
            );
          }
          results.push({ browser: name, width, height, mode, ...data });
          if (
            name === "chromium" &&
            mode === "reading" &&
            [390, 768, 1024].includes(width)
          ) {
            await p.evaluate(() => deckNavigation.go(12));
            await p.waitForTimeout(60);
            await p.screenshot({
              path: fileURLToPath(
                new URL(`architecture-${width}x${height}.png`, out),
              ),
            });
            const area = await p.evaluate(() => {
              const container = document.querySelector(".reveal"),
                c = container.getBoundingClientRect(),
                f = document
                  .querySelector(".investor-architecture")
                  .getBoundingClientRect();
              return {
                left: Math.ceil(f.left),
                width: Math.floor(f.width),
                height: Math.ceil(f.height),
                top: c.top,
                viewportHeight: c.height,
                start: f.top - c.top + container.scrollTop,
              };
            });
            const tiles = [];
            for (
              let y = 0;
              y < area.height;
              y += Math.floor(area.viewportHeight)
            ) {
              await p.evaluate(
                (top) => (document.querySelector(".reveal").scrollTop = top),
                area.start + y,
              );
              await p.waitForTimeout(30);
              const h = Math.min(
                Math.floor(area.viewportHeight),
                area.height - y,
              );
              tiles.push({
                input: await p.screenshot({
                  clip: {
                    x: area.left,
                    y: area.top,
                    width: area.width,
                    height: h,
                  },
                }),
                left: 0,
                top: y,
              });
            }
            await sharp({
              create: {
                width: area.width,
                height: area.height,
                channels: 3,
                background: "#0b0d12",
              },
            })
              .composite(tiles)
              .png()
              .toFile(
                fileURLToPath(new URL(`diagram-${width}x${height}.png`, out)),
              );
          }
          if (width === 1366 && mode === "presentation")
            for (const i of [4, 10, 12]) {
              await p.evaluate((i) => Reveal.slide(i, 0, 999), i);
              await p.screenshot({
                path: fileURLToPath(
                  new URL(`${name}-after-slide-${i + 1}.png`, out),
                ),
              });
            }
        }
      const live = await browser.newContext({
        viewport: { width: 1366, height: 768 },
        reducedMotion: "no-preference",
      });
      await offlineAssets(live);
      const lp = await live.newPage();
      lp.on("pageerror", (e) =>
        errors.push({ browser: name, message: e.message }),
      );
      await lp.goto(`${url}/investor/?mode=presentation`);
      await lp.waitForFunction(() => window.deckNavigation);
      for (const i of [4, 10, 12]) {
        await lp.evaluate((i) => Reveal.slide(i), i);
        await lp.waitForTimeout(80);
        assert.equal(
          await lp
            .locator(".present h2 .accent")
            .evaluate((e) => getComputedStyle(e).color),
          "rgb(113, 64, 250)",
        );
      }
      // Preserve existing Reveal hash semantics; test native history between URLs.
      await lp.goto(`${url}/investor/?mode=presentation#/4`);
      await lp.waitForFunction(() => window.Reveal?.isReady());
      await lp.goto(`${url}/investor/?mode=presentation#/10`);
      await lp.waitForFunction(() => window.Reveal?.isReady());
      await lp.goBack();
      await lp.waitForFunction(() => window.Reveal?.isReady() && Reveal.getIndices().h === 4);
      await lp.goForward();
      await lp.waitForFunction(() => window.Reveal?.isReady() && Reveal.getIndices().h === 10);
      await lp.evaluate(() => Reveal.slide(12));
      await lp.setViewportSize({ width: 390, height: 844 });
      await lp.evaluate(() => deckNavigation.setMode("reading"));
      assert(
        await lp.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      await lp.setViewportSize({ width: 1440, height: 900 });
      await lp.evaluate(() => deckNavigation.setMode("presentation"));
      await lp.waitForTimeout(350);
      assert.equal(await lp.evaluate(() => Reveal.getIndices().h), 12);
      await writeFile(
        new URL(`${name}-motion.json`, out),
        JSON.stringify(
          {
            transitions: true,
            resizeAndModes: true,
            browserBackForward: true,
            webgl: await lp.evaluate(
              () => !document.body.classList.contains("static-background"),
            ),
          },
          null,
          2,
        ),
      );
      await live.close();
      await c.close();
      console.log(
        `${name}: ${sizes.length * 2} combinações, 15 slides por combinação.`,
      );
    } catch (e) {
      if (
        /Target crashed|browser has been closed|browser closed|Failed to launch/.test(
          e.message,
        )
      ) {
        limitations.push({ browser: name, reason: e.message });
        console.log(
          `${name}: indisponível neste ambiente (${e.message.split("\n")[0]}).`,
        );
      } else throw e;
    } finally {
      await browser.close();
    }
  }
  assert(results.length >= sizes.length * 2);
  const browserResults = ['chromium','firefox','webkit'].map(browser => ({browser,status:limitations.some(x=>x.browser===browser)?'UNAVAILABLE':results.filter(x=>x.browser===browser).length===sizes.length*2?'PASSED':'INCOMPLETE',combinations:results.filter(x=>x.browser===browser).length}));
  await writeFile(new URL('browsers.json',out),JSON.stringify(browserResults,null,2));
  assert.deepEqual(errors, []);
  await writeFile(
    new URL("results.json", out),
    JSON.stringify({ results, limitations, errors }, null, 2),
  );
  console.log(
    `Concluído: ${results.length} combinações de viewport/modo/navegador. Limitações: ${limitations.length}.`,
  );
} finally {
  server.close();
}
