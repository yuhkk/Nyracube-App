/* GAN training surfaces share Nyracube's shell, preferences, sounds and modal treatment. */
(function(root){'use strict';
const C=root.SmartCubeCore,B=root.SmartCubeConnection,$=s=>document.querySelector(s);
let h,run=null,pending=null,raf=0,rotationTimer=0,discovered=0,smartTimer=null,armed=null,lastScramble=null,displayQ={x:0,y:0,z:0,w:1};
let cachedScramble=null,cachedTarget=null;
let connectionReturn=null,connectionOpen=false,connectionPhase=null,autoPair=false,pendingCase=null,smartScramble=null,lastOnline=false,finishTimer=0;
const motion=new root.SmartCubeMotion();
function modeIcon(){return '<svg class="smartcube-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5 7 4v8l-7 4-7-4V9Zm-7 4 7 4 7-4m-7 4v8"/><path stroke-width=".8" d="M5.333 7.667l7 4v8M7.667 6.333l7 4v8M12.333 6.333l-7 4v8M14.667 7.667l-7 4v8M3 11.667l7 4 7-4M3 14.333l7 4 7-4"/><path class="smartcube-signal" d="M16 2a8 8 0 0 1 6 6m-6-3a5 5 0 0 1 3 3"/></svg>';}
function hubButton(){return act('connection',bluetooth+'<i class="smart-connect-dot" data-online="'+online()+'"></i>',`data-hold="align" aria-keyshortcuts="Shift+F10" aria-label="${t('Smartcube verbinden','Connect smartcube')}" title="Smartcube"`,'icon-btn hub-bluetooth');}
function optionRow(key,label){return `<div class="setting-row"><span>${label}</span>${act('option','',`data-key="${key}" role="switch" aria-label="${esc(label)}" aria-checked="${prefs().settings[key]!==false}"`,'switch')}</div>`;}
function connectionBody(){
 const s=B.state,last=lastDevice();
 const device=last?deviceName(last):esc(s.name||'Smartcube');
 if(online())return `<div class="smart-connect-content">
  <div class="smart-connected-heading"><span class="smart-link-dot" data-online="true"></span><div>${device}<small data-smart-connection-status></small></div></div>
  <div class="smart-compact-cube"><canvas id="smart-connection-cube" aria-label="${t('Live-Würfel','Live cube')}"></canvas></div>
  <div class="gyro-reset-actions">${act('calibrate',resetLabel(),'','primary')}${gyroInfo()}</div>
 </div>`;
 const busy=['scanning','connecting','synchronizing'].includes(s.phase);
 const scanLabel=busy?(s.phase==='scanning'?t('Suche läuft …','Searching …'):t('Verbinde …','Connecting …')):last?t('Erneut verbinden','Reconnect'):t('Smartcube suchen','Find smartcube');
 return `<div class="smart-connect-content">
  ${last?`<div class="smart-last-device">${device}</div>`:''}
  <p class="small smart-connect-message" role="status">${esc(s.code?errorText(s.code):statusText())}</p>
  <div class="smart-compact-devices"></div>
  ${act('scan',scanLabel,busy?'disabled':'','primary')}
  ${s.phase==='off'?act('bluetooth',t('Bluetooth einschalten','Enable Bluetooth')):''}
  ${['permission','permission_denied'].includes(s.code)?act('permission-settings',t('Berechtigungen öffnen','Open permissions')):''}
 </div>`;
}
function lastDevice(){try{const v=JSON.parse(localStorage.getItem('nyracube.smartcube.device.v1')||'null');return v&&typeof v.id==='string'&&v.id.length<150&&typeof v.name==='string'?v:null;}catch{return null;}}
const renameLabel=()=>t('Würfel umbenennen','Rename cube');
const resetLabel=()=>t('Würfel ausrichten','Align cube');
const holdingHint=()=>t('Halte den Würfel gerade vor dich, mit Weiß oben und Grün vorn.','Hold the cube straight in front of you, with white on top and green facing you.');
function deviceName(device){
 return act('device-name',esc(deviceLabel(device.id,device.name)),`data-hold="rename" data-device="${esc(device.id)}" aria-keyshortcuts="Shift+F10"`,'smart-device-name');
}
function info(label,body,cls){
 return `<details class="smart-info ${cls}"><summary aria-label="${label}">${h.icon('info')}</summary><p>${body}</p></details>`;
}
function gyroInfo(){return info(t('Würfelhaltung','Cube orientation'),holdingHint(),'gyro-reset-info');}
function connectionInfo(){
 return info(t('Verbindungshilfe','Connection help'),t('Schalte Bluetooth ein, wecke den Würfel mit einer Drehung und schließe andere Würfel-Apps. Halte den Gerätenamen gedrückt, um den Würfel umzubenennen.','Turn on Bluetooth, wake the cube with a turn and close other cube apps. Press and hold the device name to rename the cube.'),'smart-connection-info');
}
function statusButton(){
 return act('cube-status',bluetooth,`data-hold="align" data-online="${online()}" aria-keyshortcuts="Shift+F10" aria-label="${statusText()}"`,'icon-btn smart-cube-status');
}
function aliases(){try{return JSON.parse(localStorage.getItem('nyracube.smartcube.aliases.v1'))||{};}catch{return {};}}
function deviceLabel(id,fallback){const names=aliases();return Object.hasOwn(names,id)?names[id]:fallback;}
function rememberDevice(id){const d=B.state.devices.get(id);if(!d)return;try{localStorage.setItem('nyracube.smartcube.device.v1',JSON.stringify({id:d.id,name:d.name}));}catch{}}
function renameCube(id){
 const last=B.state.devices.get(id)||lastDevice();if(!last||last.id!==id)return;
 const after=connectionReturn;
 connectionOpen=false;connectionReturn=null;
 modal(renameLabel(),`<form id="smart-rename-form"><label for="smart-cube-alias">${t('Name','Name')}</label><input id="smart-cube-alias" maxlength="40" value="${esc(deviceLabel(last.id,last.name))}" autocomplete="off"><button type="submit" class="primary">${t('Speichern','Save')}</button></form>`);
 const form=$('#smart-rename-form');
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const names=aliases(),name=$('#smart-cube-alias').value.trim();
  if(name&&name!==last.name)Object.defineProperty(names,last.id,{value:name,enumerable:true,configurable:true});else delete names[last.id];
  localStorage.setItem('nyracube.smartcube.aliases.v1',JSON.stringify(names));
  openConnection(after);
 });
}
function openConnection(after=null){h.closeDialog();connectionReturn=null;connectionOpen=false;connectionPhase=null;modal(t(online()?'Smartcube verbunden':'Smartcube verbinden',online()?'Smartcube connected':'Connect smartcube'),connectionBody(),connectionInfo());$('.smart-dialog').classList.add('smart-connect-dialog');connectionReturn=after;connectionOpen=true;refreshConnection();tick();}
function dialogClosed(){if(!connectionOpen||$('.smart-connect-dialog'))return;connectionOpen=false;autoPair=false;B.stopScan();const after=connectionReturn;connectionReturn=null;if(online()&&after)queueMicrotask(after);else if(h.route().screen==='smart-connect')queueMicrotask(()=>h.back());else if(online()&&h.route().screen==='read-setup')queueMicrotask(setup);}
function trainCase(id,variant){if(online()){trainAlgorithm(id,variant);return;}const offline=()=>h.navigate('practice-setup',{caseId:id,caseVariant:variant});if(!B.available()){offline();return;}if(prefs().settings.promptForCube===false){offline();return;}pendingCase={id,variant};modal(t('Mit Smartcube üben?','Practise with a smartcube?'),`<p>${t('Verbinde deinen Würfel für automatische Zugprüfung und Zeitmessung.','Connect your cube for automatic move checks and timing.')}</p><div class="smart-dialog-actions">${act('connect-case',t('Smartcube verbinden','Connect smartcube'),'','primary')}${act('manual-case',t('Ohne Smartcube üben','Practise without a smartcube'))}</div>${optionRow('promptForCube',t('Diesen Hinweis anzeigen','Show this prompt'))}`);$('.smart-dialog').classList.add('smart-case-prompt');}
function timerAvailable(data=root.TimerUI?.getData()){const type=data?.types.find(x=>x.id===data.selectedType);return online()&&type?.puzzle==='333'&&!type.blind;}
function getTimerState(){return{tracking:smartTimer,armed:!!armed,scramble:smartScramble,connected:online()};}
function timerChanged(){if(timerAvailable()){smartTimerEvent({type:'FACELETS',hostTime:performance.now()});tick();}}
function skipRotations(m){while(m?.current()?.rotation)m.rotationDone();}
function abortTimer(){const clock=root.TimerUI?.getClock();if(clock?.phase==='inspection'){clock.endDnf();armed=null;return;}if(!smartTimer||clock?.phase!=='running')return;const ms=Math.max(1,Math.round(clock.elapsed())),smart=smartTimer.analysis.finish(ms,false);clock.complete(ms,'DNF',{smart});smartTimer=null;armed=null;smartScramble=null;}
const t=(de,en)=>root.NyracubeLocale?.language==='en'?en:de,esc=s=>h.esc(String(s)),prefs=()=>h.preferences().smartCube;
const act=(a,text,attrs='',cls='secondary')=>`<button class="${cls}" data-smart="${a}" ${attrs}>${text}</button>`;
const bluetooth='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10-5 4V3l5 4L7 17"/></svg>';
const fmt=ms=>ms===null?'—':(Math.max(0,ms)/1000).toLocaleString(t('de-DE','en-GB'),{minimumFractionDigits:2,maximumFractionDigits:2}),online=()=>B.state.synced&&B.state.phase==='connected';
const liveCanvas=()=>$('#smart-connection-cube')||$('#smart-live-cube')||$('#smart-timer-cube');
function save(){h.save();}
function enabled(mode){return online()&&['notation','algorithms','timer'].includes(mode);}
function modeRow(){return '';}
function settingsCard(){return `<section class="preferences-section"><div class="preference-heading">Smartcube</div><div class="settings-card">${act('connection',modeIcon()+`<span><strong>Smartcube</strong><small data-smart-status>${esc(statusText())}</small></span>`+h.icon('chevron'),'','smart-connection-entry')}${optionRow('promptForCube',t('Verbindungshinweis beim Falltraining','Connection prompt for case practice'))}</div></section>`;}
function notationEntry(){return '';}
function algorithmButton(){return '';}
function modal(title,body,infoMarkup=''){h.closeDialog();root.CFOP?.getPlayer()?.pause();const el=document.createElement('div');el.className='dialog-backdrop smart-backdrop';el.innerHTML=`<section class="dialog smart-dialog" role="dialog" aria-modal="true" tabindex="-1"><div class="choice-title"><h2>${title}</h2>${infoMarkup}${act('close',h.icon('close'),`aria-label="${t('Schließen','Close')}"`,'icon-btn')}</div>${body}</section>`;h.app.append(el);document.body.classList.add('overlay-open');for(const child of h.app.children)if(child!==el){child.inert=true;child.dataset.modalInert='true';}el.querySelector('section').focus({preventScroll:true});h.syncNative();}
function onboarding(){if(!B.available()||prefs().onboarded||$('.dialog-backdrop'))return;modal(t('Hast du einen Smartcube?','Do you have a Smartcube?'),`<div class="smart-welcome-icon">${bluetooth}</div><p>${t('Verbinde deinen Smartcube, um Züge live zu sehen, Algorithmen zu prüfen und Zeiten automatisch zu messen.','Connect your Smartcube to see live moves, check algorithms and time your solves automatically.')}</p><div class="smart-dialog-actions">${act('onboard-yes',t('Ja, Smartcube verbinden','Yes, connect Smartcube'),'','primary')}${act('onboard-no',t('Ohne Smartcube weiter','Continue without a Smartcube'))}</div>`);}
function statusText(){const s=B.state;return s.phase==='connected'?t('Verbunden · Stellung synchronisiert','Connected · state synchronized'):s.phase==='scanning'?t('Suche nach deinem Würfel …','Looking for your cube …'):s.phase==='connecting'?t('Verbindung wird aufgebaut …','Connecting …'):s.phase==='synchronizing'?t('Würfelstellung wird gelesen …','Reading cube state …'):s.phase==='off'?t('Bluetooth ist ausgeschaltet','Bluetooth is off'):s.phase==='error'?errorText(s.code):t('Nicht verbunden','Not connected');}
function errorText(code){const texts={permission_denied:['Erlaube „Geräte in der Nähe“, um deinen Würfel zu finden.','Allow Nearby devices to find your cube.'],permission:['Die Bluetooth-Berechtigung fehlt.','Bluetooth permission is missing.'],none_found:['Kein Smartcube gefunden. Wecke ihn mit einem Zug und schließe andere Würfel-Apps.','No Smartcube found. Turn a face and close other cube apps.'],sync_timeout:['Verbunden, aber keine gültige Stellung empfangen. Andere Würfel-Apps schließen, Würfel wecken und erneut verbinden.','Connected, but no valid state received. Close other cube apps, wake the cube and reconnect.'],decode_error:['Die Daten konnten nicht gelesen werden. Bitte erneut verbinden.','Could not read cube data. Please reconnect.'],firmware_unsupported:['Diese Smartcube-Firmware wird noch nicht unterstützt.','This Smartcube firmware is not supported yet.'],background:['Die Verbindung wurde im Hintergrund getrennt. Bitte erneut verbinden.','Disconnected in the background. Please reconnect.'],connect_timeout:['Der Würfel antwortet nicht. Wecke ihn mit einer Drehung und suche erneut.','The cube did not respond. Wake it with a turn and scan again.'],bluetooth_off:['Bitte schalte Bluetooth ein.','Please enable Bluetooth.'],unsupported:['Dieses Gerät unterstützt kein Bluetooth LE.','This device does not support Bluetooth LE.']};return t(...(texts[code]||[t('Verbindung unterbrochen. Suche erneut nach deinem Würfel.','Connection interrupted. Scan for your cube again.'),'Connection interrupted. Scan for your cube again.']));}
function renderConnection(){h.app.innerHTML=h.shell(`<div class="trainer-content"><div class="page-title"><span class="eyebrow">Smartcube</span><h1>${t('Deinen Würfel verbinden','Connect your cube')}</h1></div>${act('connection',t('Verbindung öffnen','Open connection'),'','primary')}</div>`,true,'Smartcube');queueMicrotask(()=>openConnection());}
function refreshConnection(){
 const title=$('.smart-connect-dialog .choice-title h2');
 if(title)title.textContent=t(online()?'Smartcube verbunden':'Smartcube verbinden',online()?'Smartcube connected':'Connect smartcube');
 document.querySelectorAll('.hub-bluetooth .smart-connect-dot,.smart-cube-status').forEach(el=>{
  el.dataset.online=String(online());
  if(el.classList.contains('smart-cube-status'))el.setAttribute('aria-label',statusText());
 });
 document.querySelectorAll('[data-smart-status]').forEach(el=>el.textContent=statusText());
 const readIcon=$('[data-smart-read-icon]');if(readIcon&&online())readIcon.innerHTML=modeIcon();
 const box=$('.smart-connect-content');if(!box)return;
 const phase=online()?'connected':B.state.phase+'|'+B.state.code;
 if(connectionPhase!==phase){
  const holder=document.createElement('div');holder.innerHTML=connectionBody();
  box.replaceWith(holder.firstElementChild);connectionPhase=phase;if(online())tick();
 }
 const status=$('[data-smart-connection-status]');
 if(status&&online())status.textContent=B.state.battery==null?t('Verbunden','Connected'):t('Akku ','Battery ')+B.state.battery+' %';
 const list=$('.smart-compact-devices');
 if(list){
  for(const d of B.state.devices.values()){
   const existing=[...list.children].find(el=>el.dataset.device===d.id);
   if(existing)continue;
   list.insertAdjacentHTML('beforeend',act('pair',`<span>${esc(deviceLabel(d.id,d.name))}</span>${h.icon('chevron')}`,`data-device="${esc(d.id)}" data-hold="rename" aria-keyshortcuts="Shift+F10"`,'smart-device secondary'));
  }
 }
 const last=lastDevice();
 if(autoPair&&last&&B.state.phase==='scanning'&&B.state.devices.has(last.id)){autoPair=false;B.connect(last.id);}
}
function range(id,label,value,max){return `<div class="round-size"><label class="speed-label" for="${id}"><span>${label}</span><output id="${id}-output">${value}</output></label><input id="${id}" type="range" min="1" max="${max}" step="1" value="${value}"><div class="range-ends"><span>1</span><span>${max}</span></div></div>`;}
function renderSetup(){const s=prefs().settings;h.app.innerHTML=h.shell(`<div class="trainer-content smart-setup"><section class="page-title"><span class="eyebrow">Smartcube</span><h1>${t('Lesen. Drehen. Direktes Feedback.','Read. Turn. Instant feedback.')}</h1><p>${t('Führe die Folge an deinem Smartcube aus.','Perform the sequence on your smartcube.')}</p></section><details class="panel round-settings smart-round-settings"><summary>${t('Runde vorbereiten','Prepare your round')}<span>${s.length} · ${s.rounds}</span></summary>${range('smart-length',t('Züge pro Folge','Moves per sequence'),s.length,20)}${range('smart-rounds',t('Runden','Rounds'),s.rounds,50)}</details><section class="panel smart-setup-options"><details class="smart-movements"><summary>${t('Deine Bewegungen','Your moves')}</summary><div class="smart-levels">${act('level',t('Außenflächen','Face turns'),'data-value="basic" aria-pressed="'+(s.level==='basic')+'"','chip')}${act('level',t('Alle Bewegungen','All moves'),'data-value="all" aria-pressed="'+(s.level==='all')+'"','chip')}</div></details>${optionRow('arrows',t('Zugpfeile anzeigen','Show turn arrows'))}</section>${act('connection',modeIcon()+'<span data-smart-status>'+esc(statusText())+'</span>'+h.icon('chevron'),'','smart-connection-entry secondary')}${act('start-notation',t('Runde starten','Start round'),'','primary')}</div>`,true,'Smartcube');}
function setup(){h.navigate('smart-setup');}
function ensureConnected(request){prefs().owner=true;save();if(online())return true;pending=request;openConnection(()=>{const p=pending;pending=null;if(!p)return;if(p.kind==='notation')startNotation();else startRun(p.kind,p.items,p.repeat);});return false;}
function buildNotation(){const s=prefs().settings,bases=s.level==='all'?'URFDLBrludfbMESxyz':'URFDLB',suffix=['',"'",'2'];return Array.from({length:s.rounds},()=>({tokens:Array.from({length:s.length},()=>bases[Math.floor(Math.random()*bases.length)]+suffix[Math.floor(Math.random()*3)]),title:'Smartcube'}));}
function startNotation(){if(!ensureConnected({kind:'notation'}))return;startRun('notation',buildNotation(),false);}
function trainAlgorithm(id,variant){const state=h.preferences().cfopPractice,found=root.CFOPPractice.find(id);if(!found?.c){h.toast(t('Dieser Fall ist nicht verfügbar.','This case is unavailable.'));return;}const v=root.CFOPPractice.variants(state,id).find(x=>x.id===variant)||root.CFOPPractice.preferred(state,id),items=[{tokens:v.tokens.slice(),title:found.c.title||t('Fall ','Case ')+found.c.number,id,variant:v.id}];if(!ensureConnected({kind:'algorithms',items,repeat:true}))return;startRun('algorithms',items,true);}
function startPractice(rows){const items=root.AlgorithmDrill.ordered(rows,rows.length,'random').map(x=>{const found=root.CFOPPractice.find(x.id);return found?.c&&x.v?{tokens:x.v.tokens.slice(),title:found.c.title||t('Fall ','Case ')+found.c.number,id:x.id,variant:x.v.id}:null;}).filter(Boolean);if(!items.length)return;if(!online())return;startRun('algorithms',items,items.length===1,true);}
function startRun(kind,items,repeat,mixed=false){clearTimeout(rotationTimer);clearTimeout(finishTimer);const opt=practice().drill.options,flip=kind==='algorithms'&&opt.top==='yellow';run={kind,items,repeat,mixed,task:0,iteration:0,events:[],results:[],started:null,shownTime:null,invalid:false,paused:false,flip,rotationSince:null};const initial=flip?root.Cube.turn(B.state.cube,'z2'):B.state.cube;if(drill())run.drill={options:{...opt},phase:'loading',memory:false,streak:0,serial:0};run.matcher=new C.Matcher(items[0].tokens,initial,{reversible:kind==='notation'});run.quaternion=referenceQuaternion();run.rotationBasis=run.quaternion;h.navigate('smart-loop');run.paused=false;renderLoop();if(drill())prepareCase();}
const practice=()=>h.preferences().cfopPractice;
const drill=()=>run?.kind==='algorithms';
function drillItem(id,variant){
 const found=root.CFOPPractice.find(id),v=root.CFOPPractice.variants(practice(),id).find(x=>x.id===variant)||root.CFOPPractice.preferred(practice(),id);
 return {id,variant:v.id,tokens:v.tokens.slice(),title:found.c.title||t('Fall ','Case ')+found.c.number};
}
function drillMarkup(){
 return `<section class="drill-controls"><div id="drill-buttons"></div></section>`;
}
function drawDrillControls(){
 if(!drill()||!$('#drill-streak-dots'))return;
 const d=run.drill,el=$('#drill-buttons'),setting=d.options,phase=d.phase;
 const dots=$('#drill-streak-dots'),streakKey=d.streak+'/'+setting.streak;
 if(dots.dataset.streak!==streakKey){
  dots.dataset.streak=streakKey;
  dots.setAttribute('aria-label',t('Erfolge in Folge','Consecutive successes'));
  dots.setAttribute('aria-valuenow',d.streak);dots.setAttribute('aria-valuemax',setting.streak);dots.innerHTML=Array.from({length:setting.streak},(_,i)=>'<i class="'+(i<d.streak?'complete':'')+'"></i>').join('');
 }
 const key=[phase,d.memory,d.error,run.paused].join('|');if(el.dataset.render===key)return;el.dataset.render=key;
 const button=(key,de,en)=>act('drill-'+key,t(de,en),'','secondary');
 el.innerHTML=phase==='review'?button('next','Weiter · U4','Continue · U4')+button('redo','Wiederholen','Repeat'):
 phase==='setup'||phase==='loading'||phase==='setup-error'?button('bypass','Aufstellen überspringen · U4','Skip setup · U4')+(d.error?button('prepare','Neu berechnen','Recalculate'):''):
 button('recall',d.memory?'Hilfe zeigen · R4':'Aus dem Kopf · R4',d.memory?'Show help · R4':'From memory · R4')+
 button('forgot','Algorithmus vergessen','Forgot algorithm')+button('hard','Zu schwierig','Too difficult');
}
function drillSettings(){
 const options=run.drill.options,sets=practice().drill.sets;
 modal(t('Trainingsset & Ablauf','Training set & settings'),`<div id="drill-config" class="practice-extra-content"><label class="drill-setting">${t('Trainingsset','Training set')}<select id="drill-preset"><option value="">${t('Aktuelle Fälle','Current cases')}</option>${sets.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')}</select></label><div id="drill-config-fields">${root.TrainingSets.config(options)}</div>${act('drill-apply',t('Mit dieser Auswahl starten','Start with this selection'),'','primary')}</div>`);
 $('#drill-preset').onchange=e=>{$('#drill-config-fields').innerHTML=root.TrainingSets.config(sets[e.target.value]?.options||options);};
}
function rateDrill(rating,reason){
 const item=currentItem(),v=root.CFOPPractice.variants(practice(),item.id).find(v=>v.id===item.variant);
 if(v)root.CFOPPractice.rate(practice(),v,rating,Date.now(),null,reason);
 save();
}
function beginAttempt(){
 if(!online()||run.paused)return;
 const d=run.drill;d.serial++;d.phase='perform';d.error=false;d.assisted=!d.memory;d.gesture=null;
 run.matcher=new C.Matcher(currentItem().tokens,referenceState());
 run.started=null;run.events=[];run.invalid=false;run.rotationWrong=false;run.rotationBasis=referenceQuaternion();
 updateLoop(true);
}
async function prepareCase(){
 const active=run,d=run.drill,ticket=++d.serial;
 d.phase='loading';d.error=false;d.gesture=null;run.started=null;run.rotationWrong=false;clearTimeout(rotationTimer);rotationTimer=0;
 const initial=referenceState(),id=currentItem().id,P=root.CFOPPractice;
 const target=root.AlgorithmDrill.holding(P.representative(P.find(id).c),d.options.top);
 const current=()=>active===run&&d.serial===ticket&&!active.paused&&h.route().screen==='smart-loop';
 if(C.signature(target)===C.signature(initial)){beginAttempt();return;}
 updateLoop(true);
 try{
  let tokens;
  // Use the short inverse if it sets up this exact position, including normalized slices.
  const rev=P.inverse(currentItem().tokens),plan=C.compile(rev,initial);
  const short=plan.steps.flatMap(step=>step.paths[0]);
  if(C.signature(C.apply(initial,short))===C.signature(target))tokens=P.simplifyMoves(short);
  else{
   const delta=P.compose(P.invertCubies(P.cubies(initial)),P.cubies(target));
   const result=await root.TimerUI.requestCaseScramble(delta);
   if(!current())return;
   tokens=P.simplifyMoves(result.tokens||[]);
  }
  if(!current())return;
  if(C.signature(referenceState())!==C.signature(initial)){prepareCase();return;}
  if(!tokens.length||C.signature(C.apply(initial,tokens))!==C.signature(target))throw Error('setup');
  run.matcher=new C.Matcher(tokens,initial);d.phase='setup';updateLoop(true);
 }catch(e){if(current()){d.phase='setup-error';d.error=true;updateLoop(true);}}
}
function nextCard(advance,skip=false){
 const d=run.drill;
 if(advance&&run.items.length>1){
  if(run.mixed||d.options.order==='ordered')run.task=(run.task+1)%run.items.length;
  else{
   const P=root.CFOPPractice,previous=currentItem().id;
   let rows=run.items.map(x=>{
    const v=P.variants(practice(),x.id).find(v=>v.id===x.variant);
    return {...x,r:P.record(practice(),v),stat:prefs().caseStats?.[x.id]};
   });
   // Explicit skip always selects another case. Adaptive practice may repeat a weak case once.
   if(skip||d.options.order==='random'||d.lastRepeat===previous)rows=rows.filter(x=>x.id!==previous);
   const next=root.AlgorithmDrill.ordered(rows,1,d.options.order)[0];
   if(next){d.lastRepeat=next.id===previous?previous:null;run.task=run.items.findIndex(x=>x.id===next.id);}
  }
  d.memory=false;
 }
 if(advance)d.streak=0;
 prepareCase();
}
function toggleRecall(){
 const d=run.drill;d.memory=!d.memory;
 if(!d.memory)d.assisted=true;
 else if(!run.matcher.index&&!run.matcher.prefix.length)d.assisted=false;
 updateLoop();
}
function drillAction(action){
 if(!drill()||!online())return;
 if(run.paused&&action!=='apply')return;
 const d=run.drill,item=currentItem();
 switch(action){
 case 'settings':drillSettings();break;
 case 'apply':{
  const set=practice().drill.sets[$('#drill-preset').value],opt=root.TrainingSets.read($('#drill-config'),d.options);
  practice().drill.options=opt;save();h.closeDialog();
  const rows=set?set.ids.map(id=>({id,v:root.CFOPPractice.preferred(practice(),id)})):run.items.map(x=>({id:x.id,v:{id:x.variant}}));
  const unique=[...new Map(rows.map(x=>[x.id,x])).values()];
  startRun('algorithms',unique.map(x=>drillItem(x.id,x.v.id)),true);break;}
 case 'variant':{
  const vv=root.CFOPPractice.variants(practice(),item.id);
  root.ChoiceMenu.open({title:t('Algorithmus auswählen','Select algorithm'),value:item.variant,options:vv.map(v=>({value:v.id,label:v.label+' · '+v.tokens.join(' ')})),onSelect:value=>{
   run.items[run.task]=drillItem(item.id,value);d.streak=0;prepareCase();
  }});break;}
 case 'bypass':beginAttempt();break;
 case 'prepare':case 'redo':d.streak=0;prepareCase();break;
 case 'recall':toggleRecall();break;
 case 'next':nextCard(true);break;
 case 'forgot':rateDrill('fail','sequence');d.streak=0;d.memory=false;d.assisted=true;updateLoop();break;
 case 'hard':rateDrill('fail','turning');d.streak=0;nextCard(true,true);break;
 }
}
function finishDrill(result){
 const d=run.drill,item=currentItem();
 const stat=root.AlgorithmDrill.stats(prefs(),item.id,item.tokens,practice());
 const previousBest=stat.best;
 const improved=result.timeMs!==null&&root.AlgorithmDrill.add(result,stat);
 if(result.timeMs===null)stat.total++;
 const clean=!run.invalid&&!run.matcher.errors&&!run.matcher.manual;
 rateDrill(clean?(d.assisted?'help':'safe'):'fail',clean?null:'turning');
 d.streak=clean&&d.memory&&!d.assisted?d.streak+1:0;
 run.iteration++;run.shownTime=result.timeMs;run.results.push(result);if(run.results.length>100)run.results.shift();run.started=null;
 if(improved)successNotice(result.timeMs,previousBest);
 if(d.streak>=d.options.streak){
  if(d.options.automatic===true){h.toast(t('Serie geschafft','Streak complete'));nextCard(true);}
  else{d.phase='review';d.gesture=null;updateLoop(true);}
 }else prepareCase();
}
// Process each turn immediately. Four equal turns restore the physical position.
// Restore progress from before the gesture only when the quartet was not a valid sequence.
function gesture(event,move){
 const d=run.drill,p=d.phase,m=run.matcher;
 if(event.recovered){d.gesture=null;return false;}
 const face=move[0];
 if(!['U','R','L','D'].includes(face)){d.gesture=null;return false;}
 const permitted=face==='U'?['setup','review','setup-error','loading'].includes(p):face==='R'?p==='perform':['perform','review','setup','setup-error'].includes(p);
 if(!permitted){d.gesture=null;return false;}
 if(!d.gesture||d.gesture.move!==move||event.hostTime-d.gesture.at>1400){
  const matches=(p==='perform'||p==='setup')&&m.current()?.paths.some(path=>m.prefix.every((x,i)=>path[i]===x)&&path[m.prefix.length]===move);
  d.gesture={move,legal:matches,count:1,at:event.hostTime,index:m.index,snapshot:{prefix:m.prefix.slice(),wrong:m.wrong.slice(),errors:m.errors,moves:m.moves,started:run.started,events:run.events.length}};
  return false;
 }
 const g=d.gesture;g.count++;g.at=event.hostTime;
 if(g.count!==4||g.legal&&m.errors===g.snapshot.errors)return false;
 d.gesture=null;
 Object.assign(m,{index:g.index,prefix:g.snapshot.prefix,wrong:g.snapshot.wrong,errors:g.snapshot.errors,moves:g.snapshot.moves});
 run.started=g.snapshot.started;run.events.length=g.snapshot.events;
 if(face==='U'&&p!=='review')beginAttempt();else if(face==='R')toggleRecall();else if(face==='D'){d.streak=0;prepareCase();}else nextCard(true,face==='L');
 return true;
}

