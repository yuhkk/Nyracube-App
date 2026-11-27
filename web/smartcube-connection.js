/* One ordered native BLE session. Packets and reconnects never create synthetic turns. */
(function(root){'use strict';
const listeners=new Set(),pending=new Map(),S=root.SmartCubeCore;
let driver=null,queue=Promise.resolve(),sequence=0,poll=0,handshake=0,epoch=0,lastSerial=null,lastQ=null,basis=null,failures=0,sessionMac='';
const state={phase:'idle',code:'',generation:0,name:'',protocol:0,battery:null,cube:null,synced:false,gyro:false,quaternion:{x:0,y:0,z:0,w:1},devices:new Map(),packets:0,lastPacket:0};
const emit=e=>{for(const fn of [...listeners])try{fn(e,state);}catch(error){console.error('Smartcube subscriber',error);}};
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),base64=data=>btoa(String.fromCharCode(...data));
function cancel(){epoch++;clearInterval(poll);clearTimeout(handshake);poll=0;for(const [id,p]of pending){clearTimeout(p.timeout);p.reject(Error('disconnected'));}pending.clear();driver=null;lastSerial=null;state.synced=false;state.cube=null;state.gyro=false;lastQ=basis=null;queue=Promise.resolve();}
function available(){return !!root.AndroidBridge?.smartCubeScan;}
function scan(){if(!available()){state.phase='error';state.code='unsupported';emit({type:'STATUS'});return;}state.devices.clear();state.code='';root.AndroidBridge.smartCubeScan();}
function stopScan(){root.AndroidBridge?.smartCubeStopScan?.();if(state.phase==='scanning'){state.phase='idle';emit({type:'STATUS'});}}
function connect(id){cancel();state.phase='connecting';emit({type:'STATUS'});root.AndroidBridge?.smartCubeConnect?.(id);}
function disconnect(code=''){state.code=code;root.AndroidBridge?.smartCubeDisconnect?.();cancel();state.phase=code?'error':'disconnected';state.code=code;emit({type:'DISCONNECT',code});}
function send(data){return new Promise((resolve,reject)=>{if(!driver){reject(Error('disconnected'));return;}const id='smart-'+(++sequence),timeout=setTimeout(()=>{pending.delete(id);reject(Error('write_timeout'));},6500);pending.set(id,{resolve,reject,timeout});root.AndroidBridge.smartCubeWrite(id,base64(data),state.generation);});}
function request(type='REQUEST_FACELETS'){if(!driver)return Promise.reject(Error('disconnected'));return send(driver.command(type));}
function invalidate(code){state.synced=false;state.code=code;emit({type:'GAP',code});request().catch(()=>{});}
function accept(event,packet,tag){if(tag!==epoch)return;event.hostTime=Number.isFinite(packet.at)&&root.AndroidBridge?.monotonicMillis?performance.now()-Math.max(0,root.AndroidBridge.monotonicMillis()-packet.at):performance.now();event.recovered=event.type==='MOVE'&&event.localTimestamp===null;
 if(event.type==='FACELETS'){
  const serial=event.serial&255,diff=lastSerial===null?0:(serial-lastSerial)&255;if(diff>128)return;
  const fresh=S.fromFacelets(event.facelets),mismatch=state.cube&&S.signature(state.cube)!==S.signature(fresh);
  if(lastSerial!==null&&(diff||mismatch))emit({type:'GAP',code:'resynchronized'});
  state.cube=fresh;state.synced=true;lastSerial=serial;state.phase='connected';state.code='';clearTimeout(handshake);emit({...event,state:fresh});return;
 }
 if(event.type==='MOVE'){
  if(!state.synced||lastSerial===null)return;const serial=event.serial&255,diff=(serial-lastSerial)&255;if(diff===0||diff>128)return;if(diff!==1){invalidate('move_gap');return;}
  lastSerial=serial;state.cube=root.Cube.turn(state.cube,event.move);emit({...event,state:state.cube});return;
 }
 if(event.type==='GYRO'){
  const q=event.quaternion;lastQ=S.qNormalize({x:q.x,y:q.z,z:-q.y,w:q.w});if(!basis)basis=S.qInverse(lastQ);state.quaternion=S.qMultiply(basis,lastQ);state.gyro=true;emit({...event,quaternion:state.quaternion});return;
 }
 if(event.type==='BATTERY'){state.battery=event.batteryLevel;emit(event);return;}
 if(event.type==='HARDWARE'){state.hardware=event;emit(event);}
}
root.NyracubeSmartNative=function(packet){
 if(!packet||typeof packet.type!=='string')return;
 if(packet.type==='WRITE'){const p=pending.get(packet.id);if(!p)return;pending.delete(packet.id);clearTimeout(p.timeout);packet.ok?p.resolve():p.reject(Error(packet.error||'write_failed'));return;}
 if(packet.type==='DEVICE'){state.devices.set(packet.id,{id:packet.id,name:packet.name,rssi:packet.rssi});emit(packet);return;}
 if(packet.type==='STATUS'){
  if(['disconnected','error'].includes(packet.phase)){const code=packet.code||(packet.phase==='disconnected'&&state.phase==='error'?state.code:'');cancel();state.phase=code&&state.phase==='error'?'error':packet.phase;state.code=code;emit({type:'DISCONNECT',code});}
  else{state.phase=packet.phase;state.code=packet.code||'';emit(packet);}return;
 }
 if(packet.type==='LINK'){
  cancel();state.generation=packet.generation;state.protocol=packet.protocol;state.name=packet.name;sessionMac=packet.mac;state.phase='synchronizing';state.packets=0;state.battery=null;state.code='';failures=0;
  try{driver=root.GanProtocol.create(packet.protocol,packet.mac);const tag=epoch;emit({type:'STATUS'});handshake=setTimeout(()=>{if(tag!==epoch||state.synced)return;disconnect('sync_timeout');},12000);
   (async()=>{for(const type of ['REQUEST_FACELETS','REQUEST_HARDWARE','REQUEST_BATTERY']){if(tag!==epoch)return;await request(type);}})().catch(e=>{if(tag!==epoch)return;state.code=e.message;emit({type:'STATUS'});});let ticks=0;poll=setInterval(()=>{if(tag!==epoch)return;request(++ticks%6===0?'REQUEST_BATTERY':'REQUEST_FACELETS').catch(()=>{});},5000);
  }catch(e){disconnect('protocol_error');}return;
 }
 if(packet.type==='PACKET'&&packet.generation===state.generation&&driver){const tag=epoch;state.packets++;state.lastPacket=packet.at;queue=queue.then(async()=>{if(tag!==epoch||!driver)return;const events=await driver.decode(bytes(packet.data),send,disconnect);for(const e of events)accept(e,packet,tag);}).catch(()=>{if(tag!==epoch)return;if(++failures>=3){disconnect('decode_error');}else invalidate('decode_error');});}
};
async function resetSolved(){const tag=epoch;await request('REQUEST_RESET');if(tag!==epoch)return;driver=root.GanProtocol.create(state.protocol,sessionMac);lastSerial=null;state.synced=false;emit({type:'GAP',code:'reset'});await request('REQUEST_FACELETS');}
function calibrate(){if(lastQ)basis=S.qInverse(lastQ);state.quaternion={x:0,y:0,z:0,w:1};emit({type:'CALIBRATE'});}
root.SmartCubeConnection={state,available,scan,stopScan,connect,disconnect,request,calibrate,resetSolved,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
})(window);
