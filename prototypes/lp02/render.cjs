// Adapted from the Step 01.5 renderer. Run in this directory with Node and @napi-rs/canvas.
// node render.cjs proof DIR or node render.cjs | ffmpeg ... (see README)
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {once}=require('node:events'), fs=require('node:fs');
GlobalFonts.registerFromPath('media/space.ttf','Atlas');
const canvas=createCanvas(1920,1080),g=canvas.getContext('2d');
const jade='#50ffc1', ink='#09251f', paper='#f4f6ed',images={};
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function text(s,x,y,size,color=paper){
  g.font=size+'px Atlas';g.fillStyle=color;g.letterSpacing=-size*.05+'px';g.fillText(s,x,y);
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
// Crops are in quarter-scale coordinates of the original 2720px captures.
const shots=[
 [0,'Biologi   /   Fotosintesis'],
 [3,'01    Pilih materi','pdf',176,169,128],
 [7,'02    Baca per bab','lesson',241,123,127],
 [12,'03    Tanya tutor','chat-mobile',22,125,260],
 [17,'04    Uji ingatan','front',332,257,136],
 [18.85,'04    Uji ingatan','back',252,257,136],
 [21.3,'Biologi   /   Fotosintesis']
];
function scene(i,t){
  const [start,title,id,left,top,width]=shots[i];
  const k=ease((t-start)/3.8);
  rect(0,0,1920,1080,ink);
  if(!id){
    for(let n=0;n<14;n++){
      g.beginPath();
      g.ellipse(1450,522,201,421,n*Math.PI/14+.36*Math.sin(2*Math.PI*t/25),0,Math.PI*2);
      g.strokeStyle=jade;g.lineWidth=2;g.stroke();
    }
    text(title,114,136,52,jade);
    if(i===0){
      text('Apa peran',108,508,174);text('klorofil?',108,697,174,jade);
    }else{
      g.drawImage(images.logo,105,433,174,174);
      text('omnilearn',296,565,144);
      text('Dari catatan ke latihan.',126,720,72,jade);
    }
  }else{
    text(title,106,160,98);
    text('Contoh belajar',1400,150,58,jade);
    // Use the real phone layout to keep the paragraph and reply readable at 355px.
    if(i===2 && t>=8.8){
      g.drawImage(images['lesson-mobile'], 9*3,180*3,305*3,120*3,104,248,1712,672);
      g.globalCompositeOperation='multiply';
      const reveal=ease((t-8.95)/.7);
      rect(143,302,1528*reveal,106,jade);
      rect(143,460,278*reveal,106,jade);
      g.globalCompositeOperation='source-over';
    }else{
      const scale=id==='chat-mobile'?3:4;
      const w=width*(1-.03*k),h=w*672/1712;
      g.drawImage(images[id],(left+(width-w)/2)*scale,(top+(width*672/1712-h)/2)*scale,w*scale,h*scale,104,248,1712,672);
    }
  }
}
function frame(t){
  let i=shots.findLastIndex(([s])=>t>=s);
  const next=(i+1)%shots.length,end=shots[next][0]||25;
  // Change the whole card at the caption boundary. Never splice two lines of type.
  const d=next===5?0:.76;
  scene(i,t);
  if(t>end-d){
    const edge=1920*ease((t-end+d)/d);
    g.save();g.beginPath();g.rect(0,0,edge,1080);g.clip();
    scene(next,t);g.restore();
    rect(edge,0,24*Math.sin(Math.PI*edge/1920),1080,jade);
  }
}
(async()=>{
  for(const id of ['lesson-mobile',...shots.map(s=>s[2]).filter(Boolean)])images[id]=await loadImage('media/'+id+(id.endsWith('-mobile')?'.webp':'.png'));
  images.logo=await loadImage('../../public/assets/omnilearn-study-mark.svg');
  if(process.argv[2]==='proof'){
    for(const t of [0,1,2.5,2.6,2.7,5,6.5,6.6,6.7,8,9.7,10,12,14,16.1,18,18.8,18.87,20,23,24.4,24.6,24.8,24.967]){
      frame(t);fs.writeFileSync(process.argv[3]+'/'+t+'.png',canvas.toBuffer('image/png'));
    }
    return;
  }
  for(let n=0;n<750;n++){
    frame(n/30);
    if(!process.stdout.write(canvas.data()))await once(process.stdout,'drain');
  }
})();