function referenceState(){return run?.flip?root.Cube.turn(B.state.cube,'z2'):B.state.cube;}
function referenceQuaternion(){const q=B.state.quaternion;if(!run?.flip)return q;const x=C.qAxis(2,Math.PI);return C.qMultiply(C.qMultiply(x,q),C.qInverse(x));}
function currentItem(){return run.items[Math.min(run.task,run.items.length-1)];}
function renderLoop(){if(!run){setup();return;}h.app.innerHTML=h.shell(`<div class="trainer-content smart-loop"><div class="drill-case-heading"><h1 id="smart-alg-title" ${run.mixed?'class="visually-hidden"':''}></h1><span id="smart-round-count" class="visually-hidden"></span>${drill()?'<canvas id="drill-case-pattern" aria-hidden="true"></canvas>':''}</div><div class="smart-clock"><output id="smart-time">0.000</output><span>s</span></div><p id="smart-run-status" role="status" aria-live="polite"></p><div class="smart-cube-stage"><canvas id="smart-live-cube" aria-label="${t('Live-Würfel mit nächstem Zug','Live cube with next move')}"></canvas></div>${drill()?'<div id="drill-streak-dots" role="progressbar"></div>':''}<div id="smart-follow-formula" class="smart-follow-formula" aria-label="${t('Zugfolge','Move sequence')}"></div><div id="smart-undo" class="smart-undo" hidden></div><div id="smart-rotation" class="smart-rotation" hidden>${act('confirm-rotation',t('Umgegriffen · Weiter','Regripped · Continue'))}<p class="small muted">${t('Manuell bestätigte Drehungen zählen nicht für Bestzeiten.','Manually confirmed regrips are not eligible for personal bests.')}</p></div>${drill()?drillMarkup():''}<details class="smart-loop-options"><summary>${t('Einstellungen','Settings')}</summary>${run.kind==='algorithms'?`<div class="setting-row"><span>${t('Gyrosensor','Gyroscope')}</span>${act('gyro-view','',`role="switch" aria-label="Gyro" aria-checked="${prefs().settings.gyroView!==false}"`,'switch')}</div>`:`<p class="small muted">${t('Die Trainingsansicht bleibt fest. Der Gyro prüft nur ganze Würfeldrehungen.','The training view stays fixed. The gyro only checks whole-cube rotations.')}</p>`}${optionRow('arrows',t('Zugpfeile anzeigen','Show turn arrows'))}</details><section class="panel smart-statistics" id="smart-statistics"></section></div>`,true,'Smartcube');updateLoop(true);tick();}
function updateLoop(rebuild=false){if(!run||!$('.smart-loop'))return;const m=run.matcher,item=currentItem();$('#smart-alg-title').textContent=item.title;$('#smart-round-count').textContent=run.repeat?String(run.iteration+1):`${run.task+1} / ${run.items.length}`;
 const status=$('#smart-run-status');status.textContent=!online()?t('Verbindung unterbrochen. Bitte erneut verbinden.','Connection lost. Please reconnect.'):run.finishing?t('Runde geschafft.','Round complete.'):run.paused?t('Tippe auf Bluetooth, um das Training fortzusetzen.','Tap Bluetooth to resume training.'):run.rotationWrong?t('Bringe den Würfel zurück in die vorherige Haltung.','Return the cube to its previous orientation.'):m.wrong.length?t('Diesen Zug zurückdrehen, dann geht es weiter.','Undo this move, then continue.'):run.started===null?t('Bereit. Der erste Zug startet die Zeit.','Ready. The first move starts the clock.'):t('Folge dem nächsten Zug.','Follow the next move.');
 const d=run.drill,settingUp=d?.phase==='setup';
 if(d&&!run.paused&&online()){
  if(d.phase==='loading')status.textContent=t('Fall wird vorbereitet …','Preparing case …');
  else if(d.phase==='setup-error')status.textContent=t('Aufstellung neu berechnen oder direkt die Zugfolge üben.','Recalculate setup or practise the moves directly.');
  else if(settingUp)status.textContent=t('Fall aufstellen','Set up the case');
  else if(d.phase==='review')status.textContent=d.options.automatic==='turn'?t('Serie geschafft. Drehe eine Seite für den nächsten Fall.','Streak complete. Turn a face for the next case.'):t('Serie geschafft.','Streak complete.');
  else if(!m.wrong.length&&!run.rotationWrong)status.textContent=d.memory?t('Aus dem Kopf','From memory'):t('Mit Anleitung','With guidance');
 }
 if(online()&&!run.paused&&(m.wrong.length||run.rotationWrong))status.textContent='';
 const canShow=!d||d.phase==='perform'||settingUp;
 const formula=$('#smart-follow-formula');
 formula.hidden=!!(m.wrong.length||run.rotationWrong||!canShow||d?.memory&&!settingUp);if(rebuild)formula.innerHTML=m.plan.tokens.map((token,i)=>`<span data-smart-step="${i}">${esc(token)}</span>`).join('');for(const el of formula.children){const i=Number(el.dataset.smartStep);el.classList.toggle('done',i<m.index);el.classList.toggle('current',i===m.index);el.classList.toggle('pending-turn',i===m.index&&m.prefix.length>0);}
 const fixes=m.corrections();$('#smart-undo').hidden=!canShow||(!fixes.length&&!run.rotationWrong);$('#smart-undo').textContent=run.rotationWrong?run.rotationUndo||t('Zurückdrehen','Undo rotation'):fixes.join(' ');
 if(d){
  drawDrillControls();
  const faded=d.options.fade&&d.phase==='perform'&&m.moves>0;
  $('.smart-cube-stage').classList.toggle('drill-faded',faded);
  const preview=$('#drill-case-pattern');preview.classList.toggle('drill-faded',faded);
  const key=item.id+'-'+d.options.top;
  if(preview.dataset.case!==key){
   preview.dataset.case=key;
   const {c,cat}=root.CFOPPractice.find(item.id);
   const state=root.AlgorithmDrill.holding(c.initial,d.options.top);
   if(cat.phase==='f2l')root.Cube.draw(preview,state,{fitSpace:true,mirror:c.mirror,...c.camera});
   else root.Cube.drawTop(preview,state,{frontLabel:false});
  }
 }
 $('#smart-rotation').hidden=!canShow||!(m.current()?.rotation&&!B.state.gyro&&!m.wrong.length);if(rebuild)renderStats();}
