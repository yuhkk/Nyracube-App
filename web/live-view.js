/* Small keyed DOM patcher. Exercise changes keep the shell, canvas and focus. */
(function(root){
'use strict';
function key(n){if(n.nodeType!==1)return null;if(n.id)return '#'+n.id;if(n.hasAttribute('data-practice-action'))return n.tagName+':practice:'+['practice-action','id','variant','status','phase','chunk','key','reason'].filter(k=>n.hasAttribute('data-'+k)).map(k=>k+'='+n.getAttribute('data-'+k)).join('|');if(n.hasAttribute('data-choice-value'))return n.tagName+':choice:'+n.getAttribute('data-choice-value');if(n.hasAttribute('data-action'))return n.tagName+':'+['action','index','token','face','suffix','family','id','key','rating','mode','pref','strength','style'].filter(k=>n.hasAttribute('data-'+k)).map(k=>k+'='+n.getAttribute('data-'+k)).join('|');const c=n.classList[0];return c?n.tagName+'.'+c:null;}
function compatible(a,b){return a.nodeType===b.nodeType&&(a.nodeType!==1||a.tagName===b.tagName);}
function patch(a,b){
 if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return;}
 if(a.nodeType!==1)return;
 for(const at of [...a.attributes])if(!b.hasAttribute(at.name)&&!(a.tagName==='CANVAS'&&['width','height'].includes(at.name))&&!(a.tagName==='DETAILS'&&at.name==='open'))a.removeAttribute(at.name);
 for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
 if(a.tagName==='CANVAS')return;
 const old=[...a.childNodes],used=new Set();let cursor=a.firstChild;
 for(const fresh of [...b.childNodes]){
  const k=key(fresh);let node=old.find(n=>!used.has(n)&&compatible(n,fresh)&&(k?key(n)===k:!key(n)));
  if(node){used.add(node);patch(node,fresh);}else node=fresh.cloneNode(true);
  if(node!==cursor)a.insertBefore(node,cursor);cursor=node.nextSibling;
 }
 for(const node of old)if(!used.has(node)&&node.parentNode===a)a.removeChild(node);
 if(a.tagName==='INPUT'&&a.type!=='file'){if(a.value!==b.value)a.value=b.value;if(['checkbox','radio'].includes(a.type)&&a.checked!==b.checked)a.checked=b.checked;}if(a.tagName==='SELECT'&&a.value!==b.value)a.value=b.value;
}
function update(app,html,{requireCube=true}={}){
 const template=document.createElement('template');template.innerHTML=html;
 const oldMain=app.querySelector('main'),newMain=template.content.querySelector('main'),oldCube=app.querySelector('#main-cube'),newCube=template.content.querySelector('#main-cube');
 if(!oldMain||!newMain||(requireCube&&(!oldCube||!newCube))){app.innerHTML=html;return false;}
 const x=scrollX,y=scrollY;oldMain.classList.remove('enter');newMain.classList.remove('enter');patch(oldMain,newMain);decorate(app);if(scrollX!==x||scrollY!==y)scrollTo(x,y);return true;
}
// Decorate text buttons only. Icon-only step controls remain centred.
function decorateButton(button){const arrows=[...button.children].filter(n=>n.tagName.toLowerCase()==='svg'&&['next','chevron'].includes(n.dataset.icon));for(const arrow of arrows)arrow.dataset.icon='chevron';const last=button.lastElementChild;button.classList.toggle('has-trailing-chevron',!!last&&arrows.includes(last)&&!!button.textContent.trim());}
function decorate(container){if(container.matches?.('button'))decorateButton(container);container.querySelectorAll?.('button').forEach(decorateButton);}
if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'&&document.documentElement){new MutationObserver(records=>{const buttons=new Set();for(const record of records){const owner=record.target.nodeType===1?record.target.closest?.('button'):record.target.parentElement?.closest('button');if(owner)buttons.add(owner);for(const node of record.addedNodes){if(node.nodeType!==1)continue;if(node.matches('button'))buttons.add(node);node.querySelectorAll?.('button').forEach(b=>buttons.add(b));}}for(const button of buttons)if(button.isConnected)decorateButton(button);}).observe(document.documentElement,{childList:true,subtree:true});}
root.LiveView={update,decorate};
})(window);
