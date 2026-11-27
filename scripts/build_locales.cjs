/* Generate English assets from the shared German sources; never translate user data or move tokens. */
const fs=require('node:fs'),path=require('node:path'),acorn=require('../vendor-source/build-tools/acorn.cjs');
const root=path.resolve(__dirname,'..'),web=path.join(root,'web'),out=path.join(web,'en');fs.mkdirSync(out,{recursive:true});
const dictionary=JSON.parse(fs.readFileSync(path.join(root,'locales/en.json'),'utf8'));
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const keys=Object.keys(dictionary).sort((a,b)=>b.length-a.length);
const pattern=new RegExp('(?<![\\p{L}])(?:'+keys.map(escape).join('|')+')(?![\\p{L}])','gu');
const translate=s=>s.replace(pattern,v=>dictionary[v]);
const files=['app.js','cases.js','cfop.js','course.js','cube.js','timer-core.js','timer-clock.js','timer-store.js','timer-ui.js','video-bookmarks.js','cfop-practice.js','cfop-practice-ui.js'];
let changed=0;const missing=[];
for(const file of files){const source=fs.readFileSync(path.join(web,file),'utf8'),ast=acorn.parse(source,{ecmaVersion:'latest',locations:true}),edits=[];
 function walk(n){if(n.type==='Literal'&&typeof n.value==='string'||n.type==='TemplateElement'){const value=n.type==='Literal'?n.value:n.value.cooked;if(value!==null){let en=translate(value);if(en!==value){let text=JSON.stringify(en);if(n.type==='TemplateElement')text=text.slice(1,-1).replace(/`/g,'\\`').replace(/\$\{/g,'\\${');edits.push({start:n.start,end:n.end,text});changed++;}if(/[äöüÄÖÜß]|\b(?:die|der|das|ein|eine|einen|einer|einem|eines|beide|teile|steckt|ausrichten|soll|wie|mit|hier|wenn|den|dem|kann|mehr|wieder|nur|erst|danach|schon|zeigt|nach|oben|unten|zum|beim|ist|wird|bleibt|bitte|deine|dein|nicht|noch|sind|falsch|richtige|zwei|drei|gelbe|weiße|roten|linken|rechten)\b/i.test(en))missing.push({file,line:n.loc.start.line,source:value,translated:en});}}
 for(const [k,v]of Object.entries(n)){if(k==='loc')continue;if(Array.isArray(v))v.forEach(x=>{if(x?.type)walk(x)});else if(v?.type)walk(v)}}walk(ast);
 let english=source;for(const e of edits.sort((a,b)=>b.start-a.start))english=english.slice(0,e.start)+e.text+english.slice(e.end);
 english=english.replaceAll("'de-DE'","'en-GB'").replaceAll('"de-DE"','"en-GB"');
 if(file==='app.js'){english=english.replace(".replace('.',',')",".replace('.', '.')");english=english.replace("prime?\"counter\":'im'","prime?\"counter\":''").replace("prime?\"counter\":\"im\"","prime?\"counter\":''");}
 if(file==='timer-core.js')english=english.replace("precision?','+frac","precision?'.'+frac");
 acorn.parse(english,{ecmaVersion:'latest'});fs.writeFileSync(path.join(out,file),english);
}
const catalog=JSON.parse(fs.readFileSync(path.join(root,'content/tutorial-videos.json'),'utf8'));
function translatedContent(value){if(typeof value==='string')return value.startsWith('<svg ')?value:translate(value);if(Array.isArray(value))return value.map(translatedContent);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,translatedContent(v)]));return value;}
const videos=catalog.sections.map(section=>({...section,title:translate(section.title),subtitle:translate(section.subtitle),lesson:translatedContent(section.lesson),videos:section.videos.map(video=>({...video,label:translate(video.label)}))}));
fs.writeFileSync(path.join(out,'videos.js'),'window.CFOP_GUIDE='+JSON.stringify(translatedContent(catalog.guide))+';\nwindow.CFOP_VIDEOS='+JSON.stringify(videos)+';\n');fs.writeFileSync(path.join(out,'tutorial-sections.json'),JSON.stringify(videos));

fs.writeFileSync(path.join(out,'video-player.html'),translate(fs.readFileSync(path.join(web,'video-player.html'),'utf8')).replace('<html lang="de">','<html lang="en">').replace("hl:'de'","hl:'en'"));
console.log(JSON.stringify({generated:files.length+3,translatedLiterals:changed,remainingGerman:missing.length}));
if(process.env.NYRA_REPORT_MISSING)console.log(JSON.stringify(missing,null,2));
