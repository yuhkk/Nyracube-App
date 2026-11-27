const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Cube=require('../web/cube.js');global.window={Cube};require('../web/cases.js');require('../web/cfop.js');require('../web/course.js');const C=window.CFOP_COURSE,L=window.CFOP_LIBRARY,fixture=require('./course-independent-fixtures.json'),solved=Cube.solved();
const key=s=>s.map(t=>t.join()).sort().join('|'),norm=t=>t.slice(3,6).join(),count=t=>Math.abs(t[0])+Math.abs(t[1])+Math.abs(t[2]);
const centers=s=>new Map(s.filter(t=>count(t)===1).map(t=>[norm(t),t[6]]));
const correct=(s,t)=>centers(s).get(norm(t))===t[6];
const crossCount=s=>s.filter(t=>t[6]==='W'&&count(t)===2&&t[1]===-1&&t[4]===-1).filter(t=>s.filter(u=>u!==t&&u.slice(0,3).join()===t.slice(0,3).join()).every(u=>correct(s,u))).length;
const pairCount=s=>[-1,1].flatMap(x=>[-1,1].map(z=>s.filter(t=>t[0]===x&&t[2]===z&&t[1]<1).every(t=>correct(s,t)))).filter(Boolean).length;
assert.deepEqual(C.chapters.map(c=>c.id),['cross','f2l','oll','pll']);assert.equal(C.lessons.length,37);assert.equal(new Set(C.lessons.map(l=>l.id)).size,37);assert.equal(crossCount(C.initial),0);assert.equal(pairCount(C.initial),0);
let previous=C.initial,offset=0,independentChecks=0;assert.deepEqual(C.solution,fixture.solution);assert.deepEqual(C.scramble,fixture.scramble);
const stickers=(s,c)=>s.filter(t=>t.slice(0,3).join()===c.join()),colors=s=>s.map(t=>t[6]).sort().join();
const names=Object.fromEntries(Object.entries(fixture.positions).map(([orbit,cs])=>[orbit,cs.map(c=>colors(stickers(solved,c)))]));
const fullFrames=Cube.states(C.initial,C.solution);assert.equal(fullFrames.length,65);
for(let f=0;f<fullFrames.length;f++)for(const [orbit,coords] of Object.entries(fixture.positions)){
 const actual=coords.map(c=>names[orbit].indexOf(colors(stickers(fullFrames[f],c))));assert.deepEqual(actual,fixture.frames[f][orbit].pieces,`independent pieces ${f} ${orbit}`);independentChecks+=actual.length;
}
for(const l of C.lessons){
 assert.equal(key(l.fullInitial),key(previous),l.id+' continuity');assert.equal(key(L.apply(l.fullInitial,l.tokens)),key(l.fullEnd));assert.equal(l.initial.length,54);assert.equal(l.end.length,54);
 l.initial.forEach((t,i)=>{assert.deepEqual(t.slice(0,6),l.fullInitial[i].slice(0,6));assert(t[6]==='G'||t[6]===l.fullInitial[i][6]);});
 offset+=l.tokens.length;const independent=fixture.frames[offset];
 if(l.checkpoint?.startsWith('cross-'))assert.equal(crossCount(l.fullEnd),Number(l.checkpoint.slice(6)),l.id);
 if(l.checkpoint?.startsWith('pair-')){assert.equal(pairCount(l.fullEnd),Number(l.checkpoint.slice(5)),l.id);assert.equal(crossCount(l.fullEnd),4);}
 if(l.checkpoint==='paired'){
  const ids=solved.map((t,i)=>t[0]===1&&t[2]===1&&t[1]<1?i:-1).filter(i=>i>=0),green=ids.map(i=>l.fullEnd[i]).filter(t=>t[6]==='V'),orange=ids.map(i=>l.fullEnd[i]).filter(t=>t[6]==='O');
  assert.equal(green.length,2);assert(green.every(t=>t[4]===1));assert.equal(norm(orange[0]),norm(orange[1]));assert.equal(green[0].slice(0,3).reduce((n,v,i)=>n+Math.abs(v-green[1][i]),0),1);
 }
 if(['f2l','oll-edges','oll','pll-corners','solved'].includes(l.checkpoint)){
  assert.equal(pairCount(l.fullEnd),4);assert.equal(crossCount(l.fullEnd),4);
  for(const orbit of ['EDGES','CORNERS'])fixture.positions[orbit].forEach((pos,i)=>{if(pos[1]<1){assert.equal(independent[orbit].pieces[i],i,l.id);assert.equal(independent[orbit].orientation[i],0,l.id);}});
 }
 if(l.checkpoint==='oll-edges'){
  assert.equal(l.fullEnd.filter(t=>t[6]==='Y'&&t[4]===1&&count(t)===2).length,4);
  fixture.positions.EDGES.forEach((pos,i)=>{if(pos[1]===1)assert.equal(independent.EDGES.orientation[i],0);});
 }
 if(['oll','pll-corners','solved'].includes(l.checkpoint)){assert.equal(l.fullEnd.filter(t=>t[6]==='Y'&&t[4]===1).length,9);for(const orbit of ['EDGES','CORNERS'])assert(independent[orbit].orientation.every(x=>x===0));}
 if(l.checkpoint==='pll-corners')assert(independent.CORNERS.pieces.every((v,i)=>v===i));
 if(l.checkpoint==='solved'){assert.equal(key(l.fullEnd),key(solved));for(const orbit of ['EDGES','CORNERS','CENTERS'])assert(independent[orbit].pieces.every((v,i)=>v===i));}
 previous=l.fullEnd;
}
assert.equal(key(previous),key(solved));assert.equal(offset,64);assert.equal(C.chapters.map(ch=>ch.lessons.flatMap(l=>l.tokens)).flat().join(),C.solution.join());
const report={version:'3.3.0',passed:true,chapters:4,lessons:37,solution_moves:64,independent_frames:65,independent_cubie_placements:independentChecks,engine:fixture.engine,continuous_full_solve:true,all_cross_f2l_oll_pll_milestones:true,explanation_pair_geometry:true,display_masks_only_hide_colors:true};const out=path.resolve(__dirname,'../../../work/course_update');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'course-model.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
