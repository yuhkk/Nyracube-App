/* Shared in-app choice dialog. Callers provide already localised labels. */
(function(root){
'use strict';let h,current=null;
function init(hooks){h=hooks;}
function trigger(id,value,attrs='',label=value){return `<button type="button" id="${h.esc(id)}" class="choice-trigger" aria-label="${h.esc(label)}" aria-haspopup="dialog" aria-expanded="false" ${attrs}><span>${h.esc(value)}</span>${h.icon('down')}</button>`;}
function closed(){if(!current)return;const opener=current.opener;current=null;if(opener?.isConnected){opener.setAttribute('aria-expanded','false');opener.focus({preventScroll:true});}}
function open(config){const opener=config.opener||document.activeElement;h.pause?.();h.closeDialog();current={...config,opener};opener?.setAttribute?.('aria-expanded','true');
 const el=document.createElement('div');el.className='dialog-backdrop choice-backdrop';el.innerHTML=`<section class="dialog choice-dialog" role="dialog" aria-modal="true" aria-labelledby="choice-title" tabindex="-1"><div class="choice-title"><h2 id="choice-title">${h.esc(config.title)}</h2><button type="button" class="icon-btn" data-choice-close aria-label="${h.esc(h.closeLabel)}">${h.icon('close')}</button></div>${config.message?`<p>${h.esc(config.message)}</p>`:''}<div class="choice-options" role="group" aria-labelledby="choice-title">${(config.options||[]).map(o=>`<button type="button" class="choice-option" data-choice-value="${h.esc(o.value)}" aria-pressed="${o.value===config.value}"><span>${h.esc(o.label)}</span><span class="choice-radio" aria-hidden="true">${o.value===config.value?h.icon('check'):''}</span></button>`).join('')}</div></section>`;
 h.app.append(el);document.body.classList.add('overlay-open');const active=el.querySelector('[aria-pressed="true"]')||el.querySelector('section');active.focus({preventScroll:true});h.syncNative();}
function notice(title,message){open({title,message,options:[]});}
document.addEventListener('click',event=>{const close=event.target.closest('[data-choice-close]'),el=event.target.closest('[data-choice-value]');if(!current||(!close&&!el))return;event.preventDefault();if(close){h.closeDialog();return;}const config=current,value=el.dataset.choiceValue;if(!(config.options||[]).some(x=>x.value===value))return;h.closeDialog();Promise.resolve(config.onSelect?.(value)).catch(error=>h.toast?.(error.message));});
root.ChoiceMenu={init,trigger,open,notice,closed};
})(window);
