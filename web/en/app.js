(function(){
'use strict';
const $=s=>document.querySelector(s),app=$('#app'),DATA=window.CFOP_DATA,LIB=window.CFOP_LIBRARY,PHASES=LIB.phases,CATEGORIES=LIB.categories;
const defaults={language:'system',speed:2000,auto:false,loop:true,level:'basic',seen:{},practiced:{},quiz:{},sessions:0,readDone:0,theme:'glass',fontSize:'normal',reduceTransparency:false,showNotation:true,showControls:false,keepAwake:true,hideHelp:false,cubeSize:115,haptics:true,hapticStrength:1,turnSound:false,quizSound:true,quizHaptics:true,quizCount:5,readLength:null,readCount:10,soundStyle:'cube',realSoundDefaultApplied:false,aboutSeen:false,timerHelpSeen:false,courseVideoTipSeen:false,cfopIntroSeen:false,favorites:[]};
let store;try{store={...defaults,...JSON.parse(localStorage.getItem('cfop.trainer.v1')||'{}')};}catch(_){store={...defaults};}
if(!store.realSoundDefaultApplied){store.soundStyle='cube';store.realSoundDefaultApplied=true;save();}
store.soundStyle=['click','cube'].includes(store.soundStyle)?store.soundStyle:'cube';
store.hapticStrength=[1,2,3].includes(Number(store.hapticStrength))?Number(store.hapticStrength):1;
store.cubeSize=Math.min(130,Math.max(70,Number(store.cubeSize)||115));
store.quizCount=Math.min(50,Math.max(5,Math.round((Number(store.quizCount)||5)/5)*5));
const readConfig=window.ReadingCore.config(store);store.readLength=readConfig.length;store.readCount=readConfig.count;delete store.readMode;
const favoriteKeys=new Set(CATEGORIES.map(c=>'category:'+c.id));
const previousFavorites=JSON.stringify(store.favorites);
store.favorites=Array.isArray(store.favorites)?[...new Set(store.favorites.filter(k=>favoriteKeys.has(k)))]:[];
if(previousFavorites!==JSON.stringify(store.favorites))save();
let cfopSlide=0;
let route={screen:store.aboutSeen?'hub':'welcome'},history=[],player=null,gallery=[],quiz=null,reading=null,learn={face:'R',suffix:''},menuGroup='cfop',overlayFocus=null,appActive=true,helpShownThisSession=false,lastHelpCube=null,helpResizeObserver=null,quizAdvance=0;
const icons=window.NYRACUBE_ICONS;
const icon=(name,extra='')=>`<svg class="icon ${extra}" data-icon="${name}" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.cube}</svg>`;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const moveCount=n=>n===1?"1 move":n+" moves";
const decimal=ms=>(ms/1000).toFixed(2).replace('.', '.')+' s';
function save(){try{localStorage.setItem('cfop.trainer.v1',JSON.stringify(store));}catch(_){}}
function findCase(id){for(const cat of CATEGORIES){const c=cat.cases.find(x=>x.id===id);if(c)return {cat,c};}throw Error("Unknown case");}
function trainerScreen(){return ['trainer','learn','quiz-setup','quiz','quiz-result','read-setup','read','read-result'].includes(route.screen);}
function shell(content,back=false,title=''){
 const section=route.screen==='timer'?'Timer':trainerScreen()?'Notation':'CFOP Trainer',showBack=back||['home','trainer'].includes(route.screen);
 return `<div class="app-shell"><header class="topbar ${showBack?'has-back':''}">
 ${showBack?`<button class=\"icon-btn back-button\" data-action=\"back\" aria-label=\"Back\">${icon('back')}</button>`:''}\n <button class=\"brand brand-menu\" data-action=\"menu\" aria-label=\"Choose a mode and category\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-controls=\"navigation-panel\"><span class=\"brand-mark\">${icon('mark')}</span><span class="brand-copy"><b>Nyracube</b><small>${esc(back?title:section)}</small></span>${icon('down','brand-chevron')}</button>
 <div class="header-actions">${window.SmartCubeUI?.hubButton?.()||''}${route.screen==='home'?`<button class=\"icon-btn\" data-action=\"cfop-intro\" aria-label=\"Understand beginner CFOP\">${icon('info')}</button>`:''}<button class=\"icon-btn\" data-action=\"settings-page\" aria-label=\"Settings\">${icon('gear')}</button></div></header>
 <main class="enter">${content}</main></div>\n <div id=\"navigation-backdrop\" class=\"navigation-backdrop hidden\" data-action=\"close-menu\"></div>\n <section id=\"navigation-panel\" class=\"navigation-panel hidden\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Choose a mode\">\n <div class=\"navigation-top\"><span class=\"eyebrow\">Your practice space</span><button class=\"menu-close\" data-action=\"close-menu\" aria-label=\"Close menu\">${icon('close')}</button></div>
 <div class="menu-groups"><button data-action="menu-group" data-group="cfop">${icon('cube')} CFOP Trainer</button><button data-action="menu-group" data-group="notation">${icon('notation')} Notation</button><button data-action="menu-group" data-group="timer">${icon('timer')} Timer</button></div><div id="navigation-items"></div></section>`;
}

function dispose(){window.SmartCubeUI?.unmount();window.PracticeUI?.pause();closeQuizCorrection(false);cancelQuizAdvance();saveReadingPosition();window.TimerUI?.unmount();if(player){lastHelpCube=cubeHelpSnapshot(player);player.destroy();player=null;}gallery=[];}
function navigate(screen,params={},root=false){dispose();if(root)history=screen==='hub'?[]:screen==='phase'?[{screen:'hub'},{screen:'home'}]:[{screen:'hub'}];else history.push({...route});route={screen,...params};render();window.scrollTo(0,0);}
function back(){
 if(route.screen==='welcome'){finishWelcome();return true;}
 if($('.quiz-correction:not(.hidden)')){closeQuizCorrection();return true;}
 if($('.dialog-backdrop')){if($('.course-video-tip'))dismissCourseVideoTip();else closeDialog();return true;}
 if($('#navigation-panel')&&!$('#navigation-panel').classList.contains('hidden')){closeMenu();return true;}
 if(route.screen==='timer'&&window.TimerUI?.interceptBack())return true;
 if(history.length){dispose();route=history.pop();render();window.scrollTo(0,0);return true;}
 if(route.screen!=='hub'){navigate('hub',{},true);return true;}
 return false;
}

function thumb(canvas,state,options=false){const opts=typeof options==='boolean'?{mirror:options}:options;const item={canvas,state,options:opts};gallery.push(item);drawThumb(item);}
function drawThumb(item){const state=item.options.keepColors?item.state:Cube.classic(item.state);if(item.options.view==='top')Cube.drawTop(item.canvas,state);else Cube.draw(item.canvas,state,item.options);}
function thumbs(){requestAnimationFrame(()=>{for(const item of gallery)drawThumb(item);});}
function toast(text){$('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.textContent=text;document.body.append(el);setTimeout(()=>el.remove(),2500);}
function render(){
 applyAppearance();
 switch(route.screen){case'smart-connect':window.SmartCubeUI.renderConnection();break;case'smart-setup':window.SmartCubeUI.renderSetup();break;case'smart-loop':window.SmartCubeUI.renderLoop();break;case'smart-result':window.SmartCubeUI.renderResult();break;case'practice-setup':window.PracticeUI.renderSetup();break;case'practice-round':window.PracticeUI.renderRound();break;case'practice-result':window.PracticeUI.renderResult();break;case'welcome':renderAbout(true);break;case'hub':renderHub();break;case'timer':window.TimerUI.render(route.tab||'clock');break;case'course':renderCourse();break;case'course-videos':renderCourseVideos();break;case'course-interactive':renderInteractiveCourse();break;case'course-lesson':renderCourseLesson();break;case'home':renderHome();break;case'phase':renderPhase();break;case'category':renderCategory();break;case'player':renderPlayer();break;case'trainer':renderTrainer();break;case'learn':renderLearn();break;case'quiz-setup':renderQuizSetup();break;case'quiz':renderQuiz();break;case'quiz-result':renderQuizResult();break;case'read-setup':renderReadSetup();break;case'read':renderRead();break;case'read-result':renderReadResult();break;case'settings':renderSettingsPage();break;case'about':renderAbout();break;}
 thumbs();syncNative();
}

function renderHub(){
 app.innerHTML=`<div class="hub-shell"><header class="hub-topbar"><div class="hub-brand"><span class="brand-mark">${icon('mark')}</span><div class="hub-brand-copy"><h1>Nyracube</h1><small class="hub-version">1.0.0</small></div></div><div class="hub-actions">${window.SmartCubeUI.hubButton()}<button class=\"icon-btn\" data-action=\"settings-page\" aria-label=\"Settings\">${icon('gear')}</button></div></header><main class=\"mode-start\" aria-label=\"Choose a main mode\">${[['trainer','notation',"Notation trainer","Read, recognise and confidently perform moves."],['home','cube','CFOP Trainer',"Step by step to a solved cube."],['timer','timer',"Timer","Time your solves and track your progress."]].map(([screen,logo,label,description])=>`<button class="mode-choice" data-action="open-mode" data-screen="${screen}"><span class="mode-logo">${icon(logo)}</span><span class="mode-copy"><strong>${label}</strong><small>${description}</small></span></button>`).join('')}</main></div>`;
}
function allCases(){return CATEGORIES.flatMap(c=>c.cases);}
function knownCount(cases){return cases.filter(c=>window.CFOPPractice.record(store.cfopPractice,window.CFOPPractice.preferred(store.cfopPractice,c.id)).status==='known').length;}
function favoriteButton(key,label){return `<button class="favorite-toggle ${store.favorites.includes(key)?'is-favorite':''}" data-action="favorite" data-key="${esc(key)}" aria-label="${esc(label)} ${store.favorites.includes(key)?"remove from favourites":'favorisieren'}" aria-pressed="${store.favorites.includes(key)}">${icon('star')}</button>`;}
function favoriteList(){if(!store.favorites.length)return '';return `<section class="favorites-section"><div class="favorite-list">${store.favorites.map(key=>{const [kind,id]=key.split(':'),item=(kind==='phase'?PHASES:CATEGORIES).find(x=>x.id===id);return `<button class="favorite-chip" data-action="favorite-open" data-key="${esc(key)}">${icon('star')}<span>${esc(item.title)}</span></button>`;}).join('')}</div></section>`;}
function collectionCard(item,kind,index){const count=kind==='phase'?item.label:`${item.cases.length} ${item.phase==='cross'?"Examples":"Cases"}`;return `<article class="collection-card">${kind==='category'?favoriteButton('category:'+item.id,item.title):''}<button class="category-card" data-action="${kind==='phase'?'phase':'category'}" data-id="${item.id}"><canvas id="collection-${index}" aria-hidden="true"></canvas><h3>${esc(item.title)}</h3><p>${esc(kind==='phase'?item.subtitle:item.subtitle)}</p><span class="collection-count">${esc(count)}</span></button></article>`;}
function phaseHeading(phase){return `<section class="page-title phase-title"><div><span class="eyebrow">CFOP · ${esc(phase.label)}</span><h1>${esc(phase.title)}</h1></div></section>`;}
function legacyPhaseExplanation(phase){return `<section class="phase-explanation"><h2>${esc(phase.title)} understand</h2><p class=\"phase-summary\">${esc(phase.summary)}</p><div class="phase-principles">${phase.intro.map(([title,text],i)=>`<article class="principle"><span class="principle-number">${i+1}</span><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></article>`).join('')}</div></section>`;}
function renderHome(){
 app.innerHTML=shell(`${favoriteList()}<div class="row-heading cfop-overview-heading"><h2>Beginner CFOP</h2></div><div class="category-grid phase-grid">${PHASES.map((phase,i)=>collectionCard(phase,'phase',i)).join('')}</div>${window.PracticeUI.entry()}`);
 PHASES.forEach((phase,i)=>thumb($(`#collection-${i}`),phase.id==='cross'?Cube.turn(phase.goal,'z2'):phase.id==='f2l'?Cube.solved().map(t=>{const s=t.slice();if(s[1]===1)s[6]='G';return s;}):phase.goal,phase.id==='cross'?{keepColors:true}:phase.camera||{}));
 if(!store.cfopIntroSeen)showCfopIntro();
}
function tutorialCards(section){return `<div class="tutorial-videos">${section.videos.map(video=>`<button class="tutorial-video" data-action="tutorial-video" data-id="${video.id}" aria-label="${esc(video.title)} · ${video.label} play inside the app\"><span class=\"tutorial-video-top\"><span class=\"tutorial-language\">${esc(video.label)}</span><span class="tutorial-provider">YouTube</span></span><span class="tutorial-play">${icon('play')}</span><strong>${esc(video.title)}</strong><small>${esc(video.author)}</small></button>`).join('')}</div>`;}
function phaseHelpLabel(phase){return {cross:"Understand Cross",f2l:"Understand F2L",oll:"Understand OLL",pll:"Understand PLL"}[phase.id];}
function phaseExplanation(phase){const section=window.CFOP_VIDEOS.find(s=>s.id===phase.id),tips=window.CFOP_VIDEOS.find(s=>s.id==='tips');return `<details class="phase-understand" data-phase-help="${phase.id}"><summary><h2>${esc(phaseHelpLabel(phase))}</h2>${icon('down')}</summary><div class="phase-understand-content">${window.NyracubeLessons.markup(section)}${tutorialCards(section)}<details class=\"phase-general-tips\"><summary>General tips ${icon('down')}</summary>${window.NyracubeLessons.markup(tips)}${tutorialCards(tips)}</details></div></details>`;}
function blockModalBackground(){for(const el of app.children)if(!el.classList.contains('dialog-backdrop')&&!el.inert){el.inert=true;el.dataset.modalInert='true';}}
function showCfopIntro(index=0){
 if($('.dialog-backdrop')&&!$('.cfop-intro-backdrop'))return;cfopSlide=Math.max(0,Math.min(3,index));const g=window.CFOP_GUIDE,copy=g.slides;
 const slides=[`<h2>Understand beginner CFOP</h2><p>${esc(g.introBefore)}<strong>${esc(g.introTerm)}</strong>${esc(g.introAfter)}</p><ol class="cfop-intro-steps">${g.steps.map(step=>`<li><strong>${esc(step.title)}</strong><span>${esc(step.text)}</span></li>`).join('')}</ol>`,`<div class="intro-symbol">${icon('turn')}</div><h2>${esc(copy.practiceTitle)}</h2><p>${esc(g.practice)}</p><p>${esc(g.pace)}</p>`,`<div class="intro-symbol">${icon('book')}</div><h2>${esc(copy.orderTitle)}</h2><p>${esc(g.advice)}</p>`,`<h2>${esc(copy.lastTitle)}</h2><p>${esc(copy.findHelp)}</p><p class="intro-example-label">${esc(copy.exampleLabel)}</p><div class="intro-example"><span>${icon('cube')}</span><span>Understand F2L</span>${icon('down')}</div><p>${esc(copy.reopen)}</p><p>${esc(copy.notationAdvice)}</p><button class="secondary" data-action="course-notation">${esc(g.notationTitle)}</button>`];
 let host=$('.cfop-intro-backdrop');if(!host){overlayFocus=document.activeElement;host=document.createElement('div');host.className='dialog-backdrop cfop-intro-backdrop';app.append(host);blockModalBackground();}
 host.innerHTML=`<section class="dialog cfop-intro-dialog" role="dialog" aria-modal="true" aria-labelledby="cfop-slide-title" tabindex="-1"><div class="intro-progress"><span>Beginner CFOP</span><span>${cfopSlide+1} / 4</span></div><div class="intro-slide" data-action="cfop-slide-next">${slides[cfopSlide]}</div><div class=\"intro-navigation\"><button class=\"icon-btn\" data-action=\"cfop-slide-previous\" aria-label=\"Previous slide\" ${cfopSlide?'':'disabled'}>${icon('prev')}</button><button class="primary" data-action="cfop-slide-next">${cfopSlide===3?"Back to overview":"Next"} ${icon('chevron')}</button></div></section>`;
 host.querySelector('h2').id='cfop-slide-title';document.body.classList.add('overlay-open');host.querySelector('section').focus({preventScroll:true});syncNative();
}
function cfopIntroStep(direction){if(!$('.cfop-intro-backdrop'))return;if(cfopSlide+direction>3){closeDialog();return;}showCfopIntro(cfopSlide+direction);}

function renderF2L(phase){
 app.innerHTML=shell(`${phaseHeading(phase)}<div class=\"row-heading\"><h2>Your F2L collection</h2><span class=\"pill\">${knownCount(phase.categories.flatMap(c=>c.cases))} / 41 known</span></div><div class=\"category-grid\">${phase.categories.map((cat,i)=>collectionCard(cat,'category',i)).join('')}</div>${phaseExplanation(phase)}`,true,'F2L');
 phase.categories.forEach((cat,i)=>thumb($(`#collection-${i}`),cat.cases[0].initial,cat.cases[0].mirror));
}
function renderPhase(){
 const phase=PHASES.find(p=>p.id===route.id);if(phase.id==='f2l'){renderF2L(phase);return;}
 const cases=phase.categories.flatMap(c=>c.cases);
 app.innerHTML=shell(`${phaseHeading(phase)}<div class="row-heading"><h2>${phase.id==='cross'?"Your cross lessons":"Your two steps"}</h2><span class="pill">${knownCount(cases)} / ${cases.length} known</span></div><div class=\"category-grid\">${phase.categories.map((cat,i)=>collectionCard(cat,'category',i)).join('')}</div>${phaseExplanation(phase)}`,true,phase.title);
 phase.categories.forEach((cat,i)=>{const c=cat.cases[0];thumb($(`#collection-${i}`),c.initial,{view:c.view,...c.camera});});
}
function courseAt(){const c=window.CFOP_COURSE;return c.lessons[Math.max(0,Math.min(c.lessons.length-1,Number(route.step)||0))];}
function renderCourse(){route.screen='home';renderHome();showCfopIntro();}

function renderCourseVideos(){
 const section=window.CFOP_VIDEOS.find(s=>s.id===route.id);if(!section){navigate('course');return;}
 app.innerHTML=shell(`<div class="trainer-content learning-videos"><section class="page-title"><span class="eyebrow">Beginner CFOP · Videos</span><h1>${esc(section.title)}</h1><p>${esc(section.subtitle)}</p></section>${window.NyracubeLessons.markup(section)}<div class="tutorial-videos">${section.videos.map(video=>`<button class="tutorial-video" data-action="tutorial-video" data-id="${video.id}" aria-label="${esc(video.title)} · ${video.label} play inside the app\"><span class=\"tutorial-video-top\"><span class=\"tutorial-language\">${esc(video.label)}</span><span class="tutorial-provider">YouTube</span></span><span class="tutorial-play">${icon('play')}</span><strong>${esc(video.title)}</strong><small>${esc(video.author)}</small></button>`).join('')}</div></div>`,true,section.title);
}
function openTutorialSection(id){
 if(!window.CFOP_VIDEOS.some(s=>s.id===id))return;
 try{if(window.AndroidBridge?.openTutorialSection(id,store.fontSize))return;}catch(_){}
 navigate('course-videos',{id});
}
function openTutorialVideo(id){
 if(!window.CFOP_VIDEOS.some(s=>s.videos.some(v=>v.id===id)))return;
 try{if(window.AndroidBridge?.openTutorialVideo(id,store.fontSize))return;}catch(_){}
 toast("The videos play inside the Android app.");
}
function showCourseVideoTip(){
 if($('.dialog-backdrop'))return;overlayFocus=document.activeElement;
 const el=document.createElement('div');el.className='dialog-backdrop course-video-tip';el.innerHTML=`<section class=\"dialog course-video-tip-card\" role=\"dialog\" tabindex=\"-1\" aria-modal=\"true\" aria-labelledby=\"course-video-tip-title\"><span class=\"eyebrow\">A good place to start</span><h2 id=\"course-video-tip-title\">We recommend watching the videos first.</h2><div class=\"button-row\"><button class=\"secondary\" data-action=\"course-tip-videos\">Watch videos</button><button class=\"primary\" data-action=\"course-tip-dismiss\">Got it</button></div></section>`;
 app.append(el);document.body.classList.add('overlay-open');el.querySelector('.primary').focus();syncNative();
}
function dismissCourseVideoTip(){store.courseVideoTipSeen=true;save();closeDialog();}
function renderInteractiveCourse(){const c=window.CFOP_COURSE;app.innerHTML=shell(`<div class=\"trainer-content course-overview\"><section class=\"page-title\"><span class=\"eyebrow\">Step by step</span><h1>Understand beginner CFOP.</h1><p>One continuous example from a scrambled cube to a solved cube. Choose a chapter or start at the beginning.</p></section><button class=\"primary\" data-action=\"course-start\" data-step=\"0\">Start from the beginning ${icon('next')}</button><div class="course-chapters">${c.chapters.map((chapter,i)=>`<button class="course-chapter" data-action="course-start" data-step="${chapter.start}"><span class="chapter-number">${i+1}</span><span><strong>${esc(chapter.title)}</strong><small>${esc(chapter.subtitle)} · ${chapter.lessons.length} Lessons</small></span>${icon('chevron')}</button>`).join('')}</div><p class=\"course-gesture-note\">Right: next lesson. Left: previous lesson. Narrow centre: replay the current step.</p></div>`,true,'Beginner CFOP');if(!store.courseVideoTipSeen)showCourseVideoTip();}

function courseScramble(){return window.CFOPPractice.physicalScramble(window.CFOP_COURSE.scramble);}
function showCoursePreparation(){
 if($('.dialog-backdrop'))return;overlayFocus=document.activeElement;const c=window.CFOP_COURSE,moves=courseScramble();
 const el=document.createElement('div');el.className='dialog-backdrop course-prepare-backdrop';el.innerHTML=`<section class=\"dialog course-prepare-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"course-prepare-title\"><span class=\"eyebrow\">Before following along</span><h2 id=\"course-prepare-title\">Prepare your cube.</h2><p class=\"course-required\"><strong>To match your cube to every lesson, first perform this scramble.</strong></p><h3>Follow along with your own cube</h3><p>Start with a <strong>solved cube: white on top, green in front, red on the right.</strong> Perform the moves from left to right. Roll the whole cube half a turn around the front face. Yellow is now on top and green stays in front.</p><div class=\"scramble-heading\"><span>Scramble</span><span>${moves.length} moves</span></div><div class=\"scramble-formula\">${esc(moves.join(' '))}</div><button class=\"secondary course-copy-button\" data-action=\"course-copy\">Copy scramble</button><p class=\"course-prepare-note\">This sequence creates the exact starting state used in the course. A differently scrambled cube will not match the example move by move.</p><button class=\"primary\" data-action=\"course-prepared\">Ready – start course ${icon('next')}</button><button class=\"text-link\" data-action=\"course-watch\">Just watch in the app</button></section>`;
 app.append(el);document.body.classList.add('overlay-open');el.querySelector('.course-copy-button').focus();syncNative();
}
function courseStep(delta){if(route.screen!=='course-lesson')return;const index=Number(route.step)||0,next=index+delta;if(next<0||next>=window.CFOP_COURSE.lessons.length)return;const from=player?.bridge?.position??(courseAt().offset+(player?.position||0));route={screen:'course-lesson',step:next,transitionFrom:from};renderCourseLesson();syncNative();}
function replayCourse(){if(route.screen!=='course-lesson'||!player)return;player.reset();if(player.tokens.length)player.play();}
function renderCourseLesson(){
 const c=window.CFOP_COURSE,l=courseAt(),index=c.lessons.indexOf(l),chapter=c.chapters.find(ch=>ch.id===l.phase),local=chapter.lessons.indexOf(l),resuming=typeof route.resumePosition==='number',view=l.camera?.phi>100?"View from the back right":l.camera?.mirror?"View from the front left":l.camera?.elev<0?"View from below":'';
 exerciseView(shell(`<div class="course-lesson"><div class="course-heading"><button class="course-chapter-picker" data-action="course-interactive">${esc(chapter.title)} ${icon('down')}</button><span>${local+1} / ${chapter.lessons.length}</span><button class=\"course-help\" data-action=\"help\" aria-label=\"Explain tap zones\">${icon('info')}</button></div><div class="course-touch-surface"><h1>${esc(l.title)}</h1><div class="cube-stage course-stage">${view?`<span class="course-camera">${view}</span>`:''}<canvas id="main-cube" class="main-cube" role="button" tabindex="0"></canvas>${l.top?"<canvas id=\"course-top\" aria-label=\"Current top view with adjacent side colours\"></canvas>":''}</div><section class="course-copy" aria-live="polite"><p>${esc(l.text)}</p><p class="course-observe">${esc(l.observe)}</p></section>${l.tokens.length?moveMarkup(l.tokens):''}</div><nav class=\"course-nav\" aria-label=\"Lessons\"><button data-action=\"course-previous\" aria-label=\"Previous lesson\" ${index===0?'disabled':''}>${icon('prev')}</button><button id=\"course-replay\" data-action=\"course-replay\" aria-label=\"Replay the current lesson\">${icon('repeat')}</button><button data-action=\"course-next\" aria-label=\"Next lesson\" ${index===c.lessons.length-1?'disabled':''}>${icon('chevron')}</button></nav><div class=\"course-progress\"><span>Lesson ${index+1} of ${c.lessons.length}</span><div class="progress"><i style="width:${(index+1)/c.lessons.length*100}%"></i></div></div>${l.phaseEnd?`<div class="course-phase-end"><button class="secondary" data-action="phase" data-id="${l.phase}">${esc(chapter.title)} practise in the collection ${icon('chevron')}</button>${index===c.lessons.length-1?`<button class=\"text-link\" data-action=\"course-interactive\">Back to chapters ${icon('next')}</button>`:''}</div>`:''}</div>`,true,'Beginner CFOP'));
 const update=p=>{updatePlayer(p);const canvas=$('#course-top');if(canvas){const v=p.view();Cube.drawTop(canvas,v.state,v.options);}};
 mountPlayer(l.initial,l.tokens,{loop:false,fitSpace:true,fill:.98,...l.camera,endLabel:"Lesson complete",update,zoneActions:{surface:$('.course-touch-surface'),previous:()=>courseStep(-1),next:()=>courseStep(1),center:replayCourse}});
 $('#main-cube').setAttribute('aria-label',"Course: left for the previous lesson, right for the next lesson, narrow centre to replay the current step.");
 const resumeVisual=route.resumeVisual;delete route.resumeVisual;
 if(resumeVisual){if(resumeVisual.bridge)player.bridgeTo(c.frames,c.solution,resumeVisual.global,l.offset,{paused:true});const camera=Cube.viewOptions(l.camera||{});player.visualTarget={phi:camera.phi,elev:camera.elev};player.options.phi=resumeVisual.phi;player.options.elev=resumeVisual.elev;if(resumeVisual.colors)player.options.stickerColors=resumeVisual.colors;player.draw();}
 else if(Number.isFinite(route.transitionFrom)){const from=route.transitionFrom;delete route.transitionFrom;player.bridgeTo(c.frames,c.solution,from,l.offset,{autoplay:true});}
 else if(l.tokens.length&&!resuming)player.play();
}
function renderCategory(){
 const cat=CATEGORIES.find(x=>x.id===route.id),phase=PHASES.find(p=>p.id===cat.phase);
 const html=shell(`<section class="page-title phase-title"><div><span class="eyebrow">${esc(phase.title)} · ${cat.cases.length} ${cat.phase==='cross'?"Examples":"Cases"}</span><h1>${esc(cat.title)}</h1><p>${esc(cat.subtitle)}. Choose a case to practise.</p></div>${favoriteButton('category:'+cat.id,cat.title)}</section><div class="case-grid" data-category="${cat.id}">${cat.cases.map(c=>{const v=window.CFOPPractice.preferred(store.cfopPractice,c.id);return `<article class="practice-case-wrapper"><button class="case-card ${c.view==='top'?'plan-case':''}" data-action="case" data-id="${c.id}"><div class="case-label"><span>${esc(c.title||"Case "+c.number)}</span></div><span class="case-move-count">${moveCount(v.tokens.length)}</span><canvas id="case-cube-${c.number}" aria-hidden="true"></canvas>${c.recognition?`<p class="case-summary">${esc(c.recognition)}</p>`:''}<div class="formula-mini">${esc(v.tokens.join(' '))}</div></button>${window.PracticeUI.statusBadge(c.id)}</article>`;}).join('')}</div>`,true,phase.title);
 gallery=[];if($(`.case-grid[data-category="${cat.id}"]`))window.LiveView.update(app,html,{requireCube:false});else app.innerHTML=html;
 cat.cases.forEach(c=>thumb($(`#case-cube-${c.number}`),c.initial,{mirror:c.mirror,view:c.view,...c.camera}));
}
function moveMarkup(tokens){return `<section class="move-box ${store.showNotation?'':'hidden'}\"><div class=\"move-top\"><span id=\"move-caption\">Starting state</span><strong id=\"move-count\">0 / ${tokens.length}</strong></div><div class="moves">${tokens.map((t,i)=>`<button class="move" data-action="play-move" data-index="${i}\" aria-label=\"Move ${i+1} play: ${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="progress"><i id="move-progress" style="width:0%"></i></div></section>`;}

function transport(){return `<div class="transport ${store.showControls?'':'hidden'}\"><button class=\"quiet\" data-action=\"reset\" aria-label=\"Reset\">${icon('reset')}</button><button id=\"previous-move\" data-action=\"previous\" aria-label=\"One move back\">${icon('prev')}</button><button id=\"play-button\" class=\"play\" data-action=\"play\" aria-label=\"Play\">${icon('play')}</button><button id=\"next-move\" data-action=\"next\" aria-label=\"One move forward\">${icon('chevron')}</button><button class=\"quiet\" data-action=\"end\" aria-label=\"Go to the final state\">${icon('check')}</button></div>`;}

function settings(extra=''){return `<details class="playback-options" ${route.screen==='player'?'name="case-menu"':''}><summary>${icon('sliders')}<span id="tempo-summary">${decimal(store.speed)} · Options</span>${icon('down','options-chevron')}</summary><div class="options-content">${playbackPanel()}${extra}</div></details>`;}

function updatePlayer(p){
 const n=p.tokens.length,pos=p.position,k=Math.floor(pos+1e-6),fraction=pos-k;
 const selected=Number.isInteger(p.selectedMove)?p.selectedMove:null;
 const active=selected!==null?selected:(fraction>1e-6?k:(k<n?k:-1));
 const caption=$('#move-caption'),count=$('#move-count');
 if(caption)caption.textContent=selected!==null?`Move ${selected+1}: ${p.tokens[selected]}`:pos>=n-1e-6?(p.options.endLabel||"Pair inserted"):pos<1e-6?"Starting state":fraction>1e-6?`${p.animation?"Move":"Paused at move"} ${k+1}: ${p.tokens[k]}`:`Next move: ${p.tokens[Math.min(k,n-1)]}`;
 if(route.screen==='read')updateReadingControls(p);window.PracticeUI?.update(p);
 if(count)count.textContent=`${Math.min(n,k)} / ${n}`;
 const bar=$('#move-progress');if(bar)bar.style.width=`${n?pos/n*100:0}%`;
 document.querySelectorAll('.move').forEach((el,i)=>{el.classList.toggle('done',route.screen!=='read'&&i<k&&i!==selected);el.classList.toggle('active',route.screen!=='read'&&i===active);if(i===active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
 const play=$('#play-button');if(play){const state=p.playing?'pause':'play';if(play.dataset.icon!==state){play.dataset.icon=state;play.innerHTML=icon(state);play.setAttribute('aria-label',p.playing?"Pause":"Play");}}
 const auto=$('#autoplay-toggle');if(auto)auto.setAttribute('aria-checked',String(p.playing));
 const previous=$('#previous-move'),next=$('#next-move');if(previous)previous.disabled=route.screen==='learn'?false:pos<1e-6;if(next)next.disabled=route.screen==='learn'?false:pos>=n-1e-6;
}
function exerciseView(html){
 if(!player||player.canvas!==$('#main-cube')){app.innerHTML=html;return;}
 player.cancelHold?.();player.cleanup?.();player.cleanup=null;player.cancelHold=null;player.pause();
 let snapshot=null;
 if(route.screen==='quiz'){try{const canvas=player.canvas;snapshot=document.createElement('canvas');snapshot.width=canvas.width;snapshot.height=canvas.height;snapshot.getContext('2d').drawImage(canvas,0,0);snapshot.className='live-cube-snapshot';snapshot.setAttribute('aria-hidden','true');}catch(_){snapshot=null;}}
 window.LiveView.update(app,html);
 if(snapshot){$('#main-cube').parentElement.append(snapshot);requestAnimationFrame(()=>{snapshot.style.opacity='0';});setTimeout(()=>snapshot.remove(),220);}
}
function mountPlayer(initial,tokens,options={}){
 const config={speed:store.speed,loop:store.loop,cubeSize:store.cubeSize,update:updatePlayer,motion:motionFeedback,motionStop:stopFeedback,...options},reusing=!!player&&player.canvas===$('#main-cube');
 if(reusing)player.replaceSequence(initial,tokens,config);else player=new Cube.Player($('#main-cube'),initial,tokens,config);
 player.sceneReused=reusing;bindCubeZones(player,options.zoneActions);
 if(typeof route.resumePosition==='number'){player.seek(route.resumePosition);if(Number.isInteger(route.resumeSelectedMove)){player.selectedMove=route.resumeSelectedMove;player.draw();}delete route.resumePosition;delete route.resumeSelectedMove;}
 syncNative();return player;
}

function renderPlayer(){
 const {cat,c}=findCase(route.id),available=window.PracticeUI.variantsFor(c.id),chosen=window.PracticeUI.variantFor(c.id,route.variant),variant=available.findIndex(v=>v.id===chosen.id),tokens=chosen.tokens;store.seen[c.id]=true;save();
 const title=c.title||"Case "+c.number,subtitle=c.phase?(c.phase==='cross'?"White on the bottom":"Yellow on top"):(c.mirror?'linker':'rechter')+' Slot';
 const extras=tokens.filter(t=>/[rludfbMESxyz]/.test(t[0]));
 const note=extras.length?`<p class="tip">${[...new Set(extras.map(t=>t[0]))].map(f=>`<b>${esc(f)}</b>: ${esc(faceNames[f])}`).join(' · ')}. Practise these moves individually in the notation trainer.</p>`:'';
 exerciseView(shell(`<div class="player-content"><div class="player-top"><div class="case-player-title"><span class="eyebrow">${esc(cat.title)}</span><h1 style="margin-top:8px">${esc(title)}</h1><p>${moveCount(tokens.length)} · ${esc(subtitle)}</p></div><div class="case-actions">${(c.recognition||cat.phase!=='cross')?`<button class="icon-btn" data-action="${cat.phase==='f2l'?'case-learning-info':'case-info'}\" aria-label=\"Orientation and recognition\">${icon('info')}</button>`:''}${window.PracticeUI.statusBadge(c.id,chosen.id,'player')}</div></div>
 ${available.length>1?`<div class=\"variant-switch\" role=\"group\" aria-label=\"Alternative algorithms\">${available.map((v,i)=>`<button class="${i===variant?'selected':''}" data-action="variant" data-index="${i}">${esc(v.label)}</button>`).join('')}</div>`:''}\n <div class=\"cube-stage\"><canvas id=\"main-cube\" class=\"main-cube\" role=\"button\" tabindex=\"0\" aria-label=\"Cube: left to go back, centre to play or pause, right to go forward\"></canvas></div>\n <div class=\"player-dock\">${moveMarkup(tokens)}${transport()}${cat.phase==='cross'?settings(note):window.PracticeUI.playerTools(c.id,chosen,settings(note))}</div></div>`,true,PHASES.find(p=>p.id===cat.phase).title+' · '+cat.title));
 const resuming=typeof route.resumePosition==='number',hidden=Number(!store.showNotation)+Number(!store.showControls);
 mountPlayer(Cube.classic(c.initial),tokens,{mirror:c.mirror,fitSpace:true,fill:.91+hidden*.045,...c.camera,endLabel:c.endLabel,completed:window.PracticeUI.completed});if(store.auto&&!resuming)player.play();
}
function showCaseInfo(){
 if($('.dialog-backdrop')||route.screen!=='player')return;const {c}=findCase(route.id);if(!c.recognition)return;
 player?.cancelHold?.();player?.pause();stopFeedback();overlayFocus=document.activeElement;
 const el=document.createElement('div');el.className='dialog-backdrop';el.innerHTML=`<section class=\"dialog case-dialog\" role=\"dialog\" tabindex=\"-1\" aria-modal=\"true\" aria-labelledby=\"case-info-title\"><span class=\"eyebrow\">Orientation & recognition</span><h2 id=\"case-info-title\">${esc(c.title)}</h2><canvas id=\"case-info-cube\" aria-hidden=\"true\"></canvas><h3>How to hold the cube</h3><p>${esc(c.holding)}</p><h3>What to look for</h3><p>${esc(c.recognition)}</p><h3>Your goal</h3><p>${esc(c.goal)}</p><p class="case-next">${esc(c.next)}</p><button class=\"primary\" data-action=\"dismiss-dialog\">Got it ${icon('check')}</button></section>`;
 app.append(el);document.body.classList.add('overlay-open');const canvas=$('#case-info-cube');const redraw=()=>{if(c.view==='top')Cube.drawTop(canvas,c.initial);else Cube.draw(canvas,c.initial,c.camera||{});};redraw();if(typeof ResizeObserver!=='undefined'){helpResizeObserver=new ResizeObserver(redraw);helpResizeObserver.observe(canvas);}el.querySelector('.case-dialog').focus({preventScroll:true});syncNative();
}
function renderTrainer(){const entries=Object.values(store.quiz),attempts=entries.reduce((n,x)=>n+x.attempts,0),correct=entries.reduce((n,x)=>n+x.correct,0);app.innerHTML=shell(`<div class="notation-overview"><button class="training-card" data-action="learn"><span class="training-icon">${icon('turn')}</span><span><h3>Get to know the moves</h3><p>Explore each move at your own pace.</p></span></button><button class=\"training-card\" data-action=\"quiz-setup\"><span class=\"training-icon\">${icon('eye')}</span><span><h3>Which move was that?</h3><p>Recognise the matching notation.</p></span></button><button class=\"training-card\" data-action=\"read\"><span class=\"training-icon\" data-smart-read-icon>${window.SmartCubeUI.online()?window.SmartCubeUI.modeIcon():icon('keyboard')}</span><span><h3>Read first, then turn</h3><p>Turn your own cube. Then reveal the check.</p></span></button>${window.SmartCubeUI.notationEntry()}<div class=\"stat-grid\" aria-label=\"Your core progress\"><div class=\"stat\"><strong>${attempts}</strong><span>answered</span></div><div class=\"stat\"><strong>${attempts?Math.round(correct/attempts*100):0}%</strong><span>correctly recognised</span></div><div class=\"stat\"><strong>${store.readDone}</strong><span>sequences practised</span></div></div></div>`);}
const moveFamilies={faces:{title:"Faces",faces:['R','U','F','L','D','B']},wide:{title:"Wide",faces:['r','u','f','l','d','b']},slice:{title:'Slices',faces:['M','E','S']},rotation:{title:"Cube",faces:['x','y','z']}};
const faceNames={R:"Right face",L:"Left face",U:"Upper face",D:"Down face",F:"Front face",B:"Back face",r:"Two right layers",l:"Two left layers",u:"Two upper layers",d:"Two lower layers",f:"Two front layers",b:"Two back layers",M:"Middle slice between left and right",E:"Middle horizontal slice",S:"Middle slice between front and back",x:"Whole cube in the direction of R",y:"Whole cube in the direction of U",z:"Whole cube in the direction of F"};
const referenceFaces={r:'R',l:'L',u:'U',d:'D',f:'F',b:'B',M:'L',E:'D',S:'F',x:'R',y:'U',z:'F'};
function describe(token){if(window.NyracubeLocale?.language==='en')return NyracubeLocale.describe(token,faceNames[token[0]],referenceFaces[token[0]]||token[0]);const face=token[0],ref=referenceFaces[face]||face,double=token.includes('2'),prime=token.includes("'");const view={R:"from the right",L:"from the left",U:"from above",D:"from below",F:"from the front",B:"from the back"}[ref];const extra=/[rludfb]/.test(face)?` ${face} means two layers together (${ref}w).`:/[MESxyz]/.test(face)?` The base direction follows ${ref}.`:'';return `${faceNames[face]}: ${double?'180°':`90° ${prime?"counter":''} clockwise`}, ${view} viewed.${extra}`;}
// Notation always uses one camera; x/y/z still rotate the actual cube model.
function cameraFor(){return {phi:35,elev:34,mirror:false};}
function notationStep(direction){
 if(route.screen!=='learn'||!player)return;
 if(player.animation||(direction>0?player.position<1-1e-6:player.position>1e-6)){player.stopAppearance(true);player.step(direction);return;}
 const tokens=Object.values(moveFamilies).flatMap(g=>g.faces.flatMap(face=>[face,face+"'",face+'2']));
 const index=tokens.indexOf(learn.face+learn.suffix),token=tokens[(index+direction+tokens.length)%tokens.length];
 learn.face=token[0];learn.suffix=token.slice(1);delete route.resumePosition;delete route.resumeSelectedMove;renderLearn();
 if(direction<0)player.seek(1);
}
function togglePlayback(){if(route.screen==='read'){readPlayback();return;}if(route.screen==='learn')player?.stopAppearance(true);player?.toggle();}
function previousMove(){if(route.screen==='learn')notationStep(-1);else if(route.screen==='read')readingStep(-1);else player?.step(-1);}
function nextMove(){if(route.screen==='learn')notationStep(1);else if(route.screen==='read')readingStep(1);else player?.step(1);}
function renderLearn(){
 const token=learn.face+learn.suffix,group=Object.keys(moveFamilies).find(k=>moveFamilies[k].faces.includes(learn.face))||'faces';
 exerciseView(shell(`<div class=\"trainer-content\"><div class=\"page-title\"><span class=\"eyebrow\">Get to know the moves</span><h1>Understand a movement.</h1><p>Choose a face and a turning direction.</p></div><div class=\"segmented move-families\" role=\"group\" aria-label=\"Move family\">${Object.entries(moveFamilies).map(([key,g])=>`<button data-action="learn-family" data-family="${key}" class="${key===group?'selected':''}" aria-pressed="${key===group}">${g.title}</button>`).join('')}</div><div class="face-grid">${moveFamilies[group].faces.map(f=>`<button class="face-btn ${learn.face===f?'selected':''}" data-action="learn-face" data-face="${f}">${f}</button>`).join('')}</div><div class=\"segmented\" role=\"group\" aria-label=\"Turning direction\">${['',"'",'2'].map(s=>`<button class="${learn.suffix===s?'selected':''}" data-action="learn-suffix" data-suffix="${esc(s)}">${learn.face}${esc(s)}<span class="small" style="display:block;margin-top:3px">${s===''?'90°':s==='2'?'180°':"Reverse"}</span></button>`).join('')}</div><div class=\"cube-stage\"><canvas id=\"main-cube\" class=\"main-cube\" role=\"button\" tabindex=\"0\" aria-label=\"Play or pause move\"></canvas></div><section class=\"learn-desc\"><h2>${esc(token)} · ${faceNames[learn.face]}</h2><p>${esc(describe(token))}</p></section>${transport()}${settings()}<div class=\"tip\"><b>The key rule:</b> Clockwise is defined when looking directly at the reference face. <b>′</b> reverses the direction, <b>2</b> means a half turn. A lowercase face letter such as <b>r</b> turns two layers; <b>M/E/S</b> move only the middle slice.</div></div>`,true,'Notation'));mountPlayer(Cube.solved(),[token],{loop:false,...cameraFor(token),highlight:token,zoneActions:{previous:()=>notationStep(-1),next:()=>notationStep(1),center:togglePlayback}});
}
function levelChips(){return `<div class="level-options">${[['basic','Start: R, U, F'],['all',"Six faces"],['wide',"Wide moves"],['slice',"Middle slices"],['rotation',"Cube rotations"],['advanced',"All moves"]].map(([id,text])=>`<button class="chip ${store.level===id?'selected':''}" data-action="level" data-level="${id}">${text}</button>`).join('')}</div>`;}
function renderQuizSetup(){const html=shell(`<div class=\"trainer-content\"><div class=\"page-title\"><span class=\"eyebrow\">Prepare a round</span><h1>Which move was that?</h1><p>One movement, four answers.</p></div><section class=\"panel\"><h3>What would you like to practise?</h3>${levelChips()}<details class=\"round-settings\"><summary>Prepare a round <span>${store.quizCount}</span></summary><div class=\"round-size\"><label class=\"speed-label\" for=\"quiz-count\"><span>Questions per round</span><output id=\"quiz-count-output\">${store.quizCount}</output></label><input id="quiz-count" type="range" min="5" max="50" step="5" value="${store.quizCount}\" aria-label=\"Questions per round\"><div class=\"range-ends\"><span>5 questions</span><span>50 questions</span></div></div></details></section><button class=\"primary\" data-action=\"start-quiz\">Start round ${icon('next')}</button></div>`,true,'Notation');if($('#quiz-count'))window.LiveView.update(app,html,{requireCube:false});else app.innerHTML=html;}
function pool(level=store.level){const fs=level==='basic'?['R','U','F']:level==='all'?moveFamilies.faces.faces:moveFamilies[level]?moveFamilies[level].faces:Object.values(moveFamilies).flatMap(g=>g.faces);return fs.flatMap(f=>[f,f+"'",f+'2']);}
function shuffle(a){return a.slice().sort(()=>Math.random()-.5);}
function newQuestion(){let choices=pool(quiz.level),weighted=[];for(const t of choices){const st=store.quiz[t]||{attempts:0,correct:0};const wrong=st.attempts-st.correct;const weight=1+Math.min(5,wrong/(st.correct+1)*2);weighted.push({t,w:weight});}let r=Math.random()*weighted.reduce((a,x)=>a+x.w,0),target=weighted[0].t;for(const x of weighted){r-=x.w;if(r<=0){target=x.t;break;}}if(quiz.last===target&&choices.length>1)target=choices.find(t=>t!==target);const opts=window.NotationQuiz.options(target,choices);quiz.last=target;quiz.question={target,choices:opts,answered:false};}
function startQuiz(){cancelQuizAdvance();quiz={number:0,correct:0,total:store.quizCount,level:store.level,last:null,finished:false};newQuestion();if(route.screen==='quiz-result'){dispose();route.screen='quiz';render();window.scrollTo(0,0);}else navigate('quiz');}
function cancelQuizAdvance(){clearTimeout(quizAdvance);quizAdvance=0;}
function syncQuizAdvance(){
 const q=quiz?.question,ready=route.screen==='quiz'&&q?.answered&&q.selected===q.target&&!quiz.finished&&appActive&&!document.hidden&&!$('.dialog-backdrop')&&!$('#navigation-panel:not(.hidden)');
 if(!ready){cancelQuizAdvance();return;}if(quizAdvance)return;
 quizAdvance=setTimeout(()=>{quizAdvance=0;if(route.screen==='quiz'&&quiz.question===q&&appActive&&!document.hidden&&!$('.dialog-backdrop')&&!$('#navigation-panel:not(.hidden)'))nextQuestion();},650);
}
function renderQuiz(){const q=quiz.question;exerciseView(shell(`<div class=\"trainer-content\"><div class=\"quiz-header\"><span>Recognise</span><span>Question ${quiz.number+1} of ${quiz.total}</span></div><div class="progress"><i style="width:${quiz.number/quiz.total*100}%\"></i></div><h1 class=\"question-title\">Which move was that?</h1><div class=\"quiz-visual\"><div class=\"cube-stage\"><canvas id=\"main-cube\" class=\"main-cube\" role=\"button\" tabindex=\"0\" aria-label=\"Replay movement\"></canvas></div><section class=\"quiz-correction hidden\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"quiz-correction-title\"></section></div><div class=\"answers\">${q.choices.map(t=>`<button class="answer" data-action="answer" data-token="${esc(t)}">${esc(t)}</button>`).join('')}</div><button class="secondary replay-answer" data-action="replay">${icon('repeat')} Watch the movement again</button><div class=\"feedback muted\" id=\"feedback\" aria-live=\"polite\">Choose the matching notation.</div><button class=\"primary hidden\" id=\"quiz-next\" data-action=\"quiz-next\">${quiz.number===quiz.total-1?"Finish round":"Next question"} ${icon('next')}</button></div>`,true,'Notation'));mountPlayer(Cube.solved(),[q.target],{loop:false,...cameraFor(q.target)});if(q.answered)answer(q.selected,false);else if(player.sceneReused){const p=player;p.timer=setTimeout(()=>{if(player===p&&route.screen==='quiz'&&quiz.question===q&&!q.answered&&appActive&&!document.hidden)p.play();},150);}else player.play();syncNative();}
function answer(token,record=true){const q=quiz?.question;if(route.screen!=='quiz'||!q||!q.choices.includes(token)||(q.answered&&record))return;if(record){q.answered=true;q.selected=token;}player?.pause();const correct=token===q.target;if(record&&correct)quiz.correct++;const stat=store.quiz[q.target]||{attempts:0,correct:0};if(record){stat.attempts++;if(correct)stat.correct++;store.quiz[q.target]=stat;save();}document.querySelectorAll('.answer').forEach(el=>{el.disabled=true;el.classList.toggle('correct',el.dataset.token===q.target);el.classList.toggle('wrong',el.dataset.token===token&&!correct);});const f=$('#feedback');f.className=`feedback ${correct?'good':'bad'}`;f.textContent=(correct?"Correct! ": "The correct answer is "+q.target+'. ')+describe(q.target);$('#quiz-next').classList.toggle('hidden',correct);if(record)answerFeedback(correct);if(!correct&&!q.correctionDismissed)showQuizCorrection();syncQuizAdvance();}
function showQuizCorrection(){
 const q=quiz?.question,el=$('.quiz-correction');if(!el||!q?.answered||q.selected===q.target)return;
 el.innerHTML=`<div class=\"quiz-correction-card\"><h2 id=\"quiz-correction-title\">The correct answer is ${esc(q.target)}.</h2><p>${esc(describe(q.target))}</p><div class="quiz-correction-actions"><button class="secondary" data-action="quiz-correction-replay">${icon('repeat')} Show me the move again</button><button class=\"primary\" data-action=\"quiz-correction-next\">Next move ${icon('next')}</button></div></div>`;
 el.classList.remove('hidden');document.body.classList.add('quiz-error-open');
 document.querySelectorAll('.topbar,.trainer-content > :not(.quiz-visual):not(.answers),.quiz-visual > .cube-stage').forEach(n=>{if(!n.inert){n.dataset.quizInert='true';n.inert=true;}});
 el.querySelector('button').focus({preventScroll:true});syncNative();
}
function closeQuizCorrection(remember=true){
 const el=$('.quiz-correction');if(remember&&quiz?.question)quiz.question.correctionDismissed=true;
 el?.classList.add('hidden');document.body.classList.remove('quiz-error-open');
 document.querySelectorAll('[data-quiz-inert]').forEach(n=>{n.inert=false;delete n.dataset.quizInert;});if(remember)syncNative();
}
function answerFeedback(correct){if(!appActive||document.hidden)return;const strength=store.quizHaptics?store.hapticStrength:0,sound=correct&&!!store.quizSound;if(!strength&&!sound)return;try{window.AndroidBridge?.playFeedback(correct?'quiz-correct':'quiz-wrong',strength,sound,0,'confirmation');}catch(_){} }
function nextQuestion(){if(route.screen!=='quiz'||quiz.finished||!quiz.question.answered)return;closeQuizCorrection();cancelQuizAdvance();quiz.number++;if(quiz.number>=quiz.total){quiz.finished=true;store.sessions++;save();dispose();route.screen='quiz-result';render();}else{newQuestion();renderQuiz();}if(route.screen==='quiz-result')window.scrollTo(0,0);}
function renderQuizResult(){app.innerHTML=shell(`<div class=\"trainer-content result\"><span class=\"eyebrow\">Round complete</span><div class=\"result-num\">${quiz.correct}<span style="font-size:30px;color:#827a97;letter-spacing:0"> / ${quiz.total}</span></div><h2>${quiz.correct===quiz.total?"You have got it.":quiz.correct/quiz.total>=.6?"You are getting a feel for it.":"Every move makes it clearer."}</h2><p>Moves you mix up appear more often in future rounds.</p><button class=\"primary\" data-action=\"start-quiz\">Another round ${icon('repeat')}</button><button class=\"secondary\" style=\"margin-top:12px\" data-action=\"learn\">Explore the moves</button></div>`,true,'Notation');}
function renderReadSetup(){const html=shell(`<div class=\"trainer-content read-setup\"><div class=\"page-title\"><span class=\"eyebrow\">Prepare a round</span><h1>Read first, then turn</h1><p>Turn your own cube, then reveal the check.</p></div><section class=\"panel read-settings\"><details class=\"round-settings\"><summary>Prepare a round <span>${store.readLength} · ${store.readCount}</span></summary><div class=\"round-size\"><label class=\"speed-label\" for=\"read-length\"><span>Moves per sequence</span><output id=\"read-length-output\">${store.readLength}</output></label><input id="read-length" type="range" min="1" max="20" step="1" value="${store.readLength}\" aria-label=\"Moves per sequence\"><div class=\"range-ends\"><span>1 move</span><span>20 moves</span></div></div><div class=\"round-size\"><label class=\"speed-label\" for=\"read-count\"><span>Rounds</span><output id=\"read-count-output\">${store.readCount}</output></label><input id="read-count" type="range" min="1" max="50" step="1" value="${store.readCount}\" aria-label=\"Rounds\"><div class=\"range-ends\"><span>1 round</span><span>50 rounds</span></div></div></details><details class=\"read-movements\" id=\"read-movement-options\"><summary>Your moves</summary>${levelChips()}</details></section><button class=\"primary\" data-action=\"start-read\">Start round ${icon('chevron')}</button></div>`,true,'Notation');if($('.read-setup'))window.LiveView.update(app,html,{requireCube:false});else app.innerHTML=html;}
function newReadingTask(){const tokens=ReadingCore.generate(reading.length,pool(reading.level));return {tokens,inverse:ReadingCore.inverse(tokens),revealed:false,rated:false,position:0,selected:null,returnStarted:false};}
function readTask(){return reading?.tasks[reading.index];}
function saveReadingPosition(){const t=readTask();if(route.screen==='read'&&t&&player&&t.revealed){t.position=player.position;t.selected=player.selectedMove;}}
function startReading(){reading={length:store.readLength,total:store.readCount,level:store.level,index:0,tasks:[]};reading.tasks.push(newReadingTask());navigate('read');}
function changeReading(delta){if(route.screen!=='read'||!reading||reading.index+delta<0)return;saveReadingPosition();if(reading.index+delta>=reading.total){navigate('read-result');return;}reading.index+=delta;if(!readTask())reading.tasks.push(newReadingTask());delete route.resumePosition;delete route.resumeSelectedMove;renderRead();syncNative();}
function updateReadingControls(p){
 const t=readTask();if(!t||route.screen!=='read')return;const n=t.tokens.length,atEnd=p.position>=2*n-1e-6;
 if(t.revealed){t.position=p.position;t.selected=p.selectedMove;}
 const previous=$('[data-action="read-previous"]'),next=$('[data-action="read-next"]');
 if(previous)previous.disabled=reading.index===0&&p.position<1e-6;
 if(next)next.setAttribute('aria-label',!t.returnStarted&&p.position>=n-1e-6?"Show return sequence":atEnd?(reading.index+1===reading.total?"Finish round":"Next question"):"One move forward");
 $('#read-return')?.classList.toggle('hidden',!t.revealed||!t.returnStarted);$('.read-rating')?.classList.toggle('hidden',!t.revealed||p.position<n-1e-6||t.returnStarted);
 const progress=$('#reading-progress');if(progress)progress.textContent=(!t.returnStarted||p.position<n-1e-6?"Forward":"Return")+' · '+Math.min(n,Math.max(0,Math.floor(p.position+1e-6)-(!t.returnStarted||p.position<n-1e-6?0:n)))+' / '+n;
}
function readingStep(direction){
 const t=readTask();if(route.screen!=='read'||!t||!player)return;
 if(!t.revealed){revealReading();return;}
 const inside=direction>0?player.position<player.tokens.length-1e-6:player.position>1e-6;
 if(direction>0&&!player.animation&&player.position>=t.tokens.length-1e-6&&!t.returnStarted){showReadReturn();return;}
 if(player.animation||inside){player.step(direction);return;}
 changeReading(direction);
}
function revealReading(){
 const t=readTask();if(route.screen!=='read'||!t||t.revealed||!player)return;
 t.revealed=true;t.selected=null;t.position=t.tokens.length===1?0:t.tokens.length;
 $('.read-stage')?.classList.remove('read-concealed');$('#read-cover')?.classList.add('hidden');$('#read-reveal')?.classList.add('hidden');$('.reading-dock')?.classList.remove('hidden');
 document.querySelectorAll('.reading-content .move').forEach(b=>b.disabled=false);
 player.canvas.inert=false;player.seek(t.position);if(t.tokens.length===1)player.play();
 player.canvas.setAttribute('aria-label',"Left: previous move. Right: step through the forward and return sequences, then the next round. Centre: play or pause.");
 syncNative();
}
function showReadReturn(){const t=readTask();if(!t?.revealed||$('.dialog-backdrop'))return;player.pause();player.cancelHold?.();overlayFocus=document.activeElement;const host=document.createElement('div');host.className='dialog-backdrop read-return-backdrop';host.innerHTML=`<section class=\"dialog read-return-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"read-return-title\" tabindex=\"-1\"><div class=\"choice-title\"><h2 id=\"read-return-title\">Return to the starting state</h2><button class=\"icon-btn\" data-action=\"dismiss-dialog\" aria-label=\"Close\">${icon('close')}</button></div><p>Perform this return sequence on your cube too. You can then begin the next round.</p><div class=\"plain-return-formula\">${t.inverse.map(token=>`<span>${esc(token)}</span>`).join('')}</div><button class=\"secondary\" data-action=\"read-return-play\">Show the return on the cube ${icon('play')}</button><button class=\"primary\" data-action=\"read-return-done\">Cube reset · Continue ${icon('chevron')}</button></section>`;app.append(host);blockModalBackground();document.body.classList.add('overlay-open');host.querySelector('section').focus({preventScroll:true});syncNative();}
function readPlayback(){const t=readTask();if(!t?.revealed){revealReading();return;}if(player&&!t.returnStarted&&player.position>=t.tokens.length-1e-6){showReadReturn();return;}player?.toggle();}
function resetReading(){const t=readTask();if(t)t.returnStarted=false;player?.reset();}
function readSuccessSound(){if(store.quizSound&&appActive&&!document.hidden)try{window.AndroidBridge?.playFeedback('quiz-correct',0,true,0,'confirmation');}catch(_){} }
function readCompleted(p){const t=readTask();if(t&&p.playing&&Math.abs(p.position-t.tokens.length)<1e-6)p.pause();}
function readTransport(){return `<div class="transport read-transport ${store.showControls?'':'hidden'}\"><button class=\"quiet\" data-action=\"reset\" aria-label=\"Reset animation\">${icon('reset')}</button><button data-action=\"read-previous\" aria-label=\"One move back\" ${reading.index===0?'disabled':''}>${icon('prev')}</button><button id=\"play-button\" class=\"play\" data-action=\"read-play\" aria-label=\"Play\">${icon('play')}</button><button data-action=\"read-next\" aria-label=\"One move forward\">${icon('chevron')}</button><button class=\"quiet\" data-action=\"read-options\" aria-label=\"Round settings\">${icon('sliders')}</button></div>`;}
function renderRead(){
 const t=readTask(),{tokens,revealed}=t,savedPosition=t.position,savedSelected=t.selected;
 exerciseView(shell(`<div class=\"trainer-content reading-content\"><div class=\"quiz-header\"><span>Read & turn</span><span>Round ${reading.index+1} / ${reading.total}</span></div><div class=\"read-formula\" aria-label=\"Forward\">${tokens.map((token,i)=>`<button class="move read-token" data-action="play-move" data-index="${i}" ${revealed?'':'disabled'}>${esc(token)}</button>`).join('')}</div><div class="cube-stage read-stage ${revealed?'':'read-concealed'}"><canvas id="main-cube" class="main-cube" role="button" tabindex="0"></canvas><div id="read-cover" class="read-cover ${revealed?'hidden':''}" aria-hidden="true">${icon('eye')}<strong>Reveal the check</strong></div></div><div class=\"reading-dock ${revealed?'':'hidden'}\"><section id=\"read-return\" class=\"read-return-inline hidden\"><h2>Return</h2><div class=\"read-return-formula\" aria-label=\"Return\">${t.inverse.map((token,i)=>`<button class="move" data-action="play-move" data-index="${tokens.length+i}" ${revealed?'':'disabled'}>${esc(token)}</button>`).join('')}</div></section><p id="reading-progress" class="reading-progress" aria-live="polite"></p>${readTransport()}<div class="button-row read-rating hidden"><button class="secondary" data-action="read-rate" data-rating="again" ${t.rated?'disabled':''}>Keep practising</button><button class=\"primary\" data-action=\"read-rate\" data-rating=\"good\" ${t.rated?'disabled':''}>${icon('check')} Done</button></div>${settings()}</div><button id="read-reveal" class="read-reveal-surface ${revealed?'hidden':''}\" data-action=\"reveal\" aria-label=\"Reveal the check\"></button></div>`,true,'Notation'));
 $('main')?.classList.remove('enter');
 mountPlayer(Cube.solved(),tokens.concat(t.inverse),{loop:false,endLabel:"Starting state reached",...cameraFor(),completed:readCompleted,zoneActions:{blocked:()=>!readTask()?.revealed,previous:()=>readingStep(-1),next:()=>readingStep(1),center:readPlayback,reset:resetReading}});
 player.seek(revealed?savedPosition:0);player.selectedMove=savedSelected;player.canvas.inert=!revealed;player.draw();
 player.canvas.setAttribute('aria-label',revealed?"Left: previous move. Right: step through the forward and return sequences, then the next round. Centre: play or pause.":"Reveal the check");
}
function renderReadResult(){app.innerHTML=shell(`<div class=\"trainer-content result\"><span class=\"eyebrow\">Round complete</span><div class=\"result-num\">${reading.total}</div><h1>There and back.</h1><p>Your round is complete. You have practised the move sequences and their return paths.</p><button class=\"primary\" data-action=\"start-read\">Another round ${icon('repeat')}</button><button class=\"secondary\" style=\"margin-top:12px\" data-action=\"read-options\">Round settings</button></div>`,true,'Notation');}

function finishWelcome(){store.aboutSeen=true;save();navigate('hub',{},true);}
function renderAbout(first=false){const content=`<div class=\"trainer-content\"><div class=\"page-title\"><span class=\"eyebrow\">Version 1.0.0</span><h1>Nyracube</h1><p>Four steps. Your pace.</p></div><section class=\"panel\"><h3>Your beginner CFOP</h3><p style=\"margin-top:10px\">Cross with seven animated examples, 41 F2L cases in six categories, 2-look OLL with ten algorithms and 2-look PLL with six algorithms.</p><div class=\"subtle-divider\"></div><h3>Favourites & notation</h3><p style=\"margin-top:10px\">Pin subcategories to the top using the star. The CFOP introduction gives you an overview. Each step has explanations, cube diagrams and videos in its Understand dropdown. The notation trainer explains face turns, wide moves, slices and whole-cube rotations.</p></section><section class=\"panel\"><h3>Your timer</h3><p style=\"margin-top:10px\">Timing, inspection, sessions, training scrambles and cross search. Track splits, averages and charts; back up your data or transfer solves using Cubench CSV.</p><div class=\"subtle-divider\"></div><h3>On your device</h3><p style=\"margin-top:10px\">Cube exercises, the notation trainer and timer work offline. The optional YouTube tutorials need internet. Settings, favourites and progress are stored locally. Install updates over the existing app to keep your data.</p></section><p class=\"legal\">Grey stickers indicate pieces that do not matter for the current lesson. OLL concerns yellow orientation; PLL concerns positions. Playback time includes the movement and a short pause. OLL/PLL algorithms: J Perm’s beginner collection.</p>${first?'':"<button class=\"secondary\" style=\"margin-top:25px\" data-action=\"confirm-reset\">Reset learning progress</button>"}</div>`;app.innerHTML=first?`<div class="welcome-shell"><header class="welcome-brand">${icon('mark')}<b>About Nyracube</b></header><main>${content}</main><footer class=\"welcome-footer\"><button class=\"primary\" data-action=\"finish-welcome\">Continue to the start screen ${icon('next')}</button></footer></div>`:shell(content,true,"App information");}
function confirmReset(){const el=document.createElement('div');el.className='dialog-backdrop';el.innerHTML=`<section class=\"dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"reset-title\"><h2 id=\"reset-title\">Start fresh?</h2><p>Your learning states, practice attempts and quiz results will be reset on this device. Your custom algorithms and the full collection will remain.</p><div class=\"button-row\"><button class=\"secondary\" data-action=\"dismiss-dialog\">Cancel</button><button class=\"primary\" data-action=\"reset-progress\">Reset</button></div></section>`;app.append(el);document.body.classList.add('overlay-open');el.querySelector('.secondary').focus();syncNative();}

function applyAppearance(){
 document.body.dataset.playerView=String(['player','practice-round'].includes(route.screen));document.body.dataset.readingView=String(['read','read-setup'].includes(route.screen));
 document.body.dataset.theme=store.theme==='black'?'black':'glass';document.documentElement.style.backgroundColor=store.theme==='black'?'#000000':'#111217';
 document.body.dataset.reduced=String(!!store.reduceTransparency);
 document.body.dataset.showControls=String(store.showControls!==false);
 document.body.dataset.showNotation=String(store.showNotation!==false);
 document.documentElement.style.fontSize=({small:'15px',normal:'16px',large:'18px'})[store.fontSize]||'16px';
 const meta=$('meta[name="theme-color"]');if(meta)meta.content=store.theme==='black'?'#000000':'#111217';
}
function syncNative(){
 syncQuizAdvance();
 const blocked=!!$('.quiz-correction:not(.hidden)')||!!$('.dialog-backdrop')||!!$('#navigation-panel:not(.hidden)');
 window.PracticeUI?.overlay(blocked);
 const exercise=!!player&&['player','learn','quiz','read','course-lesson','practice-round'].includes(route.screen)&&!!store.keepAwake;
 const active=(window.SmartCubeUI?.wantsAwake()||exercise||(route.screen==='timer'&&!!window.TimerUI?.wantsAwake()))&&appActive&&!document.hidden&&!blocked;
 try{window.AndroidBridge?.setKeepAwake(active);window.AndroidBridge?.setAppearance(store.theme==='black'?'black':'glass');}catch(_){}
}
function menuItems(group){
 if(group==='timer')return [['clock','Timer'],['history',"Solve history"],['stats',"Statistics & charts"],['sessions','Sessions'],['types',"Training types"],['settings',"Timer settings"]].map(([tab,label])=>`<button class="menu-item ${route.screen==='timer'&&route.tab===tab?'current':''}" data-action="menu-timer" data-tab="${tab}">${label} ${icon('next')}</button>`).join('');
 if(group==='cfop')return `<button class="menu-item ${route.screen==='home'?'current':''}" data-action="home">CFOP Trainer ${icon('next')}</button><div class="menu-divider"></div>${PHASES.map(phase=>`<button class="menu-item ${route.screen==='phase'&&route.id===phase.id?'current':''}" data-action="menu-phase" data-id="${phase.id}"><span class="menu-phase-label">${icon(phase.id)}${phase.title}</span><small>${phase.id==='cross'?"Basics":phase.id==='f2l'?"41 cases":phase.id==='oll'?"10 algorithms":"6 algorithms"}</small></button>`).join('')}`;
 return `<button class="menu-item ${route.screen==='trainer'?'current':''}\" data-action=\"trainer\">Notation overview ${icon('next')}</button><div class="menu-divider"></div><button class="menu-item ${route.screen==='learn'?'current':''}\" data-action=\"menu-notation\" data-screen=\"learn\">Get to know the moves ${icon('turn')}</button><button class="menu-item ${route.screen.startsWith('quiz')?'current':''}" data-action="menu-notation" data-screen="quiz-setup">Bewegungen erkennen ${icon('eye')}</button><button class="menu-item ${route.screen.startsWith('read')?'current':''}\" data-action=\"menu-notation\" data-screen=\"read-setup\">Read & turn ${icon('keyboard')}</button>`;
}
function selectMenuGroup(group){
 menuGroup=group;$('#navigation-items').innerHTML=menuItems(group);
 document.querySelectorAll('[data-action="menu-group"]').forEach(el=>{el.classList.toggle('selected',el.dataset.group===group);el.setAttribute('aria-pressed',String(el.dataset.group===group));});
}
function openMenu(){
 player?.cancelHold?.();player?.pause();overlayFocus=document.activeElement;selectMenuGroup(route.screen==='timer'?'timer':trainerScreen()?'notation':'cfop');
 $('#navigation-panel').classList.remove('hidden');$('#navigation-backdrop').classList.remove('hidden');$('.brand-menu').setAttribute('aria-expanded','true');
 document.body.classList.add('overlay-open');$('#navigation-panel button').focus();syncNative();
}
function closeMenu(){
 if(!$('#navigation-panel')||$('#navigation-panel').classList.contains('hidden'))return;
 $('#navigation-panel')?.classList.add('hidden');$('#navigation-backdrop')?.classList.add('hidden');$('.brand-menu')?.setAttribute('aria-expanded','false');
 if(!$('.dialog-backdrop'))document.body.classList.remove('overlay-open');if(overlayFocus?.isConnected)overlayFocus.focus();syncNative();
}
function stopFeedback(){try{window.AndroidBridge?.stopFeedback();}catch(_){} }
function motionFeedback(event){
 if(!appActive||document.hidden||$('.dialog-backdrop')||$('#navigation-panel:not(.hidden)'))return;
 const strength=store.haptics?store.hapticStrength:0,sound=event.kind==='move'&&!!store.turnSound;if(!strength&&!sound)return;
 try{window.AndroidBridge?.playFeedback(event.kind,strength,sound,event.duration||0,store.soundStyle);}catch(_){}
}
function previewSound(){if(store.turnSound&&appActive&&!document.hidden)try{window.AndroidBridge?.playFeedback('move',0,true,300,store.soundStyle);}catch(_){} }
function previewHaptics(){if(store.haptics)try{window.AndroidBridge?.playFeedback('reset',store.hapticStrength,false,0,store.soundStyle);}catch(_){} }
function bindCubeZones(p,actions={}){
 actions=actions||{};
 const canvas=p.canvas,surface=actions.surface||canvas,cleanups=[],cancelHolds=[];
 const ignored=event=>!!actions.blocked?.()||!!event.target.closest('button,input,select,textarea,a,summary,details');
 canvas.setAttribute('aria-label',"Cube: left to go back, centre to play/pause, right to go forward. Hold the centre to reset.");
 const zone=event=>{const rect=surface.getBoundingClientRect();return event.detail===0&&event.clientX===0 ? .5 : (event.clientX-rect.left)/rect.width;};
 function longPress(el,eligible){
  if(!el)return;
  let timer=0,start=null,suppressClick=false;
  const cancel=()=>{clearTimeout(timer);timer=0;start=null;};cancelHolds.push(cancel);
  function down(e){if(e.button!==0||!e.isPrimary||(el===surface&&ignored(e)))return;cancel();suppressClick=false;if(el===surface&&!actions.skipHelp&&maybeShowCubeHelp(p)){e.preventDefault();e.stopImmediatePropagation();return;}if(!eligible(e))return;start={id:e.pointerId,x:e.clientX,y:e.clientY};
   timer=setTimeout(()=>{timer=0;if(start&&p===player&&appActive&&!document.hidden&&!$('.dialog-backdrop')&&!$('#navigation-panel:not(.hidden)')){suppressClick=true;window.PracticeUI?.stopRange();if(actions.reset)actions.reset();else p.reset();}},550);
  }
  function move(e){if(start&&e.pointerId===start.id&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>12){suppressClick=true;cancel();}}
  function end(e){if(start&&e.pointerId===start.id)cancel();}
  function click(e){if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}}
  function context(e){e.preventDefault();}
  for(const [name,fn,capture] of [['pointerdown',down,false],['pointermove',move,false],['pointerup',end,false],['pointercancel',end,false],['pointerleave',cancel,false],['click',click,true],['contextmenu',context,false]]){el.addEventListener(name,fn,capture);cleanups.push(()=>el.removeEventListener(name,fn,capture));}
 }
 longPress(surface,e=>{const x=zone(e);return x>=.4&&x<=.6;});
 longPress($('#play-button'),()=>true);longPress($('#course-replay'),()=>true);
 const click=event=>{if(ignored(event)||$('.dialog-backdrop')||(!actions.skipHelp&&maybeShowCubeHelp(p)))return;const x=zone(event);if(!actions.skipHelp)window.PracticeUI?.stopRange();if(x<.4){if(actions.previous)actions.previous();else p.step(-1);}else if(x>.6){if(actions.next)actions.next();else p.step(1);}else if(actions.center)actions.center();else p.toggle();};
 surface.addEventListener('click',click);cleanups.push(()=>surface.removeEventListener('click',click));
 p.cancelHold=()=>cancelHolds.forEach(fn=>fn());
 const cancel=p.cancelHold;window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
 p.cleanup=()=>{cancel();cleanups.forEach(fn=>fn());window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);stopFeedback();};
}
function preferenceRow(key,title,description=''){
 return `<div class="setting-row"><div>${title}${description?`<p>${description}</p>`:''}</div><button class="switch" role="switch" aria-label="${title}" aria-checked="${!!store[key]}" data-action="preference" data-pref="${key}"></button></div>`;
}
function playbackPanel(){
 return `${preferenceRow('auto',"Autoplay when opening","Play/pause controls the current playback.")}${preferenceRow('loop',"Repeat")}\n <div class=\"speed-block\"><label class=\"speed-label\" for=\"speed\"><span>Time per move</span><output id=\"speed-output\">${decimal(store.speed)}</output></label><input id="speed" type="range" min="250" max="3000" step="50" value="${store.speed}\" aria-label=\"Time per move in milliseconds\"><div class=\"range-ends\"><span>0.25 s · faster</span><span>3.00 s · calmer</span></div></div>`;
}
function renderSettingsPage(){
 const known=knownCount(allCases());
 app.innerHTML=shell(`<div class="trainer-content">
 ${window.NyracubeLocale?.settingsHTML()||''}${window.SmartCubeUI.settingsCard()}<section class=\"preferences-section\"><div class=\"preference-heading\">Appearance</div><div class=\"settings-card\"><h3>Your theme</h3><div class=\"theme-picker\"><button class=\"theme-choice ${store.theme==='glass'?'selected':''}" data-action="theme" data-theme="glass"><span class="theme-swatch glass-swatch"></span>Crystal</button><button class="theme-choice ${store.theme==='black'?'selected':''}\" data-action=\"theme\" data-theme=\"black\"><span class=\"theme-swatch black-swatch\"></span>Black</button></div>\n <div class=\"setting-label\">Text size</div><div class=\"segmented font-picker\">${[['small',"Compact"],['normal','Normal'],['large',"Large"]].map(([key,text])=>`<button data-action="font-size" data-size="${key}" class="${store.fontSize===key?'selected':''}">${text}</button>`).join('')}</div>\n <div class=\"cube-size-setting\"><label class=\"speed-label\" for=\"cube-size\"><span>Cube size</span><output id=\"cube-size-output\">${store.cubeSize} %</output></label><input id="cube-size" type="range" min="70" max="130" step="5" value="${store.cubeSize}\" aria-label=\"Cube size as a percentage\"><div class=\"range-ends\"><span>70 % · smaller</span><span>130 % · larger</span></div><p class=\"settings-note\">Also adapts to the available space.</p></div>\n ${preferenceRow('reduceTransparency',"Reduce transparency","Calm, solid surfaces.")}\n </div></section>\n <section class=\"preferences-section\"><div class=\"preference-heading\">While practising</div><div class=\"settings-card\">\n ${preferenceRow('showNotation',"Show move notation","Move sequences alongside cube animations.")}
 ${preferenceRow('showControls',"Show playback buttons","Play/pause, forward, back and reset.")}
 ${preferenceRow('keepAwake',"Keep screen awake","Only while a cube exercise is open.")}\n <p class=\"settings-note\">All three tap zones work even with notation and playback buttons hidden.</p></div></section>\n <section class=\"preferences-section\"><div class=\"preference-heading\">Haptics & sound</div><div class=\"settings-card\">\n ${preferenceRow('haptics',"Haptic feedback","Brief for a turn, longer for a reset.")}\n <div class=\"setting-label\" id=\"haptic-strength-label\">Vibration strength</div><fieldset id=\"haptic-strength\" class=\"segmented strength-picker\" aria-labelledby=\"haptic-strength-label\" aria-disabled=\"${!store.haptics&&!store.quizHaptics}" ${store.haptics||store.quizHaptics?'':'disabled'}>${[[1,"Gentle"],[2,"Medium"],[3,"Strong"]].map(([value,text])=>`<button data-action="haptic-strength" data-strength="${value}" class="${store.hapticStrength===value?'selected':''}" aria-pressed="${store.hapticStrength===value}">${text}</button>`).join('')}</fieldset>
 ${preferenceRow('turnSound',"Cube turning sound","Uses media volume. Both sounds are level-matched.")}\n <div class=\"setting-label\" id=\"sound-style-label\">Your sound</div><fieldset id=\"sound-style\" class=\"segmented sound-picker\" aria-labelledby=\"sound-style-label\" aria-disabled=\"${!store.turnSound}" ${store.turnSound?'':'disabled'}>${[['click','Plop'],['cube',"Cube"]].map(([value,text])=>`<button data-action="sound-style" data-style="${value}" class="${store.soundStyle===value?'selected':''}" aria-pressed="${store.soundStyle===value}">${text}</button>`).join('')}</fieldset><p class=\"settings-note\">Selecting a sound plays a preview. Cube matches the duration of each turn.</p>\n </div></section>\n <section class=\"preferences-section\"><div class=\"preference-heading\">Notation trainer</div><div class=\"settings-card\">${preferenceRow('quizSound',"Confirmation sound","A short sound for correct answers and “Done” in the reading trainer.")}${preferenceRow('quizHaptics',"Answer feedback","One short pulse for correct, two for incorrect. Uses your chosen vibration strength.")}</div></section>\n <section class=\"preferences-section\"><div class=\"preference-heading\">Playback</div><div class=\"settings-card\">${playbackPanel()}</div></section>
 <section class="preferences-section"><div class="preference-heading">Timer</div><div class="settings-card"><button class="settings-link" data-action="menu-timer" data-tab="settings">${icon('timer')}<span>Timer settings<small>Inspection, display, scrambles and backups</small></span>${icon('chevron')}</button></div></section>\n <section class=\"preferences-section\"><div class=\"preference-heading\">Help & learning progress</div><div class=\"settings-card\"><button class=\"settings-link\" data-action=\"help\">${icon('info')}<span>Show controls guide<small id=\"help-status\">${store.hideHelp?"Hidden automatically":"On the first tap on the cube"}</small></span>${icon('chevron')}</button><button class="settings-link" data-action="about">${icon('mark')}<span>About Nyracube<small>Version 1.0.0</small></span>${icon('chevron')}</button><div class=\"menu-divider\"></div><p class=\"settings-note\">Your progress stays on this device. Moves you often confuse appear more frequently in recognition mode.</p><div class=\"menu-divider\"></div><p class=\"settings-note\">${known} of ${allCases().length} CFOP cases and examples marked as “Known”.</p><button class=\"settings-link danger-link\" data-action=\"confirm-reset\">${icon('reset')}<span>Reset learning progress</span></button></div></section>\n </div>`,true,"Settings");
}
function cubeHelpSnapshot(p){
 if(!p)return lastHelpCube||{state:DATA[0].cases[0].initial,options:{}};
 const v=p.view(),o=v.options;return {state:v.state,options:{mirror:o.mirror,phi:o.phi,elev:o.elev,cameraPrepared:o.cameraPrepared,highlight:o.highlight,cubeSize:o.cubeSize||100,token:o.token,progress:o.progress,stickerColors:o.stickerColors}};
}
function maybeShowCubeHelp(p){
 if(!p||p!==player||store.hideHelp||helpShownThisSession||!appActive||document.hidden)return false;
 helpShownThisSession=true;showHelp();return true;
}
function showHelp(){
 if($('.dialog-backdrop'))return;helpShownThisSession=true;player?.cancelHold?.();player?.pause();stopFeedback();overlayFocus=document.activeElement;
 const snapshot=cubeHelpSnapshot(player),isCourse=route.screen==='course-lesson';
 const el=document.createElement('div');el.className='dialog-backdrop help-backdrop cube-help-backdrop';
 el.innerHTML=`<section class=\"dialog help-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"help-title\"><div class=\"help-header\"><span class=\"eyebrow\">Quick guide</span><h2 id=\"help-title\">${isCourse?"Your lesson.":"Your cube."}<br>Three tap zones.</h2><p>${isCourse?"Tap the cube view or the explanation text.":"The zones sit directly over the cube view."}</p></div>\n <div class=\"help-cube-stage\"><canvas id=\"help-cube\" aria-hidden=\"true\"></canvas><div class=\"help-zones\" aria-label=\"Left: back. Narrow centre: play or pause. Right: forward.\"><div><span>${icon('prev')}<strong>${isCourse?"Lesson<br>back":"Back"}</strong></span></div><div><span>${icon(isCourse?'repeat':'play')}<strong>${isCourse?"Replay":'Play<br>Pause'}</strong></span></div><div><span>${icon('chevron')}<strong>${isCourse?"Lesson<br>forward":"Next"}</strong></span></div></div></div>
 <div class="help-footer"><p class="help-note">${isCourse?"Left and right change the lesson. Tapping the centre replays only the current movement.":"<b>Hold the centre:</b> reset to the start and pause. This also works on the play button."}</p>
 <label class="help-dismiss"><input type="checkbox" id="hide-help" ${store.hideHelp?'checked':''}><span>Hide this guide in future</span></label><button class=\"primary\" data-action=\"close-help\">Got it ${icon('check')}</button></div></section>`;
 app.append(el);document.body.classList.add('overlay-open','cube-guide-open');
 const ghost=$('#help-cube'),redraw=()=>Cube.draw(ghost,snapshot.state,{...snapshot.options,fitSpace:true,fill:.96});
 redraw();if(typeof ResizeObserver!=='undefined'){helpResizeObserver=new ResizeObserver(redraw);helpResizeObserver.observe(ghost);}
 $('#hide-help').focus();syncNative();
}
function closeDialog(){
 if($('.cfop-intro-backdrop')){store.cfopIntroSeen=true;save();}
 document.querySelectorAll('[data-modal-inert]').forEach(el=>{el.inert=false;delete el.dataset.modalInert;});
 window.TimerUI?.overlayClosed();
 helpResizeObserver?.disconnect();helpResizeObserver=null;
 $('.dialog-backdrop')?.remove();if($('#help-status'))$('#help-status').textContent=store.hideHelp?"Hidden automatically":"On the first tap on the cube";document.body.classList.remove('overlay-open','cube-guide-open');if(overlayFocus?.isConnected)overlayFocus.focus();window.ChoiceMenu?.closed();window.SmartCubeUI?.dialogClosed();syncNative();
}
function openSettings(){
 if(route.screen==='settings')return;if(player){route.resumePosition=player.position;route.resumeSelectedMove=player.selectedMove;if(route.screen==='course-lesson'){const v=player.view();route.resumeVisual={bridge:!!player.bridge,global:player.bridge?.position??(courseAt().offset+player.position),phi:v.options.phi??(v.options.mirror?-35:35),elev:v.options.elev??34,colors:v.options.stickerColors?.slice()};}}navigate('settings');
}

app.addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;
 if(!['menu','close-menu','menu-group'].includes(a))closeMenu();if(['previous','next','play','pause','reset','end','play-move','variant'].includes(a))window.PracticeUI.stopRange();
 switch(a){
 case'language-picker':window.NyracubeLocale.openPicker();break;case'finish-welcome':finishWelcome();break;case'hub':navigate('hub',{},true);break;case'open-mode':{const screen=el.dataset.screen;if(['home','trainer','timer'].includes(screen))navigate(screen,screen==='timer'?{tab:'clock'}:{});break;}
 case'menu':$('#navigation-panel').classList.contains('hidden')?openMenu():closeMenu();break;case'close-menu':closeMenu();break;case'menu-group':selectMenuGroup(el.dataset.group);break;
 case'menu-timer':navigate('timer',{tab:el.dataset.tab},true);break;
 case'menu-phase':navigate('phase',{id:el.dataset.id},true);break;
 case'cfop-intro':showCfopIntro();break;case'cfop-slide-next':cfopIntroStep(1);break;case'cfop-slide-previous':cfopIntroStep(-1);break;case'course':if(route.screen!=='home')navigate('home');showCfopIntro();break;case'course-videos':openTutorialSection(el.dataset.id);break;case'tutorial-video':openTutorialVideo(el.dataset.id);break;case'course-interactive':break;case'course-tip-dismiss':dismissCourseVideoTip();break;case'course-tip-videos':dismissCourseVideoTip();if(history.at(-1)?.screen==='course')back();else navigate('course');break;
 case'course-notation':closeDialog();navigate('trainer');break;case'course-start':{const step=Math.max(0,Math.min(window.CFOP_COURSE.lessons.length-1,Number(el.dataset.step)||0));if(step===0)showCoursePreparation();else navigate('course-lesson',{step});break;}case'course-prepared':case'course-watch':closeDialog();navigate('course-lesson',{step:0});break;case'course-previous':courseStep(-1);break;case'course-next':courseStep(1);break;case'course-replay':replayCourse();break;case'course-copy':{const text=courseScramble().join(' ');try{if(window.AndroidBridge?.copyText(text))toast("Scramble copied");else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast("Scramble copied")).catch(()=>toast("Select the scramble to copy it."));else toast("Select the scramble to copy it.");}catch(_){toast("Select the scramble to copy it.");}break;}
 case'phase':navigate('phase',{id:el.dataset.id});break;
 case'favorite-open':{const [kind,id]=el.dataset.key.split(':');navigate(kind==='phase'?'phase':'category',{id});break;}
 case'favorite':{const key=el.dataset.key;if(!favoriteKeys.has(key))break;store.favorites=store.favorites.includes(key)?store.favorites.filter(x=>x!==key):[...store.favorites,key];save();const selected=store.favorites.includes(key),item=CATEGORIES.find(c=>'category:'+c.id===key);el.classList.toggle('is-favorite',selected);el.setAttribute('aria-pressed',String(selected));el.setAttribute('aria-label',(item?.title||'')+' '+(selected?"remove from favourites":'favorisieren'));break;}
 case'case-learning-info':window.PracticeUI.action('case-cue',{dataset:{id:route.id}});break;case'case-info':showCaseInfo();break;
 case'menu-category':navigate('category',{id:el.dataset.id},true);break;case'menu-notation':{dispose();history=[{screen:'hub'},{screen:'trainer'}];route={screen:el.dataset.screen};if(route.screen==='read-setup')reading=null;render();window.scrollTo(0,0);break;}case'settings-page':openSettings();break;
 case'theme':store.theme=el.dataset.theme==='black'?'black':'glass';save();applyAppearance();document.querySelectorAll('[data-action=theme]').forEach(b=>b.classList.toggle('selected',b.dataset.theme===store.theme));syncNative();break;
 case'font-size':store.fontSize=el.dataset.size;save();applyAppearance();document.querySelectorAll('[data-action=font-size]').forEach(b=>b.classList.toggle('selected',b.dataset.size===store.fontSize));thumbs();break;
 case'preference':{const key=el.dataset.pref;if(['auto','loop','reduceTransparency','showNotation','showControls','keepAwake','haptics','turnSound','quizSound','quizHaptics'].includes(key)){store[key]=!store[key];save();el.setAttribute('aria-checked',String(store[key]));if(key==='loop'&&player)player.loop=store.loop;applyAppearance();syncNative();if(key==='haptics'||key==='quizHaptics'){if(key==='haptics'&&store.haptics)previewHaptics();else stopFeedback();const choices=$('#haptic-strength');if(choices){choices.disabled=!store.haptics&&!store.quizHaptics;choices.setAttribute('aria-disabled',String(!store.haptics&&!store.quizHaptics));}}if(key==='turnSound'){const choices=$('#sound-style');if(choices){choices.disabled=!store.turnSound;choices.setAttribute('aria-disabled',String(!store.turnSound));}if(store.turnSound)previewSound();else stopFeedback();}}break;}
 case'sound-style':{if(!store.turnSound||!['click','cube'].includes(el.dataset.style))break;store.soundStyle=el.dataset.style;save();document.querySelectorAll('[data-action=sound-style]').forEach(b=>{b.classList.toggle('selected',b.dataset.style===store.soundStyle);b.setAttribute('aria-pressed',String(b.dataset.style===store.soundStyle));});stopFeedback();previewSound();break;}
 case'haptic-strength':{store.hapticStrength=+el.dataset.strength;save();document.querySelectorAll('[data-action=haptic-strength]').forEach(b=>{b.classList.toggle('selected',+b.dataset.strength===store.hapticStrength);b.setAttribute('aria-pressed',String(+b.dataset.strength===store.hapticStrength));});previewHaptics();break;}
 case'help':showHelp();break;case'close-help':closeDialog();break;
 case'home':navigate('home',{},true);break;case'trainer':navigate('trainer',{},true);break;case'back':back();break;case'about':if(route.screen!=='about')navigate('about');break;
 case'category':navigate('category',{id:el.dataset.id});break;case'case':if(el.closest('.dialog-backdrop'))closeDialog();navigate('player',{id:el.dataset.id});break;
 case'variant':{delete route.resumePosition;route.variant=+el.dataset.index;renderPlayer();break;}
 case'previous':previousMove();break;case'next':nextMove();break;case'play':togglePlayback();break;case'pause':player?.pause();break;case'reset':route.screen==='read'?resetReading():player?.reset();break;case'end':player?.seek(player.tokens.length);break;case'play-move':player?.playMove(+el.dataset.index);break;
 case'autoplay':player?.toggle();store.auto=!!player?.playing;save();break;
 case'loop':store.loop=!store.loop;save();if(player)player.loop=store.loop;el.setAttribute('aria-checked',String(store.loop));break;
  case'learn':navigate('learn');break;case'learn-family':{const group=moveFamilies[el.dataset.family];if(!group)break;delete route.resumePosition;learn.face=group.faces[0];renderLearn();break;}case'learn-face':delete route.resumePosition;learn.face=el.dataset.face;renderLearn();break;case'learn-suffix':delete route.resumePosition;learn.suffix=el.dataset.suffix;renderLearn();break;
 case'quiz-correction-replay':closeQuizCorrection();player?.reset();player?.play();break;case'quiz-correction-next':closeQuizCorrection();nextQuestion();break;case'quiz-setup':navigate('quiz-setup');break;case'level':store.level=el.dataset.level;save();if(route.screen==='read-setup')renderReadSetup();else renderQuizSetup();break;case'start-quiz':startQuiz();break;case'answer':answer(el.dataset.token);break;case'quiz-next':nextQuestion();break;case'replay':player?.reset();player?.play();break;
 case'read':reading=null;if(window.SmartCubeUI.online())window.SmartCubeUI.setup();else navigate('read-setup');break;case'start-read':if(window.SmartCubeUI.enabled('notation')){store.smartCube.settings.length=store.readLength;store.smartCube.settings.rounds=store.readCount;save();window.SmartCubeUI.startNotation();break;}startReading();break;
 case'read-previous':readingStep(-1);break;case'read-next':readingStep(1);break;case'read-options':navigate('read-setup');break;case'read-play':readPlayback();break;case'reveal':revealReading();break;
 case'read-rate':{const task=readTask();if(task&&!task.rated&&task.revealed&&player?.position>=task.tokens.length-1e-6){task.rated=true;store.readDone++;save();showReadReturn();if(el.dataset.rating==='good')readSuccessSound();}break;}case'read-return-play':{const t=readTask();if(t){closeDialog();t.returnStarted=true;player.seek(t.tokens.length);player.play();}break;}case'read-return-done':{const t=readTask();if(t){t.returnStarted=true;player.seek(player.tokens.length);closeDialog();changeReading(1);}break;}
 case'confirm-reset':confirmReset();break;case'dismiss-dialog':closeDialog();break;case'reset-progress':store.cfopPractice.records={};store.smartCube.caseStats={};store.smartCube.records={};store.seen={};store.practiced={};store.quiz={};store.sessions=0;store.readDone=0;save();closeDialog();renderSettingsPage();toast("Learning progress reset");break;
 }
});
app.addEventListener('input',event=>{if(event.target.id==='read-length'||event.target.id==='read-count'){const isLength=event.target.id==='read-length',key=isLength?'readLength':'readCount';store[key]=Math.max(1,Math.min(isLength?20:50,Math.round(Number(event.target.value)||1)));save();$('#'+event.target.id+'-output').textContent=store[key];}if(event.target.id==='quiz-count'){store.quizCount=Math.min(50,Math.max(5,Math.round(Number(event.target.value)/5)*5));save();$('#quiz-count-output').textContent=store.quizCount;}if(event.target.id==='cube-size'){store.cubeSize=Math.min(130,Math.max(70,Number(event.target.value)||100));save();$('#cube-size-output').textContent=store.cubeSize+' %';}if(event.target.id==='speed'){store.speed=+event.target.value;save();if(player)player.speed=store.speed;$('#speed-output').textContent=decimal(store.speed);if($('#tempo-summary'))$('#tempo-summary').textContent=decimal(store.speed)+" · Options";}});
app.addEventListener('change',event=>{if(event.target.id==='app-language'){window.NyracubeLocale?.select(event.target.value);return;}if(event.target.id==='hide-help'){store.hideHelp=event.target.checked;save();}});
document.addEventListener('keydown',event=>{const overlay=$('.quiz-correction:not(.hidden)')||$('.dialog-backdrop')||$('#navigation-panel:not(.hidden)');if(overlay){if(overlay.classList.contains('cfop-intro-backdrop')&&['ArrowRight','ArrowLeft'].includes(event.key)){event.preventDefault();cfopIntroStep(event.key==='ArrowRight'?1:-1);return;}if(event.key==='Escape'){event.preventDefault();back();}else if(event.key==='Tab'){const items=[...overlay.querySelectorAll('button:not(:disabled),input,textarea,select,summary')];const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}return;}if(window.PracticeUI.key(event))return;if(route.screen==='read'&&!readTask()?.revealed&&['ArrowRight','ArrowLeft',' ','Enter'].includes(event.key)&&!event.target.closest('.topbar')){event.preventDefault();revealReading();return;}if(['INPUT','TEXTAREA'].includes(event.target.tagName))return;if(event.target.closest('button')&&[' ','Enter'].includes(event.key))return;if(event.key==='ArrowRight'&&player){event.preventDefault();if(route.screen==='course-lesson')courseStep(1);else nextMove();}else if(event.key==='ArrowLeft'&&player){event.preventDefault();if(route.screen==='course-lesson')courseStep(-1);else previousMove();}else if((event.key===' '||event.key==='Enter')&&event.target.id==='main-cube'){event.preventDefault();if(!maybeShowCubeHelp(player)){if(route.screen==='course-lesson')replayCourse();else if(route.screen==='read'&&!readTask()?.revealed)revealReading();else togglePlayback();}}else if(event.key===' '&&player){event.preventDefault();if(route.screen==='course-lesson')replayCourse();else if(route.screen==='read'&&!readTask()?.revealed)revealReading();else togglePlayback();}else if(event.key==='Escape')back();});
// Keep expanded menus fully visible without permanently changing the user's reading position.
const dropdownScrollOrigins=new WeakMap();
const dropdownReduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function positionExpandedDropdown(details){
 if(!details.isConnected||!details.open||!dropdownScrollOrigins.has(details))return;
 const rect=details.getBoundingClientRect(),header=$('.topbar'),topLimit=(header?header.getBoundingClientRect().bottom:0)+8;
 const bottomLimit=window.innerHeight-14,space=bottomLimit-topLimit;
 let delta=0;
 if(rect.height>=space){delta=rect.top-topLimit;}
 else if(rect.bottom>bottomLimit){delta=rect.bottom-bottomLimit;}
 else if(rect.top<topLimit){delta=rect.top-topLimit;}
 if(Math.abs(delta)>1)window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:dropdownReduceMotion()?'instant':'smooth'});
}
document.addEventListener('toggle',event=>{
 const details=event.target;
 if(!(details instanceof HTMLDetailsElement)||details.matches('.smart-info'))return;
 if(details.open){
  dropdownScrollOrigins.set(details,{x:window.scrollX,y:window.scrollY});
  requestAnimationFrame(()=>requestAnimationFrame(()=>positionExpandedDropdown(details)));
  // Details-content has an optional 190ms height transition; measure after it finishes.
  setTimeout(()=>positionExpandedDropdown(details),240);
 }else{
  const origin=dropdownScrollOrigins.get(details);
  if(!origin)return;
  dropdownScrollOrigins.delete(details);
  requestAnimationFrame(()=>window.scrollTo({left:origin.x,top:origin.y,behavior:'instant'}));
 }
},true);
window.addEventListener('resize',()=>{player?.draw();thumbs();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFeedback();player?.pause();}syncNative();});
window.CFOP={back,pause:()=>{window.SmartCubeUI?.pause();window.TimerUI?.pause();window.PracticeUI?.pause();appActive=false;player?.cancelHold?.();stopFeedback();player?.pause();syncNative();},resume:()=>{appActive=true;window.TimerUI?.resume();window.PracticeUI?.resume();syncNative();},getPlayer:()=>player,getRoute:()=>route,getStore:()=>store,getQuiz:()=>quiz,getReading:()=>reading};
window.ChoiceMenu.init({app,esc,icon,closeLabel:"Close",closeDialog,syncNative,toast,pause:()=>{player?.cancelHold?.();player?.pause();stopFeedback();}});
window.SmartCubeUI.init({app,shell,esc,icon,navigate,toast,syncNative,closeDialog,save,back,finishWelcome,route:()=>route,preferences:()=>store});
window.PracticeUI.init({app,shell,esc,icon,save,navigate,toast,syncNative,closeDialog,route:()=>route,preferences:()=>store,player:()=>player,isActive:()=>appActive,statusHaptic:()=>{if(store.haptics&&appActive&&!document.hidden)try{window.AndroidBridge?.playFeedback('move',store.hapticStrength,false,0,store.soundStyle);}catch(_){}},rerender:render,mountPlayer,moveMarkup,transport,setView:(html,live)=>{if(live)exerciseView(html);else app.innerHTML=html;}});
window.TimerUI.init({timerHelpSeen:()=>!!store.timerHelpSeen,markTimerHelpSeen:()=>{store.timerHelpSeen=true;save();},app,shell,esc,icon,navigate,toast,syncNative,closeDialog,route:()=>route,preferences:()=>store,haptic:()=>{if(store.haptics)try{window.AndroidBridge?.playFeedback('move',store.hapticStrength,false,0,store.soundStyle);}catch(_){}},motion:motionFeedback,stopFeedback});
render();
if(window.AndroidBridge&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const splash=document.createElement('div');splash.className='nyra-startup';splash.setAttribute('aria-hidden','true');
 splash.innerHTML=icon('mark');document.body.append(splash);
 splash.addEventListener('animationend',event=>{if(event.target===splash)splash.remove();});
 setTimeout(()=>splash.remove(),1200);
}
window.NyracubeLocale?.restoreSettings(openSettings);queueMicrotask(()=>window.SmartCubeUI.onboarding());
})();
