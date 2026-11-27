const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={performance,Uint8Array,DataView,setTimeout,clearTimeout,console};context.window={performance};vm.runInNewContext(fs.readFileSync(require.resolve('../web/vendor/gan-protocol.js'),'utf8'),context);const G=context.GanProtocol,fixture=require('./smartcube-protocol-vectors.json');
(async()=>{for(const gen of [2,3,4]){
 const vectors=fixture.vectors.filter(x=>x.generation===gen),driver=G.create(gen,fixture.mac);
 for(const v of vectors){const encrypted=Uint8Array.from(Buffer.from(v.encrypted,'hex')),plain=Uint8Array.from(Buffer.from(v.plain,'hex'));assert.equal(Buffer.from(driver.decrypt(encrypted)).toString('hex'),v.plain);assert.equal(Buffer.from(driver.encrypt(plain)).toString('hex'),v.encrypted);
  if(v.type==='COMMAND'){assert.equal(Buffer.from(driver.command('REQUEST_FACELETS')).toString('hex'),v.encrypted);continue;}
  const events=await driver.decode(encrypted,async()=>{},()=>{});const event=events.find(x=>x.type===v.type);assert(event,gen+' '+v.type);if(v.type==='FACELETS')assert.equal(event.facelets,v.expected);else assert.equal(event.move,v.expected);
 }
 await assert.rejects(driver.decode(new Uint8Array(3),async()=>{},()=>{}));assert.throws(()=>driver.command('WRITE_FIRMWARE'));
}
assert.throws(()=>G.create(7,fixture.mac));assert.throws(()=>G.create(4,'not-a-MAC'));
assert(!G.validState({CP:[0,0,2,3,4,5,6,7],CO:Array(8).fill(0),EP:Array.from({length:12},(_,i)=>i),EO:Array(12).fill(0)}));
console.log('PASS GAN protocol: Gen2/3/4 facelet and move packets, independent AES-CBC vectors, overlapping block encryption, command framing and invalid input.');})().catch(e=>{console.error(e);process.exit(1)});
