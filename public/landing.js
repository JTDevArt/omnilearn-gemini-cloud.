(() => {
const $ = selector => document.querySelector(selector);
const body = document.body;
const menu = $('#menu'), nav = $('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi');
  if(open) nav.querySelector('a').focus();
}
menu.onclick = () => toggleMenu(!nav.matches('.open'));
nav.onclick = () => toggleMenu(false);
$('header').addEventListener('focusout',e=>{
  if(!e.currentTarget.contains(e.relatedTarget))toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && nav.matches('.open')) { toggleMenu(false);menu.focus() }
});
document.addEventListener('click', e => { if(!e.target.closest('header'))toggleMenu(false) });
const scrollHeader = () => body.classList.toggle('scrolled',scrollY>36);
addEventListener('scroll',scrollHeader,{passive:true});
scrollHeader();
for(const trigger of document.querySelectorAll('.tag')){
  const excerpt=trigger.nextElementSibling;
  trigger.onclick=()=>{
    excerpt.hidden=!excerpt.hidden;
    trigger.setAttribute('aria-expanded',!excerpt.hidden);
  };
}
const video=$('video'), stage=$('.stage'), play=$('#play');
video.controls=false;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let visible=false, manual=false, requested=false, failed=false;
function sync(){
  if(!visible||document.hidden||manual||failed||(!requested&&(reduce.matches||navigator.connection?.saveData))){
    video.pause();return;
  }
  if(video.paused)video.play().catch(err=>{
    if(err.name!=="AbortError"){manual=true;play.setAttribute("aria-label","Putar video");$("#prompt").hidden=false;}
  });
}
function update(){
  const paused=video.paused;
  play.setAttribute('aria-label',paused?'Putar':'Jeda');
  play.querySelector('path').setAttribute('d',paused?'M7 4v16l13-8Z':'M6 5h3v14H6zM15 5h3v14h-3z');
}
video.onplay=video.onpause=update;
const progress=$('progress');
video.onloadedmetadata=()=>progress.max=video.duration;
video.ontimeupdate=()=>{
  progress.value=video.currentTime;
  const text=beats.filter(([start])=>start<=video.currentTime).pop()[1];
  if($('#reading').textContent!==text)$('#reading').textContent=text;
};
video.onerror=()=>{
  failed=true;
  $('[role=status]').hidden=false;
  play.disabled=true;
  $('.screen').classList.add('error');
};
play.onclick=()=>{
  manual=!video.paused;requested=!manual;
  if(requested&&!visible){video.scrollIntoView({block:'center',behavior:'instant'});visible=true}
  sync();
};
$('#cc').onclick=e=>{
  const track=video.textTracks[0];
  track.mode=track.mode==='showing'?'hidden':'showing';
  e.currentTarget.setAttribute('aria-pressed',track.mode==='showing');
};
$('#full').onclick=()=>{
  if(document.fullscreenElement)document.exitFullscreen();
  else if($('.screen').requestFullscreen)$('.screen').requestFullscreen();
  else video.webkitEnterFullscreen?.();
};
stage.classList.add('wait');
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)stage.classList.remove('wait');
  const minimum=Math.min(entry.boundingClientRect.height,innerHeight)*.5;
  visible=entry.intersectionRect.height>=minimum;
  sync();
},{threshold:Array.from({length:41},(_,i)=>i/40)}).observe(video);
document.addEventListener('visibilitychange',sync);
addEventListener('pagehide',()=>video.pause());
addEventListener('pageshow',sync);
reduce.onchange=()=>{
  if(reduce.matches) for(const animation of document.getAnimations()) animation.cancel();
  requested=false;sync();
};
navigator.connection?.addEventListener('change',sync);
const beats = [
  [0,'Apa peran klorofil?'],[2.7,'Pilih Fotosintesis.pdf.'],[6.7,'Bab 2 dari 4 · Reaksi terang.'],
  [8.8,'Klorofil pada membran tilakoid menyerap cahaya.'],
  [11.7,'Tutor menjelaskan bagaimana energi cahaya menggerakkan elektron.'],
  [16.7,'Apa peran klorofil?'],[18.85,'Menyerap energi cahaya.'],[21,'Dari catatan ke latihan.']
];
video.addEventListener('playing',()=>$('#prompt').hidden=true);
$('#theme').onclick=()=>OmniTheme.setPreference(OmniTheme.getResolved()==='light'?'dark':'light');
matchMedia('(max-width:820px)').onchange=()=>toggleMenu(false);
const motion=(el,frames,duration)=>{
  for(const a of el.getAnimations())a.cancel();
  if(!reduce.matches)el.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'});
};
const passage=[
  ['Fotosintesis.pdf','Reaksi terang','Klorofil pada membran tilakoid ','menyerap cahaya.','Pilih satu bagian yang ingin kamu pahami.'],
  ['Bab 2 dari 4','Reaksi terang','Klorofil pada membran tilakoid ','menyerap cahaya.','Baca setelah bab Kloroplas, sebelum Siklus Calvin.'],
  ['Contoh percakapan','Apa peran klorofil?','Klorofil ','menyerap cahaya.','Energi cahaya ini menggerakkan elektron pada reaksi terang.'],
  ['Kartu latihan','Coba tanpa melihat','Apa peran ','klorofil?','Ingat kembali apa yang terjadi ketika cahaya mencapai daun.']
];
function select(group,change){
  const buttons=[...document.querySelectorAll(group+' button')];
  let current=0;
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons[current].setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    change(i,Math.sign(i-current)||1);
    current=i;
  });
}
select('.steps',(i,direction)=>{
  const [source,title,phrase,focus,detail]=passage[i];
  const mark=$('.page mark'),old=mark.getBoundingClientRect();
  $('.page small').textContent=source;
  $('.page h3').textContent=title;
  $('.page p').firstChild.textContent=phrase;
  mark.textContent=focus;
  $('.note').textContent=detail;
  const next=mark.getBoundingClientRect();
  motion(mark,[{transform:'translate('+(old.x-next.x+direction*24)+'px,'+(old.y-next.y)+'px)'},{transform:'none'}],650);
  motion($('.page h3'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],420);
  motion($('.note'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],650);
});
const views=[
  ['/assets/atlas/lesson.webp','/assets/atlas/lesson-mobile.webp','/assets/atlas/lesson.png','Bab kedua, Reaksi terang, dalam jalur belajar Biologi'],
  ['/assets/atlas/chat.webp','/assets/atlas/chat-mobile.webp','/assets/atlas/chat.png','Percakapan contoh tentang peran klorofil'],
  ['/assets/atlas/notes.webp','/assets/atlas/notes-mobile.webp','/assets/atlas/notes.png','Catatan Biologi dan Fisika menurut mata pelajaran'],
  ['/assets/atlas/sources.webp','/assets/atlas/sources-mobile.webp','/assets/atlas/sources.png','Dokumen Fotosintesis pada tumbuhan di pustaka sumber']
];
const expand=$('#expand'),capture=$('#capture img'),dialog=$('dialog');
select('.storylist',(i,d)=>{
  [capture.src,$('#capture source').srcset,expand.href,capture.alt]=views[i];
  motion(capture,[{clipPath:d>0?'inset(0 95% 0 0)':'inset(0 0 0 95%)'},{clipPath:'inset(0)'}],510);
});
expand.onclick=e=>{
  e.preventDefault();
  $('dialog img').src=expand.href;
  $('dialog img').alt=capture.alt;
  dialog.showModal();
  $('dialog div').scrollLeft=0;
};
$('dialog button').onclick=()=>dialog.close();
const flip=$('#flip');
flip.onclick=()=>{
  const back=flip.getAttribute('aria-pressed')==='false';
  flip.setAttribute('aria-pressed',back);
  $('#flip strong').textContent=back?'Menyerap energi cahaya.':'Apa peran klorofil?';
  motion(flip,[{transform:'perspective(2400px) rotateY(-78deg)'},{transform:'perspective(2400px) rotateY(0deg)'}],320);
};
const answers=document.querySelectorAll('.answer');
answers.forEach((button,i)=>button.onclick=()=>{
  answers.forEach(b=>b.setAttribute('aria-pressed',b===button));
  $('#feedback').textContent=i?'Coba lagi. Pikirkan bagian kloroplas yang mengandung klorofil.':'Benar. Klorofil pada membran tilakoid menyerap cahaya.';
  motion($('#feedback'),[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],260);
});
const orbit=$('#orbit');
new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){
    motion(orbit,[{transform:'translateY(-44%) rotate(-16deg)',opacity:.25},{transform:'translateY(-50%)',opacity:1}],820);
    observer.disconnect();
  }
}).observe(orbit);
})();
