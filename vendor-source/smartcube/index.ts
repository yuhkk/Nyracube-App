// Protocol implementation: gan-web-bluetooth, Andy Fedotov, MIT (vendored alongside).
import {GanGen2CubeEncrypter} from './gan-web-bluetooth/src/gan-cube-encrypter';
import {GanGen2ProtocolDriver,GanGen3ProtocolDriver,GanGen4ProtocolDriver} from './gan-web-bluetooth/src/gan-cube-protocol';
import {GAN_ENCRYPTION_KEYS} from './gan-web-bluetooth/src/gan-cube-definitions';
import {toKociembaFacelets,cubeTimestampLinearFit} from './gan-web-bluetooth/src/utils';

function permutation(p:number[],n:number){return p?.length===n&&new Set(p).size===n&&p.every(x=>Number.isInteger(x)&&x>=0&&x<n);}
function parity(p:number[]){let n=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)n^=Number(p[i]>p[j]);return n;}
function validState(s:any){return s&&permutation(s.CP,8)&&permutation(s.EP,12)&&s.CO?.length===8&&s.EO?.length===12&&s.CO.every((x:number)=>Number.isInteger(x)&&x>=0&&x<3)&&s.EO.every((x:number)=>x===0||x===1)&&s.CO.reduce((a:number,b:number)=>a+b,0)%3===0&&s.EO.reduce((a:number,b:number)=>a+b,0)%2===0&&parity(s.CP)===parity(s.EP);}
function create(generation:number,mac:string){
 if(![2,3,4].includes(generation)||!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(mac))throw Error('Invalid GAN connection parameters');
 const salt=Uint8Array.from(mac.split(':').reverse().map(x=>parseInt(x,16))),key=GAN_ENCRYPTION_KEYS[0];
 const crypt=new GanGen2CubeEncrypter(Uint8Array.from(key.key),Uint8Array.from(key.iv),salt);
 const driver=generation===2?new GanGen2ProtocolDriver():generation===3?new GanGen3ProtocolDriver():new GanGen4ProtocolDriver();
 return {
  command(type:string){if(!['REQUEST_FACELETS','REQUEST_BATTERY','REQUEST_HARDWARE','REQUEST_RESET'].includes(type))throw Error('Unsupported cube request');return crypt.encrypt(driver.createCommandMessage({type} as any)!);},
  encrypt:(data:Uint8Array)=>crypt.encrypt(data),decrypt:(data:Uint8Array)=>crypt.decrypt(data),
  async decode(data:Uint8Array,send:(m:Uint8Array)=>Promise<void>,disconnect:()=>void){
   if(data.length<16||data.length>128)throw Error('Invalid GAN packet length');
   const events=await driver.handleStateEvent({sendCommandMessage:(m:Uint8Array)=>send(crypt.encrypt(m)),disconnect} as any,crypt.decrypt(data));
   for(const e of events){
    if(e.type==='FACELETS'&&(!validState(e.state)||e.facelets!==toKociembaFacelets(e.state.CP,e.state.CO,e.state.EP,e.state.EO)))throw Error('Invalid GAN cube state');
    if(e.type==='MOVE'&&(!/^[URFDLB]'?$/.test(e.move)||!Number.isInteger(e.serial)))throw Error('Invalid GAN move');
    if(e.type==='GYRO'){const q=e.quaternion,n=Math.hypot(q.x,q.y,q.z,q.w);if(!Number.isFinite(n)||n<.7||n>1.3)throw Error('Invalid GAN orientation');}
   }
   return events;
  }
 };
}
export {create,validState,toKociembaFacelets,cubeTimestampLinearFit};
