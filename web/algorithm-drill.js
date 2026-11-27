/* Local training sets and per-case results, independent of the Bluetooth transport. */
(function(root){
'use strict';
const defaults={order:'adaptive',streak:3,top:'yellow',fade:false,automatic:true};
function options(raw={}){
 raw=raw||{};
 return {order:['adaptive','random','ordered'].includes(raw.order)?raw.order:defaults.order,
  streak:Math.max(1,Math.min(10,Math.round(Number(raw.streak)||3))),top:raw.top==='white'?'white':'yellow',
  fade:raw.fade===true,automatic:raw.automatic==='turn'?'turn':raw.automatic!==false};
}
function sanitize(raw={},ids=[]){
 const allowed=new Set(ids),sets=[];
 for(const s of (Array.isArray(raw.sets)?raw.sets:[]).slice(0,50)){
  if(!s||typeof s.name!=='string'||!s.name.trim()||!Array.isArray(s.ids))continue;
  const cases=[...new Set(s.ids.filter(x=>allowed.has(x)))];
  if(cases.length)sets.push({name:s.name.trim().slice(0,50),ids:cases,options:options(s.options)});
 }
 return {options:options(raw.options),sets};
}
function ordered(rows,count,order,rng=Math.random){
 if(!rows.length)return [];
 const result=[];
 while(result.length<count){
  const bag=rows.slice();
  if(order!=='ordered'){
   // Draw without replacement. A difficult case can return earlier in the next pass.
   const weight=r=>{
    if(order!=='adaptive')return 1;
    const a=r.r?.attempts?.slice(-5)||[];
    const best=r.stat?.best,latest=r.stat?.rows.at(-1);
    const slow=best&&latest?.valid?Math.min(3,Math.max(0,latest.timeMs/best-1)):0;
    return 1+slow+a.reduce((sum,x)=>sum+(x.rating==='fail'?4:x.rating==='help'?2:0),0)+(r.r?.status==='learning'?2:0);
   };
   while(bag.length&&result.length<count){
    let eligible=bag.filter(r=>r.id!==result.at(-1)?.id);
    if(!eligible.length)eligible=bag;
    let ticket=rng()*eligible.reduce((n,r)=>n+weight(r),0);
    const row=eligible.find(r=>(ticket-=weight(r))<0)||eligible.at(-1);
    bag.splice(bag.indexOf(row),1);result.push(row);
    // Revisit difficult cases within the round as well as at its start.
    if(order==='adaptive'&&weight(row)>=5&&bag.length&&!row._retry)
     bag.push({...row,_retry:true});
   }
  }else result.push(...bag.slice(0,count-result.length));
 }
 return result;
}
function summary(rows){
 const clean=rows.filter(r=>r.valid).map(r=>r.timeMs).sort((a,b)=>a-b),n=clean.length;
 const last=rows.at(-1);
 return {best:n?clean[0]:null,median:n?(clean[(n-1)>>1]+clean[n>>1])/2:null,
  last:last?.timeMs??null,tps:last?.timeMs>0?last.moves*1000/last.timeMs:null};
}
function stats(store,id,tokens,practice){
 const all=store.caseStats||(store.caseStats={});
 if(all[id])return all[id];
 // A legacy entry identified a formula only. Import it when its case is unambiguous.
 const owners=new Map(),P=root.CFOPPractice,C=root.SmartCubeCore;
 for(const cat of P.categories())for(const c of cat.cases)for(const v of P.variants(practice,c.id)){
  const key=C.hash(v.tokens);if(!owners.has(key))owners.set(key,new Set());owners.get(key).add(c.id);
 }
 const rows=Object.entries(store.records||{}).filter(([key])=>owners.get(key)?.size===1&&owners.get(key).has(id))
  .flatMap(([,list])=>list).sort((a,b)=>a.at-b.at);
 return all[id]={best:summary(rows).best,total:rows.length,rows:rows.slice(-100)};
}
function add(result,stat){
 stat.total++;stat.rows.push(result);if(stat.rows.length>100)stat.rows.shift();
 const improved=result.valid&&(stat.best===null||result.timeMs<stat.best);
 if(improved)stat.best=result.timeMs;
 return improved;
}
function sanitizeStats(raw={}){
 const out={};
 for(const [id,s] of Object.entries(raw||{})){
  if(!/^[a-z][a-z0-9_-]{0,64}$/.test(id)||!s||!Array.isArray(s.rows))continue;
  const rows=s.rows.slice(-100).filter(r=>r&&Number.isFinite(r.timeMs)&&r.timeMs>0&&Number.isFinite(r.at)&&Number.isInteger(r.moves)&&r.moves>=0)
   .map(r=>({timeMs:r.timeMs,moves:r.moves,errors:r.errors||0,at:r.at,valid:r.valid===true}));
  const bests=[summary(rows).best,s.best].filter(x=>Number.isFinite(x)&&x>0);
  out[id]={rows,best:bests.length?Math.min(...bests):null,total:Math.max(rows.length,Number.isSafeInteger(s.total)?s.total:0)};
 }
 return out;
}
// The learning position stays geometrically identical. White up swaps the
// top and bottom colours and the two side colours while keeping green in front.
function holding(state,top){
 if(top!=='white')return state;
 const opposite={W:'Y',Y:'W',R:'O',O:'R'};
 return state.map(s=>s.slice(0,6).concat(opposite[s[6]]||s[6]));
}
function cue(text,top){
 if(top!=='white')return text;
 const colors={yellow:'white',white:'yellow',gelb:'weiß','weiß':'gelb'};
 return text.replace(/yellow|white|gelb|weiß/gi,word=>{
  const value=colors[word.toLowerCase()];return word[0]===word[0].toUpperCase()?value[0].toUpperCase()+value.slice(1):value;
 });
}
const api={cue,options,sanitize,ordered,summary,stats,add,sanitizeStats,holding};
root.AlgorithmDrill=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
