const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'work/app_qa');
const executable=process.env.CFOP_TEST_BROWSER||path.join(root,'work/browser/chrome-headless-shell-linux64/chrome-headless-shell');
(async()=>{
 const browser=await chromium.launch({executablePath:executable,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{if(!localStorage.getItem('cfop.trainer.v1'))localStorage.setItem('cfop.trainer.v1',JSON.stringify({aboutSeen:true,cfopIntroSeen:true,timerHelpSeen:true,hideHelp:true,cubeSize:100,showControls:true,speed:700}));});
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());if(url.hostname!=='cfop.test')return route.abort();
   const name=url.pathname==='/'?'index.html':url.pathname.slice(1),file=path.join(__dirname,'../web',name);
   await route.fulfill({status:200,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html',body:fs.readFileSync(file)});
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const action=a=>page.locator(`[data-action="${a}"]`).first().click();
  const settle=()=>page.waitForTimeout(120);
  const shot=async name=>{await settle();await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});};
  const getMetrics=()=>page.evaluate(()=>{
   const c=document.querySelector('#main-cube'),r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let x1=c.width,y1=c.height,x2=-1,y2=-1;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);}
   const dock=document.querySelector('.player-dock').getBoundingClientRect(),ratio=c.width/r.width;
   return {paintedWidth:(x2-x1+1)/ratio,paintedHeight:(y2-y1+1)/ratio,canvasHeight:r.height,dockBottom:dock.bottom,viewportHeight:innerHeight,scrollHeight:document.documentElement.scrollHeight,
    margins:[x1/ratio,y1/ratio,(c.width-1-x2)/ratio,(c.height-1-y2)/ratio]};
  });
  async function pinned(){await settle();const m=await getMetrics();assert(Math.abs(m.dockBottom-m.viewportHeight)<1.5,JSON.stringify(m));assert(m.scrollHeight<=m.viewportHeight+1,JSON.stringify(m));return m;}
  const settings=()=>action('settings-page');
  const pref=key=>page.locator(`[data-action="preference"][data-pref="${key}"]`).click();
  await page.goto('http://cfop.test/');await page.locator('[data-action=open-mode][data-screen=home]').click();await page.locator('[data-action=phase][data-id=f2l]').click();await page.locator('[data-action="category"][data-id="disconnected_pairs"]').click();await page.locator('.case-card').nth(1).click();
  assert.equal(await page.locator('.cube-hint').count(),0);
  const all=await pinned();await shot('21_layout_all');
  await settings();await pref('showNotation');await action('back');const onlyControls=await pinned();await shot('22_layout_controls');
  assert(onlyControls.paintedWidth>all.paintedWidth+2,JSON.stringify({all,onlyControls}));
  await settings();await pref('showControls');await action('back');const none=await pinned();await shot('23_layout_minimal');
  assert(none.paintedWidth>onlyControls.paintedWidth+2,JSON.stringify({onlyControls,none}));
  await settings();await pref('showNotation');await action('back');const onlyNotation=await pinned();await shot('24_layout_notation');
  assert(onlyNotation.paintedWidth>all.paintedWidth+2);assert(onlyNotation.paintedWidth<none.paintedWidth);
  await settings();await pref('showControls');
  await page.locator('#cube-size').evaluate(el=>{el.value='70';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#cube-size-output').textContent(),'70 %');await action('back');const small=await pinned();
  await settings();await page.locator('#cube-size').evaluate(el=>{el.value='130';el.dispatchEvent(new Event('input',{bubbles:true}));});await shot('25_cube_size_setting');
  await action('back');const large=await pinned();assert(large.paintedWidth>small.paintedWidth*1.3);
  const clipped=[];
  for(const token of ['R','L','U','D','F','B','y','d','R2','F2'])for(const position of [0,.25,.5,.75,1]){
   await page.evaluate(({token,position})=>{const p=CFOP.getPlayer();p.pause();p.tokens=[token];p.frames=Cube.states(Cube.solved(),[token]);p.position=position;p.draw();},{token,position});
   const m=await getMetrics();if(m.margins.some(x=>x<1))clipped.push({token,position,m});
  }
  assert.equal(clipped.length,0,JSON.stringify(clipped));
  await page.reload();await page.locator('[data-action=open-mode][data-screen=home]').click();assert.equal(await page.evaluate(()=>CFOP.getStore().cubeSize),130);
  const alignments=[];
  for(const width of [320,360,412,800,1024]){
   await page.setViewportSize({width,height:800});await settings();
   const info=await page.evaluate(()=>{
    const h=document.querySelector('.topbar'),r=h.getBoundingClientRect(),before=getComputedStyle(h,'::before'),w=parseFloat(before.width);
    const centers=[...h.querySelectorAll('.icon-btn')].map(button=>{const r=button.getBoundingClientRect(),s=button.querySelector('svg'),b=s.getBBox(),p=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(s.getScreenCTM());return {dx:p.x-(r.x+r.width/2),dy:p.y-(r.y+r.height/2)};});
    return {width:innerWidth,height:r.height,backgroundLeft:r.x+(r.width-w)/2,backgroundWidth:w,centers};
   });
   assert(Math.abs(info.backgroundLeft)<.2&&Math.abs(info.backgroundWidth-width)<.2,JSON.stringify(info));
   assert(info.height<=60);assert(info.centers.every(c=>Math.abs(c.dx)<.15&&Math.abs(c.dy)<.15),JSON.stringify(info));alignments.push(info);
   await action('back');
   await action('menu');await page.locator('[data-action="menu-phase"][data-id="f2l"]').click();await page.locator('[data-action="category"][data-id="disconnected_pairs"]').last().click();await page.locator('.case-card').nth(1).click();
   await pinned();
  }
  await page.setViewportSize({width:412,height:915});await settings();await page.locator('#cube-size').evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}));});await action('back');
  await page.locator('.playback-options summary').click();await pinned();await shot('26_expanded_bottom');
  await page.setViewportSize({width:800,height:450});await pinned();
  assert.equal(errors.length,0,errors.join('\n'));
  const report={version:'3.4.0',passed:true,checks:['header glyph and button centers coincide','edge-to-edge header backgrounds at 320/360/412/800/1024px','compact 56/60px header','all four notation/control combinations remain bottom-docked','cube grows as elements are hidden','70–130 percent cube slider changes painted geometry and persists','50 sampled rotation poses stay unclipped at maximum size','bottom dock stays inside short and expanded viewports','permanent gesture hint removed'],metrics:{all,onlyControls,none,onlyNotation,small,large},alignments};
  fs.writeFileSync(path.join(out,'layout-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
