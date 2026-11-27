const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
let now=0,id=0,frames=new Map(),timers=new Map();
global.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};global.cancelAnimationFrame=i=>frames.delete(i);
global.setTimeout=(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id;};global.clearTimeout=i=>timers.delete(i);
const Cube=require('../web/cube.js'),checks=[];
function tick(time){now=time;const first=frames.entries().next().value;assert(first,'expected an animation frame');frames.delete(first[0]);first[1](time);}
function lesson(speed=700){frames.clear();timers.clear();now=0;const events=[];const p=new Cube.Player({isConnected:false},Cube.solved(),['R','U',"R'"],{speed,loop:false,motion:e=>events.push({kind:e.kind,time:now,duration:e.duration}),motionStop:()=>events.push({kind:'stop',time:now})});return {p,events};}
for(const speed of [250,700,3000]){
 const {p,events}=lesson(speed);p.go(1,true);assert.equal(events.length,0,'sound must wait for the first rendered frame');tick(100);assert.equal(events[0].duration,speed*.72);const duration=events[0].duration;tick(100+duration/2);assert(Math.abs(p.position-.5)<1e-8);tick(100+duration);assert.equal(p.position,1);assert.deepEqual(events.map(e=>e.kind),['move','stop']);assert.equal(events[1].time-events[0].time,duration);p.destroy();
}
checks.push('sound begins on the first rotation frame and stops at its exact end at 250/700/3000ms settings');
for(const speed of [250,700,3000]){const {p,events}=lesson(speed);p.step(1);tick(0);assert.equal(events[0].duration,Math.min(500,speed*.72));tick(events[0].duration);assert.equal(events.at(-1).kind,'stop');p.destroy();}
checks.push('manual playback uses its real duration, including the 500ms cap');
{
 const {p,events}=lesson(3000);p.seek(.43);p.go(1,true);tick(0);assert(Math.abs(events[0].duration-2160*.57)<1e-8);tick(events[0].duration);p.seek(.43);p.step(-1);tick(2000);assert.equal(events.at(-1).duration,215);tick(2215);assert.equal(p.position,0);p.destroy();
}
checks.push('remaining fractional turns and reverse playback receive their own correct duration');
{
 const {p,events}=lesson();p.play();tick(0);tick(252);p.pause();assert.equal(events.at(-1).time,252);assert.equal(frames.size,0);const position=p.position;p.play();tick(1000);assert(Math.abs(events.at(-1).duration-504*(1-position))<1e-6);p.reset();assert.equal(p.position,0);assert.equal(frames.size,0);assert.equal(timers.size,0);p.destroy();
}
checks.push('pause and reset stop immediately; resume covers only the remaining rotation');
{
 const {p,events}=lesson();p.play();tick(0);tick(504);assert.equal(events.at(-1).kind,'stop');assert.equal(events.length,2);assert.equal(frames.size,0);const timeout=[...timers.entries()][0];assert.equal(timeout[1].at,700);now=700;timers.delete(timeout[0]);timeout[1].fn();assert.equal(events.length,2);tick(700);assert.equal(events.at(-1).kind,'move');p.pause();assert.equal(frames.size,0);assert.equal(timers.size,0);p.destroy();
}
checks.push('inter-move autoplay gaps are silent and the next tone starts with the next rotation');
{
 const {p,events}=lesson();p.playMove(0);p.pause();assert.equal(events.filter(e=>e.kind==='move').length,0);p.playMove(0);tick(0);tick(100);p.playMove(2);assert.equal(events.at(-1).kind,'stop');tick(100);tick(600);assert.equal(p.position,3);assert.equal(p.selectedMove,2);assert.equal(events.filter(e=>e.kind==='move').length,2);p.destroy();
}
checks.push('cancellation before the first frame is silent and rapid notation selection cancels prior sound');
const report={version:'3.3.0',passed:true,checks};fs.writeFileSync(path.resolve(__dirname,'../../../work/app_qa/motion-timing-verification-3.3.0.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report));
