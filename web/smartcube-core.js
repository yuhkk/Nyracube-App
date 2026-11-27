/* Exact physical cube state and sequence checking. No Bluetooth or DOM dependencies. */
(function(root){'use strict';
const Cube=root.Cube||require('./cube.js'),faces='URFDLB',col={U:'W',R:'R',F:'V',D:'Y',L:'O',B:'B'};
const apply=(s,t)=>t.reduce((s,x)=>Cube.turn(s,x),s),key=s=>s.slice(0,6).join(','),signature=s=>s.map(x=>key(x)+':'+x[6]).sort().join('|');
const centres=s=>signature(s.filter(x=>x.slice(0,3).filter(Boolean).length===1));
const inverse=t=>t.includes('2')?t:t.endsWith("'")?t[0]:t+"'";
function fromFacelets(text){if(typeof text!=='string'||text.length!==54||[...faces].some(f=>[...text].filter(x=>x===f).length!==9)||[4,13,22,31,40,49].some((i,n)=>text[i]!==faces[n]))throw Error('Invalid facelets');const state=[];for(let f=0;f<6;f++)for(let r=0;r<3;r++)for(let c=0;c<3;c++){const xyz=f===0?[c-1,1,r-1]:f===1?[1,1-r,1-c]:f===2?[c-1,1-r,1]:f===3?[c-1,-1,1-r]:f===4?[-1,1-r,c-1]:[1-c,1-r,-1],n=f===0?[0,1,0]:f===1?[1,0,0]:f===2?[0,0,1]:f===3?[0,-1,0]:f===4?[-1,0,0]:[0,0,-1];state.push([...xyz,...n,col[text[f*9+r*3+c]]]);}return state;}
function toFacelets(state){const byPosition=new Map(state.map(x=>[key(x),x[6]])),solved=fromFacelets(faces.split('').map(f=>f.repeat(9)).join('')),reverse=Object.fromEntries(Object.entries(col).map(([a,b])=>[b,a]));return solved.map(x=>reverse[byPosition.get(key(x))]||'?').join('');}
let rotations;
function orientations(){if(rotations)return rotations;rotations=[];const queue=[{state:Cube.solved(),tokens:[]}],seen=new Set();while(queue.length){const x=queue.shift(),k=centres(x.state);if(seen.has(k))continue;seen.add(k);rotations.push(x.tokens);for(const t of ['x','y','z'])queue.push({state:Cube.turn(x.state,t),tokens:x.tokens.concat(t)});}return rotations;}
function normalizer(state,reference){const tokens=orientations().find(t=>centres(apply(state,t))===reference);if(!tokens)throw Error('Invalid reference orientation');return tokens;}
function interleave(a,b){if(!a.length)return[b];if(!b.length)return[a];return interleave(a.slice(1),b).map(t=>[a[0],...t]).concat(interleave(a,b.slice(1)).map(t=>[b[0],...t]));}
const atoms=t=>t.includes('2')?[[t[0],t[0]],[t[0]+"'",t[0]+"'"]]:[[t]];
function pathsBetween(before,target){const wanted=signature(target),suffixes=['',"'",'2'];for(const f of faces)for(const suffix of suffixes){const token=f+suffix;if(signature(Cube.turn(before,token))===wanted)return atoms(token);}
 for(const [a,b] of [['R','L'],['U','D'],['F','B']])for(const sa of suffixes)for(const sb of suffixes){if(signature(Cube.turn(Cube.turn(before,a+sa),b+sb))!==wanted)continue;return atoms(a+sa).flatMap(x=>atoms(b+sb).flatMap(y=>interleave(x,y)));}
 if(signature(before)===wanted)return [[]];throw Error('Cannot translate algorithm step to physical turns');}
function compile(tokens,initial,options={}){if(!Array.isArray(tokens)||!tokens.length||tokens.length>100||tokens.some(t=>!/^([URFDLBrludfbMESxyz]|[URFDLB]w)(2'?|')?$/.test(t)))throw Error('Invalid algorithm');
 const markers=options.markers||Cube.solved().map((s,i)=>s.slice(0,6).concat(String(i))),reference=options.reference||centres(markers),frames=Cube.states(initial,tokens),marked=Cube.states(markers,tokens),normalized=marked.map(s=>normalizer(s,reference)),steps=[];
 for(let i=0;i<tokens.length;i++){const before=apply(marked[i],normalized[i]),after=apply(marked[i+1],normalized[i+1]),paths=pathsBetween(before,after),rotation=Cube.params(tokens[i]).layers.length===3;steps.push({token:tokens[i],paths,rotation,target:apply(frames[i+1],normalized[i+1]),before:apply(frames[i],normalized[i])});}
 return {tokens,steps,initial,final:frames.at(-1),markers:marked.at(-1),reference,normalized};
}
class Matcher{
 constructor(tokens,initial,options={}){this.plan=compile(tokens,initial,options);this.index=0;this.prefix=[];this.wrong=[];this.errors=0;this.moves=0;this.manual=false;this.finished=false;this.reversible=options.reversible===true;this.accepted=[];}
 current(){return this.plan.steps[this.index];}
 corrections(){
  if(!this.wrong.length)return [];
  const frame=this.plan.normalized[this.index].slice().reverse().map(inverse);
  return this.wrong.slice().reverse().map(t=>mapFaceMove(inverse(t),frame));
 }
 guide(){if(this.wrong.length)return inverse(this.wrong.at(-1));return this.current()?.token||null;}
 pendingTurn(){
  if(!this.prefix.length||this.wrong.length)return null;
  const next=this.current()?.paths.filter(path=>this.prefix.every((turn,i)=>turn===path[i])).map(path=>path[this.prefix.length]);
  return next?.every(turn=>turn===next[0])?next[0]||null:null;
 }
 advance(){if(this.reversible)this.accepted[this.index]=this.prefix.slice();this.index++;this.prefix=[];this.finished=this.index>=this.plan.steps.length;return {kind:this.finished?'complete':'step',index:this.index};}
 move(token){if(this.finished||!/^([URFDLB])'?$/.test(token))return {kind:'ignored'};this.moves++;
  if(this.wrong.length){const last=this.wrong.at(-1);
   if(last[0]===token[0]){
    const amount=t=>t.includes('2')?2:t.endsWith("'")?3:1;
    const sum=(amount(last)+amount(token))%4;
    this.wrong.pop();if(sum)this.wrong.push(token[0]+(['','','2',"'"][sum]));
    if(sum===2)this.errors++;
    return {kind:this.wrong.length?'undo':'recovered'};
   }
   this.wrong.push(token);this.errors++;return {kind:'wrong'};}
  const step=this.current(),prefix=this.prefix.concat(token),possible=step.paths.filter(p=>prefix.every((x,i)=>p[i]===x));
  if(!step.rotation&&possible.length){this.prefix=prefix;if(possible.some(p=>p.length===prefix.length))return this.advance();return {kind:'partial'};}
  if(this.reversible){
   if(this.prefix.length&&inverse(this.prefix.at(-1))===token){
    this.prefix.pop();return {kind:'partial'};
   }
   const previous=this.accepted[this.index-1];
   if(!this.prefix.length&&previous?.length&&inverse(previous.at(-1))===token){
    this.index--;this.prefix=previous.slice(0,-1);return {kind:'back'};
   }
  }
  this.wrong.push(token);this.errors++;return {kind:'wrong'};
 }
 rotationDone(){if(!this.current()?.rotation||this.wrong.length||this.finished)return {kind:'ignored'};return this.advance();}
 confirmRotation(){this.manual=true;return this.rotationDone();}
 expectedState(){return this.current()?.before||this.plan.steps.at(-1).target;}
}
const qNormalize=q=>{const n=Math.hypot(q.x,q.y,q.z,q.w);if(!Number.isFinite(n)||n<.01)return{x:0,y:0,z:0,w:1};return{x:q.x/n,y:q.y/n,z:q.z/n,w:q.w/n};};
const qInverse=q=>({x:-q.x,y:-q.y,z:-q.z,w:q.w});
const qMultiply=(a,b)=>qNormalize({x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z});
function qAxis(axis,angle){const q={x:0,y:0,z:0,w:Math.cos(angle/2)};q['xyz'[axis]]=Math.sin(angle/2);return q;}
function qAngle(a,b){return 2*Math.acos(Math.min(1,Math.abs(a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w)));}
function rotationMatches(start,current,token){const p=Cube.params(token);return p.layers.length===3&&qAngle(qMultiply(qInverse(start),current),qAxis(p.axis,p.angle))<Math.PI/12;}
function rotationMistake(start,current,token){const p=Cube.params(token),d=qMultiply(qInverse(start),current),v=[d.x,d.y,d.z],angle=qAngle(start,current),off=Math.hypot(...v.filter((_,i)=>i!==p.axis));return angle>Math.PI/4&&off>.3||!token.includes('2')&&angle>Math.PI/6&&v[p.axis]*Math.sign(p.angle)<-.2;}
function undoOrientation(start,current){
 const delta=qMultiply(qInverse(start),current);
 let best=[],distance=Infinity;
 for(const seq of orientations()){
  const angle=qAngle(delta,rotationQuaternion(seq));
  if(angle<distance){best=seq;distance=angle;}
 }
 if(!best.length){
  const parts=[delta.x,delta.y,delta.z],axis=parts.indexOf(parts.reduce((a,b)=>Math.abs(a)>Math.abs(b)?a:b));
  return 'xyz'[axis]+(parts[axis]<0?"'":"");
 }
 const back=[];
 for(const tok of best.slice().reverse().map(inverse)){
  if(back.at(-1)?.[0]!==tok[0])back.push(tok);
  else{const last=back.pop();back.push(tok[0]+(last.includes('2')?'':'2'));}
 }
 return back.join(' ');
}
function rotationQuaternion(tokens){return tokens.reduce((q,t)=>{const p=Cube.params(t);return qMultiply(qAxis(p.axis,p.angle),q);},{x:0,y:0,z:0,w:1});}
const faceMoveCache=new Map();
function mapFaceMove(token,rotation){if(token.includes('2'))return mapFaceMove(token[0],rotation)[0]+'2';const cacheKey=token+'|'+rotation.join(' ');if(faceMoveCache.has(cacheKey))return faceMoveCache.get(cacheKey);if(!rotation.length)return token;const original=Cube.solved().map((s,i)=>s.slice(0,6).concat(String(i))),start=apply(original,rotation),target=signature(apply(Cube.turn(original,token),rotation));for(const f of faces)for(const suffix of ['',"'"]){if(signature(Cube.turn(start,f+suffix))===target){if(faceMoveCache.size>=1024)faceMoveCache.clear();faceMoveCache.set(cacheKey,f+suffix);return f+suffix;}}throw Error('Invalid move frame');}
function timing(events){if(events.length<2)return null;const host=events.at(-1).hostTime-events[0].hostTime;if(!Number.isFinite(host)||host<=0)return null;let delta=events.at(-1).cubeTimestamp-events[0].cubeTimestamp;if(delta<0)delta+=4294967296;
 if(events.every(e=>Number.isFinite(e.cubeTimestamp)&&!e.recovered)&&delta>0&&Math.abs(delta-host)<Math.max(300,host*.12))return Math.round(delta);return Math.round(host);}
function sanitize(input){const s=input&&typeof input==='object'?input:{},settings=s.settings||{},records={};for(const [k,v]of Object.entries(s.records||{}).slice(-100)){if(!/^[a-f0-9]{8,16}$/.test(k)||!Array.isArray(v))continue;records[k]=v.slice(-100).filter(r=>r&&Number.isFinite(r.timeMs)&&r.timeMs>0&&r.timeMs<3600000&&Number.isFinite(r.at)&&Number.isInteger(r.errors)&&r.errors>=0&&r.errors<10000&&Number.isInteger(r.moves)&&r.moves>=0&&r.moves<10000).map(r=>({timeMs:Math.round(r.timeMs),at:r.at,errors:r.errors,moves:r.moves,valid:r.valid===true}));}
 return {version:1,onboarded:s.onboarded===true,owner:s.owner===true,settings:{arrows:settings.arrows!==false,promptForCube:settings.promptForCube!==false,notation:settings.notation!==false,algorithms:settings.algorithms!==false,timer:settings.timer===true,gyroView:settings.gyroView!==false,length:Math.max(1,Math.min(20,Math.round(Number(settings.length)||3))),rounds:Math.max(1,Math.min(50,Math.round(Number(settings.rounds)||5))),level:['basic','all'].includes(settings.level)?settings.level:'basic'},records,caseStats:(root.AlgorithmDrill||require('./algorithm-drill.js')).sanitizeStats(s.caseStats)};}
function hash(tokens){let n=2166136261;for(const x of tokens.join(' '))n=Math.imul(n^x.charCodeAt(0),16777619);return (n>>>0).toString(16).padStart(8,'0');}
function record(store,tokens,result){const id=hash(tokens),rows=store.records[id]||[],previous=rows.filter(x=>x.valid).reduce((n,x)=>Math.min(n,x.timeMs),Infinity);rows.push(result);store.records[id]=rows.slice(-100);return result.valid&&result.timeMs<previous;}
const api={fromFacelets,toFacelets,apply,signature,centres,normalizer,orientations,compile,Matcher,inverse,qNormalize,qInverse,qMultiply,qAxis,qAngle,rotationMatches,rotationMistake,rotationQuaternion,undoOrientation,mapFaceMove,timing,sanitize,hash,record};root.SmartCubeCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