function renderStats(){if(!$('#smart-statistics')||!run)return;const item=currentItem(),stat=drill()?root.AlgorithmDrill.stats(prefs(),item.id,item.tokens,practice()):null,rows=stat?.rows||prefs().records[C.hash(item.tokens)]||[],numbers=root.AlgorithmDrill.summary(rows),valid=rows.filter(x=>x.valid),last=valid.slice(-12),min=last.length?Math.min(...last.map(x=>x.timeMs)):0,max=last.length?Math.max(...last.map(x=>x.timeMs)):1,points=last.map((r,i)=>`${12+i*276/Math.max(1,last.length-1)},${62-(r.timeMs-min)/Math.max(1,max-min)*48}`).join(' ');$('#smart-statistics').innerHTML=`<div class="smart-section-heading"><h3>${t('Deine Wiederholungen','Your repetitions')}</h3><span>${valid.length} ${t('sauber','clean')}</span></div><div class="smart-stat-grid"><div><span>${t('Bestzeit','Best')}</span><b>${(stat?.best??numbers.best)!=null?fmt(stat?.best??numbers.best)+' s':'—'}</b></div><div><span>${t('Letzte','Last')}</span><b>${rows.length?fmt(rows.at(-1).timeMs)+' s':'—'}</b></div><div><span>${t('Median¹','Median¹')}</span><b>${numbers.median==null?'—':fmt(numbers.median)+' s'}</b></div><div><span>${t('Züge/s','Turns/s')}</span><b>${numbers.tps?.toFixed(1)||'—'}</b></div><div><span>${t('Versuche','Attempts')}</span><b>${stat?.total??rows.length}</b></div></div><small>¹ ${t('Saubere Zeiten aus den letzten 100 Versuchen','Clean times from the last 100 attempts')}</small>${stat?drillIndicators(stat,item):''}${last.length>1?`<svg class="smart-history-chart" viewBox="0 0 300 78" role="img" aria-label="${t('Verlauf der letzten sauberen Wiederholungen','Recent clean repetition times')}"><path d="M12 65H288"/><polyline points="${points}"/>${last.map((r,i)=>`<circle cx="${12+i*276/Math.max(1,last.length-1)}" cy="${62-(r.timeMs-min)/Math.max(1,max-min)*48}" r="2.5"/>`).join('')}</svg>`:''}<div class="smart-recent">${rows.slice(-5).reverse().map(r=>`<span class="${r.valid?'valid':'invalid'}">${fmt(r.timeMs)}${r.valid?'':' · '+t('mit Korrektur','corrected')}</span>`).join('')}</div><p class="small muted">${t('Nur fehlerfreie, vollständig empfangene Durchgänge zählen als Bestzeit. Einzelne Vierteldrehungen werden ohne Zeitwertung erkannt.','Only error-free attempts with complete data count as personal bests. Single quarter turns are recognized without timing.')}</p>`;}
function drillIndicators(stat,item){
 const P=root.CFOPPractice,v=P.variants(practice(),item.id).find(x=>x.id===item.variant);
 const ratings=v?P.record(practice(),v).attempts.slice(-10):[];
 const recall=ratings.length?Math.round(100*ratings.filter(a=>a.rating==='safe').length/ratings.length):null;
 const recent=root.AlgorithmDrill.summary(stat.rows.slice(-10)).median;
 const speed=recent>0&&stat.best>0?Math.min(100,Math.round(100*stat.best/recent)):null;
 return `<details class="drill-indicators"><summary>${t('Auswendig','Recall')} ${recall===null?'—':recall+' %'} · ${t('Tempo','Pace')} ${speed===null?'—':speed+' %'}</summary><p class="small muted">${t('Auswendig zeigt, wie oft deine letzten zehn Bewertungen ohne Hilfe gelangen. Tempo vergleicht deinen Median der sauberen Zeiten aus den letzten zehn Versuchen mit deiner persönlichen Bestzeit.','Recall shows how often you succeeded unaided in your last ten ratings. Pace compares the median clean time from your last ten attempts with your personal best.')}</p></details>`;
}
function successNotice(ms,previous=null){$('.smart-pb')?.remove();const el=document.createElement('div');el.className='smart-pb';el.setAttribute('role','status');el.innerHTML=h.icon('spark')+`<span><strong>${t('Neue Bestzeit!','New personal best!')}</strong><small>${previous===null?'':fmt(previous)+' → '}${fmt(ms)} s</small></span>`;document.body.append(el);setTimeout(()=>el.remove(),2400);if(h.preferences().quizSound)try{root.AndroidBridge?.playFeedback('quiz-correct',0,true,0,'confirmation');}catch(_){} }
function completed(event){const m=run.matcher,lastTarget=m.plan.steps.at(-1).target;if(C.signature(referenceState())!==C.signature(lastTarget)){interrupt('state_mismatch');return;}const ms=C.timing(run.events),result={timeMs:ms,at:Date.now(),moves:m.moves,errors:m.errors,valid:ms!==null&&!run.invalid&&!m.manual&&m.errors===0};if(drill()){finishDrill(result);return;}if(ms!==null){const pb=C.record(prefs(),currentItem().tokens,result);run.results.push(result);save();if(pb)successNotice(ms);}run.shownTime=ms;run.iteration++;run.started=null;
 if(!run.repeat&&run.task+1>=run.items.length){const done=run;run.finishing=true;updateLoop(true);const wait=Math.max(20,(motion.active?Math.max(0,motion.active.start+motion.active.duration-performance.now()):0)+motion.queue.reduce((n,x)=>n+x.duration,0));finishTimer=setTimeout(()=>{finishTimer=0;if(run===done&&h.route().screen==='smart-loop')h.navigate('smart-result');},wait+20);return;}if(!run.repeat)run.task++;const next=currentItem(),nextMatcher=new C.Matcher(next.tokens,m.plan.final,{markers:m.plan.markers,reference:m.plan.reference,reversible:run.kind==='notation'});run.matcher=nextMatcher;run.events=[];run.invalid=false;run.rotationBasis=referenceQuaternion();run.rotationSince=null;updateLoop(true);}
