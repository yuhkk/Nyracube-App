const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/app_qa');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{
   if(!localStorage.getItem('cfop.trainer.v1'))localStorage.setItem('cfop.trainer.v1',JSON.stringify({hideHelp:true,showControls:true,hapticStrength:2,turnSound:true,quizHaptics:false,speed:700,practiced:{'easy_inserts-1':true},cubeSize:115}));
   window.__effects=[];window.__stops=0;
   {const saved=JSON.parse(localStorage.getItem('cfop.trainer.v1')||'{}');localStorage.setItem('cfop.trainer.v1',JSON.stringify({...saved,aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true}));}window.AndroidBridge={setKeepAwake(){},setAppearance(){},playFeedback(kind,strength,sound,duration){__effects.push({kind,strength,sound,duration});},stopFeedback(){__stops++;}};
  });
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='cfop.test')return route.abort();const name=u.pathname==='/'?'index.html':u.pathname.slice(1);await route.fulfill({status:200,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(path.join(__dirname,'../web',name))});});
  const page=await context.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
  const action=a=>page.locator(`[data-action="${a}"]`).first().click();
  const pref=k=>page.locator(`[data-action="preference"][data-pref="${k}"]`).click();
  const done=n=>page.waitForFunction(n=>CFOP.getPlayer().position===n&&!CFOP.getPlayer().animation,n);
  const effects=()=>page.evaluate(()=>__effects);
  const clear=()=>page.evaluate(()=>{__effects=[];});
  const point=async f=>{const b=await page.locator('#main-cube').boundingBox();return {x:b.x+b.width*f,y:b.y+b.height*.5};};
  async function hold(f=.5,ms=650){const p=await point(f);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.waitForTimeout(ms);await page.mouse.up();await page.waitForTimeout(80);}
  await page.goto('http://cfop.test/');await page.locator('[data-action=open-mode][data-screen=home]').click();await page.locator('[data-action=phase][data-id=f2l]').click();await page.locator('[data-action="category"][data-id="disconnected_pairs"]').click();await page.locator('.case-card').nth(1).click();
  assert.equal(await page.evaluate(()=>CFOP.getStore().cubeSize),115);assert.equal(await page.evaluate(()=>CFOP.getStore().practiced['easy_inserts-1']),true);
  await page.locator('.move').nth(3).click();await done(4);await clear();await hold();
  assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);
  assert.deepEqual((await effects()).map(e=>e.kind),['reset']);assert.equal((await effects())[0].sound,false);await page.waitForTimeout(750);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);
  checks.push('center hold resets once, pauses and suppresses the release click');
  const p=await point(.5);await page.mouse.click(p.x,p.y);await page.waitForFunction(()=>CFOP.getPlayer().playing);await clear();await hold();assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);assert.equal((await effects()).filter(e=>e.kind==='reset').length,1);
  checks.push('holding during autoplay cancels motion and resets to the start');
  await page.locator('.move').nth(2).click();await done(3);await clear();
  const button=await page.locator('#play-button').boundingBox();await page.mouse.move(button.x+button.width/2,button.y+button.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);assert.equal((await effects()).filter(e=>e.kind==='reset').length,1);
  checks.push('the Play button supports the same hold gesture without starting playback');
  const cdp=await context.newCDPSession(page);
  await page.locator('.move').nth(2).click();await done(3);await clear();
  const tp=await point(.5);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tp.x,y:tp.y}]});await page.waitForTimeout(680);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);assert.equal((await effects()).filter(e=>e.kind==='reset').length,1);
  checks.push('a real touch long press also resets once and suppresses the synthetic click');
  await page.locator('.move').nth(1).click();await done(2);await clear();
  const cp=await point(.5);await page.mouse.move(cp.x,cp.y);await page.mouse.down();await page.waitForTimeout(180);await page.mouse.move(cp.x+30,cp.y);await page.waitForTimeout(500);await page.mouse.up();assert.equal((await effects()).filter(e=>e.kind==='reset').length,0);
  checks.push('moving the finger cancels the hold');
  await clear();await page.locator('#main-cube').dispatchEvent('pointerdown',{button:0,isPrimary:true,pointerId:91,clientX:cp.x,clientY:cp.y});await page.locator('#main-cube').dispatchEvent('pointercancel',{pointerId:91});await page.waitForTimeout(650);assert.equal((await effects()).filter(e=>e.kind==='reset').length,0);
  checks.push('pointer cancellation clears the pending reset');
  await page.locator('.move').nth(2).click();await done(3);await clear();await hold(.8,650);await done(4);assert.equal((await effects()).filter(e=>e.kind==='reset').length,0);assert.equal((await effects()).filter(e=>e.kind==='move').length,1);
  checks.push('holding the right zone retains normal single-step behavior');
  await clear();await page.locator('.move').nth(5).click();await done(6);assert.equal((await effects()).length,1);assert.equal((await effects())[0].strength,2);assert.equal((await effects())[0].sound,true);assert((await effects())[0].duration>0);
  assert.equal(await page.locator('.move.active').getAttribute('data-index'),'5');
  checks.push('one short feedback event per animated notation move, with sticky selection');
  await action('settings-page');await page.locator('[data-action="haptic-strength"][data-strength="3"]').click();assert.equal((await effects()).at(-1).strength,3);assert.equal((await effects()).at(-1).kind,'reset');await action('back');assert.equal(await page.locator('.move.active').getAttribute('data-index'),'5');
  await clear();await page.locator('.move').nth(0).click();await done(1);assert.equal((await effects())[0].strength,3);
  await action('settings-page');await pref('haptics');assert.equal(await page.locator('#haptic-strength').isDisabled(),true);await action('back');await clear();await page.locator('.move').nth(1).click();await done(2);assert.equal((await effects())[0].strength,0);assert.equal((await effects())[0].sound,true);
  await action('settings-page');await pref('turnSound');await action('back');await clear();await page.locator('.move').nth(2).click();await done(3);assert.equal((await effects()).length,0);await action('reset');assert.equal((await effects()).length,0);
  checks.push('independent persisted switches and three strength levels; disabled haptics has no reset vibration');
  await action('settings-page');await pref('haptics');await page.locator('[data-action="haptic-strength"][data-strength="1"]').click();await pref('showNotation');await pref('showControls');await action('back');await clear();
  await page.evaluate(()=>CFOP.getPlayer().seek(4));await hold();assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),0);assert.equal((await effects()).at(-1).strength,1);
  checks.push('hold reset works with notation and controls hidden');
  await clear();await page.evaluate(()=>{const p=CFOP.getPlayer();p.speed=300;p.loop=false;p.play();});await page.waitForFunction(()=>CFOP.getPlayer().position===CFOP.getPlayer().tokens.length&&!CFOP.getPlayer().playing);assert.equal((await effects()).filter(e=>e.kind==='move').length,8);assert((await effects()).every(e=>e.strength===1&&!e.sound));
  checks.push('autoplay gives exactly one feedback event for each actual turn');
  await page.evaluate(()=>CFOP.getPlayer().seek(3));const holdPoint=await point(.5);await page.locator('#main-cube').dispatchEvent('pointerdown',{button:0,isPrimary:true,pointerId:92,clientX:holdPoint.x,clientY:holdPoint.y});await page.waitForTimeout(150);await page.evaluate(()=>CFOP.pause());await clear();await page.waitForTimeout(650);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),3);assert.equal((await effects()).length,0);await page.evaluate(()=>CFOP.resume());
  checks.push('backgrounding cancels pending holds and feedback');
  await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().haptics),true);assert.equal(await page.evaluate(()=>CFOP.getStore().hapticStrength),1);assert.equal(await page.evaluate(()=>CFOP.getStore().turnSound),false);assert.equal(await page.evaluate(()=>CFOP.getStore().cubeSize),115);
  await action('settings-page');await action('help');assert((await page.locator('.help-note').textContent()).includes('Mitte gedrückt halten'));await page.keyboard.press('Escape');
  checks.push('settings survive reload and help explains the new reset gesture');
  for(const width of [320,412,800]){await page.setViewportSize({width,height:800});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);}
  assert.equal(errors.length,0,errors.join('\n'));
  const report={version:'3.3.0',passed:true,checks,console_errors:errors,native_feedback:'bridge calls tested; actual motor and speaker require Android hardware'};fs.writeFileSync(path.join(out,'feedback-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
