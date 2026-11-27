const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Cube=require('../web/cube.js');global.window={Cube};require('../web/cases.js');require('../web/cfop.js');
const lib=window.CFOP_LIBRARY,cases=lib.categories.flatMap(c=>c.cases),solved=Cube.solved();
const canonical=s=>s.map(x=>x.join(',')).sort().join('|');
const coords=s=>s.slice(0,6).join(',');const goal=new Map(solved.map(s=>[coords(s),s[6]]));
const yellowKey=s=>s.filter(x=>x[6]==='Y').map(coords).sort().join('|');
const up=(s,type)=>s.filter(x=>x[6]==='Y'&&x[4]===1&&Math.abs(x[0])+Math.abs(x[1])+Math.abs(x[2])===type).length;
const f2l=s=>s.filter(x=>x[1]<1).every(x=>goal.get(coords(x))===x[6]);
const corners=s=>s.filter(x=>Math.abs(x[0])+Math.abs(x[1])+Math.abs(x[2])===3).every(x=>goal.get(coords(x))===x[6]);
const apply=lib.apply,U=(s,n)=>n?apply(s,['U','U2',"U'"][n-1].split(' ')):s;
const find=id=>cases.find(c=>c.id===id);
assert.deepEqual(lib.phases.map(p=>[p.id,p.categories.flatMap(c=>c.cases).length]),[['cross',7],['f2l',41],['oll',10],['pll',6]]);
assert.equal(new Set(cases.map(c=>c.id)).size,64);assert.equal(lib.categories.length,12);
const refs=JSON.parse(fs.readFileSync(path.join(__dirname,'cfop-reference-algs.json')));
for(const {id,tokens} of refs.algorithms)assert.deepEqual(find(id).algs[0],tokens,`${id} primary algorithm`);
for(const face of 'R L U D F B r l u d f b M E S x y z'.split(' ')){
 let s=solved;for(let i=0;i<4;i++)s=Cube.turn(s,face);assert.equal(canonical(s),canonical(solved));
 assert.equal(canonical(Cube.turn(solved,face+'2')),canonical(Cube.turn(solved,face+"2'")));
 assert.equal(canonical(apply(solved,[face,face+"'"])),canonical(solved));
}
for(const [wide,seq] of Object.entries({r:"R M'",l:'L M',u:"U E'",d:'D E',f:'F S',b:"B S'",x:"R M' L'",y:"U E' D'",z:"F S B'"}))assert.equal(canonical(Cube.turn(solved,wide)),canonical(apply(solved,seq.split(' '))),wide);
for(const face of 'R L U D F B'.split(' '))for(const suffix of ['',"'",'2'])assert.equal(canonical(Cube.turn(solved,face+'w'+suffix)),canonical(Cube.turn(solved,face.toLowerCase()+suffix)));
for(const c of cases.filter(c=>c.phase)){
 const kind=c.phase==='cross'?'cross':lib.categories.find(cat=>cat.cases.includes(c)).id;
 assert.equal(canonical(apply(c.initial,c.algs[0])),canonical(lib.target(kind)),c.id+' masked goal');
 assert.equal(canonical(apply(c.fullInitial,c.algs[0])),canonical(solved),c.id+' exact solved goal');
 if(c.phase!=='cross')assert(f2l(c.fullInitial),c.id+' preserves F2L');
 if(c.phase==='pll')assert.equal(up(c.fullInitial,2)+up(c.fullInitial,3),8,c.id+' oriented last layer');
 if(kind==='oll_corners')assert.equal(up(c.fullInitial,2),4,c.id+' yellow cross remains oriented');
}
const edges=cases.filter(c=>c.id.startsWith('oll_')&&['oll_line','oll_lshape','oll_dot'].includes(c.id));
const co=lib.categories.find(c=>c.id==='oll_corners').cases,pc=lib.categories.find(c=>c.id==='pll_corners').cases,pe=lib.categories.find(c=>c.id==='pll_edges').cases;
function closure(generators,key){const states=[solved],seen=new Set([key(solved)]);for(let i=0;i<states.length;i++)for(const alg of generators){const s=apply(states[i],alg),k=key(s);if(!seen.has(k)){assert(f2l(s));seen.add(k);states.push(s);}}return states;}
const oriented=closure([['U'],...edges.map(c=>c.algs[0]),...co.map(c=>c.algs[0])],yellowKey);
assert.equal(oriented.length,216,'all reachable last-layer orientation patterns');
for(const initial of oriented){
 let s=initial;if(up(s,2)!==4){let found;for(let u=0;u<4&&!found;u++)for(const c of edges){const n=apply(U(s,u),c.algs[0]);if(up(n,2)===4){found=n;break;}}assert(found,'2-look OLL edge coverage');s=found;}
 if(up(s,3)!==4){let found;for(let u=0;u<4&&!found;u++)for(const c of co){const n=apply(U(s,u),c.algs[0]);if(up(n,2)+up(n,3)===8){found=n;break;}}assert(found,'2-look OLL corner coverage');s=found;}
 assert(f2l(s));assert.equal(up(s,2)+up(s,3),8);
}
const permuted=closure([['U'],...pc.map(c=>c.algs[0]),...pe.map(c=>c.algs[0])],canonical);
assert.equal(permuted.length,288,'all reachable oriented last-layer permutations');
for(const initial of permuted){
 let s;for(let pre=0;pre<4&&!s;pre++)for(const alg of [[],...pc.map(c=>c.algs[0])]){const t=apply(U(initial,pre),alg);for(let post=0;post<4;post++){const n=U(t,post);if(corners(n)){s=n;break;}}if(s)break;}
 assert(s,'2-look PLL corner coverage');let done=canonical(s)===canonical(solved);
 for(let pre=0;pre<4&&!done;pre++)for(const c of pe){const t=apply(U(s,pre),c.algs[0]);for(let post=0;post<4;post++){if(canonical(U(t,post))===canonical(solved)){done=true;break;}}if(done)break;}
 assert(done,'2-look PLL edge coverage');
}
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'cfop-independent-fixtures.json')));
const normals={U:'0,1,0',D:'0,-1,0',R:'1,0,0',L:'-1,0,0',F:'0,0,1',B:'0,0,-1'};
for(const [token,centers] of Object.entries(fixture.centerColors)){
 const state=Cube.turn(solved,token);for(const [face,color] of Object.entries(centers))assert.equal(state.find(s=>Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2])===1&&s.slice(3,6).join(',')===normals[face])[6],color,token+' center at '+face);
}
for(const [id,item] of Object.entries(fixture.cases)){
 const s=find(id).fullInitial;assert(item.f2lSolved,id);assert.equal(up(s,2),item.orientedEdges,id+' independent edge orientation');assert.equal(up(s,3),item.orientedCorners,id+' independent corner orientation');
}
const report={version:'3.3.0',passed:true,cases:64,algorithms:66,reference_algorithms:16,independent_engine:fixture.engine,independent_move_tokens:Object.keys(fixture.centerColors).length,oll_orientation_patterns:oriented.length,pll_permutation_patterns:permuted.length};
const out=path.resolve(__dirname,'../../../work/app_qa');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'cfop-model-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
