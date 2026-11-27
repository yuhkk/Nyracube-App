// Optional independent fixture regeneration. Install cubing@0.58.2 in a temporary
// directory and set CFOP_VALIDATOR_MODULE to its puzzles/index.js absolute path.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {puzzles}=await import(process.env.CFOP_VALIDATOR_MODULE?pathToFileURL(process.env.CFOP_VALIDATOR_MODULE).href:'cubing/puzzles');
const kp=await puzzles['3x3x3'].kpuzzle();
const colors={U:'Y',D:'W',F:'V',B:'B',R:'O',L:'R'};
const indices=Object.fromEntries(Object.keys(colors).map(f=>[f,kp.definition.moves[f].CENTERS.orientationDelta.findIndex(x=>x!==0)]));
const facesAt=Object.fromEntries(Object.entries(indices).map(([f,i])=>[i,f]));
const centerColors={};
for(const face of 'R L U D F B r l u d f b M E S x y z'.split(' '))for(const suffix of ['',"'",'2']){
 const token=face+suffix,data=kp.defaultPattern().applyAlg(token).patternData;
 centerColors[token]=Object.fromEntries(Object.entries(indices).map(([f,i])=>[f,colors[facesAt[data.CENTERS.pieces[i]]]]));
}
const refs=JSON.parse(fs.readFileSync(path.join(root,'tests/cfop-reference-algs.json'))),cases={};
for(const {id,tokens} of refs.algorithms){
 const alg=tokens.join(' '),inverse=tokens.slice().reverse().map(t=>t.includes('2')?t.replace("'",''):t.endsWith("'")?t.slice(0,-1):t+"'").join(' ');
 const d=kp.defaultPattern().applyAlg(inverse).patternData;
 const f2lSolved=['EDGES','CORNERS'].every(orbit=>d[orbit].pieces.every((x,i)=>i<4||(x===i&&d[orbit].orientation[i]===0)));
 cases[id]={algorithm:alg,f2lSolved,orientedEdges:d.EDGES.orientation.slice(0,4).filter(x=>x===0).length,orientedCorners:d.CORNERS.orientation.slice(0,4).filter(x=>x===0).length,orbits:d};
}
const result={engine:'cubing.js 0.58.2 KPuzzle 3x3x3',sources:refs.sources,centerColors,cases};
fs.writeFileSync(path.join(root,'tests/cfop-independent-fixtures.json'),JSON.stringify(result,null,2)+'\n');
console.log('Exported',Object.keys(centerColors).length,'move tokens and',Object.keys(cases).length,'CFOP cases.');
