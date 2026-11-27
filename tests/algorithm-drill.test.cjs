const assert = require('node:assert/strict');
const D = require('../web/algorithm-drill.js');
const Cube = require('../web/cube.js');

function attempt(timeMs, valid = true, at = 1) {
  return {timeMs, valid, at, moves: 8, errors: valid ? 0 : 1};
}
const stat = {best: null, rows: [], total: 0};
assert.equal(D.add(attempt(1710), stat), true);
assert.equal(D.add(attempt(1680), stat), true);
assert.equal(D.add(attempt(1440, false), stat), false);
assert.equal(D.add(attempt(1680), stat), false);
assert.equal(stat.best, 1680);
assert.equal(D.summary(stat.rows).median, 1680);
assert.equal(D.summary(stat.rows).tps, 8000 / 1680);
for (let i = 0; i < 110; i++) D.add(attempt(1900 + i, true, i + 2), stat);
const restored = D.sanitizeStats(JSON.parse(JSON.stringify({oll_sune: stat}))).oll_sune;
assert.equal(restored.best, 1680);
assert.equal(restored.total, 114);
assert.equal(restored.rows.length, 100);
assert.equal(D.summary(restored.rows).median, 1959.5);

const options = D.options({automatic: 'turn', top: 'white', fade: true, order: 'ordered', streak: 4});
assert.deepEqual(options, {automatic: 'turn', top: 'white', fade: true, order: 'ordered', streak: 4});
const sets = D.sanitize({sets: [{name: 'Sune', ids: ['a', 'z', 'a', 'b'], options}]}, ['a', 'b']);
assert.deepEqual(sets.sets[0], {name: 'Sune', ids: ['a', 'b'], options});
const a = {id:'a', r:{attempts:[{rating:'fail'}]}}, b = {id:'b'}, c = {id:'c'};
const ids = rows => rows.map(r => r.id);
assert.deepEqual(ids(D.ordered([a,b],4,'ordered')), ['a','b','a','b']);
assert.deepEqual(ids(D.ordered([a,b,c],3,'random',()=>0)), ['a','b','c']);
assert(D.ordered([a,b,c],4,'adaptive',()=>0).filter(r=>r.id==='a').length===2);
for(const [top,right,up] of [['yellow','O','Y'],['white','R','W']]){
  const s=D.holding(Cube.solved(),top);
  const center=(x,y,z)=>s.find(st=>st[0]===x&&st[1]===y&&st[2]===z)[6];
  assert.equal(center(0,0,1),'V'); assert.equal(center(1,0,0),right); assert.equal(center(0,1,0),up);
}
console.log('PASS: case records survive 100 newer attempts and backup, clean median and TPS, set order, turn-to-continue, adaptive repeats and both green-front frames.');
