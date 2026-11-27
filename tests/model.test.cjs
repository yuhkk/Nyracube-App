const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Cube=require('../web/cube.js');
const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'cube_fixtures.json'),'utf8'));
global.window={};require('../web/cases.js');const data=window.CFOP_DATA;
function canonical(s){return s.map(st=>st.join(',')).sort();}
let count=0;
for(const fixture of fixtures){const c=data.flatMap(x=>x.cases).find(c=>c.id===fixture.id);const tokens=c.algs[fixture.variant];const frames=Cube.states(c.initial,tokens);assert.equal(frames.length,fixture.states.length);
 for(let i=0;i<frames.length;i++){assert.deepEqual(canonical(frames[i]),canonical(fixture.states[i]),`${c.id} variant ${fixture.variant}, step ${i}`);count++;}
 let reversed=frames.at(-1);for(const token of tokens.slice().reverse()){reversed=Cube.turn(reversed,token.endsWith("'")?token.slice(0,-1):token+"'");}assert.deepEqual(canonical(reversed),canonical(c.initial));
}
for(const face of ['R','L','U','D','F','B','d','y']){let s=Cube.solved();for(let i=0;i<4;i++)s=Cube.turn(s,face);assert.deepEqual(canonical(s),canonical(Cube.solved()));assert.deepEqual(canonical(Cube.turn(Cube.solved(),face+'2')),canonical(Cube.turn(Cube.solved(),face+"2'")));}
console.log(`PASS: ${fixtures.length} algorithms, ${count} independently exported cube states, inverse playback, quarter-turn identity and half-turn directions.`);
