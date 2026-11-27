const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/nyracube_380'),web=path.join(__dirname,'../web');
const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/tutorial-videos.json'))).sections;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const ctx=await browser.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{if(!localStorage.getItem('cfop.trainer.v1'))localStorage.setItem('cfop.trainer.v1',JSON.stringify({aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true,hideHelp:true,practiced:{'easy_inserts-1':true},speed:2000,theme:'glass'}));window.__videos=[];window.AndroidBridge={setKeepAwake(){},setAppearance(){},stopFeedback(){},openTutorialVideo(id){__videos.push(id);return true}}});
  const external=[],errors=[];
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='cfop.test'){external.push(u.href);return r.abort();}const name=u.pathname==='/'?'index.html':u.pathname.slice(1);return r.fulfill({contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',headers:{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'"},body:fs.readFileSync(path.join(web,name))})});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  const click=(action,sel='')=>p.locator(`[data-action="${action}"]${sel}`).first().click();
  const enter=async()=>{await p.goto('http://cfop.test');await click('open-mode','[data-screen=home]');await p.locator('main .course-entry').click();};
  await enter();assert.equal(await p.evaluate(()=>CFOP.getRoute().screen),'course');
  assert.deepEqual(await p.locator('.learning-section').evaluateAll(es=>es.map(e=>e.dataset.id)),['cross','f2l','oll','pll','tips']);
  assert.equal(await p.locator('.interactive-entry').innerText(),'Erkläre es mir interaktiv am Würfel');
  assert(await p.locator('.learning-sections').evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('.interactive-entry'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  await p.screenshot({path:path.join(out,'learning-menu.png'),fullPage:true,animations:'disabled'});
  for(const section of catalog){
   await click('course-videos',`[data-id=${section.id}]`);
   assert.equal(await p.locator('.tutorial-video').count(),2);assert.deepEqual(await p.locator('.tutorial-language').allTextContents(),section.videos.map(v=>v.label));
   for(const video of section.videos){const card=p.locator(`[data-action=tutorial-video][data-id="${video.id}"]`);assert((await card.innerText()).includes(video.title));assert((await card.innerText()).includes(video.author));await card.click();assert.equal(await p.evaluate(()=>CFOP.getRoute().id),section.id);}
   assert.equal(await p.locator('iframe,a[target]').count(),0);
   await click('settings-page');await click('back');assert.equal(await p.evaluate(()=>CFOP.getRoute().id),section.id);
   if(section.id==='cross')await p.screenshot({path:path.join(out,'cross-videos.png'),fullPage:true,animations:'disabled'});
   await click('back');assert.equal(await p.evaluate(()=>CFOP.getRoute().screen),'course');
  }
  assert.deepEqual(await p.evaluate(()=>__videos),catalog.flatMap(s=>s.videos.map(v=>v.id)));
  await click('course-interactive');assert.equal(await p.locator('.course-video-tip').count(),1);assert.equal(await p.locator('#course-video-tip-title').innerText(),'Es wird empfohlen, zuerst die Videos zu schauen.');
  await p.screenshot({path:path.join(out,'interactive-hint.png'),fullPage:true,animations:'disabled'});
  await click('course-tip-videos');assert.equal(await p.evaluate(()=>CFOP.getRoute().screen),'course');assert.equal(await p.evaluate(()=>CFOP.getStore().courseVideoTipSeen),true);
  await click('course-interactive');assert.equal(await p.locator('.course-video-tip').count(),0);assert.equal(await p.locator('.course-chapter').count(),4);assert.equal(await p.evaluate(()=>CFOP_COURSE.lessons.length),37);
  await enter();await click('course-interactive');assert.equal(await p.locator('.course-video-tip').count(),0);assert.equal(await p.evaluate(()=>CFOP.getStore().practiced['easy_inserts-1']),true);
  for(const dismiss of ['course-tip-dismiss','back']){await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('cfop.trainer.v1'));s.courseVideoTipSeen=false;localStorage.setItem('cfop.trainer.v1',JSON.stringify(s))});await enter();await click('course-interactive');if(dismiss==='back')await p.evaluate(()=>CFOP.back());else await click(dismiss);assert.equal(await p.locator('.course-video-tip').count(),0);assert.equal(await p.evaluate(()=>CFOP.getStore().courseVideoTipSeen),true);assert.equal(await p.evaluate(()=>CFOP.getRoute().screen),'course-interactive');}
  await click('back');
  await click('settings-page');await click('font-size','[data-size=large]');await click('theme','[data-theme=black]');await click('back');
  for(const [width,height] of [[320,640],[360,740],[412,915],[915,412]]){await p.setViewportSize({width,height});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await click('course-videos','[data-id=f2l]');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await click('back');}
  // Production Android path opens the full category with both inline players,
  // without an extra video-card click or changing the underlying learning menu.
  await p.evaluate(()=>{window.__sections=[];AndroidBridge.openTutorialSection=(id,font)=>{__sections.push({id,font});return true};});
  for(const id of ['cross','f2l','oll','pll','tips']){await click('course-videos',`[data-id=${id}]`);assert.equal(await p.evaluate(()=>CFOP.getRoute().screen),'course');}
  assert.deepEqual(await p.evaluate(()=>__sections.map(s=>s.id)),['cross','f2l','oll','pll','tips']);assert.equal(await p.evaluate(()=>__sections.every(s=>s.font==='large')),true);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);const report={version:'3.8.0',passed:true,sections:5,videos:10,checks:['all five categories open their inline players directly through the native section bridge; no extra card tap','menu ordering; interactive course preserves all 37 lessons','once-only recommendation: dismiss, back, videos and restart','offline main UI makes no external requests','existing progress retained; 320px, landscape and large text fit'],external,errors};fs.writeFileSync(path.join(out,'tutorial-ui.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
