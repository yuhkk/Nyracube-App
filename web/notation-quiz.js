/* Distractors share the visible movement family and, where possible, turn size. */
(function(root){
'use strict';
const family=t=>/[RLUDFB]/.test(t[0])?'face':/[rludfb]/.test(t[0])?'wide':/[MES]/.test(t[0])?'slice':'rotation';
const magnitude=t=>t.includes('2')?2:1;
function shuffle(values,rng=Math.random){const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function options(target,pool,rng=Math.random){const available=[...new Set(pool)];if(!available.includes(target)||available.length<4)throw Error('Invalid quiz pool');const same=available.filter(t=>family(t)===family(target)),matching=same.filter(t=>magnitude(t)===magnitude(target)),out=[target],opposite=target.endsWith("'")?target.slice(0,-1):target+"'";
 if(magnitude(target)===1&&matching.includes(opposite))out.push(opposite);
 for(const group of [matching,same,available])for(const token of shuffle(group,rng)){if(out.length===4)break;if(!out.includes(token))out.push(token);}
 return shuffle(out,rng);
}
const api={family,magnitude,shuffle,options};root.NotationQuiz=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
