(function(root){
'use strict';
const t=(de,en)=>root.NyracubeLocale?.language==='en'?en:de;
let host;
const state=()=>host.preferences().cfopPractice, esc=s=>host.esc(String(s));
function select(key,label,items,value){
 return `<label class="drill-setting"><span>${label}</span><select data-drill-setting="${key}">${items.map(([k,text])=>`<option value="${k}" ${String(k)===String(value)?'selected':''}>${text}</option>`).join('')}</select></label>`;
}
const choices=new Map();
function config(options,useSheet=false){
 function field(key,label,items,value){
  if(!useSheet)return select(key,label,items,value);
  const values=items.map(([v,text])=>({value:String(v),label:String(text)}));choices.set(key,{label,values});
  return `<div class="setting-label">${label}</div>${root.ChoiceMenu.trigger('drill-setting-'+key,values.find(x=>x.value===String(value)).label,`data-drill-choice="${key}"`,label)}`;
 }
 return field('streak',t('Erfolge in Folge','Consecutive successes'),[1,2,3,4,5,6,7,8,9,10].map(n=>[n,n]),options.streak)+
  field('order',t('Fallreihenfolge','Case order'),[['adaptive',t('Schwierige häufiger','Prioritize weak cases')],['random',t('Zufällig','Random')],['ordered',t('Der Reihe nach','In order')]],options.order)+
  field('top',t('Farbe oben · Grün vorn','Top colour · green in front'),[['yellow',t('Gelb','Yellow')],['white',t('Weiß','White')]],options.top)+
  field('fade',t('Würfelbild nach dem ersten Zug','Cube after the first move'),[['false',t('Farbig lassen','Keep colours')],['true',t('Ausgrauen','Gray out')]],options.fade)+
  field('automatic',t('Nach einer Serie','After a streak'),[['true',t('Automatisch weiter','Continue automatically')],['turn',t('Bei der nächsten Smartcube-Drehung','On the next smartcube turn')],['false',t('Auf Bestätigung warten','Wait for confirmation')]],options.automatic);
}
function settingValue(key,value){
 if(key==='automatic'&&value==='turn')return value;
 return key==='automatic'||key==='fade'?value==='true':value;
}
function read(parent,base){
 const fields={...base};
 for(const el of parent.querySelectorAll('[data-drill-setting]')){
  const k=el.dataset.drillSetting;fields[k]=settingValue(k,el.value);
 }
 return root.AlgorithmDrill.options(fields);
}
function markup(){
 const d=state().drill;
 return `<details id="training-sets" class="panel practice-extra"><summary><h3>${t('Trainingssets','Training sets')}</h3>${host.icon('down')}</summary><div class="practice-extra-content">
 ${d.sets.map((s,i)=>`<div class="drill-set-row"><button class="secondary" data-drill-load="${i}">${esc(s.name)} · ${s.ids.length}</button><button class="icon-btn" aria-label="${t('Set löschen','Delete set')}" data-drill-delete="${i}">${host.icon('close')}</button></div>`).join('')}
 ${config(d.options,true)}
 <label class="drill-setting">${t('Name des Sets','Set name')}<input id="drill-set-name" maxlength="50"></label><button class="secondary" data-drill-save>${t('Aktuelle Fallauswahl als Set speichern','Save current case selection as a set')}</button></div></details>`;
}
function update(){root.PracticeUI.renderSetup();const d=document.getElementById('training-sets');if(d)d.open=true;}
function init(h){host=h;
 document.addEventListener('change',e=>{if(!e.target.closest('#training-sets [data-drill-setting]'))return;state().drill.options=read(document.getElementById('training-sets'),state().drill.options);h.save();});
 document.addEventListener('click',e=>{
  const el=e.target.closest('#training-sets button');if(!el)return;const d=state().drill,s=state().settings;
  if(el.dataset.drillChoice){
   const key=el.dataset.drillChoice,{label,values}=choices.get(key);
   root.ChoiceMenu.open({title:label,value:String(d.options[key]),options:values,onSelect:value=>{
    d.options=root.AlgorithmDrill.options({...d.options,[key]:settingValue(key,value)});
    h.save();el.querySelector('span').textContent=values.find(x=>x.value===value).label;
   }});return;
  }else if(el.hasAttribute('data-drill-save')){
   const name=document.getElementById('drill-set-name').value.trim(),ids=root.CFOPPractice.pool(state(),root.PracticeUI.selectionSettings()).map(x=>x.id);
   if(!name||!ids.length){h.toast(t('Gib einen Namen ein und wähle mindestens einen Fall.','Enter a name and select at least one case.'));return;}
   const existing=d.sets.findIndex(set=>set.name===name);
   const value={name,ids,options:{...d.options}};
   if(existing<0&&d.sets.length>=50){h.toast(t('Bis zu 50 Sets sind möglich.','Up to 50 sets are supported.'));return;}
   if(existing<0)d.sets.push(value);else d.sets[existing]=value;
  }else if(el.hasAttribute('data-drill-load')){
   const set=d.sets[Number(el.dataset.drillLoad)];if(!set)return;
   Object.assign(s,{groups:[...new Set(set.ids.map(id=>root.CFOPPractice.find(id).cat.id))],source:'selected',selected:set.ids.slice()});
   d.options={...set.options};h.toast(set.name);
  }else if(el.hasAttribute('data-drill-delete'))d.sets.splice(Number(el.dataset.drillDelete),1);
  else return;h.save();update();
 });}
root.TrainingSets={init,config,markup,read};
})(window);
