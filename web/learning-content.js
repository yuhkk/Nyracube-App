/* Shared, bundled educational copy and precise before/after illustrations. */
(function(root){
'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function markup(section){const lesson=section.lesson;if(!lesson)return '';return `<section class="lesson-intro">${lesson.figures?.length?`<div class="lesson-transformation">${lesson.figures.map((f,i)=>`${i?'<svg class="lesson-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>':''}<figure role="img" aria-label="${esc(f.label)}">${f.svg.replace(/#39c69c|#ffb44c/g,color=>color==='#39c69c'?'#376cff':'#f45459')}</figure>`).join('')}</div>`:''}<div class="lesson-copy">${(lesson.paragraphs||[]).map(p=>`<p>${esc(p)}</p>`).join('')}${lesson.steps?.length?`<ol class="lesson-steps">${lesson.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}${(lesson.tips||[]).map(t=>`<article class="lesson-tip"><h2>${esc(t.title)}</h2><p>${esc(t.text)}</p></article>`).join('')}</div></section>`;}
root.NyracubeLessons={markup};
})(window);
