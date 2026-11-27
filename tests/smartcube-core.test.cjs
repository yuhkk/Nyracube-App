const assert=require('node:assert/strict'),Cube=require('../web/cube.js');global.Cube=Cube;const C=require('../web/smartcube-core.js');
const solved=C.fromFacelets('UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB');
assert.equal(C.toFacelets(solved),'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB');assert.equal(C.orientations().length,24);
for(const token of 'URFDLBrludfbMESxyz')for(const suffix of ['',"'",'2']){const t=token+suffix,m=new C.Matcher([t],solved),step=m.current();if(step.rotation){const start={x:0,y:0,z:0,w:1},p=Cube.params(t);assert(C.rotationMatches(start,C.qAxis(p.axis,p.angle),t));assert(!C.rotationMatches(start,C.qAxis((p.axis+1)%3,p.angle),t));m.rotationDone();}else for(const path of step.paths){const n=new C.Matcher([t],solved);for(const move of path)n.move(move);assert(n.finished,t+': '+path);assert.equal(C.signature(C.apply(solved,path)),C.signature(step.target));}assert(step.rotation||step.paths.length>0);}
const identity={x:0,y:0,z:0,w:1};for(const token of ['x',"y'",'z2']){const params=Cube.params(token);assert(!C.rotationMistake(identity,C.qAxis(params.axis,params.angle),token));assert(C.rotationMistake(identity,C.qAxis((params.axis+1)%3,Math.PI/2),token));if(!token.includes('2'))assert(C.rotationMistake(identity,C.qAxis(params.axis,-params.angle),token));}
const m=new C.Matcher(['R2','U'],solved);m.move('R');assert.equal(m.index,0);m.move('F');assert.equal(m.index,0);assert.equal(m.guide(),"F'");m.move("F'");assert.equal(m.wrong.length,0);m.move('R');assert.equal(m.index,1);m.move('U');assert(m.finished);assert.equal(m.errors,1);
for(const reversible of [false,true]){
 const halfTurn=new C.Matcher(['R2'],solved,{reversible});
 assert.equal(halfTurn.pendingTurn(),null);
 halfTurn.move("R'");
 assert.equal(halfTurn.pendingTurn(),"R'");
 halfTurn.move('F');
 assert.equal(halfTurn.pendingTurn(),null);
 halfTurn.move("F'");
 halfTurn.move("R'");
 assert(halfTurn.finished);
}
let a=new C.Matcher(['y','U','M2',"x'",'F2'],solved);for(let iteration=0;iteration<12;iteration++){let actual=C.apply(a.plan.initial,a.plan.normalized[0]);for(const step of a.plan.steps){if(step.rotation)a.rotationDone();else for(const token of step.paths.at(-1)){actual=Cube.turn(actual,token);a.move(token);}}assert(a.finished);assert.equal(C.signature(actual),C.signature(a.plan.steps.at(-1).target));a=new C.Matcher(a.plan.tokens,a.plan.final,{markers:a.plan.markers,reference:a.plan.reference});}
for(const token of ['U',"U'",'D','F',"B'",'R',"L'"]){const mapped=C.mapFaceMove(token,['x2']);assert.equal(C.signature(Cube.turn(Cube.turn(solved,token),'x2')),C.signature(Cube.turn(Cube.turn(solved,'x2'),mapped)));}
global.window={Cube};require('../web/cases.js');require('../web/cfop.js');const P=require('../web/cfop-practice.js');let algorithms=0;
for(const cat of P.categories())for(const c of cat.cases)for(const v of P.variants(P.empty(),c.id)){const matcher=new C.Matcher(v.tokens,c.initial);for(const step of matcher.plan.steps){if(step.rotation)matcher.rotationDone();else for(const token of step.paths[0])matcher.move(token);}assert(matcher.finished,c.id);algorithms++;}
assert.equal(C.timing([{hostTime:100,cubeTimestamp:1000},{hostTime:210,cubeTimestamp:1100}]),100);assert.equal(C.timing([{hostTime:100,cubeTimestamp:1000},{hostTime:300,cubeTimestamp:1000}]),200);assert.equal(C.timing([{hostTime:100,cubeTimestamp:1000}]),null);
const saved=C.sanitize({onboarded:true,owner:true,settings:{rounds:500,length:-1},records:{bad:[{}]}});assert.equal(saved.settings.rounds,50);assert.equal(saved.settings.length,1);assert.deepEqual(saved.records,{});
assert(C.record(saved,['R','U'],{timeMs:500,at:Date.now(),moves:2,errors:0,valid:true}));assert(!C.record(saved,['R','U'],{timeMs:100,at:Date.now(),moves:3,errors:1,valid:false}));assert(C.record(saved,['R','U'],{timeMs:400,at:Date.now(),moves:2,errors:0,valid:true}));assert.deepEqual(C.sanitize(JSON.parse(JSON.stringify(saved))),saved);
console.log('PASS smart core:',algorithms,'CFOP algorithms, all 54 turns, both half-turn directions, slice interleavings, physical facelets, 12 continuous mixed-rotation repeats, correction, timing and backup sanitization.');
