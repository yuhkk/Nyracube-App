/* Render only the soft lighting to Android's density bitmap; retain native vector edges. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({...(process.env.CFOP_TEST_BROWSER?{executablePath:process.env.CFOP_TEST_BROWSER}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 const page=await browser.newPage({viewport:{width:432,height:432},deviceScaleFactor:1});const source=fs.readFileSync(path.join(root,'design/nyracube-app-icon.svg'),'utf8');
 const parts=await page.evaluate(text=>{const svg=new DOMParser().parseFromString(text,'image/svg+xml').documentElement;if(svg.querySelector('parsererror'))throw Error('Invalid icon SVG');const children=[...svg.children],background=children[1],foreground=children.at(-1);if(svg.getAttribute('viewBox')!=='0 0 108 108'||background.tagName!=='path'||foreground.getAttribute('transform')!=='translate(18 18) scale(3)')throw Error('Unexpected icon geometry');const glow=svg.cloneNode(true);glow.children[1].remove();glow.lastElementChild.remove();const launcher=svg.cloneNode(true);launcher.setAttribute('viewBox','18 18 72 72');return {glow:new XMLSerializer().serializeToString(glow),launcher:new XMLSerializer().serializeToString(launcher),foreground:foreground.outerHTML,background:background.outerHTML};},source);
 fs.writeFileSync(path.join(root,'design/nyracube-app-glow.svg'),parts.glow+'\n');fs.writeFileSync(path.join(root,'design/nyracube-app-icon-launcher.svg'),parts.launcher+'\n');
 const frame=(svg,size)=>`<style>html,body{margin:0;width:${size}px;height:${size}px;background:transparent}svg{display:block;width:100%;height:100%}</style>${svg}`;
 const nativeDir=path.join(root,'android/res/drawable-xxxhdpi');fs.mkdirSync(nativeDir,{recursive:true});await page.setContent(frame(parts.glow,432));await page.screenshot({path:path.join(nativeDir,'ic_launcher_glow.png'),omitBackground:true});
 await page.setViewportSize({width:512,height:512});await page.setContent(frame(parts.launcher,512));await page.screenshot({path:path.join(root,'design/nyracube-app-icon.png')});
 // Keep the repository banner's icon in sync with the same visible launcher viewport.
 const bannerPath=path.join(root,'docs/assets/nyracube-banner.svg');let banner=fs.readFileSync(bannerPath,'utf8');const marker='<defs><clipPath id="hero-icon-round">';assert(banner.includes(marker));
 const nested=parts.launcher.replace('<svg ','<svg x="0" y="0" ');
 banner=banner.slice(0,banner.indexOf(marker))+`<defs><clipPath id="hero-icon-round"><rect width="108" height="108" rx="24"/></clipPath></defs><g transform="translate(835 65) scale(2.2)" clip-path="url(#hero-icon-round)">${nested}</g></svg>\n`;fs.writeFileSync(bannerPath,banner);
 console.log('PASS: selected icon exported; transparent 432px / xxxhdpi glow, sharp vector geometry, 72dp launcher preview and matching banner.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
