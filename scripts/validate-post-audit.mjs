import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { startServer, offlineAssets, browserLaunchOptions } from "./browser-support.mjs";

const out = new URL(process.env.DECK_ARTIFACTS_DIR ? `${process.env.DECK_ARTIFACTS_DIR}/acceptance/` : "../artifacts/post-audit/acceptance/", import.meta.url);
await mkdir(out, { recursive: true });
const { server, url } = await startServer();
const sizes = [[320,568],[375,667],[390,844],[430,932],[844,390],[768,1024],[820,1180],[1024,768],[1366,768],[1440,900],[1920,1080]];
const team = [
  ["Danieli Dutra", "https://www.linkedin.com/in/danieli-dutra", "Liderança, PO, UX/UI, pesquisa de mercado, AI Service, agentes, documentação e branding."],
  ["Daniel Ferreira", "https://www.linkedin.com/in/dan-dev/", "Back-end, DevOps, API REST, Java e engenharia de dados."],
  ["Thais Rodrigues", "https://www.linkedin.com/in/thais-rodrigues-queiroz/", "Engenharia de software, dashboard financeiro, integração e cloud."],
  ["Simone Frez", "https://www.linkedin.com/in/simone-da-silva-645337138/", "Back-end, Java, Spring Boot, API REST e testes."],
  ["Jordan Fischer", "https://www.linkedin.com/in/jordan-fischer-2873a7432/", "Gestão de pessoas, políticas de segurança, termos de uso, documentação e narração publicitária."],
  ["Larissa Gama", "https://www.linkedin.com/in/larissa-gama-alecrim-7284ab3a4/", "Cibersegurança, consultoria e documentação."],
  ["Livia Ribas", "https://www.linkedin.com/in/livia-ribas/"],
];
const model = JSON.parse(await readFile(new URL("../assets/data/investor-architecture.json", import.meta.url)));
const avatarHashes = {
  daniel: "49c5844ebe2e91ba5b106522087c5f1baa11821454621961ae72b7d87e0aa4dc",
  danieli: "4a8718b8af05dd82b8762ae9e5b215fc449ea8710814555350f8cb8df71f3aa7",
  jordan: "b617aaf0e404699086729e736867c43f8c7a5724825eaba7bd212cc6702b623b",
  lari: "0b41318a31ce8002732e842b516d46fd492b8102db2e4db55f45417b9a1e497f",
  simone: "1afd179dd637d515d2252cbf3a41d47cdfe827572a9237043fd4aba593fcd329",
  thais: "55584e68b50904036bcdefe4f4db2620ebba52b8fd772110a69786cc5d426e13",
  livia: "10f57c8729e9b241d066663332caec14345dd29b7424136dae960d041b790e03",
};
for (const [name, expected] of Object.entries(avatarHashes))
  assert.equal(createHash('sha256').update(await readFile(new URL(`../assets/images/team/${name}.webp`,import.meta.url))).digest('hex'),expected,`Original avatar changed: ${name}`);
