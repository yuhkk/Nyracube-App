/* Read-and-turn rounds: a forward sequence followed by its exact inverse. */
(function(root){
'use strict';
const clamp=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;
function config(saved={}){return {length:clamp(saved.readLength,1,20,saved.readMode&&saved.readMode!=='single'?3:1),count:clamp(saved.readCount,1,50,10)};}
function inverse(tokens){return tokens.slice().reverse().map(t=>t.includes('2')?t.replace("'",''):t.endsWith("'")?t.slice(0,-1):t+"'");}
function generate(length,choices,rng=Math.random){if(!choices.length)throw Error('Empty move pool');const tokens=[];for(let i=0;i<clamp(length,1,20,1);i++){const available=choices.filter(t=>!tokens.length||t[0]!==tokens.at(-1)[0]),pool=available.length?available:choices;tokens.push(pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))]);}return tokens;}
const api={config,inverse,generate};root.ReadingCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
