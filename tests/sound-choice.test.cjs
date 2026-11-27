const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/app_qa');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{
   if(!localStorage.getItem('cfop.trainer.v1'))localStorage.setItem('cfop.trainer.v1',JSON.stringify({hideHelp:true,showControls:true,turnSound:true,haptics:false,soundStyle:'click',practiced:{'easy_inserts-1':true},cubeSize:115}));
   window.__effects=[];window.__stops=0;{const saved=JSON.parse(localStorage.getItem('cfop.trainer.v1')||'{}');localStorage.setItem('cfop.trainer.v1',JSON.stringify({...saved,aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true}));}window.AndroidBridge={setKeepAwake(){},setAppearance(){},playFeedback(...args){__effects.push(args);},stopFeedback(){__stops++;}};
  });
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='cfop.test')return route.abort();const name=u.pathname==='/'?'index.html':u.pathname.slice(1);await route.fulfill({status:200,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(path.join(__dirname,'../web',name))});});
  const page=await context.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
  const action=a=>page.locator(`[data-action="${a}"]`).first().click(),choose=style=>page.locator(`[data-action="sound-style"][data-style="${style}"]`).click();
  const clear=()=>page.evaluate(()=>{__effects=[];});const effects=()=>page.evaluate(()=>__effects);
  const done=n=>page.waitForFunction(n=>CFOP.getPlayer().position===n&&!CFOP.getPlayer().animation,n);
  await page.goto('http://cfop.test/');await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().soundStyle),'cube');assert.equal(await page.evaluate(()=>CFOP.getStore().realSoundDefaultApplied),true);await action('settings-page');assert.equal(await page.locator('[data-action=sound-style]').count(),2);
  await choose('cube');assert.deepEqual(await effects(),[['move',0,true,300,'cube']]);assert.equal(await page.locator('[data-style=cube]').getAttribute('aria-pressed'),'true');
  await clear();await choose('click');assert.deepEqual(await effects(),[['move',0,true,300,'click']]);assert.equal(await page.locator('[data-style=click]').getAttribute('aria-pressed'),'true');await choose('cube');
  checks.push('two tones with correct accessible selection and one preview, no vibration');
  const sound=page.locator('[data-action=preference][data-pref=turnSound]');await sound.click();assert.equal(await page.locator('#sound-style').isDisabled(),true);assert.equal(await page.evaluate(()=>CFOP.getStore().soundStyle),'cube');await clear();await sound.click();assert.equal(await page.locator('#sound-style').isDisabled(),false);assert.deepEqual(await effects(),[['move',0,true,300,'cube']]);
  checks.push('sound switch preserves chosen tone, disables selection, and previews the choice on enabling');
  await page.locator('#sound-style').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'34_sound_choice.png')});
  await action('back');await page.locator('[data-action=phase][data-id=f2l]').click();await page.locator('[data-action=category][data-id=easy_inserts]').last().click();await page.locator('.case-card').first().click();
  await clear();await page.locator('.move').nth(1).click();await done(2);let e=await effects();assert.equal(e.length,1);assert.equal(e[0][4],'cube');assert.equal(e[0][1],0);assert.equal(e[0][2],true);
  await action('previous');await done(1);assert.equal((await effects()).at(-1)[4],'cube');await action('next');await done(2);assert.equal((await effects()).at(-1)[4],'cube');
  checks.push('selected recording reaches native bridge for notation and both manual directions');
  await action('settings-page');await choose('click');await action('back');assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),2);await clear();await page.evaluate(()=>{const p=CFOP.getPlayer();p.speed=250;p.loop=false;p.play();});await done(4);e=await effects();assert.equal(e.length,2);assert(e.every(v=>v[4]==='click'&&v[2]));
  checks.push('autoplay uses the selected click for each move and settings preserve current cube position');
  await action('settings-page');await choose('cube');await sound.click();await action('back');await clear();await page.locator('.move').first().click();await done(1);assert.equal((await effects()).length,0);
  checks.push('disabled sound and haptics stay silent during actual turns');
  await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().soundStyle),'cube');assert.equal(await page.evaluate(()=>CFOP.getStore().turnSound),false);assert.equal(await page.evaluate(()=>CFOP.getStore().cubeSize),115);assert.equal(await page.evaluate(()=>CFOP.getStore().practiced['easy_inserts-1']),true);
  checks.push('selection and prior preferences/progress survive restart');
  await action('settings-page');await sound.click();await page.locator('[data-action=theme][data-theme=black]').click();for(const width of [320,412,800]){await page.setViewportSize({width,height:800});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await page.locator('[data-action=sound-style]').count(),2);}
  checks.push('sound chooser fits compact and tablet widths, including OLED');
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('cfop.trainer.v1'));s.soundStyle='unknown';localStorage.setItem('cfop.trainer.v1',JSON.stringify(s));});await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().soundStyle),'cube');
  checks.push('existing installs migrate once to the real cube and invalid preferences default to it');
  await action('settings-page');await choose('click');await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().soundStyle),'click');checks.push('an explicit click choice after migration survives restart');
  assert.equal(errors.length,0,errors.join('\n'));const report={version:'3.3.0',passed:true,checks,console_errors:errors};fs.writeFileSync(path.join(out,'sound-choice-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