function stepResult(result,event){if(drill()&&run.drill.phase==='setup'&&result.kind==='complete'){if(C.signature(referenceState())!==C.signature(run.matcher.plan.steps.at(-1).target)){prepareCase();return;}beginAttempt();return;}if(result.kind==='ignored')return;if(result.kind==='complete'){completed(event);return;}if(result.kind==='step'){run.rotationBasis=referenceQuaternion();run.rotationSince=null;}updateLoop();}
function interrupt(code){clearTimeout(rotationTimer);if(run){run.paused=true;run.invalid=true;run.started=null;updateLoop();}if(smartTimer){root.TimerUI?.getClock()?.abandon();smartTimer=null;h.toast(t('Verbindung unterbrochen. Die Zeit wurde nicht gespeichert.','Connection interrupted. The time was not saved.'));}armed=null;}
function onEvent(event){if(event.type==='MOVE')motion.move(event.move,event.state||B.state.cube,performance.now(),!!liveCanvas()&&!document.hidden);else if(event.type==='FACELETS')motion.sync(event.state||B.state.cube);const nowOnline=online();if(nowOnline!==lastOnline){lastOnline=nowOnline;root.TimerUI?.refreshConnection?.();} if(event.type==='DEVICE'){if(!discovered)discovered=setTimeout(()=>{discovered=0;refreshConnection();},160);return;}if(['STATUS','FACELETS','BATTERY','HARDWARE','DISCONNECT'].includes(event.type)){refreshConnection();document.querySelectorAll('.smart-mode-row [data-smart-status]').forEach(x=>x.textContent=online()?B.state.name:t('Nicht verbunden','Not connected'));}
 if(event.type==='CALIBRATE')displayQ=B.state.quaternion;
 if(event.type==='DISCONNECT'||event.type==='GAP'){interrupt(event.code);return;}smartTimerEvent(event);
 if(drill()&&event.type==='MOVE'&&h.route().screen==='smart-loop'&&($('.dialog-backdrop')||$('#navigation-panel:not(.hidden)'))){interrupt('moved_in_menu');return;}
 if(!run||h.route().screen!=='smart-loop'||run.paused||run.finishing||!online()||document.hidden||$('.dialog-backdrop')||$('#navigation-panel:not(.hidden)'))return;
 if(event.type==='MOVE'){
  const move=run.flip?C.mapFaceMove(event.move,['z2']):event.move;if(drill()){
   if(run.drill.phase==='review'&&run.drill.options.automatic==='turn'){
    nextCard(true);return;
   }
   if(gesture(event,move))return;
   if(run.drill.phase==='setup'){stepResult(run.matcher.move(move),event);return;}
   if(run.drill.phase!=='perform')return;
  }
  if(run.started===null){run.started=event.hostTime;run.shownTime=null;}run.events.push({...event,move});if(event.recovered)run.invalid=true;stepResult(run.matcher.move(move),event);return;
 }
 if(event.type==='GYRO'&&(!drill()||run.drill.phase==='perform')&&run.matcher.current()?.rotation&&!run.matcher.wrong.length){const q=referenceQuaternion(),step=run.matcher.index;if(C.qAngle(run.rotationBasis,q)>.25&&run.started===null){run.started=event.hostTime;run.shownTime=null;run.events.push({...event,cubeTimestamp:null});}if(run.rotationWrong){run.rotationUndo=C.undoOrientation(run.rotationBasis,q);updateLoop();if(C.qAngle(run.rotationBasis,q)<Math.PI/12){run.rotationWrong=false;updateLoop();}return;}if(C.rotationMistake(run.rotationBasis,q,run.matcher.current().token)){run.rotationWrong=true;run.rotationUndo=C.undoOrientation(run.rotationBasis,q);run.invalid=true;run.matcher.errors++;clearTimeout(rotationTimer);rotationTimer=0;updateLoop();return;}const match=C.rotationMatches(run.rotationBasis,q,run.matcher.current().token);if(!match){clearTimeout(rotationTimer);rotationTimer=0;return;}if(rotationTimer)return;rotationTimer=setTimeout(()=>{rotationTimer=0;if(!run||run.paused||run.matcher.index!==step||!run.matcher.current()?.rotation||!C.rotationMatches(run.rotationBasis,referenceQuaternion(),run.matcher.current().token))return;run.events.push({...event,cubeTimestamp:null});stepResult(run.matcher.rotationDone(),event);},100);}
}
function restart(){if(drill()&&online()){run.paused=false;run.drill.streak=0;prepareCase();return;}if(!online()){openConnection(()=>restart());return;}if(run)startRun(run.kind,run.items,run.repeat,run.mixed);}
function renderResult(){const rows=run?.results||[];h.app.innerHTML=h.shell(`<div class="trainer-content smart-result"><span class="eyebrow">Smartcube</span><h1>${t('Runde geschafft.','Round complete.')}</h1><p>${rows.filter(r=>r.valid).length} ${t('saubere Wiederholungen mit Zeitwertung.','clean timed repetitions.')}</p><section class="panel"><div class="smart-recent">${rows.map(r=>`<span>${fmt(r.timeMs)} s</span>`).join('')}</div></section>${act('start-notation',t('Noch eine Runde','Another round'),'','primary')}${act('setup',t('Einstellungen ändern','Change settings'))}</div>`,true,'Smartcube');}
function tick(){cancelAnimationFrame(raf);const draw=()=>{const canvas=liveCanvas();if(canvas&&B.state.cube){const pose=motion.frame(performance.now());let view=pose.state||B.state.cube,token=pose.token,orientation=B.state.gyro?B.state.quaternion:null,guide=null,color='#eee7ff';if(canvas.id==='smart-live-cube'&&run&&h.route().screen==='smart-loop'){const m=run.matcher,n=m.plan.normalized[Math.min(m.index,m.plan.normalized.length-1)],inv=n.slice().reverse().map(C.inverse),rot=run.flip?['z2',...inv]:inv;view=C.apply(view,rot);token=token?C.mapFaceMove(token,rot):null;orientation=run.kind==='algorithms'&&prefs().settings.gyroView!==false&&B.state.gyro?C.qMultiply(referenceQuaternion(),C.rotationQuaternion(n)):null;guide=m.wrong.length?C.mapFaceMove(m.guide(),inv):m.pendingTurn()?C.mapFaceMove(m.pendingTurn(),inv):token||m.guide();if(m.wrong.length)color='#f79c9c';else if(m.prefix.length)color='#f5d567';if(run.paused||run.rotationWrong||drill()&&(run.drill.phase!=='perform'&&run.drill.phase!=='setup'||run.drill.memory&&run.drill.phase==='perform'&&!m.wrong.length))guide=null;}else if(canvas.id==='smart-timer-cube'&&smartScramble&&!smartTimer&&!armed){guide=smartScramble.wrong.length?smartScramble.guide():smartScramble.pendingTurn()||token||smartScramble.guide();if(smartScramble.wrong.length)color='#f79c9c';else if(smartScramble.prefix.length)color='#f5d567';}if(orientation){const sign=displayQ.x*orientation.x+displayQ.y*orientation.y+displayQ.z*orientation.z+displayQ.w*orientation.w<0?-1:1;displayQ=C.qNormalize(Object.fromEntries(['x','y','z','w'].map(k=>[k,displayQ[k]*.7+orientation[k]*sign*.3])));orientation=displayQ;}const liveCamera=canvas.id!=='smart-live-cube'||orientation;
 root.Cube.draw(canvas,view,{...(liveCamera?{phi:0,elev:25}:{}),fitSpace:true,fill:.9,cubeSize:h.preferences().cubeSize||100,orientation,token,progress:pose.progress,guideToken:prefs().settings.arrows===false?null:guide,guideColor:color,guidePhase:performance.now()/1000});}if(run&&h.route().screen==='smart-loop'){const el=$('#smart-time');if(el)el.textContent=run.started===null?fmt(run.shownTime??0):fmt(performance.now()-run.started);}root.SmartTimerUI?.update();if(!document.hidden&&liveCanvas())raf=requestAnimationFrame(draw);};draw();}
