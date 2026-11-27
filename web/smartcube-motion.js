/* Presentation-only face turns. Sensor state, validation and timing never wait for animation. */
(function(root){'use strict';
const C=root.SmartCubeCore,Cube=root.Cube;
class Motion{
 constructor(){this.state=null;this.active=null;this.queue=[];this.lastAt=null;}
 sync(state,force=false){if(!state)return;const goal=this.queue.at(-1)?.to||this.active?.to||this.state;if(!force&&goal&&C.signature(goal)===C.signature(state))return;this.state=state;this.active=null;this.queue=[];this.lastAt=null;}
 move(token,to,now,animate=true){if(!animate||!this.state){this.sync(to,true);return;}this.frame(now);const before=this.queue.at(-1)?.to||this.active?.to||this.state;if(C.signature(Cube.turn(before,token))!==C.signature(to)){this.sync(to,true);return;}const gap=this.lastAt===null?120:Math.max(1,now-this.lastAt);this.lastAt=now;const duration=Math.max(35,Math.min(85,gap*.7));this.queue.push({from:before,to,token,duration});if(this.queue.length>8){this.sync(to,true);return;}if(!this.active)this.next(now);}
 next(now){const step=this.queue.shift();this.active=step?{...step,start:now,duration:this.queue.length>2?35:step.duration}:null;}
 frame(now){let guard=0;while(this.active&&now-this.active.start>=this.active.duration&&guard++<12){const end=this.active.start+this.active.duration;this.state=this.active.to;this.active=null;this.next(end);}if(!this.active)return{state:this.state,token:null,progress:0};const t=Math.min(1,Math.max(0,(now-this.active.start)/this.active.duration));return{state:this.active.from,token:this.active.token,progress:1-Math.pow(1-t,3)};}
}
root.SmartCubeMotion=Motion;if(typeof module!=='undefined')module.exports=Motion;
})(typeof window!=='undefined'?window:globalThis);
