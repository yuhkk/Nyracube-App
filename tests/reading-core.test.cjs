const assert=require('node:assert/strict'),R=require('../web/reading-core.js'),Cube=require('../web/cube.js');
const canonical=s=>s.map(x=>x.join(',')).sort().join('|'),apply=(s,a)=>a.reduce((s,t)=>Cube.turn(s,t),s),solved=canonical(Cube.solved());
assert.deepEqual(R.config({}),{length:1,count:10});assert.deepEqual(R.config({readMode:'trigger'}),{length:3,count:10});assert.deepEqual(R.config({readMode:'sequence'}),{length:3,count:10});assert.deepEqual(R.config({readLength:99,readCount:-4}),{length:20,count:1});assert.deepEqual(R.config({readLength:2.7,readCount:49.8}),{length:3,count:50});
assert.deepEqual(R.inverse(['R','U',"F'",'x2']),['x2','F',"U'","R'"]);
const pool='R U F L D B r u f l d b M E S x y z'.split(' ').flatMap(x=>[x,x+"'",x+'2']);
for(const t of pool)assert.equal(canonical(apply(Cube.solved(),[t,...R.inverse([t])])),solved,t);
let seed=410;const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
for(let n=1;n<=20;n++)for(let trial=0;trial<30;trial++){const a=R.generate(n,pool,rng);assert.equal(a.length,n);assert(a.every((t,i)=>!i||t[0]!==a[i-1][0]));assert.equal(canonical(apply(Cube.solved(),a.concat(R.inverse(a)))),solved);}
assert.throws(()=>R.generate(2,[]));console.log('PASS: read settings migration/bounds, all 54 inverse moves and 600 exact return paths across 1–20 moves.');