function smartTimerEvent(event){if(event.type!=='MOVE'&&event.type!=='FACELETS')return;const data=root.TimerUI?.getData(),clock=root.TimerUI?.getClock();if(!data||!clock||!timerAvailable(data)||h.route().screen!=='timer'||h.route().tab&&h.route().tab!=='clock')return;
 const signature=(data.scramble?.text||'')+'|'+data.selectedType+'|'+data.selectedSession;if(smartTimer&&clock.phase!=='running'){smartTimer=null;armed=null;}
 if(signature!==lastScramble){armed=null;lastScramble=signature;smartScramble=null;}
 if(!data.scramble?.tokens?.length){root.SmartTimerUI?.update();return;}const physical=root.SmartCubeMetrics.physical,actual=C.signature(B.state.cube);
 if(cachedScramble!==data.scramble){const target=C.apply(physical,data.scramble.tokens);cachedTarget=C.signature(C.apply(target,C.normalizer(target,C.centres(physical))));cachedScramble=data.scramble;}
 if(smartTimer&&event.type==='MOVE'){if(event.recovered||smartTimer.events.length>=10000){interrupt('incomplete');return;}smartTimer.events.push(event);smartTimer.analysis.add(event,B.state.cube);if(actual===C.signature(physical)){const duration=C.timing(smartTimer.events);if(duration===null){clock.abandon();h.toast(t('Für eine Zeitmessung sind mindestens zwei Züge nötig.','Timing needs at least two moves.'));}else{const metrics=smartTimer.analysis.finish(duration,true),penalty=clock.penalty||'none',effective=duration+(penalty==='+2'?2000:0),oldBest=data.solves.filter(x=>x.typeId===data.selectedType).reduce((n,x)=>Math.min(n,root.TimerCore.effective(x)),Infinity);clock.complete(duration,penalty,{smart:metrics});if(effective<oldBest&&data.settings.recordNotice!=='never')successNotice(effective);}smartTimer=null;armed=null;smartScramble=null;}root.SmartTimerUI?.update();return;}
 if(armed&&event.type==='MOVE'&&(!clock.isActive()||clock.phase==='inspection')&&!$('.dialog-backdrop')){if(event.recovered){armed=null;return;}const at=clock.now()-(performance.now()-event.hostTime),analysis=new root.SmartCubeMetrics.Solve(armed.initial,{crossFace:data.settings.crossFace,neutrality:data.settings.crossNeutrality});analysis.add(event,B.state.cube);clock.beginRun(at);if(clock.phase==='running')smartTimer={events:[event],analysis};armed=null;root.SmartTimerUI?.update();return;}
 if(!clock.isActive()||clock.phase==='inspection'){
  if(!smartScramble&&actual===C.signature(physical)){try{smartScramble=new C.Matcher(data.scramble.tokens,physical);skipRotations(smartScramble);}catch{smartScramble=null;}}
  if(smartScramble&&event.type==='MOVE'&&!event.recovered){smartScramble.move(event.move);skipRotations(smartScramble);}
  if(actual===cachedTarget)armed={signature,initial:B.state.cube};else if(event.type==='MOVE'||event.type==='FACELETS')armed=null;
 }
 root.SmartTimerUI?.update();}
