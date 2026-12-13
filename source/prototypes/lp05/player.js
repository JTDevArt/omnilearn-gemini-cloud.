// Player from 93ff45e. Inline VTT in HTML for local file access.
(()=>{
const $=q=>document.querySelector(q);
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

})();
