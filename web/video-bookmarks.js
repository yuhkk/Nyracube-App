/* Local, per-video bookmarks. YouTube frames never receive access to this store. */
(function(root){
'use strict';
const prefix='nyracube.video.bookmarks.v1.',maxEntries=100,maxSeconds=86400;
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function format(seconds){const n=Math.max(0,Math.floor(seconds)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=String(n%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s;}
function parse(text){const value=String(text).trim();if(!/^\d+(?::\d{1,2}){0,2}$/.test(value))return null;const parts=value.split(':').map(Number);if(parts.slice(1).some(n=>n>=60))return null;const seconds=parts.reduce((n,p)=>n*60+p,0);return Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=maxSeconds?seconds:null;}
function clean(entries){if(!Array.isArray(entries))return[];const ids=new Set();return entries.slice(0,1000).filter(e=>e&&typeof e.id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(e.id)&&!ids.has(e.id)&&Number.isFinite(e.seconds)&&e.seconds>=0&&e.seconds<=maxSeconds&&typeof e.name==='string'&&!!ids.add(e.id)).slice(0,maxEntries).map(e=>({id:e.id,seconds:Math.floor(e.seconds),name:e.name.trim().slice(0,80)||'Stelle bei '+format(e.seconds)})).sort((a,b)=>a.seconds-b.seconds||a.id.localeCompare(b.id));}
class Bookmarks {
 constructor(storage){this.storage=storage;}
 read(video){try{const value=this.storage?.getItem(prefix+video);return value&&value.length<250000?clean(JSON.parse(value)):[];}catch(_){return[];}}
 write(video,entries){if(!/^[A-Za-z0-9_-]{11}$/.test(video))return false;try{if(!this.storage)return false;this.storage.setItem(prefix+video,JSON.stringify(clean(entries)));return true;}catch(_){return false;}}
 mount(card,video,api){return new BookmarkView(this,card,video,api);}
}
class BookmarkView {
 constructor(store,card,video,api){
  this.store=store;this.video=video;this.api=api;this.available=false;this.entries=store.read(video);this.editing=null;
  this.root=document.createElement('section');this.root.className='video-bookmarks';this.root.setAttribute('aria-label','Lesezeichen für dieses Video');
  this.root.innerHTML='<div class="bookmark-toolbar"><span>Lesezeichen</span><button class="bookmark-add" type="button" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4Z M9 9h6M12 6v6"/></svg>Stelle merken</button></div><div class="bookmark-list"></div><form class="bookmark-editor" hidden><label>Name<input class="bookmark-name" maxlength="80" placeholder="z. B. Paar verbinden" autocomplete="off"></label><label class="bookmark-time-label">Position<input class="bookmark-time" inputmode="text" maxlength="12" placeholder="1:23" required autocomplete="off"></label><div class="bookmark-editor-actions"><button class="bookmark-save" type="submit">Speichern</button><button class="bookmark-cancel" type="button">Abbrechen</button></div><button class="bookmark-remove" type="button" hidden>Lesezeichen entfernen</button></form><p class="bookmark-error" role="alert" hidden></p>';
  card.querySelector('.author').after(this.root);this.form=this.root.querySelector('form');this.list=this.root.querySelector('.bookmark-list');this.error=this.root.querySelector('.bookmark-error');
  this.root.addEventListener('click',event=>{const button=event.target.closest('button');if(!button||button.disabled)return;if(button.classList.contains('bookmark-add'))this.open();else if(button.classList.contains('bookmark-edit'))this.open(button.dataset.id);else if(button.classList.contains('bookmark-jump')){const entry=this.entries.find(e=>e.id===button.dataset.id);if(entry&&!this.api.jump(entry.seconds))this.message('Der Player ist noch nicht bereit.');}else if(button.classList.contains('bookmark-cancel'))this.close();else if(button.classList.contains('bookmark-remove'))this.remove();});
  this.form.addEventListener('submit',event=>{event.preventDefault();this.save();});this.render();
 }
 message(text){this.error.textContent=text;this.error.hidden=!text;}
 refresh(available){this.available=!!available;this.root.querySelector('.bookmark-add').disabled=!available;this.list.querySelectorAll('.bookmark-jump').forEach(b=>b.disabled=!available);}
 render(){this.list.innerHTML=this.entries.map(e=>'<div class="bookmark-row"><button class="bookmark-jump" type="button" data-id="'+e.id+'" '+(this.available?'':'disabled')+' aria-label="'+escapeHTML(e.name)+' bei '+format(e.seconds)+' abspielen"><time>'+format(e.seconds)+'</time><span>'+escapeHTML(e.name)+'</span></button><button class="bookmark-edit" type="button" data-id="'+e.id+'" aria-label="'+escapeHTML(e.name)+' bearbeiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4 5 5-11 11H4v-5Z M12 7l5 5"/></svg></button></div>').join('');}
 open(id){
  this.message('');const entry=this.entries.find(e=>e.id===id);
  if(!entry&&this.entries.length>=maxEntries){this.message('Bis zu 100 Lesezeichen pro Video. Entferne zuerst eines.');return;}
  if(!entry&&!this.available)return;
  let seconds=entry?.seconds??this.api.time();if(!Number.isFinite(seconds)||seconds<0){this.message('Die aktuelle Position ist noch nicht verfügbar.');return;}
  this.api.pause();this.editing=entry?.id||null;this.form.hidden=false;this.root.querySelector('.bookmark-name').value=entry?.name||'';this.root.querySelector('.bookmark-time').value=format(seconds);this.root.querySelector('.bookmark-remove').hidden=!entry;this.root.querySelector('.bookmark-name').focus();
 }
 close(){this.form.hidden=true;this.editing=null;this.message('');this.root.querySelector('.bookmark-add').focus();}
 save(){
  const seconds=parse(this.root.querySelector('.bookmark-time').value),duration=this.api.duration();if(seconds===null){this.message('Bitte eine Zeit wie 1:23 oder 1:02:30 eingeben.');return;}
  if(Number.isFinite(duration)&&duration>0&&seconds>duration){this.message('Diese Stelle liegt hinter dem Videoende.');return;}
  const name=this.root.querySelector('.bookmark-name').value.trim().slice(0,80)||'Stelle bei '+format(seconds),id=this.editing||('b'+Date.now().toString(36)+Math.random().toString(36).slice(2,9));
  const next=this.entries.filter(e=>e.id!==id).concat({id,seconds,name});if(!this.store.write(this.video,next)){this.message('Das Lesezeichen konnte nicht gespeichert werden.');return;}
  this.entries=this.store.read(this.video);this.render();this.close();
 }
 remove(){if(!this.editing)return;const next=this.entries.filter(e=>e.id!==this.editing);if(!this.store.write(this.video,next)){this.message('Das Lesezeichen konnte nicht entfernt werden.');return;}this.entries=this.store.read(this.video);this.render();this.close();}
}
Bookmarks.format=format;Bookmarks.parse=parse;Bookmarks.clean=clean;Bookmarks.prefix=prefix;
root.NyracubeBookmarks=Bookmarks;if(typeof module!=='undefined'&&module.exports)module.exports=Bookmarks;
})(typeof window!=='undefined'?window:globalThis);
