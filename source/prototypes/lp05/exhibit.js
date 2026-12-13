// Native scrolling is the timebase. A gesture adds a damped impulse in model space.
(()=>{
  const pin=$('.pin'), intro=$('#intro'), canvas=$('#model'), dial=$('#turn');
  const shots=all('.shot'), keys=all('.pose button'), colors=all('.spectrum button');
  const captions=[
    'Klorofil menyerap banyak cahaya biru. Energinya membantu menggerakkan elektron dalam reaksi terang.',
    $('.light p').textContent,
    'Klorofil juga menyerap banyak cahaya merah. Energinya ikut mendorong reaksi terang fotosintesis.'
  ];
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const state={ratio:1,t:0,wind:0,hand:[0,0,0,0],wave:1,slice:0,spin:0,spread:0};
  let draw,raf=0,active=true,previous=0,born=0,pose=-1,target=0,spread=0,spin=0,slice=0,punch=0;
  let box,travel,mobile,drag,last,visible=true,rest=false;
  const demand=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)};
  const fallback=()=>{draw=null;pin.classList.add('flat');demand()};
  function connect(){
    try{
      draw=botanicalModel(canvas);
      pin.classList.remove('flat');
      demand();
    }catch(err){console.warn('Still fallback',err.message);fallback()}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',connect);
  function scroll(){
    if(!travel){demand();return}
    target=clamp(scrollY/travel);
    demand();
  }
  function size(){
    box={width:pin.clientWidth,height:pin.clientHeight};
    travel=intro.offsetHeight-box.height;
    mobile=matchMedia('(max-aspect-ratio:1/1),(max-width:760px)').matches;
    state.mobile=mobile;
    state.ratio=box.width/box.height;
    scroll();
  }
  function go(n){
    if(n>2){$('#storyTitle').focus({preventScroll:true});$('#story').scrollIntoView();return}
    if(!travel){target=n/2;demand();return}
    scrollTo({top:travel*n/2,behavior:reduced.matches?'instant':'smooth'});
  }
  keys.forEach((b,i)=>b.onclick=()=>go(i));
  $('#advance').onclick=()=>go(pose+1);
  $('#theme').setAttribute('aria-pressed','false');
  $('#theme').addEventListener('click',demand);
  function control(value){
    const n=Number(value)/100;
    if(pose===0)spin=n*.84;
    else if(pose===1)slice=n*(mobile?.13:.33);
    else spin=n*2.6;
    demand();
  }
  dial.oninput=()=>control(dial.value);
  const values=[0,0,0];
  colors.forEach((b,i)=>b.onclick=()=>{
    state.wave=i;
    colors.forEach((el,n)=>el.setAttribute('aria-pressed',n===i));
    $('.light p').textContent=captions[i];
    punch=.16;
    move($('.light p'),[{transform:'translateY(9px)'},{transform:'none'}],280);
    demand();
  });
  $('.separate').onclick=e=>{
    spread=1-spread;
    document.querySelector('.key').hidden=!spread;
    e.currentTarget.setAttribute('aria-pressed',spread===1);
    $('.separate span').textContent=spread?'Satukan tilakoid':'Pisahkan tilakoid';
    demand();
  };
  function select(n){
    if(n===pose)return;
    if(pose>=0)values[pose]=Number(dial.value);
    pose=n;
    dial.value=values[n];
    spin=slice=0;
    control(dial.value);
    pin.dataset.key=n;

    keys.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===n);
      shots[i].inert=i!==n;
    });
    $('#advance span').textContent=['Ikuti cahaya','Lihat lebih dekat','Buka materi'][n];
    $('.dial label').textContent=['Putar daun','Geser sinar','Putar model'][n];
  }
  function frame(now){
    raf=0;
    if(!visible||document.hidden)return;
    const dt=clamp((now-previous)/1000,.001,.08);
    previous=now;
    if(!born)born=now;
    const quiet=reduced.matches;
    const motion=quiet?1:1-Math.exp(-dt*17);
    const t=state.t=quiet?Math.round(target*2)/2:target;
    select(t<.29?0:t<.705?1:2);
    const night=ease(.16,.35,t)-ease(.715,.865,t);
    pin.style.setProperty('--night',night);
    pin.classList.toggle('shade',night>.44);
    pin.style.setProperty('--shade',night*(1-ease(.585,.7,t)));
    const weights=[1-ease(.045,.215,t),ease(.27,.375,t)-ease(.55,.67,t),ease(.794,.913,t)];
    for(let i=0;i<3;i++){
      const el=shots[i],v=weights[i];
      el.style.opacity=v;
      el.style.visibility=v?'visible':'hidden';
      el.style.transform=i===0?'translateY('+(-76*(1-v))+'px)':i===1?'translateX('+((t>.5?1:-1)*60*(1-v))+'px)':'translateY('+(56*(1-v))+'px)';
    }
    $('.cast').style.opacity=(mobile&&t>.5?.12:.46)*(1-night);
    $('.cast').style.left=t<.6?'57%':'11%';
    const h=state.hand;
    const elapsed=(now-born)/1000;
    h[2]*=Math.exp(-dt*4.7); h[3]*=Math.exp(-dt*4.7);
    punch*=Math.exp(-dt*5);
    const entry=quiet?0:Math.max(0,1-elapsed/2.25);
    state.wind=quiet?0:entry**2*(.70*Math.cos(elapsed*4.15))+.14*h[2]+.12*h[3];
    state.spread+=(spread-state.spread)*motion;
    state.spin+=(spin-state.spin)*motion;
    state.slice+=(slice-state.slice)*motion;
    state.slice+=quiet?0:punch*dt*3;
    state.dark=root.classList.contains('dark');
    active=!!draw&&!quiet&&(entry>0||Math.abs(h[2])+Math.abs(h[3])+Math.abs(state.spin-spin)+Math.abs(state.slice-slice)+Math.abs(spread-state.spread)+punch>.002);
    if(draw){
      const high=!active&&rest;
      const budget=navigator.hardwareConcurrency<=6?245000:1080000;
      const cap=high?2200000:budget*(t>.59&&t<.88?.70:1);
      const scale=Math.min(devicePixelRatio,Math.sqrt(cap/(box.width*box.height)));
      const width=Math.round(box.width*scale),height=Math.round(box.height*scale);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      draw(state);
    }
    if(active)demand();
    if(!active&&!rest&&!settle){rest=true;demand()}
    else if(active)rest=false;
  }
  function pointer(e){
    if(!e.isPrimary||reduced.matches||!draw)return;
    const h=state.hand;
    const dt=last?Math.max(e.timeStamp-last.time,8):0;
    h[0]=(e.clientX-box.width/2)/box.height;
    h[1]=.5-(e.clientY-Math.min(0,travel-scrollY))/box.height;
    if(dt&&dt<125){
      h[2]=clamp(h[2]*.58+.018*(e.clientX-last.x)*16/dt,-1,1);
      h[3]=clamp(h[3]*.58-.018*(e.clientY-last.y)*16/dt,-1,1);
    }
    last={x:e.clientX,y:e.clientY,time:e.timeStamp};
    demand();
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:Number(dial.value)};
    canvas.setPointerCapture(e.pointerId);
    pointer(e);
  };
  canvas.onpointermove=e=>{
    pointer(e);
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>5){
      drag.changed=true;
      dial.value=clamp(drag.value+dx*290/box.width,-100,100);
      control(dial.value);
    }
  };
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.changed&&Math.abs(e.clientY-drag.y)<8){
      dial.value=clamp((e.clientX/box.width-(mobile?.5:[.735,.5,.31][pose]))*350,-100,100);
      control(dial.value);
    }
    drag=last=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=last=null;
  canvas.onpointerleave=()=>{last=null};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)demand()});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;demand()}).observe(intro);
  let settle=0;
  addEventListener('scroll',()=>{
    if(target===1&&scrollY>travel)return;
    rest=false;
    scroll();
    clearTimeout(settle);
    settle=setTimeout(()=>{rest=true;settle=0;demand()},130);
  },{passive:true});
  new ResizeObserver(size).observe(pin);
  addEventListener('resize',size);
  reduced.addEventListener('change',demand);
  size();connect();
})();
// Enlarge the original interface capture. Keep small-screen details readable by panning.
const dialog=$('dialog');
for(const button of all('.expand')){
  button.onclick=()=>{
    const source=button.previousElementSibling.querySelector('img');
    const detail=$('.pan img');
    detail.src=button.dataset.full;
    detail.alt=source.alt;
    dialog.showModal();
    const pan=$('.pan');
    const wide=pan.scrollWidth>pan.clientWidth;
    $('dialog form span').textContent=wide?'Geser untuk melihat seluruh tampilan':'Pratinjau aplikasi';
    requestAnimationFrame(()=>pan.scrollTo({left:(pan.scrollWidth-pan.clientWidth)*.44,top:0,behavior:"instant"}));
    move(dialog,[{transform:'translateY(4%) scale(.86)',opacity:0},{transform:'none',opacity:1}],410);
  };
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

// Return to the outline of the first leaf as a fine-line botanical print.
for(let i=0;i<214;i++){
  const a=(i/213-.5)*2.65;
  const length=470*(1-.22*a*a-.29*Math.exp(-Math.abs(a-.04)*21)+.036*Math.cos(a*16)+.018*Math.sin(a*51));
  const x=length*Math.sin(a),y=-length*Math.cos(a);
  const vein=document.createElementNS('http://www.w3.org/2000/svg','path');
  vein.setAttribute('d','M0 0 Q'+(x*.28+54)+' '+(y*.63)+' '+x+' '+y);
  $('#print').append(vein);
}

// Carry the chosen document into the example without delaying a native anchor fallback.
$('.into').addEventListener('click',e=>{
  if(!document.startViewTransition||reduced.matches||e.metaKey||e.ctrlKey)return;
  e.preventDefault();
  const source=e.currentTarget, destination=$('#source');
  source.style.viewTransitionName='document-link';
  const t=document.startViewTransition(()=>{
    source.style.viewTransitionName='';
    destination.style.viewTransitionName='document-link';
    $('#story').scrollIntoView({behavior:'instant'});
    $('#storyTitle').focus({preventScroll:true});
  });
  t.finished.finally(()=>destination.style.viewTransitionName='');
});
