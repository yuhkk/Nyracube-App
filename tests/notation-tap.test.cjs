const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/app_qa');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>localStorage.setItem('cfop.trainer.v1',JSON.stringify({aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true,hideHelp:true,showControls:true,language:'de',speed:700})));
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='cfop.test')return route.abort();const name=u.pathname==='/'?'index.html':u.pathname.slice(1);await route.fulfill({status:200,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(path.join(__dirname,'../web',name))});});
  const page=await context.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
  const action=a=>page.locator(`[data-action="${a}"]`).first().click();
  const openCase=async(id,index=0)=>{await action('menu');await page.locator('[data-action="menu-group"][data-group="cfop"]').click();await page.locator('[data-action="menu-phase"][data-id="f2l"]').click();await page.locator(`[data-action="category"][data-id="${id}"]`).last().click();await page.locator('.case-card').nth(index).click();};
  const finished=async n=>page.waitForFunction(n=>CFOP.getPlayer().position===n&&!CFOP.getPlayer().animation,n);
  async function playToken(index){
   await page.locator(':is(.moves,.read-formula) .move').nth(index).click();
   await page.waitForFunction(i=>{const p=CFOP.getPlayer();return p.position>i+.01&&p.position<i+1&&p.animation?.target===i+1;},index);
   assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);
   assert.equal(await page.locator(':is(.moves,.read-formula) .move').nth(index).getAttribute('class').then(c=>c.includes('active')),await page.evaluate(()=>CFOP.getRoute().screen!=='read'));
   const startImage=await page.locator('#main-cube').evaluate(c=>c.toDataURL());
   await finished(index+1);
   if(await page.evaluate(()=>CFOP.getRoute().screen!=='read'))assert.equal(await page.locator(':is(.moves,.read-formula) .move.active').getAttribute('data-index'),String(index),'selected notation must remain highlighted after completion');
  
   assert.equal(await page.locator(':is(.moves,.read-formula) .move').nth(index).getAttribute('aria-current'),'step');
   if(await page.locator('#move-caption').count())assert.equal(await page.locator('#move-caption').textContent(),`Zug ${index+1}: ${await page.locator(':is(.moves,.read-formula) .move').nth(index).textContent()}`);
   const endImage=await page.locator('#main-cube').evaluate(c=>c.toDataURL());
   assert.notEqual(startImage,endImage,'the selected move must change rendered cube pixels');
  }
  await page.goto('http://cfop.test/');await page.locator('[data-action=open-mode][data-screen=home]').click();await openCase('disconnected_pairs',1);
  const moves=await page.evaluate(()=>CFOP.getPlayer().tokens);assert.equal(moves.length,8);
  await playToken(0);checks.push('first token animates from the starting position');
  await playToken(0);checks.push('tapping the same token replays it');
  await playToken(4);checks.push('middle token including a half-turn animates from its exact prefix state');
  await playToken(7);await playToken(7);checks.push('last token and repeated last token finish at the correct end state');
  await page.evaluate(()=>{const p=CFOP.getPlayer();p.reset();p.play();});await page.waitForTimeout(120);
  await playToken(5);await page.waitForTimeout(850);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),6);assert.equal(await page.evaluate(()=>CFOP.getPlayer().playing),false);
  checks.push('notation selection stops autoplay and does not continue automatically');
  await page.locator('.move').nth(2).click();await page.waitForTimeout(70);await playToken(0);await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>CFOP.getPlayer().position),1);
  checks.push('rapid selection cancels the previous animation without a stale completion');
  const box=await page.locator('#main-cube').boundingBox();await page.mouse.click(box.x+box.width*.8,box.y+box.height*.5);await finished(2);await page.mouse.click(box.x+box.width*.2,box.y+box.height*.5);await finished(1);
  checks.push('touch-zone forward and backward still work after selecting a notation token');
  await openCase('easy_inserts');await page.locator('[data-action="variant"][data-index="1"]').click();await playToken(1);checks.push('alternative algorithms use their own move sequence');
  await action('menu');await page.locator('[data-action="menu-group"][data-group="notation"]').click();await page.locator('[data-action="menu-notation"][data-screen="read-setup"]').click();await page.locator('#read-length').evaluate(e=>{e.value=3;e.dispatchEvent(new Event('input',{bubbles:true}));});await action('start-read');await action('reveal');await playToken(0);checks.push('notation-tap playback also works in read-and-reveal exercises');
  assert.equal(errors.length,0,errors.join('\n'));const report={version:'3.3.0',passed:true,console_errors:errors,checks};
  fs.writeFileSync(path.join(out,'notation-tap-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
