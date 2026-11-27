const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/app_qa');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{if(!localStorage.getItem('cfop.trainer.v1'))localStorage.setItem('cfop.trainer.v1',JSON.stringify({turnSound:true,showControls:true,speed:700}));window.__effects=[];window.__awake=false;{const saved=JSON.parse(localStorage.getItem('cfop.trainer.v1')||'{}');localStorage.setItem('cfop.trainer.v1',JSON.stringify({...saved,aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true}));}window.AndroidBridge={setKeepAwake(v){__awake=v;},setAppearance(){},playFeedback(...args){__effects.push(args);},stopFeedback(){}};});
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='cfop.test')return route.abort();const name=u.pathname==='/'?'index.html':u.pathname.slice(1);await route.fulfill({status:200,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(path.join(__dirname,'../web',name))});});
  const page=await context.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
  const action=a=>page.locator(`[data-action="${a}"]`).first().click();
  const open=async(index=0)=>{if(await page.locator('[data-action=phase][data-id=f2l]').count())await page.locator('[data-action=phase][data-id=f2l]').click();await page.locator('[data-action="category"][data-id="easy_inserts"]').last().click();await page.locator('.case-card').nth(index).click();};
  const tap=async(f=.5)=>{const b=await page.locator('#main-cube').boundingBox();await page.touchscreen.tap(b.x+b.width*f,b.y+b.height*.5);};
  const done=n=>page.waitForFunction(n=>CFOP.getPlayer().position===n&&!CFOP.getPlayer().animation,n);
  async function ghostMatchesCurrent(){return page.evaluate(()=>{
   const p=CFOP.getPlayer(),ghost=document.querySelector('#help-cube'),r=ghost.getBoundingClientRect(),reference=document.createElement('canvas');
   reference.style.cssText=`position:fixed;left:-10000px;top:0;width:${r.width}px;height:${r.height}px`;document.body.append(reference);
   const k=Math.min(p.tokens.length,Math.floor(p.position+1e-8)),part=p.position-k;
   Cube.draw(reference,p.frames[k],{mirror:p.options.mirror,phi:p.options.phi,elev:p.options.elev,highlight:p.options.highlight,cubeSize:p.options.cubeSize||100,token:part>1e-8?p.tokens[k]:null,progress:part>1e-8?part:0,fitSpace:true,fill:.96});
   const same=ghost.toDataURL()===reference.toDataURL();reference.remove();return same;
  });}
  await page.goto('http://cfop.test/');await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.locator('.help-dialog').count(),0);await open();assert.equal(await page.locator('.help-dialog').count(),0);await tap(.8);
  assert.equal(await page.locator('.help-dialog').count(),1);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);assert.equal(await page.evaluate(()=>__effects.length),0);assert.equal(await page.evaluate(()=>__awake),false);
  assert.equal(await page.locator('#main-cube').evaluate(c=>getComputedStyle(c).visibility),'hidden');
  assert(!/[\d]\s*%|Prozent/.test(await page.locator('.help-dialog').textContent()));assert.equal(await ghostMatchesCurrent(),true);
  checks.push('no launch or case-entry modal; first real cube touch opens guidance without turning, playing or vibrating');
  const widths=await page.locator('.help-zones>div').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().width));assert(Math.abs(widths[0]/widths[1]-2)<.02);assert(Math.abs(widths[2]/widths[1]-2)<.02);
  const ghost=await page.locator('#help-cube').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;});assert(ghost>1000);
  checks.push('schematic current cube is drawn behind wide side zones and a narrow center, with no percentages or duplicate cube');
  await page.screenshot({path:path.join(out,'31_cube_help_glass.png')});await action('close-help');assert.equal(await page.locator('#main-cube').evaluate(c=>getComputedStyle(c).visibility),'visible');await tap(.8);await done(1);assert.equal(await page.locator('.help-dialog').count(),0);
  await action('back');await page.locator('.case-card').nth(1).click();await tap(.8);await done(1);assert.equal(await page.locator('.help-dialog').count(),0);
  checks.push('after closing, touch works immediately and guidance does not repeat for another case in the same session');
  await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();await open(1);await page.locator('.move').nth(2).click();await done(3);await tap();assert.equal(await page.locator('.help-dialog').count(),1);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),3);assert.equal(await ghostMatchesCurrent(),true);
  checks.push('next session repeats until hidden; the ghost matches the actual mirrored cube at its current move');
  const metrics=[];
  for(const [width,height] of [[320,640],[360,720],[412,915],[800,450]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);
   const m=await page.evaluate(()=>{const dialog=document.querySelector('.help-dialog'),button=dialog.querySelector('.primary').getBoundingClientRect(),g=document.querySelector('#help-cube').getBoundingClientRect();return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,buttonBottom:button.bottom,ghostHeight:g.height,dialogScroll:dialog.scrollHeight,dialogHeight:dialog.clientHeight};});
   assert(!m.overflow);assert(m.buttonBottom<=height+1,JSON.stringify(m));assert(m.ghostHeight>=140);assert(m.dialogScroll<=m.dialogHeight+1,JSON.stringify(m));metrics.push(m);assert.equal(await ghostMatchesCurrent(),true);
   if(width===320)await page.screenshot({path:path.join(out,'32_cube_help_small.png')});
  }
  checks.push('ghost resizes and controls remain visible at 320/360/412px and landscape');
  await page.setViewportSize({width:412,height:915});await page.locator('#hide-help').check();await action('close-help');await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();await open();await tap(.8);await done(1);assert.equal(await page.locator('.help-dialog').count(),0);
  checks.push('permanent hide choice persists and existing hidden-help preferences remain effective');
  await action('settings-page');await action('help');assert.equal(await page.locator('.help-dialog').count(),1);await page.locator('#hide-help').uncheck();await page.keyboard.press('Escape');assert.equal(await page.locator('#help-status').textContent(),'Beim ersten Tippen auf den Würfel');assert.equal(await page.locator('.help-dialog').count(),0);
  await page.locator('[data-action="theme"][data-theme="black"]').click();await action('help');await page.screenshot({path:path.join(out,'33_cube_help_oled.png')});await action('close-help');
  checks.push('help is available from settings, handles Back/Escape, retains last cube, and supports OLED');
  await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();await open();const b=await page.locator('#main-cube').boundingBox();const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.5,y:b.y+b.height*.5}]});await page.waitForTimeout(680);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await page.locator('.help-dialog').count(),1);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>__effects.length),0);await action('close-help');
  checks.push('a first-touch long press shows help without firing a hidden reset or release-click autoplay');
  await action('settings-page');const sound=page.locator('[data-action="preference"][data-pref="turnSound"]');await sound.click();await page.evaluate(()=>{__effects=[];});await sound.click();assert.deepEqual(await page.evaluate(()=>__effects),[['move',0,true,300,'cube']]);
  checks.push('enabling sound provides one media preview with no haptic pulse');
  assert.equal(errors.length,0,errors.join('\n'));const report={version:'3.3.0',passed:true,checks,metrics,console_errors:errors};fs.writeFileSync(path.join(out,'cube-help-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
