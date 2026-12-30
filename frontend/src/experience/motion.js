/* Lightweight requestAnimationFrame motion layer. Existing UI/data flows remain independent. */
(() => {
'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const pinMedia=matchMedia('(min-width: 981px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const meter=document.createElement('div');meter.className='motion-scroll-meter';meter.setAttribute('aria-hidden','true');meter.innerHTML='<span></span>';document.body.append(meter);
let site=document.getElementById('site'),header,hero,quote,story,storyInner,stageButtons=[],stageFrames=[],progressLines=[],stage=0,raf=0,manualUntil=0;
let interactionObserver=null;
function motionEnabled(){return !reduced.matches;}
function selectStage(index,progress){
  index=clamp(index,0,2);
  if(stage!==index||!stageButtons[index]?.classList.contains('active')){
    stage=index;
    stageButtons.forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index))});
    stageFrames.forEach((f,i)=>{f.classList.toggle('active',i===index);f.setAttribute('aria-hidden',String(i!==index))});
  }
  progressLines.forEach((line,i)=>line.style.setProperty('--fill',String(clamp(progress*3-i,0,1))));
}
function schedule(){if(!raf)raf=requestAnimationFrame(update);}
function update(){
  raf=0;
  const can=motionEnabled();const scroll=window.scrollY;const total=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  meter.hidden=!can||!header||!!document.getElementById('reading-progress');
  if(!meter.hidden)meter.firstElementChild.style.transform='scaleX('+clamp(scroll/total,0,1)+')';
  header?.classList.toggle('motion-scrolled',scroll>30);
  if(hero&&can){
    const rect=hero.getBoundingClientRect();
    if(rect.bottom>0&&rect.top<innerHeight)hero.style.setProperty('--hero-parallax',clamp(-rect.top*.045,0,26)+'px');
  }
  if(quote&&can){
    const r=quote.getBoundingClientRect();
    if(r.bottom>0&&r.top<innerHeight)quote.style.setProperty('--quote-drift',clamp((innerHeight*.45-r.top)*.035,-20,25)+'px');
  }
  if(story&&storyInner&&pinMedia.matches){
    const rect=story.getBoundingClientRect();
    const travel=Math.max(1,story.offsetHeight-storyInner.offsetHeight);
    const stickyTop=parseFloat(getComputedStyle(storyInner).top)||103;
    const p=clamp((stickyTop-rect.top)/travel,0,1);
    if(performance.now()>manualUntil)selectStage(Math.min(2,Math.floor(p*3)),p);
    else progressLines.forEach((line,i)=>line.style.setProperty('--fill',String(clamp(p*3-i,0,1))));
  }
}
function resetMotion(el){if(!el)return;el.classList.remove('motion-hover');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.style.setProperty('--mx','0px');el.style.setProperty('--my','0px');el.style.setProperty('--button-x','0px');el.style.setProperty('--button-y','0px');}
function attachTilt(el,heroCard=false){
  if(el.dataset.motionTilt)return;el.dataset.motionTilt='true';
  if(!heroCard)el.classList.add('motion-tilt');
  let pending=0,point=null;
  el.addEventListener('pointermove',e=>{
    if(!fine.matches||!motionEnabled()||e.pointerType==='touch')return;
    point={x:e.clientX,y:e.clientY};
    if(pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;if(!point||!el.isConnected)return;let r=el.getBoundingClientRect();
      let x=clamp((point.x-r.left)/Math.max(r.width,1),0,1),y=clamp((point.y-r.top)/Math.max(r.height,1),0,1);
      el.classList.add('motion-hover');
      const amount=heroCard?4.5:5;el.style.setProperty('--rx',((.5-y)*amount).toFixed(2)+'deg');el.style.setProperty('--ry',((x-.5)*amount).toFixed(2)+'deg');
      el.style.setProperty('--glow-x',(x*100).toFixed(1)+'%');el.style.setProperty('--glow-y',(y*100).toFixed(1)+'%');
      if(heroCard){el.style.setProperty('--mx',((x-.5)*14).toFixed(1)+'px');el.style.setProperty('--my',((y-.5)*11).toFixed(1)+'px')}
    })
  },{passive:true});
  el.addEventListener('pointerleave',()=>{point=null;if(pending){cancelAnimationFrame(pending);pending=0}resetMotion(el)});
}
function attachMagnet(el){
  if(el.dataset.motionMagnet)return;el.dataset.motionMagnet='true';el.classList.add('motion-magnet');
  el.addEventListener('pointermove',e=>{if(!fine.matches||!motionEnabled()||e.pointerType==='touch')return;const r=el.getBoundingClientRect();el.style.setProperty('--button-x',clamp((e.clientX-r.left-r.width/2)*.07,-5,5)+'px');el.style.setProperty('--button-y',clamp((e.clientY-r.top-r.height/2)*.09,-4,4)+'px')},{passive:true});
  el.addEventListener('pointerleave',()=>resetMotion(el));
}
function setupInteractive(){
  if(!site)return;
  site.querySelectorAll('.portfolio-tile,.product-card,.news-feature,.blog-card').forEach(el=>attachTilt(el));
  site.querySelectorAll('.hero-actions .btn,.header-quote,.showcase-pill,.finder-banner .btn,.quote-submit,.motion-story-copy .btn').forEach(attachMagnet);
  site.querySelectorAll('.category-links a').forEach((el,i)=>el.style.setProperty('--rail-i',i));
}
function setup(){
  root.classList.add('motion-ready');
  header=site.querySelector('.header-studio');hero=site.querySelector('.hero-showcase');quote=site.querySelector('.quote-visual');story=site.querySelector('.motion-story');storyInner=story?.querySelector('.motion-story-inner')||null;
  stageButtons=story?Array.from(story.querySelectorAll('[data-engineering-step]')):[];stageFrames=story?Array.from(story.querySelectorAll('[data-engineering-frame]')):[];progressLines=story?Array.from(story.querySelectorAll('.motion-frame-progress span')):[];
  stage=0;manualUntil=0;
  if(story){story.classList.toggle('motion-pinned',pinMedia.matches);selectStage(0,.1);stageButtons.forEach((b,i)=>b.addEventListener('click',()=>{
    if(pinMedia.matches){
      const rect=story.getBoundingClientRect(),travel=Math.max(1,story.offsetHeight-storyInner.offsetHeight),top=parseFloat(getComputedStyle(storyInner).top)||103,p=(i+.44)/3;
      manualUntil=performance.now()+950;selectStage(i,p);
      window.scrollTo({top:Math.max(0,window.scrollY+rect.top-top+travel*p),behavior:'smooth'});
      setTimeout(schedule,980);
    }else selectStage(i,(i+1)/3);
  }))}
  if(hero)attachTilt(hero,true);
  setupInteractive();schedule();
}
if(site){
  setup();
  // Observe only child changes; product filters and slide contents keep their interactions.
  interactionObserver=new MutationObserver(records=>{
    if(records.some(r=>r.target===site)){setup();return}
    if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.classList?.contains('product-card')||n.classList?.contains('blog-card')||n.classList?.contains('showcase-caption')||n.classList?.contains('hero-actions')))))setupInteractive();
  });
  interactionObserver.observe(site,{childList:true,subtree:true});
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>{if(story)story.classList.toggle('motion-pinned',pinMedia.matches);schedule()},{passive:true});
pinMedia.addEventListener('change',()=>{if(story){story.classList.toggle('motion-pinned',pinMedia.matches);selectStage(stage,(stage+1)/3)}schedule()});
reduced.addEventListener('change',()=>{if(reduced.matches){document.querySelectorAll('[data-motion-tilt],[data-motion-magnet]').forEach(resetMotion);document.querySelector('.motion-intro')?.remove()}schedule()});
if(motionEnabled()&&!location.hash.startsWith('#/admin')){
  let seen=false;try{seen=sessionStorage.getItem('climatrol-motion-intro')==='1';sessionStorage.setItem('climatrol-motion-intro','1')}catch{}
  if(!seen){const el=document.createElement('div');el.className='motion-intro';el.setAttribute('aria-hidden','true');el.innerHTML='<div class="motion-intro-brand"><img src="./assets/logo-climetrol.webp" alt=""><div class="motion-intro-line"><span></span></div></div>';document.body.append(el);setTimeout(()=>el.remove(),1550)}
}
})();
