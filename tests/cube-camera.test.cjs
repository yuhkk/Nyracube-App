const assert=require('node:assert/strict'),Cube=require('../web/cube.js');
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const seam=phi=>1.5*(Math.cos(phi*Math.PI/180)-Math.sin(phi*Math.PI/180));
const source={phi:35,elev:-34},below=Cube.viewOptions(source);
assert.deepEqual(source,{phi:35,elev:-34},'camera preparation must not mutate shared case data');
close(below.phi,49);close(below.elev,-22);assert(seam(below.phi)<0,'approved preview 08 keeps the shared edge slightly left of centre');
assert.equal(Cube.viewOptions(below),below,'reusing a snapshot must not apply the tilt twice');
for(const phi of [-145,-35,35,145]){const view=Cube.viewOptions({phi,elev:-28});assert.equal(Math.floor(view.phi/90),Math.floor(phi/90),'keep the same visible side faces');assert.equal(view.phi,Math.floor(phi/90)*90+49);assert.equal(view.elev,-22);assert.equal(Cube.viewOptions(view).elev,view.elev);}
for(const options of [{},{phi:35,elev:34},{mirror:true,elev:34}]){const view=Cube.viewOptions(options);assert.equal(view.phi,options.phi??(options.mirror?-35:35));assert.equal(view.elev,34);}
global.window={devicePixelRatio:1};
function capture(options){const polygons=[];let vertices=[];const context={clearRect(){},beginPath(){vertices=[];},moveTo(x,y){vertices.push([x,y]);},lineTo(x,y){vertices.push([x,y]);},closePath(){},fill(){polygons.push({vertices,color:this.fillStyle});}};
 const canvas={isConnected:true,width:320,height:320,getBoundingClientRect:()=>({width:320,height:320}),getContext:()=>context};Cube.draw(canvas,Cube.solved(),options);return polygons;}
assert.deepEqual(capture(source),capture(below),'raw thumbnails and prepared player snapshots must render the same camera');
assert.deepEqual(capture({...below,token:'R',progress:.4}),capture({...source,token:'R',progress:.4}),'animation geometry uses the same prepared camera');
const pending=new Map();let serial=0;
global.requestAnimationFrame=cb=>{pending.set(++serial,cb);return serial;};global.cancelAnimationFrame=id=>pending.delete(id);
const frame=t=>{const batch=[...pending.values()];pending.clear();batch.forEach(cb=>cb(t));};
const initial=Cube.solved(),player=new Cube.Player(null,initial,['R'],{phi:35,elev:34});
player.replaceSequence(initial,['U'],{phi:35,elev:-28});const samples=[];
for(const t of [0,50,100,150,200]){frame(t);const options=player.view().options;samples.push([options.phi,options.elev]);assert.deepEqual(capture(options),capture({...options,cameraPrepared:true}),'no discontinuity as the animated camera crosses the equator');}
assert.deepEqual(samples[0],[35,34]);assert.deepEqual(samples.at(-1),[49,-22]);
assert(samples.every((s,i)=>!i||(s[0]>=samples[i-1][0]&&s[1]<=samples[i-1][1])));
const snapshot=player.view();player.replaceSequence(initial,['F'],snapshot.options);frame(300);frame(500);assert.deepEqual([player.options.phi,player.options.elev],[49,-22]);
assert.deepEqual(player.frames[0],initial);assert.deepEqual(player.frames[1],Cube.turn(initial,'F'));player.destroy();
console.log('PASS: approved preview 08 camera (49 / -22), stable visible faces, unchanged top camera, identical thumbnail/snapshot projection, continuous camera tween and unchanged move states.');