const liviaAsset = new URL('../assets/images/team/livia.webp',import.meta.url);
const liviaMetadata = await sharp(await readFile(liviaAsset)).metadata();
assert.equal(liviaMetadata.format,'webp');
assert.equal(liviaMetadata.hasAlpha,true);
assert.equal(liviaMetadata.width,384);
assert.equal(liviaMetadata.height,384);
const alpha = await sharp(await readFile(liviaAsset)).extractChannel('alpha').raw().toBuffer();
assert(alpha.includes(0) && alpha.includes(255),'Avatar must retain exterior transparency and opaque illustration');
const results = [], browsers = [], errors = [];
try {
  for (const [name, type] of [["chromium",chromium],["firefox",firefox],["webkit",webkit]]) {
    let browser, completed = 0;
    try {
      browser = await type.launch(await browserLaunchOptions(type, name));
      const c = await browser.newContext({ reducedMotion:"reduce" });
      await offlineAssets(c);
      const p = await c.newPage();
      p.on("pageerror", e => errors.push({browser:name,message:e.message}));
      for (const [width,height] of sizes) for (const mode of ["presentation","reading"]) {
        await p.setViewportSize({width,height});
        await p.goto(`${url}/investor/?mode=${mode}`);
        await p.waitForFunction(()=>window.deckNavigation && Reveal.isReady());
        await p.evaluate(()=>document.fonts.ready);
        assert.equal(await p.locator('.slides>section').count(),15);
        assert.equal(await p.locator('.compact').count(),mode === 'presentation' && width<=1100 ? 1 : 0);
        assert.deepEqual(await p.locator('.stat').allTextContents(),['59%','55%','28%']);
        assert.deepEqual(await p.locator('.person h3').allTextContents(),team.map(x=>x[0]));
        assert.deepEqual(await p.locator('.person-link').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),team.map(x=>x[1]));
        for (const [i,member] of team.entries()) {
          if(member[2]) assert.equal((await p.locator('.person').nth(i).locator('p').first().innerText()).replace(/\s+/g,' ').trim(),member[2]);
        }
        assert.equal(await p.locator('.person-role').textContent(),'Gestora de Desenvolvimento de Negócios e Parcerias');
        assert.equal(await p.locator('.person a[href*="github"]').count(),0);
        assert.equal(await p.locator('.person img').count(),7);
        assert.equal(await p.locator('.avatar-pending,.avatar-note').count(),0);
        const avatar = p.locator('[data-person="livia"] img');
        assert.equal(await avatar.getAttribute('src'),'/assets/images/team/livia.webp');
        assert.equal(await avatar.getAttribute('alt'),'Avatar institucional de Livia Ribas');
        assert(await avatar.evaluate(e=>e.complete && e.naturalWidth===384 && e.naturalHeight===384));
        const avatarStyle = await avatar.evaluate(e=>{const s=getComputedStyle(e);return {fit:s.objectFit,radius:s.borderRadius,background:s.backgroundColor};});
        assert.deepEqual(avatarStyle,{fit:'contain',radius:'0px',background:'rgba(0, 0, 0, 0)'});
        const text = await p.locator('.slides').textContent();
        assert(!/[\uFFFD]|[A-Za-zÀ-ÿ]\?+[A-Za-zÀ-ÿ]/.test(text),'Corrupted text');
        assert(!text.includes('Lívia'));
        for (const selector of ['.architecture-wide','.architecture-vertical']) {
          const graph = await p.locator(selector).evaluate(svg=>({
            nodes:[...svg.querySelectorAll('[data-service]')].map(e=>e.dataset.service),
            flows:[...svg.querySelectorAll('[data-from]')].map(e=>[e.dataset.from,e.dataset.to,e.hasAttribute('stroke-dasharray')]),
            rotated:svg.querySelectorAll('text[transform*="rotate"]').length,
          }));
          assert.deepEqual(graph.nodes,model.services.map(s=>s.id));
          assert.deepEqual(graph.flows,model.flows.map(f=>[f.from,f.to,!!f.experimental]));
          assert.equal(graph.rotated,0);
        }
        let minBody = Infinity;
        for (let i=0;i<15;i++) {
          await p.evaluate(i=>{if(!deckNavigation.reading) Reveal.slide(i,0,999); else document.querySelectorAll('.slides>section')[i].scrollIntoView({block:'start'});},i);
          const layout = await p.evaluate(i=>{
            const s=document.querySelectorAll('.slides>section')[i];
            const reflow=document.body.matches('.reading,.compact');
            const body=[...s.querySelectorAll('.card p,.person p:not(.avatar-note),.lead,.intro,.step p')].filter(e=>e.getClientRects().length && !e.closest('.notes'));
            const minBody=Math.min(...body.map(e=>parseFloat(getComputedStyle(e).fontSize)*(e.offsetWidth ? e.getBoundingClientRect().width/e.offsetWidth : 1)));
            const overflow=[...s.querySelectorAll('h1,h2,h3,p,.card,.person,img,.person-link,svg')].filter(e=>!e.closest('.notes') && e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1;}).map(e=>e.className?.baseVal??e.className);
            const links=[...s.querySelectorAll('.person-link')].map(e=>e.getBoundingClientRect().height);
            const area=document.querySelector('.reveal');
            return {reflow,minBody,overflow,linkHeights:links,transform:getComputedStyle(document.querySelector('.slides')).transform,scrollWidth:area.scrollWidth,clientWidth:area.clientWidth};
          },i);
          assert.deepEqual(layout.overflow,[],`${name}/${width}/${mode}/slide${i+1}: horizontal bounds`);
          assert(layout.scrollWidth<=layout.clientWidth+1);
          if(layout.reflow){assert.equal(layout.transform,'none');assert(layout.minBody>=15.95,JSON.stringify({name,width,mode,i,layout}));assert(layout.linkHeights.every(h=>h>=44));}
          minBody=Math.min(minBody,layout.minBody);
        }
        await p.evaluate(()=>{if(deckNavigation.reading) document.querySelectorAll('.slides>section')[13].scrollIntoView({block:'start'});else Reveal.slide(13);});
        if(mode==='presentation' && width>1100){
          const rows=await p.locator('.person').evaluateAll(es=>es.map(e=>Math.round(e.getBoundingClientRect().top)));
          assert.equal(new Set(rows.slice(0,4)).size,1);assert.equal(new Set(rows.slice(4)).size,1);assert(rows[4]>rows[0]);
        }
        if(name==='chromium' && [390,768,1440].includes(width)) for(const i of [12,13]){
          await p.evaluate(i=>{if(deckNavigation.reading) document.querySelectorAll('.slides>section')[i].scrollIntoView({block:'start'});else Reveal.slide(i,0,999);},i);
          await p.waitForTimeout(60);
          await p.screenshot({path:fileURLToPath(new URL(`slide-${i+1}-${width}x${height}-${mode}.png`,out))});
          if (i === 13) {
            await p.locator('[data-person="livia"]').scrollIntoViewIfNeeded();
            await p.screenshot({path:fileURLToPath(new URL(`livia-${width}x${height}-${mode}.png`,out))});
          }
        }
        if(name==='chromium' && width===1440 && mode==='presentation')for(const i of [2,4,10,14]){
          await p.evaluate(i=>Reveal.slide(i,0,999),i);
          await p.screenshot({path:fileURLToPath(new URL(`slide-${i+1}-desktop.png`,out))});
        }
        results.push({browser:name,width,height,mode,minBody,slides:15,flowsConsistent:true,team:7});completed++;
      }
      // Every progressive item is traversed forwards and backwards by buttons.
      for (const width of [390,1440]) {
        await p.setViewportSize({width,height:900});await p.goto(`${url}/investor/?mode=presentation#/1`);
        await p.waitForFunction(()=>window.deckNavigation);
        const sequence=[];
        for(let n=1;n<=3;n++){await p.locator('#deck-next').click();assert.equal(await p.evaluate(()=>Reveal.getIndices().h),1);assert.equal(await p.locator('.present .fragment.visible').count(),n);sequence.push(n);}
        if(name==='chromium')await p.screenshot({path:fileURLToPath(new URL(`fragments-complete-${width}.png`,out))});
        await p.locator('#deck-next').click();assert.equal(await p.evaluate(()=>Reveal.getIndices().h),2);
        await p.locator('#deck-prev').click();assert.equal(await p.evaluate(()=>Reveal.getIndices().h),1);assert.equal(await p.locator('.present .fragment.visible').count(),3);
        for(let n=2;n>=0;n--){await p.locator('#deck-prev').click();assert.equal(await p.locator('.present .fragment.visible').count(),n);}
        results.push({browser:name,fragments:'buttons forward/inverse',width,sequence});
      }
      if(name==='chromium'){
        const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});await offlineAssets(touch);const tp=await touch.newPage();await tp.goto(`${url}/investor/?mode=presentation#/1`);await tp.waitForFunction(()=>window.deckNavigation);const cdp=await touch.newCDPSession(tp);
        const swipe=async(x1,y1,x2,y2)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y:y1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2,y:y2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await tp.waitForTimeout(60);};
        for(let n=1;n<=3;n++){await swipe(320,350,100,350);assert.equal(await tp.locator('.present .fragment.visible').count(),n);assert.equal(await tp.evaluate(()=>Reveal.getIndices().h),1);}
        await swipe(320,350,100,350);assert.equal(await tp.evaluate(()=>Reveal.getIndices().h),2);
        await tp.goto(`${url}/investor/?mode=presentation#/13`);await tp.waitForFunction(()=>window.deckNavigation);await swipe(180,650,180,220);assert.equal(await tp.evaluate(()=>Reveal.getIndices().h),13);assert(await tp.locator('.reveal').evaluate(e=>e.scrollTop>0));
        await tp.screenshot({path:fileURLToPath(new URL('touch-vertical-scroll.png',out))});await touch.close();results.push({browser:name,touch:'all fragments, next slide and native vertical scroll passed'});
      }
      browsers.push({browser:name,status:'PASSED',combinations:completed});
    } catch(e) {
      if(/Target crashed|browser has been closed|browser closed|Failed to launch/.test(e.message))browsers.push({browser:name,status:'UNAVAILABLE',combinations:completed,reason:e.message});
      else {browsers.push({browser:name,status:'FAILED',combinations:completed,reason:e.message});throw e;}
    } finally {await browser?.close();}
  }
  assert.deepEqual(errors,[]);
  assert(browsers.some(b=>b.status==='PASSED'));
  console.log(JSON.stringify(browsers,null,2));
} finally {
  await writeFile(new URL('results.json',out),JSON.stringify({browsers,results,errors},null,2));
  server.close();
}
