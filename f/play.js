/* Everything on the page that answers the mouse. The page works without it. */
(()=>{
'use strict';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches,root=document.documentElement;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,ss=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
let W=innerWidth,H=innerHeight,Q=1;
/* pointer: P is the real one, G is where the land rises (it wanders until a mouse shows up) */
const P={x:W*.7,y:H*.4,px:W*.7,py:H*.4,vx:0,vy:0,seen:false,last:-1e9,down:false,type:'mouse'};
const track=e=>{P.x=e.clientX;P.y=e.clientY;P.type=e.pointerType||'mouse';if(!P.seen){P.px=P.x;P.py=P.y}P.seen=true;P.last=performance.now()};
addEventListener('pointermove',track,{passive:true});addEventListener('pointerdown',e=>{track(e);P.down=true},{passive:true});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>P.down=false);
addEventListener('touchmove',e=>{const q=e.touches[0];if(q)track({clientX:q.clientX,clientY:q.clientY,pointerType:'touch'})},{passive:true});
let away=false;root.addEventListener('mouseleave',()=>away=true);root.addEventListener('mouseenter',()=>away=false);

/* one clock for everything; parts off screen sleep */
const parts=[];
const io=new IntersectionObserver(es=>es.forEach(e=>{const p=parts.find(p=>p.el===e.target&&(!p.multi||true));parts.filter(q=>q.el===e.target).forEach(q=>q.on=e.isIntersecting)}),{rootMargin:'6% 0px'});
const add=(el,o)=>{o.el=el;o.on=!el;parts.push(o);if(el)io.observe(el);return o};
const safe=(name,f)=>{try{return f()}catch(e){console.warn('[play] '+name+': '+e.message)}};
/* if frames come slowly, draw fewer pixels; if that doesn't help, put them back */
let tl=0,slow=0,cnt=0,was=0,fixed=false;
function tick(now){const dt=Math.min(.05,(now-tl)/1000||.016);const raw=now-tl;tl=now;
 P.vx=lerp(P.vx,(P.x-P.px)/dt,.4);P.vy=lerp(P.vy,(P.y-P.py)/dt,.4);
 for(const p of parts)if(p.on&&!p.dead){try{p.tick(dt,now/1000)}catch(e){p.dead=true;console.warn('[play] stopped '+p.name+': '+e.message);p.fail&&p.fail()}}
 P.px=P.x;P.py=P.y;
 if(raw<120&&!fixed){slow=lerp(slow,raw,.05);if(++cnt>90){if(was&&slow>was*.86){Q=Math.min(1,Q/.7);fixed=true;parts.forEach(p=>p.size&&p.size())}else if(slow>27&&Q>.45){was=slow;Q*=.7;cnt=0;parts.forEach(p=>p.size&&p.size())}else was=0}}
 requestAnimationFrame(tick)}
let rz;addEventListener('resize',()=>{W=innerWidth;H=innerHeight;clearTimeout(rz);rz=setTimeout(()=>parts.forEach(p=>p.size&&p.size()),80)});

/* ---------- small WebGL helper ---------- */
const VS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const LIB=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;
vec4 soft(sampler2D t,vec2 u){vec2 s=vec2(textureSize(t,0)),x=u*s-.5,f=fract(x);x-=f;vec2 w0=f*(-.5+f*(1.-.5*f)),a=(1.-f);
 vec2 b0=a*a*a/6.,b1=(4.-6.*f*f+3.*f*f*f)/6.,b2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,b3=f*f*f/6.;vec2 g0=b0+b1,g1=b2+b3,h0=x-.5+b1/g0+.0,h1=x+1.5+b3/g1;
 h0=(x-1.+b1/g0+.5)/s;h1=(x+1.+b3/g1+.5)/s;
 return g0.y*(g0.x*texture(t,h0)+g1.x*texture(t,vec2(h1.x,h0.y)))+g1.y*(g0.x*texture(t,vec2(h0.x,h1.y))+g1.x*texture(t,h1));}
`;
function GLX(cv,frag,opt={}){const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance',...opt});if(!gl)throw new Error('no WebGL2');
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,opt.vs||VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,LIB+frag));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const U={},loc=n=>n in U?U[n]:U[n]=gl.getUniformLocation(pr,n);let unit=0;
 if(!opt.vs){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)}
 const X={gl,pr,f:(n,...v)=>gl['uniform'+v.length+'f'](loc(n),...v),fv:(n,k,v)=>gl['uniform'+k+'fv'](loc(n),v),i:(n,v)=>gl.uniform1i(loc(n),v),
  tex(n,{repeat=false,mip=false}={}){const t=gl.createTexture(),u=unit++;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);X.i(n,u);
   const go=()=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
   return{pic(s,pm=false){go();gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);if(mip)gl.generateMipmap(gl.TEXTURE_2D)},
    grid(w,h,d,ch=1){go();gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);ch==1?gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,w,h,0,gl.RED,gl.FLOAT,d):gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,w,h,0,gl.RG,gl.FLOAT,d);if(mip)gl.generateMipmap(gl.TEXTURE_2D)}}},
  size(w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h)},draw(){gl.drawArrays(gl.TRIANGLES,0,3)}};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.style.display='none'});return X}

/* soft tileable noise: used as land height and as wisps of mist */
const NS=256;const noise=(()=>{let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,o=new Float32Array(NS*NS);let amp=1,tot=0;
 for(let f=4;f<=64;f*=2){const g=new Float32Array(f*f).map(R);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const X=x/NS*f,Y=y/NS*f,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),i1=(i+1)%f,j1=(j+1)%f;o[y*NS+x]+=amp*lerp(lerp(g[j*f+i],g[j*f+i1],a),lerp(g[j1*f+i],g[j1*f+i1],a),b)}tot+=amp;amp*=.46}
 let lo=9,hi=-9;for(const v of o){lo=Math.min(lo,v);hi=Math.max(hi,v)}return o.map(v=>(v-lo)/(hi-lo))})();

/* ---------- 1. the page is soft ground: the mouse leaves a path in it ---------- */
if(!calm)safe('land',()=>{
 const cv=document.createElement('canvas');cv.id='land';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);root.classList.add('fxland');
 const g=GLX(cv,`uniform sampler2D N,T;uniform vec2 res,gs;uniform float sy,off;
 void main(){vec2 p=uv*res,w=(p+vec2(0.,sy))/1500.;vec2 gr=soft(T,(p+vec2(0.,off))/gs).rg,lg=soft(N,w).rg+.30*soft(N,w*3.1+.37).rg;
  vec3 n=normalize(vec3(gr*10.-lg*2.1,1.));float lit=dot(n,normalize(vec3(-.55,-.65,.62)))-.62/1.0535;
  float s=lit>0.?lit*1.3:-lit*.36;vec3 c=lit>0.?vec3(1.):vec3(.13,.24,.19);s=clamp(s,0.,.8);o=vec4(c*s,s);}`);
 const nt=g.tex('N',{repeat:true}),ht=g.tex('T');{const G=new Float32Array(NS*NS*2),B=new Float32Array(NS*NS),m=NS-1;for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){let v=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)v+=noise[((y+b)&m)*NS+((x+a)&m)]*(a?1:4)*(b?1:4)/36;B[y*NS+x]=v}for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const k=y*NS+x;G[k*2]=(B[y*NS+((x+1)&m)]-B[y*NS+((x-1)&m)])*1.15;G[k*2+1]=(B[((y+1)&m)*NS+x]-B[((y-1)&m)*NS+x])*1.15}nt.grid(NS,NS,G,2)}
 let cell,gw,gh,A,B,V,out,acc=0,ly=scrollY,dpr;
 const size=()=>{dpr=.6*Math.max(.7,Q);g.size(W*dpr,H*dpr);cell=Math.max(9,W/140);gw=Math.ceil(W/cell)+3;gh=Math.ceil(H/cell)+4;A=new Float32Array(gw*gh);B=new Float32Array(gw*gh);V=new Float32Array(gw*gh);out=new Float32Array(gw*gh);GR=new Float32Array(gw*gh*2);U=new Float32Array(gw*gh)};let U,GR;size();
 const G={x:P.x,y:P.y,k:0};const rings=[];addEventListener('pointerdown',e=>{if(e.target.closest('.forest'))return;rings.push([e.clientX,e.clientY])},{passive:true});
 add(null,{name:'land',size,tick(dt,t){
  // keep the ridge attached to the page while it scrolls
  acc+=scrollY-ly;ly=scrollY;const sh=Math.trunc(acc/cell);if(sh){acc-=sh*cell;for(const M of[A,U,V]){if(Math.abs(sh)>=gh)M.fill(0);else if(sh>0){M.copyWithin(0,sh*gw);M.fill(0,(gh-sh)*gw)}else{M.copyWithin(-sh*gw,0,(gh+sh)*gw);M.fill(0,0,-sh*gw)}}}
  const idle=!P.seen||(P.type!='mouse'&&performance.now()-P.last>900);let tx=P.x,ty=P.y,str=away?0:1;if(idle){tx=W*(.5+.4*Math.sin(t*.31+1));ty=H*(.5+.36*Math.sin(t*.43));str=.55}
  const jump=Math.hypot(tx-G.x,ty-G.y),k=1-Math.exp(-dt*16);const ox=G.x,oy=G.y;G.x+=(tx-G.x)*k;G.y+=(ty-G.y)*k;G.k+=(str-G.k)*(1-Math.exp(-dt*4));
  const steps=Math.min(8,1+Math.floor(jump*k/(cell*2)));const R=clamp(W*.045,40,72)/cell,rr=Math.ceil(R*2.4);
  for(let s=1;s<=steps;s++){const cx=lerp(ox,G.x,s/steps)/cell+.5,cy=(lerp(oy,G.y,s/steps)+acc)/cell+.5,rate=(1-Math.exp(-dt*7/steps*1.6))*G.k;
   for(let j=Math.max(1,Math.floor(cy-rr));j<=Math.min(gh-2,cy+rr);j++)for(let i=Math.max(1,Math.floor(cx-rr));i<=Math.min(gw-2,cx+rr);i++){const d=((i-cx)*(i-cx)+(j-cy)*(j-cy))/(R*R),g0=Math.exp(-d*1.25),q=j*gw+i;if(A[q]<g0)A[q]+=(g0-A[q])*rate}}
  while(rings.length){const[x,y]=rings.pop(),cx=x/cell+.5,cy=(y+acc)/cell+.5;for(let j=Math.max(1,cy-5|0);j<=Math.min(gh-2,cy+5);j++)for(let i=Math.max(1,cx-5|0);i<=Math.min(gw-2,cx+5);i++)V[j*gw+i]-=.62*Math.exp(-((i-cx)**2+(j-cy)**2)/5)}
  const fall=Math.exp(-dt/1.15),mix=1-Math.exp(-dt*7);
  for(let j=1;j<gh-1;j++)for(let i=1;i<gw-1;i++){const q=j*gw+i,m=(A[q-1]+A[q+1]+A[q-gw]+A[q+gw])*.25;B[q]=(A[q]+(m-A[q])*mix)*fall;V[q]+=((U[q-1]+U[q+1]+U[q-gw]+U[q+gw])*.25-U[q])*.52}
  [A,B]=[B,A];for(let q=0;q<U.length;q++){V[q]*=.975;U[q]=(U[q]+V[q])*.992;out[q]=A[q]+U[q]*.9}
  {const e=5/cell*.5;for(let j=1;j<gh-1;j++)for(let i=1;i<gw-1;i++){const q=j*gw+i;GR[q*2]=(out[q+1]-out[q-1])*e;GR[q*2+1]=(out[q+gw]-out[q-gw])*e}ht.grid(gw,gh,GR,2)}
  g.f('res',W,H);g.f('gs',gw*cell,gh*cell);g.f('sy',scrollY);g.f('off',acc+cell*.5);g.draw();
 }})});

/* ---------- a little air: mist that moves away from the hand ---------- */
class Air{constructor(w,h){Object.assign(this,{w,h});for(const k of['u','v','p','q','d','a','b','c'])this[k]=new Float32Array(w*h);this.out=new Float32Array(w*h*2);this.d.fill(1)}
 push(x,y,vx,vy,r,clear){const{w,h,u,v,d}=this;for(let j=Math.max(1,y-r*2.5|0);j<=Math.min(h-2,y+r*2.5);j++)for(let i=Math.max(1,x-r*2.5|0);i<=Math.min(w-2,x+r*2.5);i++){const g=Math.exp(-((i-x)**2+(j-y)**2)/(r*r)),q=j*w+i;u[q]+=vx*g;v[q]+=vy*g;d[q]*=1-clear*g}}
 adv(o,s,dt){const{w,h,u,v}=this;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const q=j*w+i,x=clamp(i-u[q]*dt,.5,w-1.5),y=clamp(j-v[q]*dt,.5,h-1.5),a=x|0,b=y|0,f=x-a,g=y-b,k=b*w+a;o[q]=(s[k]*(1-f)+s[k+1]*f)*(1-g)+(s[k+w]*(1-f)+s[k+w+1]*f)*g}}
 step(dt,heal){const{w,h}=this;this.adv(this.a,this.u,dt);this.adv(this.b,this.v,dt);[this.u,this.a]=[this.a,this.u];[this.v,this.b]=[this.b,this.v];const{u,v,p,q}=this,f=Math.exp(-dt*.9);
  for(let k=0;k<u.length;k++){u[k]*=f;v[k]*=f}for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;q[k]=-.5*(u[k+1]-u[k-1]+v[k+w]-v[k-w])}
  for(let n=0;n<14;n++)for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;p[k]=(p[k-1]+p[k+1]+p[k-w]+p[k+w]+q[k])*.25}
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;u[k]-=.5*(p[k+1]-p[k-1]);v[k]-=.5*(p[k+w]-p[k-w])}
  this.adv(this.c,this.d,dt);[this.d,this.c]=[this.c,this.d];const d=this.d,m=1-Math.exp(-dt*heal),o=this.out;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;if(i==0||j==0||i==w-1||j==h-1)d[k]=1;d[k]+=(1-d[k])*m;o[k*2]=d[k];o[k*2+1]=Math.min(3,Math.hypot(u[k],v[k])*.05)}}}
const MIST=`uniform sampler2D N,D,S;uniform vec2 res,m;uniform vec4 r;uniform vec3 col;uniform float t,den,lamp,scr,beam,edge;
 void main(){vec2 as=vec2(res.x/res.y,1.);vec2 q=uv*as;vec2 dd=soft(D,uv).rg;
  float n1=texture(N,q*.34+vec2(-t*.010,t*.003)).r,n2=texture(N,q*.83+vec2(-t*.021,-t*.004)+n1*.22).r,n3=texture(N,q*2.1+vec2(-t*.034,t*.009)+n2*.18).r;
  float w=n1*.55+n2*.32+n3*.17;float f=smoothstep(.30,.86,w*(.55+.75*dd.x)-(1.-dd.x)*.42+dd.y*.05);
  f*=smoothstep(0.,.42,uv.y+.06*n2);float a=f*den;vec3 c=col*(.75+.5*n2);vec3 add=vec3(0.);
  if(scr>0.){vec2 k=clamp(uv,r.xy,r.zw);float dist=length((uv-k)*as);vec2 su=(k-r.xy)/(r.zw-r.xy);su=mix(vec2(.5),su,.72);vec3 L=soft(S,su).rgb;L=mix(vec3(dot(L,vec3(.33))),L,1.35);float fa=exp(-dist*5.2);L*=.92-.34*dot(L,vec3(.30,.59,.11));c=mix(c,L,fa*.72)+L*fa*.12;add+=L*exp(-dist*4.)*(.13+.24*f)*scr;}
  if(beam>0.&&scr>0.){vec2 k=(r.xy+r.zw)*.5,hw=(r.zw-r.xy)*.5*as,D=(k-m)*as;float L=max(length(D),1e-3);vec2 dn=D/L,n=vec2(-dn.y,dn.x),rel=(uv-m)*as;float tt=dot(rel,dn)/L;
   if(tt>.004){float hit=dot(rel,n)/tt,hh=abs(n.x)*hw.x+abs(n.y)*hw.y,v=abs(hit)/hh;vec3 B=soft(S,clamp(.5+n*hit/(hw*2.),.02,.98)).rgb;B=mix(vec3(dot(B,vec3(.33))),B,1.35)+.07;add+=B*(1.-smoothstep(.84,1.03,v))*smoothstep(0.,.05,tt)*(1.-smoothstep(.9,1.25,tt))*(1.15-.7*min(tt,1.))*(.30+.85*f+.4*n3)*.40*(1.-.42*dot(B,vec3(.33)))*beam;}}
  if(edge>0.){float dm=min(min(q.x,as.x-q.x),min(uv.y,1.-uv.y));float e=1.-smoothstep(0.,edge*(.45+1.1*n2),dm+.012*n3);a=clamp(max(f*.55*(1.-smoothstep(edge*.6,edge*2.6,dm)),e*e*(3.-2.*e))*smoothstep(.12,.8,dd.x),0.,1.);c=col;}
  float md=length((uv-m)*as);vec3 warm=vec3(1.,.70,.36);add+=warm*lamp*(exp(-md*md*90.)*.30+exp(-md*5.5)*(.10+.42*f));
  o=vec4(c*a+add,a);}`;
function mist(host,cv,{col,den,scr,lamp=1,q=.55,heal=.42,brush=.048,beam=0,edge=0,home=null,ghost=false}){const g=GLX(cv,MIST);g.tex('N',{repeat:true,mip:false}).grid(NS,NS,noise);const dt_=g.tex('D'),st=g.tex('S');st.pic(new ImageData(1,1));let w,h,air,box,lk=0,bk=0,MX=home?home[0]:0,MY=home?home[1]:0;
 const size=()=>{w=host.clientWidth;h=host.clientHeight;g.size(w*q*Math.max(.6,Q),h*q*Math.max(.6,Q));const gw=w>700?112:64;air=new Air(gw,Math.max(24,Math.round(gw*h/w)))};size();
 return add(host,{name:'mist',size,tick(dt,t){box=host.getBoundingClientRect();let mx=(P.x-box.left)/w,my=(P.y-box.top)/h,ins=!away&&P.seen&&mx>-.05&&mx<1.05&&my>-.05&&my<1.05;let VX=P.vx,VY=P.vy;if(ghost&&(!P.seen||(P.type!='mouse'&&performance.now()-P.last>1200))){mx=.62+.30*Math.sin(t*.36);my=.30+.17*Math.sin(t*.61+1);VX=w*.30*.36*Math.cos(t*.36);VY=h*.17*.61*Math.cos(t*.61+1);ins=true}
  if(ins){const k=air.w/w;air.push(mx*air.w,my*air.h,clamp(VX*k,-90,90)*.35,clamp(VY*k,-90,90)*.35,air.w*brush,clamp(.04+Math.hypot(VX,VY)/4200,0,.4))}
  air.step(dt,heal);dt_.grid(air.w,air.h,air.out,2);lk+=((ins?lamp:home?lamp*.8*bk:0)-lk)*(1-Math.exp(-dt*6));
  let ux=mx,uy=my;if(home){const c=home,on=ins,k=1-Math.exp(-dt*(on?14:2.2));MX+=((on?mx:c[0]+.03*Math.sin(t*.5))-MX)*k;MY+=((on?my:c[1]+.05*Math.sin(t*.37))-MY)*k;ux=MX;uy=MY}
  bk+=((typeof beam=='function'?beam(ux,uy):beam)-bk)*(1-Math.exp(-dt*5));g.f('beam',bk);g.f('edge',typeof edge=='function'?edge(dt):edge);g.f('res',w,h);g.f('m',ux,uy);g.f('t',t);g.f('den',den);g.f('lamp',lk);g.fv('col',3,col);g.f('scr',scr?1:0);if(scr){const s=scr();g.f('r',...s.r);st.pic(s.cv)}g.draw()}})}

/* ---------- a flock of birds that keeps away from the mouse ---------- */
function flock(host,{n=24,col='#18231d',s=1,area=[.1,.1,.9,.5],into=null}={}){const cv=document.createElement('canvas');cv.className='flock';cv.setAttribute('aria-hidden','true');into?into.after(cv):host.append(cv);const c=cv.getContext('2d');let w,h,d;const B=[];
 const size=()=>{w=host.clientWidth;h=host.clientHeight;d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d};size();const N=w<700?Math.round(n*.55):n;for(let i=0;i<N;i++){const a=i*2.4;B.push({x:w*lerp(area[0],area[2],.5)+Math.cos(a)*90*Math.random(),y:h*lerp(area[1],area[3],.5)+Math.sin(a)*60*Math.random(),vx:40+30*Math.random(),vy:0,p:Math.random()*6.28,z:.62+.6*Math.random(),f:1})}
 let scare=0;host.addEventListener('pointerdown',()=>scare=1);
 return add(host,{name:'birds',size,tick(dt,t){const b=host.getBoundingClientRect(),mx=P.x-b.left,my=P.y-b.top,ins=P.seen&&!away&&my>-40&&my<h+40;scare*=Math.exp(-dt*1.6);const X0=area[0]*w,X1=area[2]*w,Y0=area[1]*h,Y1=area[3]*h,tx=lerp(X0,X1,.5+.46*Math.sin(t*.21+1)),ty=lerp(Y0,Y1,.5+.42*Math.sin(t*.34));
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<B.length;i++){const q=B[i];let ax=(tx-q.x)*.55,ay=(ty-q.y)*.7,ux=0,uy=0;for(let j=0;j<B.length;j++)if(j!=i){const o=B[j],dx=q.x-o.x,dy=q.y-o.y,D=dx*dx+dy*dy;if(D<900*s*s){const k=900*s*s/(D+40);ax+=dx*k*1.3;ay+=dy*k*1.3}if(D<16000){ux+=o.vx-q.vx;uy+=o.vy-q.vy}}ax+=ux*.05;ay+=uy*.05+Math.sin(t*1.3+q.p)*14;
   if(ins){const dx=q.x-mx,dy=q.y-my,D=Math.hypot(dx,dy)||1,R=(w<700?110:190)*(1+scare);if(D<R){const k=(1-D/R)*1500*(1+scare*1.5);ax+=dx/D*k;ay+=dy/D*k}}
   q.vx=(q.vx+ax*dt)*Math.exp(-dt*.35);q.vy=(q.vy+ay*dt)*Math.exp(-dt*.8);let v=Math.hypot(q.vx,q.vy)||1;const vm=clamp(v,42*s,300*s);q.vx*=vm/v;q.vy*=vm/v;q.x+=q.vx*dt;q.y+=q.vy*dt;
   const climb=clamp(-q.vy/60+Math.hypot(ax,ay)/500,0,1);q.f+=((.25+.75*climb)-q.f)*Math.min(1,dt*3);q.p+=dt*(5+11*q.f);const S=9.5*s*q.z,g=Math.sin(q.p)*(.35+.65*q.f),a=Math.atan2(q.vy,q.vx),fl=Math.cos(a)<0?-1:1;
   c.save();c.translate(q.x,q.y);c.rotate(fl<0?a+Math.PI:a);c.lineWidth=1.7*s*q.z;c.globalAlpha=.55+.45*Math.min(1,q.z);c.beginPath();c.moveTo(-S*.95,-g*S*.75);c.quadraticCurveTo(-S*.42,-g*S*.55-S*.16,0,0);c.quadraticCurveTo(S*.42,-g*S*.55-S*.16,S*.95,-g*S*.75);c.stroke();c.lineWidth=2.3*s*q.z;c.beginPath();c.moveTo(-S*.22*fl,S*.05);c.lineTo(S*.26*fl,-S*.02);c.stroke();c.restore()}}})}

/* ---------- a flock of birds that keeps away from the mouse ---------- */
function flock(host,{n=24,col='#18231d',s=1,area=[.1,.1,.9,.5],into=null}={}){const cv=document.createElement('canvas');cv.className='flock';cv.setAttribute('aria-hidden','true');into?into.after(cv):host.append(cv);const c=cv.getContext('2d');let w,h,d;const B=[];
 const size=()=>{w=host.clientWidth;h=host.clientHeight;d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d};size();const N=w<700?Math.round(n*.55):n;for(let i=0;i<N;i++){const a=i*2.4;B.push({x:w*lerp(area[0],area[2],.5)+Math.cos(a)*90*Math.random(),y:h*lerp(area[1],area[3],.5)+Math.sin(a)*60*Math.random(),vx:40+30*Math.random(),vy:0,p:Math.random()*6.28,z:.62+.6*Math.random(),f:1})}
 let scare=0;host.addEventListener('pointerdown',()=>scare=1);
 return add(host,{name:'birds',size,tick(dt,t){const b=host.getBoundingClientRect(),mx=P.x-b.left,my=P.y-b.top,ins=P.seen&&!away&&my>-40&&my<h+40;scare*=Math.exp(-dt*1.6);const X0=area[0]*w,X1=area[2]*w,Y0=area[1]*h,Y1=area[3]*h,tx=lerp(X0,X1,.5+.46*Math.sin(t*.21+1)),ty=lerp(Y0,Y1,.5+.42*Math.sin(t*.34));
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<B.length;i++){const q=B[i];let ax=(tx-q.x)*.55,ay=(ty-q.y)*.7,ux=0,uy=0;for(let j=0;j<B.length;j++)if(j!=i){const o=B[j],dx=q.x-o.x,dy=q.y-o.y,D=dx*dx+dy*dy;if(D<900*s*s){const k=900*s*s/(D+40);ax+=dx*k*1.3;ay+=dy*k*1.3}if(D<16000){ux+=o.vx-q.vx;uy+=o.vy-q.vy}}ax+=ux*.05;ay+=uy*.05+Math.sin(t*1.3+q.p)*14;
   if(ins){const dx=q.x-mx,dy=q.y-my,D=Math.hypot(dx,dy)||1,R=(w<700?110:190)*(1+scare);if(D<R){const k=(1-D/R)*1500*(1+scare*1.5);ax+=dx/D*k;ay+=dy/D*k}}
   q.vx=(q.vx+ax*dt)*Math.exp(-dt*.35);q.vy=(q.vy+ay*dt)*Math.exp(-dt*.8);let v=Math.hypot(q.vx,q.vy)||1;const vm=clamp(v,42*s,300*s);q.vx*=vm/v;q.vy*=vm/v;q.x+=q.vx*dt;q.y+=q.vy*dt;
   const climb=clamp(-q.vy/60+Math.hypot(ax,ay)/500,0,1);q.f+=((.25+.75*climb)-q.f)*Math.min(1,dt*3);q.p+=dt*(5+11*q.f);const S=9.5*s*q.z,g=Math.sin(q.p)*(.35+.65*q.f),a=Math.atan2(q.vy,q.vx),fl=Math.cos(a)<0?-1:1;
   c.save();c.translate(q.x,q.y);c.rotate(fl<0?a+Math.PI:a);c.lineWidth=1.7*s*q.z;c.globalAlpha=.55+.45*Math.min(1,q.z);c.beginPath();c.moveTo(-S*.95,-g*S*.75);c.quadraticCurveTo(-S*.42,-g*S*.55-S*.16,0,0);c.quadraticCurveTo(S*.42,-g*S*.55-S*.16,S*.95,-g*S*.75);c.stroke();c.lineWidth=2.3*s*q.z;c.beginPath();c.moveTo(-S*.22*fl,S*.05);c.lineTo(S*.26*fl,-S*.02);c.stroke();c.restore()}}})}

/* ---------- 2. fog: over the cliff, around the films and between the trees ---------- */
const FOG=[.873,.894,.870];const veil=(host,o)=>{const cv=document.createElement('canvas');cv.className='veil';cv.setAttribute('aria-hidden','true');host.append(cv);return mist(host,cv,{col:FOG,lamp:0,scr:null,...o})};
if(!calm){
 safe('cliff',()=>{const h=$('.cliff');veil(h,{den:.97,q:.6,heal:.13,brush:W<700?.13:.075,ghost:true})});
 safe('films come out of the fog',()=>$$('.film').forEach((f,i)=>{const need=i?.2:.01;let go=false,u=0,t0=0;new IntersectionObserver(([e],o)=>{if(e.isIntersecting&&e.intersectionRatio>=need){go=true;o.disconnect()}},{threshold:[0,need,need+.1]}).observe(f);
  const p=veil(f,{den:1,q:.5,heal:.5,brush:.16,edge:dt=>{const n=performance.now()/1000;if(go){t0=t0||n;u=Math.min(1,(n-t0)/1.9)}if(u>=1){p.dead=true;$('.veil',f).remove()}return Math.max(1e-4,.55*Math.pow(1-u,2.2))}})}));
 safe('forest',()=>{const h=$('.forest'),L=$$('img',h);const c=document.createElement('canvas');c.className='veil';L[1].after(c);mist(h,c,{col:FOG,lamp:0,scr:null,den:.72,q:.5,heal:.2,brush:.07});flock(h,{n:22,s:.95,area:[.08,.10,.92,.44],into:L[0]});let rx=0,ry=0;
  add(h,{name:'forest',tick(dt){const k=1-Math.exp(-dt*4),r=h.getBoundingClientRect(),q=clamp((r.bottom-H)/H,-.2,1);rx+=((P.seen?P.x/W-.5:0)-rx)*k;ry+=(q-ry)*k;L.forEach((im,i)=>im.style.transform=`translate3d(${-rx*[14,34,74][i]}px,${ry*[20,70,150][i]}px,0) scaleX(${i==1?-1:1})`)}})});
 safe('cliff depth',()=>{const h=$('.cliff'),im=$('img',h);let rx=0,ry=0;add(h,{name:'cliff depth',tick(dt){const k=1-Math.exp(-dt*3.5);rx+=((P.seen?P.x/W-.5:0)-rx)*k;ry+=((P.seen?P.y/H-.5:0)-ry)*k;im.style.transform=`translate3d(${(-rx*22).toFixed(2)}px,${(-ry*12+scrollY*.10).toFixed(2)}px,0) scale(1.05)`}})});
}

/* ---------- 3. the name is cut into the mountain, stands in fog, and birds sit on it ---------- */
const hero=$('.hero'),h1=$('#name');
const NAME={spots:[],top:0,on:false};
if(!calm)safe('name',()=>{
 const cv=document.createElement('canvas');cv.className='rock';cv.setAttribute('aria-hidden','true');h1.append(cv);
 const g=GLX(cv,`uniform sampler2D M,K,N,D;uniform vec2 res,pan,fit;uniform vec3 deep,light;uniform float t,up,rise,lo;
 void main(){vec2 as=vec2(res.x/res.y,1.),q=uv*as;float a=texture(M,uv).r;float px=1./res.y;
  vec2 k=vec2(.70,.44)+pan+(uv-.5)*fit;float n0=texture(N,q*.13+vec2(t*.006,0.)).r;vec3 c=texture(K,k).rgb;float l=dot(c,vec3(.3,.59,.11));float rock=pow(clamp(l*1.7,0.,1.),.75);c=mix(deep,light,clamp(.92-uv.y*.85+(rock-.5)*.42+(n0-.5)*.35,0.,1.));
  float lip=clamp(a-texture(M,uv-vec2(0.,3.*px)).r,0.,1.);c+=light*lip*.35;
  float n1=texture(N,q*.21+vec2(-t*.011,t*.002)).r,n2=texture(N,q*.55+vec2(-t*.024,-t*.004)+n1*.2).r,n3=texture(N,q*1.5+vec2(-t*.04,t*.01)+n2*.15).r;float w=n1*.5+n2*.34+n3*.16;
  float low=smoothstep(lo,mix(.98,1.06,step(.5,lo)),uv.y+rise*.7);float f=smoothstep(.18,.74,w*.62+low*.62-.22+rise*.35)*mix(1.,texture(D,uv).r,.96)*smoothstep(lo-.1,lo+.4,uv.y+rise);
  float s=smoothstep(0.,.42,up*1.75-uv.x*.75-(1.-uv.y)*.12-w*.42);a*=s*(1.-f*mix(.76,1.,rise));o=vec4(c*a,a);}`);
 const css=getComputedStyle(root),rgb=n=>{const v=css.getPropertyValue(n).trim();return[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)};g.fv('deep',3,rgb('--deep'));g.fv('light',3,rgb('--light'));
 const mt=g.tex('M'),kt=g.tex('K',{mip:true});g.tex('N',{repeat:true}).grid(NS,NS,noise);const dt_=g.tex('D');let w,h,d,air,up=0,t0=0,rx=0,ry=0,ok=false;
 const im=new Image;im.onload=()=>{kt.pic(im);ok=true;size();h1.classList.add('cut')};
 const PAD=.10;
 const size=()=>{if(!ok)return;const r=h1.getBoundingClientRect();const fs=parseFloat(getComputedStyle(h1).fontSize);w=r.width;h=r.height+fs*PAD*2;d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)));cv.style.cssText=`left:0;top:${-fs*PAD}px;width:${w}px;height:${h}px`;g.size(w*d,h*d);
  // draw every letter exactly where the page puts it
  const m=document.createElement('canvas');m.width=Math.round(w*d);m.height=Math.round(h*d);const c=m.getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillRect(0,0,m.width,m.height);c.fillStyle='#fff';const st=getComputedStyle(h1);c.font=`${st.fontWeight} ${fs*d}px Archivo, Arial, sans-serif`;c.textBaseline='alphabetic';const asc=c.measureText('M').fontBoundingBoxAscent;const L=[];
  for(const sp of $$('span',h1)){const n=sp.firstChild,s=n.data;for(let i=0;i<s.length;i++){const R=document.createRange();R.setStart(n,i);R.setEnd(n,i+1);const b=R.getBoundingClientRect(),x=(b.left-r.left)*d,y=(b.top-r.top+fs*PAD)*d;c.fillText(s[i],x,y+asc);L.push([(b.left-r.left)*d,(b.right-r.left)*d,b.top])}}
  mt.pic(m);
  // where a bird can stand: flat places on top of the first line
  const px=c.getImageData(0,0,m.width,m.height).data,y0=Math.min(...L.map(q=>q[2])),spots=[];for(const[xa,xb,ty]of L){if(ty>y0+4)continue;const lim=Math.round((ty-r.top+fs*PAD+fs*1.05)*d);const topAt=x=>{x=Math.round(x);if(x<0||x>=m.width)return 1e9;for(let y=0;y<Math.min(m.height,lim);y++)if(px[(y*m.width+x)*4]>128)return y;return 1e9};
   const stp=Math.max(2,3*d),c0=[];for(let x=xa+3*d;x<xb-3*d;x+=stp){const y=topAt(x),e=2.6*d;if(y<1e8&&Math.abs(topAt(x-e)-y)<1.5*d&&Math.abs(topAt(x+e)-y)<1.5*d)c0.push([x,y])}if(!c0.length)continue;const hi=Math.min(...c0.map(q=>q[1]));const good=c0.filter(q=>q[1]<hi+fs*d*.03);const pick=good[Math.floor(good.length/2)];spots.push([pick[0]/d,pick[1]/d]);const far=good.filter(q=>Math.abs(q[0]-pick[0])>fs*d*.2);if(far.length)spots.push([far[far.length-1][0]/d,far[far.length-1][1]/d])}
  const hb=hero.getBoundingClientRect();NAME.spots=spots.map(([x,y])=>({x:x+r.left-hb.left,y:y-fs*PAD+r.top-hb.top,who:null}));NAME.fs=fs;NAME.rev=(NAME.rev||0)+1;
  const gw=w>700?120:64;air=new Air(gw,Math.max(14,Math.round(gw*h/w)))};
 h1.addEventListener('fit',()=>requestAnimationFrame(size));document.fonts.ready.then(()=>setTimeout(size,60));
 add(h1,{name:'name',size,fail:()=>h1.classList.remove('cut'),tick(dt,t){if(!ok||!air)return;const b=cv.getBoundingClientRect(),mx=(P.x-b.left)/w,my=(P.y-b.top)/h,ins=P.seen&&!away&&mx>-.05&&mx<1.05&&my>-.2&&my<1.2;t0=t0||t;up=Math.min(1,(t-t0)/1.9);NAME.on=up>.72;
  if(ins){const k=air.w/w;air.push(mx*air.w,my*air.h,clamp(P.vx*k,-90,90)*.3,clamp(P.vy*k,-90,90)*.3,air.w*(w<700?.10:.062),clamp(.05+Math.hypot(P.vx,P.vy)/4200,0,.4))}air.step(dt,.30);dt_.grid(air.w,air.h,air.out,2);
  const k=1-Math.exp(-dt*3);rx+=((P.seen?P.x/W-.5:.5*Math.sin(t*.22))-rx)*k;ry+=((P.seen?P.y/H-.5:0)-ry)*k;const A=w/h,sx=w>700?.50:.40;
  g.f('res',w,h);g.f('t',t);g.f('up',1-Math.pow(1-up,2));g.f('lo',h1.classList.contains('two')?.64:.42);g.f('rise',clamp(scrollY/(H*.75),0,1)*.9);g.f('pan',-rx*.05,-ry*.03+clamp(scrollY/H)*.10);g.f('fit',sx,sx/A*1.5);g.draw()}});
 im.src='m/cliff.webp'});

/* birds: some fly over the cliff, some come down and sit on the letters */
if(!calm)safe('birds',()=>{const cv=document.createElement('canvas');cv.className='flock';cv.setAttribute('aria-hidden','true');hero.append(cv);const c=cv.getContext('2d');let w,h,d,rev=0,z=1;const B=[];
 const size=()=>{w=hero.clientWidth;h=hero.clientHeight;d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d;z=clamp((NAME.fs||180)/175,.62,1.5)};size();
 const N=W<700?17:32,SIT=W<700?6:11,area=W<700?[.34,.06,.96,.26]:[.40,.08,.94,.42];for(let i=0;i<N;i++){const a=i*2.4;B.push({i,x:w*.72+Math.cos(a)*110*Math.random(),y:h*.22+Math.sin(a)*60*Math.random(),vx:-50-30*Math.random(),vy:0,p:Math.random()*6.28,s:.7+.45*Math.random(),f:1,st:0,rest:i<SIT?1.6+i*.34+Math.random()*.3:1e9,home:null,dir:1,hop:0,peck:0,next:2+Math.random()*4,go:0})}
 let time=0;const scare=(x,y,R)=>{for(const q of B)if(q.st==2){const D=Math.hypot(q.x-x,q.y-y);if(D<R&&!q.go)q.go=time+.02+D/R*.22}};
 hero.addEventListener('pointerdown',e=>{const b=hero.getBoundingClientRect();scare(e.clientX-b.left,e.clientY-b.top,w*.45)});
 const free=q=>{if(q.home){q.home.who=null;q.home=null}};
 const sit=q=>{const S=1.62*z*q.s,F=q.dir;c.save();c.translate(q.x,q.y+q.hop);c.scale(F*S,S);c.rotate(q.peck);c.lineWidth=.8;c.beginPath();c.moveTo(-.6,0);c.lineTo(-.4,-2.6);c.moveTo(1.1,0);c.lineTo(1,-2.7);c.stroke();c.beginPath();c.moveTo(-3.2,-5.4);c.lineTo(-9.4,-1.9);c.lineTo(-8.5,-.9);c.lineTo(-2.2,-2.7);c.closePath();c.fill();c.save();c.translate(0,-5.2);c.rotate(-.48);c.beginPath();c.ellipse(0,0,4.9,2.9,0,0,7);c.fill();c.restore();c.beginPath();c.arc(3.7,-9,2.15,0,7);c.fill();c.beginPath();c.moveTo(5.4,-9.7);c.lineTo(8,-8.8);c.lineTo(5.3,-8.1);c.closePath();c.fill();c.restore()};
 const fly=(q)=>{const S=9.4*z*q.s*(q.st==1?1.12:1),g=Math.sin(q.p)*(.35+.65*q.f),a=Math.atan2(q.vy,q.vx),fl=Math.cos(a)<0?-1:1;c.save();c.translate(q.x,q.y-(q.st==1?5*z:0));{let r=fl<0?a+Math.PI:a;if(r>Math.PI)r-=2*Math.PI;const m=q.st==1?.38:.75;c.rotate(clamp(r,-m,m))}c.lineWidth=1.7*z*q.s;c.beginPath();c.moveTo(-S*.95,-g*S*.75);c.quadraticCurveTo(-S*.42,-g*S*.55-S*.16,0,0);c.quadraticCurveTo(S*.42,-g*S*.55-S*.16,S*.95,-g*S*.75);c.stroke();c.lineWidth=2.4*z*q.s;c.beginPath();c.moveTo(-S*.24*fl,S*.05);c.lineTo(S*.28*fl,-S*.02);c.stroke();c.restore()};
 add(hero,{name:'birds',size,tick(dt,t){time+=dt;if(rev!=NAME.rev){rev=NAME.rev;size();for(const q of B){if(q.st){free(q);q.st=0;q.rest=time+.6+Math.random()*2}}}
  const b=hero.getBoundingClientRect(),mx=P.x-b.left,my=P.y-b.top,live=P.seen&&!away&&(P.type=='mouse'||performance.now()-P.last<500)&&my>-40&&my<h+40,gone=scrollY>H*.42;
  const X0=area[0]*w,X1=area[2]*w,Y0=area[1]*h,Y1=area[3]*h,tx=lerp(X0,X1,.5+.46*Math.sin(t*.21+1)),ty=lerp(Y0,Y1,.5+.42*Math.sin(t*.34)),R=W<700?64:96*Math.min(1.2,z);
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.strokeStyle=c.fillStyle='#18231d';c.lineCap=c.lineJoin='round';
  for(const q of B){const dm=live?Math.hypot(q.x-mx,q.y-my):1e9;
   if(q.st==2){q.x=q.home.x;q.y=q.home.y+1;if(dm<R&&!q.go){q.go=time+.01;scare(q.x,q.y,R*1.25)}if(gone&&!q.go)q.go=time+Math.random()*.5;
    if(q.go&&time>q.go){q.go=0;const s=live?Math.sign(q.x-mx)||1:Math.random()<.5?-1:1;q.vx=s*(90+110*Math.random());q.vy=-(150+110*Math.random());q.st=0;q.f=1;q.hop=q.peck=0;free(q);q.rest=time+3.2+Math.random()*4.5}
    else{q.next-=dt;if(q.next<0){q.next=1.4+Math.random()*4.5;q.act=Math.random()<.45?1:2;q.a0=0;if(q.act==1&&Math.random()<.6)q.dir*=-1}q.a0=(q.a0??1)+dt*(q.act==1?5:2.6);const u=clamp(q.a0);q.hop=q.act==1?-Math.sin(u*Math.PI)*3.4*z:0;q.peck=q.act==2?Math.sin(u*Math.PI)*.42:0;sit(q);continue}}
   let ax,ay;
   if(q.st==1){const T=q.home;if(!T||gone||dm<R*1.25){free(q);q.st=0;q.rest=time+2+Math.random()*3;ax=ay=0}else{const dx=T.x-q.x,D=Math.hypot(dx,T.y-q.y),dy=T.y-clamp(D*.34,0,70)-q.y;if(D<3.2){q.st=2;q.x=T.x;q.y=T.y;q.vx=q.vy=0;q.next=.8+Math.random()*2;q.act=1;q.a0=.4;sit(q);continue}const sp=clamp(D*2.3,34,250),l=Math.hypot(dx,dy)||1;ax=(dx/l*sp-q.vx)*5;ay=(dy/l*sp-q.vy)*5;if(Math.abs(q.vx)>8)q.dir=Math.sign(q.vx)}}
   if(q.st==0){ax=(tx-q.x)*.55;ay=(ty-q.y)*.7+Math.sin(t*1.3+q.p*.2)*14;for(const o of B)if(o!==q&&o.st==0){const dx=q.x-o.x,dy=q.y-o.y,D=dx*dx+dy*dy;if(D<900*z){const k=900*z/(D+40);ax+=dx*k*1.3;ay+=dy*k*1.3}if(D<16000){ax+=(o.vx-q.vx)*.05;ay+=(o.vy-q.vy)*.05}}
    if(dm<170){const k=(1-dm/170)*1500;ax+=(q.x-mx)/dm*k;ay+=(q.y-my)/dm*k}
    if(NAME.on&&!gone&&time>q.rest){const S=NAME.spots.filter(s=>!s.who&&(!live||Math.hypot(s.x-mx,s.y-my)>R*1.7));if(S.length){const s=S[Math.floor(Math.random()*S.length)];s.who=q;q.home=s;q.st=1}else q.rest=time+1}}
   q.vx=(q.vx+ax*dt)*Math.exp(-dt*.35);q.vy=(q.vy+ay*dt)*Math.exp(-dt*.8);const v=Math.hypot(q.vx,q.vy)||1,vm=q.st==1?clamp(v,0,280):clamp(v,42,300);q.vx*=vm/v;q.vy*=vm/v;q.x+=q.vx*dt;q.y+=q.vy*dt;const climb=q.st==1?.9:clamp(-q.vy/60+Math.hypot(ax,ay)/500);q.f+=((.25+.75*climb)-q.f)*Math.min(1,dt*3);q.p+=dt*(5+(q.st==1?15:11)*q.f);c.globalAlpha=1;fly(q)}}})});

/* ---------- 4. titles in the list show their film next to the mouse ---------- */
if(!touch)safe('peek',()=>{const L=$$('[data-peek]');if(!L.length)return;const bx=document.createElement('div');bx.className='peek';bx.setAttribute('aria-hidden','true');document.body.append(bx);let on=null,x=P.x,y=P.y,k=0,r=0;L.forEach(a=>{const i=new Image;i.src=a.dataset.peek;i.alt='';bx.append(i);a.addEventListener('pointerenter',()=>{on=i;$$('img',bx).forEach(q=>q.classList.toggle('on',q==i))});a.addEventListener('pointerleave',()=>{if(on==i)on=null})});
 add(null,{name:'peek',tick(dt){const f=1-Math.exp(-dt*(calm?60:9));x+=(P.x-x)*f;y+=(P.y-y)*f;k+=((on&&!away?1:0)-k)*(1-Math.exp(-dt*12));r+=(clamp(P.vx/260,-7,7)-r)*(1-Math.exp(-dt*8));bx.style.opacity=k<.01?0:1;if(k>.01)bx.style.transform=`translate3d(${x+30}px,${y-bx.offsetHeight*.5}px,0) rotate(${calm?0:r}deg) scale(${(.82+.18*k).toFixed(3)})`;bx.style.clipPath=`inset(${((1-k)*50).toFixed(1)}% 0)`}})});

/* ---------- 5. films lean towards the mouse and hand you a play button ---------- */
if(!touch)safe('films',()=>{const cur=document.createElement('div');cur.id='cur';cur.setAttribute('aria-hidden','true');cur.innerHTML='<b></b><i></i>';const glow=document.createElement('div');glow.id='glow';glow.setAttribute('aria-hidden','true');document.body.append(glow,cur);root.classList.add('fx');
 /* a small sun takes the place of the arrow; if the page ever runs slowly the normal arrow comes back */
 let sun=!calm,late=16,seen=0;const tri=$('i',cur),disc=$('b',cur);if(sun)root.classList.add('sun');let gx=P.x,gy=P.y,gk=0,dk=.18,link=null;
 let over=null,x=P.x,y=P.y,k=0;document.addEventListener('pointerover',e=>{const m=e.pointerType=='mouse';over=m?e.target.closest('button[data-film]'):null;link=m&&!over?e.target.closest('a,button,summary,input,label'):null});
 const T=$$('.film').map(el=>({el,a:0,b:0,big:el.classList.contains('film')}));const vis=new Set;const o=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target)));T.forEach(q=>o.observe(q.el));
 add(null,{name:'films',tick(dt){const open=$('#player').open,here=P.seen&&P.type=='mouse'&&!away&&!open;
  if(sun&&here){late=lerp(late,dt*1000,.04);if(++seen>90&&late>42){sun=false;root.classList.remove('sun')}}
  const f=sun?1:1-Math.exp(-dt*(calm?60:13));x+=(P.x-x)*f;y+=(P.y-y)*f;const show=over&&here;k+=((show?1:0)-k)*(1-Math.exp(-dt*14));dk+=((link?.11:P.down?.13:.18)-dk)*(1-Math.exp(-dt*16));
  const z=sun?lerp(dk,1,k):k;cur.style.opacity=(sun?here:k>.004)?1:0;cur.style.transform=`translate3d(${x}px,${y}px,0)`;disc.style.transform=`scale(${z.toFixed(3)})`;tri.style.transform=`scale(${k.toFixed(3)})`;
  if(sun){const e=1-Math.exp(-dt*11);gx+=(P.x-gx)*e;gy+=(P.y-gy)*e;gk+=((here&&!over?(link?1:.72):0)-gk)*(1-Math.exp(-dt*10));glow.className=link?'ring':'';glow.style.opacity=gk<.01?0:1;glow.style.transform=`translate3d(${gx}px,${gy}px,0) scale(${gk.toFixed(3)})`}else glow.style.opacity=0;
  if(calm)return;for(const q of T){if(!vis.has(q.el))continue;const r=q.el.getBoundingClientRect(),u=(P.x-r.left)/r.width,v=(P.y-r.top)/r.height,i=P.seen&&!away&&u>0&&u<1&&v>0&&v<1&&!q.el.classList.contains('below'),m=q.big?1.5:9,e=1-Math.exp(-dt*9);q.a+=((i?(u-.5)*m:0)-q.a)*e;q.b+=((i?(.5-v)*m:0)-q.b)*e;const on=Math.abs(q.a)+Math.abs(q.b)>.01;q.el.style.transform=on?`perspective(${q.big?1800:900}px) rotateX(${q.b}deg) rotateY(${q.a}deg)${q.big?'':` scale(${1+.02*(i?1:0)})`}`:''}}})});

/* buttons lean towards the mouse */
if(!calm&&!touch)safe('buttons',()=>{const B=$$('.btn').map(el=>({el,x:0,y:0}));const vis=new Set,o=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target)));B.forEach(b=>o.observe(b.el));add(null,{name:'buttons',tick(dt){const k=1-Math.exp(-dt*12);for(const b of B){if(!vis.has(b.el))continue;const r=b.el.getBoundingClientRect(),cx=(r.left+r.right)/2-b.x,cy=(r.top+r.bottom)/2-b.y,dx=P.x-cx,dy=P.y-cy,i=P.seen&&!away&&Math.abs(dx)<r.width/2+26&&Math.abs(dy)<r.height/2+26;b.x+=((i?dx*.2:0)-b.x)*k;b.y+=((i?dy*.28:0)-b.y)*k;b.el.style.transform=Math.abs(b.x)+Math.abs(b.y)>.05?`translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px)`:''}}})});

if(!document.hidden)requestAnimationFrame(tick);else document.addEventListener('visibilitychange',()=>requestAnimationFrame(tick),{once:true});
})();
