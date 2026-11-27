const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const project=path.resolve(__dirname,'..'),root=path.resolve(project,'../..'),out=path.join(root,'work/nyracube_update');
(async()=>{
 const browser=await chromium.launch({executablePath:path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{{const saved=JSON.parse(localStorage.getItem('cfop.trainer.v1')||'{}');localStorage.setItem('cfop.trainer.v1',JSON.stringify({...saved,aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true}));}window.AndroidBridge={setKeepAwake(){},setAppearance(){},stopFeedback(){},playFeedback(){}}});
  await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='cfop.test')return r.abort();const file=u.pathname==='/'?'index.html':u.pathname.slice(1);return r.fulfill({contentType:file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(path.join(project,'web',file))});});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://cfop.test');
  assert.equal(await p.title(),'Nyracube');
  await p.screenshot({path:path.join(out,'start-glass.png'),animations:'disabled'});
  for(const mode of ['home','trainer','timer']){
   await p.locator(`[data-action=open-mode][data-screen=${mode}]`).click();
   assert.equal(await p.locator('.brand-copy b').innerText(),'Nyracube');
   assert.equal(await p.locator('.brand-mark [data-icon=mark]').count(),1);
   await p.locator('[data-action=back]').first().click();
  }
  await p.locator('[data-action=settings-page]').click();await p.locator('[data-action=about]').click();
  assert((await p.locator('main').innerText()).includes('Nyracube'));
  assert(!(await p.locator('body').innerText()).includes('CFOP Trainer'));
  await p.locator('[data-action=back]').click();await p.locator('[data-action=theme][data-theme=black]').click();await p.locator('[data-action=back]').click();
  await p.screenshot({path:path.join(out,'start-oled.png'),animations:'disabled'});
  await p.locator('[data-action=open-mode][data-screen=trainer]').click();await p.screenshot({path:path.join(out,'notation-icons.png'),animations:'disabled'});
  // Visual contact sheet uses the actual web registry, not independent lookalike paths.
  const icons=await p.evaluate(()=>window.NYRACUBE_ICONS);
  const sheet=await browser.newPage({viewport:{width:920,height:980},deviceScaleFactor:1});
  await sheet.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#111217;color:#ece8f6;font:14px system-ui;padding:38px}h1{font-size:28px;font-weight:600;margin:0 0 24px}.marks{display:flex;align-items:center;gap:26px;margin-bottom:28px}.app{width:112px;height:112px;background:#111217;border:1px solid #ffffff18;display:grid;place-items:center;border-radius:25px}.app.circle{border-radius:50%}.app svg{width:76px;height:76px}.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}.cell{padding:18px 8px;text-align:center;border:1px solid #ffffff12;background:#ffffff04;border-radius:18px}.cell svg{display:block;margin:0 auto 13px;width:35px;height:35px}svg{fill:none;stroke:#c6b6ff;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}small{color:#a9a5b6}</style><h1>Nyracube</h1><div class=marks><div class=app><svg viewBox="0 0 24 24">${icons.mark}</svg></div><div class="app circle"><svg viewBox="0 0 24 24">${icons.mark}</svg></div><small>App-Icon · adaptive Masken<br>24er-Raster · runde Linien</small></div><div class=grid>${Object.entries(icons).map(([n,s])=>`<div class=cell><svg viewBox="0 0 24 24">${s}</svg><small>${n}</small></div>`).join('')}</div>`);
  await sheet.screenshot({path:path.join(out,'icon-family.png'),fullPage:true});
  // Back and settings glyphs have their optical bounding-box center on the button center.
  const centers=await sheet.evaluate(()=>[...document.querySelectorAll('.grid .cell')].filter(e=>['back','gear'].includes(e.innerText)).map(e=>{const b=e.querySelector('svg').getBBox();return {name:e.innerText,x:b.x+b.width/2,y:b.y+b.height/2}}));
  for(const center of centers){assert(Math.abs(center.x-12)<.02,center.name);assert(Math.abs(center.y-12)<.02,center.name);}
  // Reusable square export of the same adaptive foreground and background.
  await sheet.setViewportSize({width:512,height:512});await sheet.setContent(`<style>html,body{margin:0;width:512px;height:512px}svg{width:512px;height:512px;display:block}</style>${fs.readFileSync(path.join(project,'design/nyracube-app-icon-launcher.svg'),'utf8')}`);
  await sheet.screenshot({path:path.join(project,'design/nyracube-app-icon.png')});
  assert.deepEqual(errors,[]);
  const report={version:'3.5.1',passed:true,checks:['Nyracube on startup, all module headers and About; settings open directly from the chooser','New app mark and coherent icon family render in glass and OLED','Back and settings glyphs centered on the shared grid','Adaptive icon SVG exported at 512 px'],console_errors:errors};
  fs.writeFileSync(path.join(out,'branding-browser.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