function metricsInfo(){modal(t('Deine Würfeldaten','Your cube data'),`<p>${t('Züge zählt die empfangenen Vierteldrehungen. TPS gibt die Züge pro Sekunde an.','Turns counts received quarter turns. TPS is the number of turns per second.')}</p><p>${t('Drehfluss ist der Zeitanteil mit Zugabständen von höchstens 0,5 Sekunden. Das ist eine aus deinen Zügen berechnete Kennzahl.','Fluency is the time share with gaps of up to 0.5 seconds between turns, calculated from your recorded turns.')}</p><p>${t('Die Cross-Farbe in den Timer-Einstellungen bestimmt die automatische Erkennung von Cross, F2L, OLL und PLL.','The cross color in timer settings determines automatic Cross, F2L, OLL and PLL detection.')}</p>${act('close',t('Verstanden','Got it'),'','primary')}`);}
function timerPanel(){return `<div class="smart-timer-panel">${modeIcon()}<span>${online()?t('Dein Smartcube ist verbunden.','Your smartcube is connected.'):t('Smartcube für automatische Zeitmessung verbinden.','Connect a smartcube for automatic timing.')}</span>${act('connection',h.icon('chevron'),`aria-label="${t('Smartcube verbinden','Connect smartcube')}"`,'icon-btn')}</div>`;}
async function action(a,el){if(a.startsWith('drill-')){drillAction(a.slice(6));return;}switch(a){
 case'onboard-yes':prefs().onboarded=true;prefs().owner=true;save();h.closeDialog();h.finishWelcome();openConnection();break;case'onboard-no':prefs().onboarded=true;prefs().owner=false;save();h.closeDialog();break;
 case'close':h.closeDialog();if(!prefs().onboarded){prefs().onboarded=true;save();}break;
 case'connection':openConnection();break;
 case'cube-status':openConnection(()=>{if(run?.paused&&h.route().screen==='smart-loop')restart();});break;case'scan':autoPair=!!lastDevice();B.scan();break;case'pair':autoPair=false;rememberDevice(el.dataset.device);B.connect(el.dataset.device);break;case'disconnect':B.disconnect();break;case'bluetooth':root.AndroidBridge?.smartCubeEnableBluetooth?.();break;
 case'permission-settings':root.AndroidBridge?.smartCubeOpenSettings?.();break;case'reset-state':modal(t('Ist dein Würfel vollständig gelöst?','Is your cube fully solved?'),`<p>${t('Löse zuerst deinen echten Würfel. Bestätige nur, wenn alle sechs Seiten einfarbig sind. Die App setzt dann den internen Sensorzustand auf gelöst.','Solve your physical cube first. Confirm only when all six faces are solid colors. This resets the internal sensor state to solved.')}</p><div class="smart-dialog-actions">${act('confirm-solved',t('Ja, der Würfel ist gelöst','Yes, the cube is solved'),'','primary')}${act('close',t('Abbrechen','Cancel'))}</div>`);break;case'confirm-solved':h.closeDialog();await B.resetSolved();break;
 case'continue':if(!online())return;prefs().owner=true;save();if(pending){const p=pending;pending=null;if(p.kind==='notation')startNotation();else startRun(p.kind,p.items,p.repeat);}else if(h.route().onboarding)h.finishWelcome();else h.back();break;
 case'skip':pending=null;if(h.route().onboarding)h.finishWelcome();else h.back();break;
 case'calibrate':
  if(!online())break;
  clearTimeout(rotationTimer);rotationTimer=0;
  B.calibrate();
  if(run&&h.route().screen==='smart-loop'){
   if(run.started!==null)run.invalid=true;
   run.rotationBasis=referenceQuaternion();
   run.rotationWrong=false;run.rotationSince=null;updateLoop();
  }
  if($('.smart-align-dialog'))h.closeDialog();
  h.toast(t('Würfel ausgerichtet.','Cube aligned.'));
  break;
 case'diagnostic':{const s=B.state,value=JSON.stringify({app:'Nyracube 1.0.0',phase:s.phase,code:s.code,protocol:s.protocol,packets:s.packets,synced:s.synced,gyro:s.gyro,hardware:s.hardware||null});root.AndroidBridge?.copyText(value);h.toast(t('Diagnose kopiert','Diagnostics copied'));break;}
 case'toggle':{const mode=el.dataset.mode;if(!['notation','algorithms','timer'].includes(mode))return;const was=enabled(mode);prefs().owner=true;prefs().settings[mode]=!was;save();el.setAttribute('aria-checked',String(enabled(mode)));if(mode==='timer'){armed=null;lastScramble=null;}break;}
 case'option':{const key=el.dataset.key;if(!['arrows','promptForCube'].includes(key))return;prefs().settings[key]=prefs().settings[key]===false;save();el.setAttribute('aria-checked',String(prefs().settings[key]));break;}case'connect-case':{const c=pendingCase;pendingCase=null;h.closeDialog();if(c)openConnection(()=>trainAlgorithm(c.id,c.variant));break;}case'manual-case':{const c=pendingCase;pendingCase=null;h.closeDialog();if(c)h.navigate('practice-setup',{caseId:c.id,caseVariant:c.variant});break;}case'timer-abort':abortTimer();break;case'setup':setup();break;case'start-notation':startNotation();break;case'algorithm':trainAlgorithm(el.dataset.id,el.dataset.variant);break;
 case'level':prefs().settings.level=el.dataset.value==='all'?'all':'basic';save();document.querySelectorAll('[data-smart=level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===prefs().settings.level)));break;
 case'confirm-rotation':if(run&&!run.paused&&online()){run.invalid=true;const e={hostTime:performance.now(),cubeTimestamp:null};if(run.started===null)run.started=e.hostTime;run.events.push(e);stepResult(run.matcher.confirmRotation(),e);}break;
 case'gyro-view':prefs().settings.gyroView=prefs().settings.gyroView===false;save();el.setAttribute('aria-checked',String(prefs().settings.gyroView));break;
 }}
function unmount(){if(run?.drill)run.drill.serial++;cancelAnimationFrame(raf);clearTimeout(rotationTimer);clearTimeout(finishTimer);if(run&&h?.route().screen==='smart-loop'){run.paused=true;run.started=null;run.invalid=true;}B.stopScan();if(smartTimer)interrupt('navigation');}
function holdAction(el){
 if(el.dataset.hold==='rename'){renameCube(el.dataset.device);return;}
 modal(resetLabel(),`<p>${holdingHint()}</p>${act('calibrate',resetLabel(),online()?'':'disabled','primary')}`);
 $('.smart-dialog').classList.add('smart-align-dialog');
}
function installHoldControls(){
 let press=null,suppress=null;
 function cancel(){clearTimeout(press?.timer);press=null;}
 document.addEventListener('pointerdown',event=>{
  cancel();suppress=null;
  const el=event.target.closest('[data-hold]');
  if(!el||event.button!==0||!event.isPrimary)return;
  press={id:event.pointerId,x:event.clientX,y:event.clientY,timer:setTimeout(()=>{
   if(!el.isConnected)return;
   suppress=event.pointerId;holdAction(el);
  },520)};
 });
 document.addEventListener('pointermove',event=>{
  if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)cancel();
 });
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,event=>{if(press?.id===event.pointerId)cancel();});
 document.addEventListener('click',event=>{
  if(suppress===null||event.detail===0)return;
  suppress=null;event.preventDefault();event.stopImmediatePropagation();
 },true);
 document.addEventListener('contextmenu',event=>{if(event.target.closest('[data-hold]'))event.preventDefault();});
 document.addEventListener('keydown',event=>{
  const el=event.target.closest('[data-hold]');
  if(!el||event.repeat||!(event.key==='ContextMenu'||event.shiftKey&&event.key==='F10'))return;
  event.preventDefault();holdAction(el);
 });
}
function init(host){h=host;h.preferences().smartCube=C.sanitize(h.preferences().smartCube);B.subscribe(onEvent);installHoldControls();document.addEventListener('click',e=>{const el=e.target.closest('[data-smart]');if(!el||el.disabled)return;e.preventDefault();Promise.resolve(action(el.dataset.smart,el)).catch(error=>h.toast(error.message));});document.addEventListener('input',e=>{const field=e.target.id;if(e.target.closest('.round-settings')){const detail=e.target.closest('.round-settings'),out=detail.querySelector('summary>span');if(out)out.textContent=[...detail.querySelectorAll('input[type=range]')].map(x=>x.value).join(' · ');}if(!['smart-length','smart-rounds'].includes(field))return;const key=field==='smart-length'?'length':'rounds';prefs().settings[key]=Math.max(1,Math.min(key==='length'?20:50,Number(e.target.value)||1));save();$('#'+field+'-output').textContent=prefs().settings[key];});document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt('hidden');else tick();});}
root.SmartCubeUI={init,online,setup,modeIcon,hubButton,statusButton,metricsInfo,openConnection,dialogClosed,trainCase,timerAvailable,timerChanged,getTimerState,abortTimer,onboarding,renderConnection,renderSetup,renderLoop,renderResult,settingsCard,modeRow,notationEntry,algorithmButton,enabled,startNotation,trainAlgorithm,startPractice,timerPanel,unmount,pause:()=>{B.stopScan();interrupt('background');},tick,getRun:()=>run,wantsAwake:()=>h?.route().screen==='smart-loop'&&online()};
})(window);
