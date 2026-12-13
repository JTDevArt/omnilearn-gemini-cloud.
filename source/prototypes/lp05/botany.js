// Ginkgo biloba. Diverging veins, an interrupted fan and a continuous bent petiole.
// Units are fractions of the studio height. Positive z faces the viewer.
function botanicalModel(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:false});
  if(!gl)throw new Error('No WebGL 2');
  const vs=`#version 300 es
  layout(location=0) in vec2 uv;
  uniform vec4 pose,origin,force;
  uniform vec3 camera;
  uniform float part,phase,gap;
  out vec3 P;
  out vec2 st;
  out float edge;
  mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  const float tau=6.283185;
  float sq(float x){return x*x;}
  void main(){
    float u=uv.x,v=uv.y,k=pose.w;
    vec3 p;
    st=uv; edge=0.;
    if(part<1.5){
      float a=(u-.5)*2.65;
      float y=a+.036*sin(a*6.+k);
      float ridge=sin(y*21.+k)+.44*sin(y*38.-k)+.19*cos(y*87.+k);
      float split=.32*exp(-abs(a-.04)*20.)+.1*exp(-abs(a+.73)*55.)+.06*exp(-abs(a-.56)*44.);
      float r=1.-split+.04*sin(5.*a+k)+.026*sin(13.*a+k)+.016*ridge+.004*sin(y*231.)+.002*sin(y*418.);
      r*=1.-.22*a*a;
      if(part<.5){
        float w=r*v;
        float bend=.22*cos(y*3.+k)+.038*ridge+.048*cos(y*9.-k);
        p=vec3(sin(a)*w,cos(a)*w,w*bend+.14*v*v+.082*sin(a*5.+k+phase)*v*v*v);
        p.y-=.038*v*v*ridge;
        p.x+=.092*v*v*sin(k+v*2.);
        p.yz=rot(.12*cos(k+2.*v)+.09*phase*v)*p.yz;
        edge=v;
      }else{
        float t=1.-v;
        float w=.007+.004*cos(t*5.);
        p=vec3(cos(u*tau)*w+.8*t*t-.32*t,-1.38*t,sin(u*tau)*w-.36*t*t);
      }
    }else{
      // Flattened membrane, rounded lip and very slight undulation. k is the layer.
      float a=tau*u;
      float b=clamp((v-.40)*15.708,0.,3.14159);
      float r=min(v,1.-v)*2.5;
      r=min(1.,r)+.048*sin(b);
      r*=1.+.026*sin(a*3.+k*.25)+.018*sin(a*7.+k*.1)+.006*sin(19.*a+k*.4);
      float h=.030*cos(b)+k*.133+sign(k)*gap*(1.23+.084*abs(k))+.031*sin(2.*a+2.*r+k*.15)*r*r+.006*sin(a*12.+k)*r;
      p=vec3(cos(a)*r,h,sin(a)*r*.93);
      st=p.xz*.58+vec2(k*.17,.42);
      edge=sin(b);
    }
    p.yz=rot(pose.x)*p.yz;p.xz=rot(pose.y)*p.xz;p.xy=rot(pose.z)*p.xy;
    p=p*origin.w+origin.xyz;
    vec2 d=p.xy-force.xy;
    float response=exp(-dot(d,d)*16.);
    if(part<.5){
      p.z+=response*(.05*length(force.zw)+dot(d,force.zw)*.35)*v;
      p.xy+=response*.064*force.zw*v;
    }
    P=p;
    float f=1.-p.z*.29;
    gl_Position=vec4(p.x*2./camera.x,p.y*2.,-.14*p.z-(part>1.5?.48*f:0.),f);
  }`;
  const fs=`#version 300 es
  precision highp float;
  uniform sampler2D tissue;
  uniform float band;
  uniform vec2 beam;

  uniform vec4 force,pose;
  uniform vec3 camera;
  uniform float part,gap;
  in vec2 st;
  in vec3 P;
  in float edge;
  out vec4 color;
  void main(){
    vec3 N=normalize(cross(dFdx(P),dFdy(P)));
    float u=st.x,v=st.y,k=pose.w;
    vec3 tex=texture(tissue,st).rgb;
    vec3 grain=texture(tissue,st*vec2(3.,2.)).rgb;
    float fine=grain.b-.5;
    float shadow=clamp(.75+P.y*.35+P.z*.6,.28,1.);
    float pigment=tex.r-.5;
    float vein=tex.g;
    float micro=fine*.32+pigment*.15;
    float light=camera.z;
    vec3 L=normalize(vec3(-.65+force.x*.48,.77+.3*force.y,.4));
    vec3 H=normalize(L+vec3(0.,0.,1.));
    float amount=clamp(dot(N,L)*.5+.5,0.,1.);
    float satin=pow(max(dot(N,H)+micro*.18,0.),28.);
    vec3 c;
    if(part<.5){
      float blade=pow(edge,1.85);
      float translucency=clamp(.75*amount+.43*blade+.16*sin(11.*u+2.*v+k)+pigment*.21-.12,0.,1.);
      float rim=smoothstep(.972+pigment*.019,1.,edge);
      vec3 base=mix(vec3(.012,.076,.063),vec3(.036,.38,.212),translucency);
      base=mix(base,vec3(.66,.84,.235),pow(translucency,3.)*.88);
      base=mix(base,vec3(.9,.82,.42),rim*.65);
      c=base*(.67+.48*amount+micro)*shadow;
      c+=vec3(.39,.57,.20)*vein*(.12+.55*translucency);
      c+=vec3(.21,.27,.23)*satin*shadow+.045*pow(1.-abs(N.z),2.);
      c+=vec3(.008,.019,.014)*grain.r;
      // Local transmitted light and a cooler, lower key at night.
      float transmission=smoothstep(-.55,.5,P.x+.7*P.y+.18*force.x);
      c*=mix(vec3(.82,.95,.97),vec3(1.14,1.05,.83),transmission);
      c=mix(c,c*vec3(.65,.95,1.17)+vec3(.012,.056,.033)*blade,camera.y);
      vec3 ray=band<.5?vec3(.25,.54,1.):band>1.5?vec3(1.,.245,.144):vec3(.49,.97,.26);
      vec2 x=P.xy/(1.-P.z*.29)-beam;
      float width=abs(x.x+.31*x.y);
      float beamStrength=1.-smoothstep(.05,.21,width);
      vec3 transmitted=ray*(.095+.51*amount+vein*.17+micro);
      c=mix(c,c*vec3(.15,.28,.29)+vec3(.012,.034,.03)+transmitted*beamStrength,light);
    }else if(part<1.5){
      c=mix(vec3(.025,.115,.053),vec3(.6,.68,.245),amount*amount)+satin*.22;
    }else{
      vec4 fleck=texture(tissue,st*vec2(.64,1.));
      vec2 slope=vec2(dFdx(fleck.a),dFdy(fleck.a));
      vec3 cap=normalize(vec3(-slope*5.,1.));
      float bump=smoothstep(.09,.32,fleck.a);
      float top=clamp(dot(cap,L),0.,1.);
      float tip=pow(max(dot(cap,H),0.),9.);
      float granules=fleck.b+fine*.4;
      float face=mix(k>2.9?1.:.28+gap,1.,edge);
      float spec=pow(max(dot(N,H),0.),7.);
      c=mix(vec3(.035,.10,.075),vec3(.38,.65,.37),amount*amount)*face;
      c+=vec3(.25,.31,.18)*spec*(.5+granules)*face;
      c+=vec3(.045,.066,.04)*(granules-.5)+.12*edge;
      c*=.74+.10*cos(k*.85)+.063*k;
      c=mix(c,(vec3(.26,.34,.15)*(.58+top)+vec3(.74,.84,.54)*tip*.7)*face,bump*.31);
      c+=vec3(.14,.17,.072)*pow(edge,4.)*amount;
      c+=vec3(.042,.071,.04)*smoothstep(.5,.92,granules);
      c*=mix(.85,1.08,shadow);
      c+=vec3(.07,.18,.13)*(1.-amount)*(.37+edge);
      if(abs(k)<.1)c+=vec3(.36,.34,.014)*smoothstep(.15,.42,gap);
      c*=.66+.34*smoothstep(.0,.19,gap);
    }
    color=vec4(c,1.);
  }`;
  const program=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const band=uniform('band'),beam=uniform('beam');
  const [pose,origin,force,camera,part,phase,gap]=['pose','origin','force','camera','part','phase','gap'].map(uniform);
  // Reproducible fibre, branching vein and grain channels with mip filtering.
  let seed=29;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const w=1024,h=512,pixels=new Uint8Array(w*h*4);
  const fibres=Array.from({length:w},()=>rand());
  for(let y=0;y<h;y++){
    const s=y/h;
    const m=10*Math.sin(4*s),f=3*Math.sin(10*s);
    for(let x=0;x<w;x++){
      const i=4*(x+y*w);
      const q=x+m*Math.sin(.029*x)+f*Math.sin(.034*x+4*s);
      const d=Math.abs(q%10-5);
      pixels[i]=fibres[(q+1024|0)%w]*170+rand()*85;
      pixels[i+1]=Math.max(0,1-d*.86)*199+Math.max(0,1-Math.abs(d-3))*46;
      pixels[i+2]=rand()*255;
      pixels[i+3]=0;
    }
  }
  // Distributed relief for the membrane complexes.
  for(let n=0;n<3300;n++){
    const x=rand()*w,y=rand()*h,r=1.8+rand()**3*9;
    for(let j=Math.floor(-r);j<=r;j++)for(let i=Math.floor(-r);i<=r;i++){
      const d=(i*i+j*j*2.7)/(r*r);
      if(d>=1)continue;
      const p=4*(((x+i+w|0)%w)+w*((y+j+h|0)%h))+3;
      pixels[p]=Math.max(pixels[p],238*Math.sqrt(1-d));
    }
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  function grid(cols,rows){
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const positions=[],indices=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      positions.push(x/cols,y/rows);
      const i=y*(cols+1)+x;
      if(y<rows&&x<cols)indices.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    return (id)=>{gl.uniform1f(part,id);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)};
  }
  const leaf=grid(320,16),stem=grid(8,18),disc=grid(80,20),farDisc=grid(46,10);
  gl.enable(gl.DEPTH_TEST);
  const smooth=(a,b,t)=>{const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n)};
  return function render({ratio:r,mobile,dark,t,wind,hand,spin,spread,wave=1,slice=0}){
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4fv(force,hand);
    gl.uniform1f(band,wave);gl.uniform2f(beam,slice,0);
    const zoom=smooth(.065,.47,t),pass=smooth(.55,.8,t),reveal=smooth(.635,.929,t);
    gl.uniform3f(camera,r,+dark,smooth(.24,.47,t)*.9);
    gl.uniform1f(phase,wind);
    const scale=mobile?Math.min(r*.494,.27):Math.min(.412,r*.281);
    const x=mobile?-.013*r:r*.235,y=mobile?-.301:-.172;
    if(t<.74){
      const z=1+zoom*(mobile?3.6:2.75)+pass*2;
      const flex=wind*.21;
      const left=x-zoom*(x-(mobile?.16:.44))-smooth(.605,.79,t)*2.6;
      const up=y-zoom*(mobile?.29:.61)+pass*.17;
      gl.uniform4f(origin,left,up,0,z*scale*1.22);
      gl.uniform4f(pose,.27+flex+.21*zoom,-.32+.4*wind-.57*zoom+spin*(1-zoom),.315+zoom*.57+flex+pass*.68,1.43);
      leaf(0);stem(1);
    }
    if(t>.579){
      const size=mobile?Math.min(r*.284,.182):Math.min(.249,.165*r);
      const spacing=.116+spread*.317;
      const fold=smooth(.648,.87,t);
      const travel=smooth(.623,.907,t);
      const cx=slice*(1-travel)+(mobile?0:-.192*r)*travel;
      const cy=(mobile?-.121:-.096)*(1-fold)+(mobile?.23:.042)*fold;
      gl.uniform1f(gap,spacing*smooth(.586,.724,t));
      for(let k=3;k>=-3;k--){
        const depth=3-k;
        const grow=depth?smooth(.621+depth*.018,.749+depth*.016,t):smooth(.579,.706,t);
        if(grow<.007)continue;
        const offset=k===0?spread*.28*size:-spread*.085*size;
        gl.uniform4f(origin,cx+offset*fold,cy,-(1-reveal)*.18,size*(1.73-.73*reveal)*grow);
        gl.uniform4f(pose,.51+.29*(1-reveal)+.05*wind,spin*fold+.86*(1-reveal)+.022*k,-.29+.97*(1-reveal)+wind*.11,k);
        (t<.85?farDisc:disc)(2);
      }
    }
  };
}
