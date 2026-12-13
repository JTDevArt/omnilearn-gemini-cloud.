const $ = q => document.querySelector(q);
const all = q => [...document.querySelectorAll(q)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const root = document.documentElement;
const ease = 'cubic-bezier(.22,1,.36,1)';
function move(el, frames, duration, delay=0) {
  el.getAnimations().filter(a=>a.constructor===Animation).forEach(a=>a.cancel());
  if(!reduced.matches) el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
}
function title() {
  all('h1 b').filter(b=>b.offsetWidth).forEach((b,i)=>{
    move(b,[{transform:'translateY(112%) rotate(3deg)'},{transform:'none'}],640,i*56);
  });
}
title();
if(study==='A'){
  move($('.landscape'),[{clipPath:'inset(0 0 0 58%)',transform:'scale(1.19)'},{clipPath:'inset(0)',transform:'none'}],1150);
}
if(study==='B'){
  all('.stack img').forEach((im,i)=>move(im,[
    {transform:'translate3d(20%,'+(60-i*14)+'%,-350px) rotate(-34deg)',opacity:0},
    {opacity:1,offset:.23},{transform:'none'}
  ],1140,i*65));
}
$('#theme').onclick=()=>$('#theme').setAttribute('aria-pressed',root.classList.toggle('dark'));
const menu=$('#menu');
function nav(open){
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Tutup menu':'Menu');
  $('#nav').classList.toggle('open',open);
  if(open)$('#nav a').focus();
}
menu.onclick=()=>nav(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))nav(false);
});
$('header').onfocusout=e=>{if(!$('header').contains(e.relatedTarget))nav(false)};
matchMedia('(max-width:900px)').onchange=()=>nav(false);
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if($('#nav').classList.contains('open')){nav(false);menu.focus()}
  const close=$('.hero.open [aria-expanded=true]');
  if(close){close.click();close.focus()}
});

for(const btn of all('.spot,.unfold[aria-controls="stack"]')){
  btn.onclick=()=>{
    const section=btn.closest('.hero');
    const open=section.classList.toggle('open');
    btn.setAttribute('aria-expanded',open);
    if(btn.matches('.spot')){
      $('#sheet').inert=!open;
      $('.folioCopy').inert=open&&matchMedia('(max-width:760px)').matches;
      btn.setAttribute('aria-label',open?'Tutup halaman':'Klorofil');
      if(open)move($('#sheet mark'),[{backgroundColor:'transparent'},{backgroundColor:'#8bffbf'}],460,380);
    }else{
      all('.stack img').forEach(im=>im.getAnimations().filter(a=>!('transitionProperty' in a)).forEach(a=>a.cancel()));
      $('.unfold span').textContent=open?'Tutup bab':'Lihat bab';
      $('.layers').setAttribute('aria-hidden',!open);
    }
  };
}
if($('.folio'))matchMedia('(max-width:760px)').onchange=e=>$('.folioCopy').inert=e.matches&&$('.folio').classList.contains('open');

// Hand the reel button's bounds to the actual player. No timed scroll or wheel capture.
for(const reel of all('.reel')){
  reel.onclick=e=>{
    e.preventDefault();
    const screen=$('.screen');
    const land=()=>{
      $('#film').scrollIntoView({block:'center',behavior:'instant'});
      $('#play').focus({preventScroll:true});
    };
    if(!document.startViewTransition || reduced.matches){land();return}
    reel.style.viewTransitionName='reel';
    const t=document.startViewTransition(()=>{
      reel.style.viewTransitionName='';
      screen.style.viewTransitionName='reel';
      land();
    });
    t.finished.finally(()=>screen.style.viewTransitionName='');
  };
}
const progress=$('progress');
progress.onclick=e=>{
  const v=$('video');
  if(v.duration)v.currentTime=Math.max(0,Math.min(1,e.offsetX/progress.clientWidth))*v.duration;
};
$('#play').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const v=$('video');
  if(v.duration)v.currentTime=Math.min(v.duration,Math.max(0,v.currentTime+(e.key==='ArrowRight'?5:-5)));
};

const slides=all('article'),steps=all('.steps button');
const [back,next]=all('.transport button');
let current=0;
function scene(n){
  if(n<0||n>=slides.length||current===n)return;
  const marker=$('#source'),start=marker.getBoundingClientRect();
  const dir=Math.sign(n-current);
  current=n;
  $('.theatre').dataset.scene=n;
  $('.track').style.transform='translateX('+(-100*n)+'%)';
  steps.forEach((button,i)=>{
    button.setAttribute('aria-pressed',i===n);
    slides[i].inert=i!==n;
  });
  back.disabled=!n;
  next.disabled=n===slides.length-1;
  $('.transport span').textContent='0'+(n+1)+' / 03';
  marker.getAnimations().forEach(a=>a.cancel());
  const dx=start.left-marker.getBoundingClientRect().left;
  move(marker,[{transform:'translateX('+dx+'px)'},{transform:'none'}],540);
  const visual=slides[n].lastElementChild;
  const transform=study==='C'?'perspective(1100px) translateZ(-440px) rotateY('+(-44*dir)+'deg)':
    study==='A'?'perspective(1000px) rotateY('+(dir*83)+'deg)':'translateX('+(dir*25)+'%) scale(.9)';
  move(visual,[{transform},{transform:getComputedStyle(visual).transform==='none'||study!=='A'?'none':'rotate(-2deg)'}],620);
  move(slides[n].querySelector('h3'),[{transform:'translateY(32px)'},{transform:'none'}],500,80);
}
slides.forEach((s,i)=>s.inert=i!==0);
steps.forEach((b,i)=>b.onclick=()=>scene(i));
back.onclick=()=>scene(current-1);
next.onclick=()=>scene(current+1);
$('#story').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  scene(current+(e.key==='ArrowRight'?1:-1));
  steps[current].focus({preventScroll:true});
};
let touch;
$('.theatre').addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1){touch=null;return}
  const dx=Math.abs(e.touches[0].clientX-touch.clientX);
  if(e.cancelable&&dx>10&&dx>1.5*Math.abs(e.touches[0].clientY-touch.clientY))e.preventDefault();
},{passive:false});
$('.theatre').addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true});
$('.theatre').addEventListener('touchcancel',()=>touch=null);
$('.theatre').addEventListener('touchend',e=>{
  if(!touch)return;
  const start=touch;
  touch=null;
  const end=[...e.changedTouches].find(t=>t.identifier===start.identifier);
  if(!end)return;
  const delta=end.clientX-start.clientX;
  if(Math.abs(delta)>48&&Math.abs(delta)>Math.abs(end.clientY-start.clientY)*1.5){
    // Only the completed horizontal drag consumes its compatibility click.
    if(e.cancelable)e.preventDefault();
    scene(current-Math.sign(delta));
  }
},{passive:false});
const answers=all('.practice button');
answers.forEach((b,i)=>b.onclick=()=>{
  answers.forEach(a=>a.setAttribute('aria-pressed',a===b));
  $('.practice p').textContent=i?'Benar. Klorofil di membran tilakoid menyerap cahaya.':'Coba lagi. Cari bagian kloroplas yang mengandung klorofil.';
  move($('.practice p'),[{transform:'translateY(8px)'},{transform:'none'}],250);
});
new IntersectionObserver(([e],io)=>{
  if(!e.isIntersecting)return;
  move($('.closing h2'),[{transform:'translateX(-9%)'},{transform:'none'}],520);
  io.disconnect();
}).observe($('.closing'));
