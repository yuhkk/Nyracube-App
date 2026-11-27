/* Exact sticker model. Positions and normals use x=right, y=up, z=front.
   Every move is clockwise as seen looking directly at its face. */
(function(root){
'use strict';
const specs={R:[0,[1],-1],L:[0,[-1],1],U:[1,[1],-1],D:[1,[-1],1],F:[2,[1],-1],B:[2,[-1],1],d:[1,[-1,0],1],u:[1,[0,1],-1],r:[0,[0,1],-1],l:[0,[-1,0],1],f:[2,[0,1],-1],b:[2,[-1,0],1],M:[0,[0],1],E:[1,[0],1],S:[2,[0],-1],x:[0,[-1,0,1],-1],y:[1,[-1,0,1],-1],z:[2,[-1,0,1],-1]};
const colors={G:'#767a84',B:'#376cff',R:'#f45459',O:'#ffb44c',W:'#f3f4f7',V:'#39c69c',Y:'#f5d567'};
function rotate(v,axis,a){const c=Math.cos(a),s=Math.sin(a),[x,y,z]=v;return axis===0?[x,c*y-s*z,s*y+c*z]:axis===1?[c*x+s*z,y,-s*x+c*z]:[c*x-s*y,s*x+c*y,z];}
function params(t){t=t.replace(/^([RLUDFB])w/,(_,f)=>f.toLowerCase());const p=specs[t[0]];if(!p)throw Error('Unknown move '+t);return {axis:p[0],layers:p[1],angle:p[2]*(t.includes("'")?-1:1)*(t.includes('2')?2:1)*Math.PI/2};}
function turn(state,token){const {axis,layers,angle}=params(token);return state.map(st=>{if(!layers.includes(st[axis]))return st.slice();return [...rotate(st.slice(0,3),axis,angle).map(Math.round),...rotate(st.slice(3,6),axis,angle).map(Math.round),st[6]];});}
function states(initial,tokens){let s=initial;const out=[s];for(const t of tokens){s=turn(s,t);out.push(s);}return out;}
function solved(){const s=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(let axis=0;axis<3;axis++){const p=[x,y,z];if(Math.abs(p[axis])!==1)continue;const n=[0,0,0];n[axis]=p[axis];let col=axis===0?(x===1?'O':'R'):axis===1?(y===1?'Y':'W'):(z===1?'V':'B');s.push([...p,...n,col]);}return s;}
const bodies=[];
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
 if(x===0&&y===0&&z===0)continue;
 for(let a=0;a<3;a++)for(const sg of [-1,1]){let n=[0,0,0];n[a]=sg;const other=[0,1,2].filter(v=>v!==a);const corners=[];for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[x,y,z];q[a]+=.498*sg;q[other[0]]+=.498*u;q[other[1]]+=.498*v;corners.push(q);}bodies.push({p:[x,y,z],n,corners,a,other,key:[x,y,z,...n].join(',')});}
}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
// Prepare a real camera rotation, retaining sticker geometry and turn directions.
// A prepared camera is idempotent so snapshots and interpolated player views stay smooth.
function viewOptions(options={}){
 if(options.cameraPrepared)return options;
 let phi=options.phi??(options.mirror?-35:35),elev=options.elev??34;
 // Approved preview 08: less underside visible, shared edge slightly left of centre.
 // Retain the face quadrant for left-side and rear views of the same cube.
 if(elev<0){phi=Math.floor(phi/90)*90+49;elev=-22;}
 return {...options,phi,elev,cameraPrepared:true};
}
function draw(canvas,state,options={}){
 options=viewOptions(options);
 if(!canvas||!canvas.isConnected)return;
 const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
 const ratio=Math.min(window.devicePixelRatio||1,2.5),w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);
 const phi=(options.phi!==undefined?options.phi:(options.mirror?-35:35))*Math.PI/180,elev=(options.elev===undefined?34:options.elev)*Math.PI/180;
 const right=[Math.cos(phi),0,-Math.sin(phi)],up=[-Math.sin(phi)*Math.sin(elev),Math.cos(elev),-Math.cos(phi)*Math.sin(elev)],view=[Math.sin(phi)*Math.cos(elev),Math.sin(elev),Math.cos(phi)*Math.cos(elev)];
 // Only a connected smart-cube view supplies orientation; ordinary notation cameras stay fixed.
 const quat=options.orientation;
 function orient(v){if(!quat)return v;const q=[quat.x,quat.y,quat.z],t=[2*(q[1]*v[2]-q[2]*v[1]),2*(q[2]*v[0]-q[0]*v[2]),2*(q[0]*v[1]-q[1]*v[0])];return [v[0]+quat.w*t[0]+q[1]*t[2]-q[2]*t[1],v[1]+quat.w*t[1]+q[2]*t[0]-q[0]*t[2],v[2]+quat.w*t[2]+q[0]*t[1]-q[1]*t[0]];}
 // A fixed rotation envelope keeps even large turns inside the canvas.
 const safe=Math.max(.1,Math.min((w-8*ratio)/5.25,(h-8*ratio)/5.3));
 const base=options.fitSpace?safe*(options.fill||1):Math.min(w/5.9,h/5.7);
 const scale=Math.min(safe,base*(Number(options.cubeSize)||100)/100),offset=[w/2,h*.49];const p=options.token?params(options.token):null,hp=options.highlight?params(options.highlight):null;
 const lookup=new Map(state.map((s,i)=>[s.slice(0,6).join(','),options.stickerColors?.[i]||colors[s[6]]]));const faces=[];
 function projection(q){q=orient(q);return [offset[0]+dot(q,right)*scale,offset[1]-dot(q,up)*scale];}
 for(const b of bodies){const active=p&&p.layers.includes(b.p[p.axis]);const a=p?p.angle*(options.progress||0):0;const n=orient(active?rotate(b.n,p.axis,a):b.n);if(dot(n,view)<1e-7)continue;
  const coords=b.corners.map(q=>active?rotate(q,p.axis,a):q);const center=coords.reduce((t,q)=>t.map((v,i)=>v+q[i]/4),[0,0,0]);
  const st=[];for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=b.p.slice();q[b.a]+=.5*b.n[b.a];q[b.other[0]]+=.451*u;q[b.other[1]]+=.451*v;st.push(projection(active?rotate(q,p.axis,a):q));}
  faces.push({depth:dot(orient(center),view),body:coords.map(projection),sticker:st,color:lookup.get(b.key),active,focus:!hp||hp.layers.includes(b.p[hp.axis])});
 }
 function poly(points,color){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<4;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 function muted(hex){const bg=[17,18,23];return '#'+bg.map((v,i)=>Math.round(v*.72+parseInt(hex.slice(1+i*2,3+i*2),16)*.28).toString(16).padStart(2,'0')).join('');}
 // A guide is real geometry in the same frame as the cube. Paint its rear
 // fragments first so both the stroke and glow are naturally covered by faces.
 // Inner-layer rings clear the cube's square cross-section, including the head.
 const guide=[];
 if(options.guideToken){
  const g=params(options.guideToken),axis=g.axis,other=[0,1,2].filter(x=>x!==axis),outer=g.layers.length===1&&g.layers[0]!==0;
  const plane=outer?g.layers[0]*1.58:g.layers.length===2?g.layers.reduce((a,b)=>a+b,0)*.79:0,radius=outer?1.86:2.30;
  const localView=[0,1,2].map(i=>dot(orient([Number(i===0),Number(i===1),Number(i===2)]),view));
  const direction=Math.sign(g.angle)*(axis===1?-1:1),phase=Number.isFinite(options.guidePhase)?options.guidePhase:0,start=direction*(phase*1.05-.7),points=[];
  for(let i=0;i<=96;i++){const a=start+direction*(i/96)*Math.PI*1.37,q=[0,0,0];q[axis]=plane;q[other[0]]=Math.cos(a)*radius;q[other[1]]=Math.sin(a)*radius;points.push(q);}
  const end=points.at(-1),a=start+direction*Math.PI*1.37,tangent=[0,0,0],radial=[0,0,0];
  tangent[other[0]]=-Math.sin(a)*direction;tangent[other[1]]=Math.cos(a)*direction;radial[other[0]]=Math.cos(a);radial[other[1]]=Math.sin(a);
  const wings=[-1,1].map(sign=>end.map((v,i)=>v-tangent[i]*.27+radial[i]*.14*sign));
  // For outer faces the entire plane is in front of or behind the cube.
  // For inner rings, a radial half faces the camera. The radius guarantees
  // rear-half fragments cannot lie in front of the cube's cross-section.
  const score=q=>outer?plane*localView[axis]:other.reduce((n,i)=>n+q[i]*localView[i],0);
  function segment(from,to){const fa=score(from),fb=score(to);if(fa*fb<0){const t=fa/(fa-fb),split=from.map((v,i)=>v+(to[i]-v)*t);guide.push({from,to:split,front:fa>=0},{from:split,to,front:fb>=0});}else guide.push({from,to,front:(fa+fb)>=0});}
  for(let i=1;i<points.length;i++)segment(points[i-1],points[i]);for(const wing of wings)segment(end,wing);
 }
 function paintGuide(front){
  if(!guide.length)return;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=options.guideColor||'#eee7ff';ctx.lineWidth=4*ratio;ctx.shadowColor=options.guideColor||'#b4a1ff';ctx.shadowBlur=8*ratio;ctx.beginPath();let last=null,any=false;
  for(const part of guide){if(part.front!==front)continue;if(last!==part.from)ctx.moveTo(...projection(part.from));ctx.lineTo(...projection(part.to));last=part.to;any=true;}
  if(any)ctx.stroke();ctx.restore();
 }
 paintGuide(false);
 faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){poly(f.body,'#101116');if(f.color)poly(f.sticker,f.focus?f.color:muted(f.color));}
 paintGuide(true);
}
// Plan view includes the adjacent sticker rows, so corner orientation and PLL bars are visible.
function drawTop(canvas,state,options={}){
 if(!canvas||!canvas.isConnected)return;const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
 const ratio=Math.min(window.devicePixelRatio||1,2.5),w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);const cell=Math.min(w/4.7,h/5),size=cell*3,left=(w-size)/2,top=(h-size-cell*.55)/2,strip=cell*.25,gap=Math.max(1,cell*.065);
 const lookup=new Map(state.map((s,i)=>[s.slice(0,6).join(','),options.stickerColors?.[i]||s[6]]));
 function tile(x,y,c,ww=cell,hh=cell){ctx.fillStyle='#101116';ctx.fillRect(x,y,ww,hh);ctx.fillStyle=colors[c]||(typeof c==='string'&&c[0]==='#'?c:colors.G);ctx.fillRect(x+gap/2,y+gap/2,ww-gap,hh-gap);}
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){const x=col-1,z=row-1;tile(left+col*cell,top+row*cell,lookup.get([x,1,z,0,1,0].join(',')));}
 for(let i=0;i<3;i++){
  tile(left+i*cell,top-strip-gap,lookup.get([i-1,1,-1,0,0,-1].join(',')),cell,strip);
  tile(left+i*cell,top+size+gap,lookup.get([i-1,1,1,0,0,1].join(',')),cell,strip);
  tile(left-strip-gap,top+i*cell,lookup.get([-1,1,i-1,-1,0,0].join(',')),strip,cell);
  tile(left+size+gap,top+i*cell,lookup.get([1,1,i-1,1,0,0].join(',')),strip,cell);
 }
 ctx.textAlign='center';ctx.font=`${Math.max(9*ratio,cell*.22)}px system-ui`;ctx.fillStyle='#b7afc7';if(options.frontLabel!==false)ctx.fillText("Front",w/2,top+size+strip+cell*.48);
}
class Player{
 constructor(canvas,initial,tokens,options={}){this.canvas=canvas;this.initial=initial;this.tokens=tokens;this.frames=states(initial,tokens);this.options=viewOptions(options);this.position=0;this.playing=false;this.speed=options.speed||700;this.loop=options.loop!==false;this.frame=0;this.timer=0;this.animation=null;this.draw();if(typeof ResizeObserver!=='undefined'){this.resizeObserver=new ResizeObserver(()=>this.draw());this.resizeObserver.observe(canvas);}}
 view(){const seq=this.bridge||this;let k=Math.floor(seq.position+1e-8),part=seq.position-k;if(k>=seq.tokens.length){k=seq.tokens.length;part=0;}return {state:seq.frames[k],options:{...this.options,stickerColors:this.options.stickerColors||(this.bridge?this.initial.map(s=>colors[s[6]]):undefined),token:part>1e-8?seq.tokens[k]:null,progress:part>1e-8?part:0}};}
 draw(){const v=this.view();draw(this.canvas,v.state,v.options);if(this.options.update)this.options.update(this);}
 stopAppearance(finish=false){cancelAnimationFrame(this.appearanceFrame);if(finish&&this.visualTarget){this.options.phi=this.visualTarget.phi;this.options.elev=this.visualTarget.elev;delete this.options.stickerColors;}this.appearanceFrame=0;}
 clearBridge(){cancelAnimationFrame(this.bridgeFrame);this.bridgeFrame=0;this.bridge=null;}
 replaceSequence(initial,tokens,options={}){
  options=viewOptions(options);
  const v=this.view(),fromColors=v.options.stickerColors||v.state.map(s=>colors[s[6]]),fromPhi=v.options.phi??(v.options.mirror?-35:35),fromElev=v.options.elev??34;
  this.pause();this.clearBridge();this.stopAppearance();this.initial=initial;this.tokens=tokens;this.frames=states(initial,tokens);this.position=0;this.selectedMove=null;this.options=options;this.speed=options.speed||700;this.loop=options.loop!==false;
  const phi=options.phi??(options.mirror?-35:35),elev=options.elev??34,toColors=initial.map(s=>colors[s[6]]);this.visualTarget={phi,elev};
  let delta=((phi-fromPhi+540)%360)-180,start;this.options.phi=fromPhi;this.options.elev=fromElev;this.options.stickerColors=fromColors;
  const tick=time=>{if(start===undefined)start=time;const t=Math.min(1,(time-start)/200),f=(1-Math.cos(Math.PI*t))/2;this.options.phi=fromPhi+delta*f;this.options.elev=fromElev+(elev-fromElev)*f;this.options.stickerColors=toColors.map((hex,i)=>{const a=fromColors[i]||hex;return '#'+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-f)+parseInt(hex.slice(k,k+2),16)*f).toString(16).padStart(2,'0')).join('');});if(t>=1)this.stopAppearance(true);this.draw();if(t<1)this.appearanceFrame=requestAnimationFrame(tick);};
  this.draw();this.appearanceFrame=requestAnimationFrame(tick);return this;
 }
 bridgeTo(frames,tokens,from,target,{autoplay=false,paused=false}={}){
  this.stopMotion();this.clearBridge();if(Math.abs(from-target)<1e-7){if(autoplay&&this.tokens.length)this.play();return;}
  const bridge={frames,tokens,position:from,target};this.bridge=bridge;this.draw();if(paused)return;
  const duration=Math.min(850,Math.max(100,Math.abs(target-from)*130));let start;
  const tick=time=>{if(this.bridge!==bridge)return;if(start===undefined)start=time;const t=Math.min(1,(time-start)/duration);bridge.position=from+(target-from)*(1-Math.cos(Math.PI*t))/2;this.draw();if(t<1)this.bridgeFrame=requestAnimationFrame(tick);else{this.bridge=null;this.bridgeFrame=0;this.position=0;this.draw();if(autoplay&&this.tokens.length)this.play();}};
  this.bridgeFrame=requestAnimationFrame(tick);
 }
 stopMotion(){cancelAnimationFrame(this.frame);clearTimeout(this.timer);cancelAnimationFrame(this.bridgeFrame);this.bridgeFrame=0;if(this.animation&&this.options.motionStop)this.options.motionStop();this.animation=null;}
 pause(){this.playing=false;this.stopMotion();this.stopAppearance();this.draw();}
 go(target,automatic=false){this.clearBridge();this.stopMotion();const from=this.position,delta=target-from;if(Math.abs(delta)<1e-7){this.position=target;this.draw();return;}const base=automatic?this.speed*.72:Math.min(500,this.speed*.72);const ms=Math.max(75,base*Math.abs(delta));let start;
  this.animation={target};const tick=time=>{if(start===undefined){start=time;if(this.options.motion)this.options.motion({kind:'move',duration:ms,direction:Math.sign(delta)});}const f=Math.min(1,(time-start)/ms),smooth=(1-Math.cos(Math.PI*f))/2;this.position=from+delta*smooth;this.draw();if(f<1){this.frame=requestAnimationFrame(tick);}else{this.animation=null;this.position=target;this.draw();if(this.options.motionStop)this.options.motionStop();if(this.options.completed)this.options.completed(this);if(automatic&&this.playing){if(target>=this.tokens.length){if(this.loop)this.timer=setTimeout(()=>{if(this.playing){this.position=0;this.draw();this.autoNext();}},1200);else this.pause();}else this.timer=setTimeout(()=>this.autoNext(),Math.max(50,this.speed*.28));}}};this.frame=requestAnimationFrame(tick);
 }
 autoNext(){if(!this.playing)return;this.go(Math.min(this.tokens.length,Math.floor(this.position+1e-6)+1),true);}
 play(){this.clearBridge();this.selectedMove=null;this.stopMotion();if(this.position>=this.tokens.length-1e-6)this.position=0;this.playing=true;this.draw();this.autoNext();}
 toggle(){this.playing?this.pause():this.play();}
 step(direction){this.selectedMove=null;this.pause();const pos=this.position;const target=direction>0?Math.min(this.tokens.length,Math.floor(pos+1e-6)+1):Math.max(0,Math.ceil(pos-1e-6)-1);this.go(target);}
 seek(k){this.clearBridge();this.stopAppearance(true);this.selectedMove=null;this.pause();this.position=Math.max(0,Math.min(k,this.tokens.length));this.draw();}
 playMove(k){const index=Number(k);if(!Number.isInteger(index)||index<0||index>=this.tokens.length)return;this.seek(index);this.selectedMove=index;this.go(index+1);}
 reset(){this.seek(0);if(this.options.motion)this.options.motion({kind:'reset'});}
 destroy(){this.cleanup?.();this.resizeObserver?.disconnect();this.pause();this.clearBridge();this.stopAppearance();this.options.update=null;this.options.completed=null;this.options.motion=null;}
}
// Classic CFOP diagrams use blue in front and red on the right when yellow is up.
function classic(state){const palette={V:'B',B:'V',O:'R',R:'O'};return state.map(s=>s.slice(0,6).concat(palette[s[6]]||s[6]));}
root.Cube={classic,turn,states,solved,draw,drawTop,params,Player,rotate,viewOptions};
if(typeof module!=='undefined')module.exports=root.Cube;
})(typeof window!=='undefined'?window:globalThis);
