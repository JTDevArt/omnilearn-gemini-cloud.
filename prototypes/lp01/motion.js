const $ = selector => document.querySelector(selector);
const body = document.body;
body.classList.toggle('dark',body.matches('.b,.c'));
const menu = $('#menu'), nav = $('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  if(open) nav.querySelector('a').focus();
}
menu.onclick = () => toggleMenu(!nav.matches('.open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && nav.matches('.open')) { toggleMenu(false);menu.focus() }
});
document.addEventListener('click', e => { if(!e.target.closest('header'))toggleMenu(false) });
$('#theme').onclick = () => body.classList.toggle('dark');
const scrollHeader = () => body.classList.toggle('scrolled',scrollY>36);
addEventListener('scroll',scrollHeader,{passive:true});
scrollHeader();
for(const trigger of document.querySelectorAll('.tag,.pin')){
  const excerpt=trigger.nextElementSibling;
  trigger.onclick=()=>{
    excerpt.hidden=!excerpt.hidden;
    trigger.setAttribute('aria-expanded',!excerpt.hidden);
  };
}
const rows=[...document.querySelectorAll('.rows button')];
rows.forEach((row,index)=>{
  const ellipse=Array.from({length:31},(_,i)=>
    '<ellipse cx="100" cy="100" rx="'+(35+index*8)+'" ry="91" transform="rotate('+(i*180/31)+' 100 100)"/>').join('');
  row.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 200 200">'+ellipse+'</svg>');
  row.onclick=()=>{
    const next=row.matches('[aria-expanded=true]')?null:row;
    rows.forEach(r=>r.setAttribute('aria-expanded',r===next));
  };
});
document.querySelectorAll('.answer').forEach((answer,index)=>{
  answer.onclick=()=> $('[aria-live]').textContent=index?'Coba lagi. Tempatnya di dalam kloroplas.':'Benar. Reaksi terang terjadi pada membran tilakoid.';
});

const video=$('video'), stage=$('.stage'), play=$('#play'), sound=$('#sound');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let visible=false, manual=false, requested=false, failed=false;
function sync(){
  if(!visible||document.hidden||manual||failed||(!requested&&(reduce.matches||navigator.connection?.saveData))){
    video.pause();return;
  }
  if(video.paused)video.play().catch(err=>{
    if(err.name!=='AbortError')manual=true;
  });
}
function update(){
  const paused=video.paused;
  play.setAttribute('aria-label',paused?'Putar':'Jeda');
  play.querySelector('path').setAttribute('d',paused?'M7 4v16l13-8Z':'M6 5h3v14H6zM15 5h3v14h-3z');
}
video.onplay=video.onpause=update;
const beats = [
  [0,'Dari catatan kelas ke latihan soal.'],
  [3,'Nadia memilih Fotosintesis.pdf.'],
  [7.5,'Bab 2 · Klorofil menyerap energi cahaya.'],
  [12,'Flashcard · Apa peran klorofil?'],
  [14.7,'Jawaban · Menyerap energi cahaya.'],
  [17.5,'Contoh · 36 aktivitas dalam tujuh hari.'],
  [22,'Mulai belajar dengan materimu.']
];
video.ontimeupdate=()=>{
  $('progress').value=video.currentTime;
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
sound.onclick=()=>{
  video.muted=!video.muted;
  sound.setAttribute('aria-pressed',!video.muted);
  sound.querySelector('path').setAttribute('d','M3 9h4l6-5v16l-6-5H3z'+(video.muted?'M17 9l6 6m0-6-6 6':'M16 7q5 5 0 10M19 4q7 8 0 16'));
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
reduce.onchange=()=>{requested=false;sync()};
navigator.connection?.addEventListener('change',sync);
