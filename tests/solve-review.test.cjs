const assert = require('node:assert/strict');
global.window = {Cube: require('../web/cube.js')};
require('../web/cases.js');
require('../web/cfop.js');
const practice = require('../web/cfop-practice.js');
const core = require('../web/smartcube-core.js');
const metrics = require('../web/smartcube-metrics.js');
require('../web/solve-review.js');
const review = window.SolveReview;
const normals = {U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
let count=0;
for (const group of practice.categories().filter(g => g.phase === 'oll')) {
  for (const c of group.cases) {
    for (const rotation of core.orientations()) {
      const state = core.apply(practice.representative(c),rotation);
      const cross = Object.keys(normals).find(f => state.some(s => s[6] === 'W' && normals[f].every((v,i) => s[i] === v)));
      assert.equal(review.recognizeOLL(state,cross),c.id);
      count++;
    }
  }
}
assert.equal(review.recognizeOLL(metrics.physical,'U'),null);
for (const face of Object.keys(normals)) {
  assert.equal(new metrics.Solve(metrics.physical,{crossFace:face}).face,face);
}
const turns = ['D','R',"D'","R'",'L','D',"L'"];
const initial = core.apply(metrics.physical,turns.slice().reverse().map(core.inverse));
const attempt = new metrics.Solve(initial);
let state = initial;
turns.forEach((move,i) => {
  state = window.Cube.turn(state,move);
  attempt.add({move,hostTime:i*100},state);
});
const stored=attempt.finish(600);
const {splits}=review.analyze(stored);
assert.equal(splits.length,4);
assert.equal(splits.reduce((a,b) => a+b,0),stored.phases[1].timeMs);
assert(stored.phases[1].timeMs>0);
console.log('PASS',count,'orientation/case combinations, OLL skip and reconstructed F2L splits.');
