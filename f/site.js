/* Builds the page from projects.js, and runs the films. */
(()=>{
'use strict';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const S=window.SITE||{},all=(window.PROJECTS||[]).filter(p=>!p.hide);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const id=p=>p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const plays=p=>p.film||p.youtube;

/* ---- projects ---- */
const frame=p=>`<div class="film">${p.loop?`<video data-src="${esc(p.loop)}" poster="${esc(p.poster)}" muted loop playsinline preload="none" aria-label="Clips from ${esc(p.name)}"></video>`:`<img src="${esc(p.poster)}" alt="Still from ${esc(p.name)}" loading="lazy">`}${plays(p)?`<button type="button" data-film data-play="${id(p)}" aria-label="Play ${esc(p.name)}"><i aria-hidden="true"></i></button>`:''}</div>`;
const line=p=>p.skim&&p.wave?`<div class="skim" data-id="${id(p)}"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="100" value="0" step="any" aria-label="Skim through ${esc(p.name)}"><b></b></div>`:'';
const info=p=>`<p class="meta">${esc([p.type,p.length].filter(Boolean).join(', '))}</p>`,by=p=>p.credit?`<small>${esc(p.credit).replace('Lee Rosevere','<a href="https://freemusicarchive.org/music/lee-rosevere" target="_blank" rel="noopener">Lee Rosevere</a>').replace('CC BY 4.0','<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>')}</small>`:'';
const big=p=>`<article class="job" id="${id(p)}" data-type="${esc(p.type)}">${frame(p)}${line(p)}
 <div class="say"><div><h2>${esc(p.name)}</h2>${info(p)}</div><div><p class="lead">${esc(p.about)}</p>${by(p)}</div></div>
 ${p.compare?`<div class="then"><div><h3>${esc(p.compare.title)}</h3><p>${esc(p.compare.text)}</p></div><div><div class="cmp" data-video="${esc(p.compare.video)}" data-still="${esc(p.compare.still)}"><canvas width="1120" height="630" role="img" aria-label="${esc(p.compare.left)} and ${esc(p.compare.right)} side by side"></canvas><input type="range" min="0" max="100" value="50" step="any" aria-label="Compare ${esc(p.compare.left)} and ${esc(p.compare.right)}"><i></i></div><div class="ends"><span>${esc(p.compare.left)}</span><span>${esc(p.compare.right)}</span></div></div></div>`:''}</article>`;
const less=p=>`<article class="card" id="${id(p)}" data-type="${esc(p.type)}">${frame(p)}${line(p)}<h3>${esc(p.name)}</h3>${info(p)}<p>${esc(p.about)}</p>${by(p)}</article>`;
let out='',row=[];const flush=()=>{if(row.length){out+=`<div class="cards">${row.map(less).join('')}</div>`;row=[]}};
let g;all.forEach(p=>{if(p.group&&p.group!=g){flush();g=p.group;out+=`<h2 class="group">${esc((window.GROUPS||{})[g]||g)}</h2>`}if(p.big){flush();out+=big(p)}else row.push(p)});flush();
$('#films').innerHTML=out;
/* a list of titles appears by itself once there are more than twelve projects, with types to filter by */
const types=[...new Set(all.map(p=>p.type).filter(Boolean))];
if(all.length>12){const box=$('#list');box.hidden=false;box.innerHTML=(all.length>4&&types.length>1?`<div class="types" role="group" aria-label="Show">${['All',...types].map((t,i)=>`<button type="button" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>`:'')+`<ul>${all.map(p=>`<li data-type="${esc(p.type)}"><a href="#${id(p)}" data-peek="${esc(p.poster)}"><span>${esc(p.name)}</span><small>${esc(p.type)}</small><small>${esc(p.length)}</small></a></li>`).join('')}</ul>`;
 $$('.types button',box).forEach(b=>b.onclick=()=>{$$('.types button',box).forEach(x=>x.setAttribute('aria-pressed',x==b));const t=b.textContent;$$('[data-type]').forEach(e=>e.hidden=t!='All'&&e.dataset.type!=t)})}

/* ---- links ---- */
if(S.email)$$('[data-mail]').forEach(a=>{a.href='mailto:'+S.email;if(a.dataset.mail=='show')a.textContent=S.email});else{$$('[data-mail],#copy').forEach(a=>a.hidden=true);$$('[data-links] a[href="#contact"]').forEach(a=>a.textContent='Contact me')}
const more=[['LinkedIn',S.linkedin],['Behance',S.behance],['Resume',S.resume]].filter(x=>x[1]);
$$('[data-links]').forEach(e=>e.insertAdjacentHTML('beforeend',more.map(([n,u])=>`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')));
const first=all.find(plays);$$('[data-first]').forEach(a=>{if(!first)return a.remove();a.dataset.play=id(first);a.href=first.film||'#'+id(first);a.textContent=first.type=='Showreel'?'Watch my showreel':`Watch “${first.name}”`});

/* ---- silent clips play only while they are on screen ---- */
const seen=new IntersectionObserver(es=>{for(const{target:v,isIntersecting:i}of es){v.onview=i;if(i&&!v.hold){if(!v.getAttribute('src'))v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}},{rootMargin:'10% 0px'});
const loops=$$('video[data-src]');if(!calm)loops.forEach(v=>seen.observe(v));

/* ---- player ---- */
const box=$('#player'),hold=$('div',box);
const open=(key,at=0)=>{const p=all.find(q=>id(q)==key);if(!p)return;
 if(!box.showModal){location.href=p.film||'https://youtu.be/'+p.youtube;return}
 loops.forEach(v=>v.pause());$$('.skim video').forEach(v=>v.pause());box.setAttribute('aria-label',p.name);
 if(p.film){const v=document.createElement('video');v.controls=v.playsInline=true;v.src=p.film;box.classList.remove('tall');v.addEventListener('loadedmetadata',()=>box.classList.toggle('tall',v.videoHeight>v.videoWidth),{once:true});if(at>.5)v.addEventListener('loadedmetadata',()=>v.currentTime=at,{once:true});hold.replaceChildren(v);box.showModal();v.play().catch(()=>{})}
 else{const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.youtube)}?autoplay=1&rel=0&start=${Math.floor(at)}`;f.allow='autoplay; fullscreen; picture-in-picture';f.title=p.name;const y=document.createElement('a');y.href='https://youtu.be/'+p.youtube;y.target='_blank';y.rel='noopener';y.className='yt';y.textContent='Open on YouTube';hold.replaceChildren(f,y);box.showModal()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b){e.preventDefault();open(b.dataset.play)}});
$('button',box).onclick=()=>box.close();box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('close',()=>{hold.replaceChildren();if(!calm)loops.forEach(v=>v.onview&&!v.hold&&v.play().catch(()=>{}))});

/* ---- skim: move along the film's own sound wave to see any moment ---- */
$$('.skim').forEach(el=>{const p=all.find(q=>id(q)==el.dataset.id),fr=el.previousElementSibling,base=$('video',fr),cv=$('canvas',el),c=cv.getContext('2d'),inp=$('input',el),lab=$('b',el);let v,w,h,d,n,E=[],aim=-1,pos=0,run=0,off=0,T=60;
 const size=()=>{w=cv.clientWidth;h=cv.clientHeight;d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d;n=Math.max(30,Math.floor(w/(w<700?5:7)));E=new Float32Array(n);draw()};
 const bar=(x,y,W,H)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,W,H,W/2);else c.rect(x,y,W,H);c.fill()};
 function draw(){c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);const bw=w/n,px=pos*w;c.fillStyle='#16221b';for(let i=0;i<n;i++){const x=(i+.5)*bw,k=p.wave[Math.min(p.wave.length-1,Math.floor(i/n*p.wave.length))]/99,H=Math.min(h,Math.max(2,(.10+.52*k+.40*E[i])*h));c.globalAlpha=aim>=0&&x<=px?1:.34;bar(x-bw*.26,(h-H)/2,bw*.52,H)}if(aim>=0){c.globalAlpha=1;bar(px-1.5,0,3,h)}}
 const step=()=>{let live=aim>=0;pos+=((aim>=0?aim:pos)-pos)*.28;const px=pos*w;for(let i=0;i<n;i++){const x=(i+.5)*w/n,t=aim>=0?Math.exp(-(((x-px)/(w<700?20:34))**2)):0;E[i]+=(t-E[i])*.2;if(E[i]>.004)live=true}
  if(aim>=0&&v&&!v.seeking&&v.readyState>0&&Math.abs(v.currentTime-aim*T)>.03)v.currentTime=aim*T;draw();if(live)requestAnimationFrame(step);else run=0};
 const go=u=>{aim=Math.max(0,Math.min(.999,u));clearTimeout(off);if(!v){v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.src=p.skim;v.className='over';v.onloadedmetadata=()=>T=v.duration;v.onseeked=()=>{if(aim>=0)fr.classList.add('skimming')};fr.append(v)}if(base){base.hold=true;base.pause()}if(v.readyState>1)fr.classList.add('skimming');lab.textContent=Math.floor(aim*T/60)+':'+String(Math.floor(aim*T%60)).padStart(2,'0');el.classList.add('on');if(!run){run=1;requestAnimationFrame(step)}};
 const end=()=>{off=setTimeout(()=>{aim=-1;lab.textContent='';el.classList.remove('on');fr.classList.remove('skimming');if(base){base.hold=false;if(base.onview&&!calm&&!box.open)base.play().catch(()=>{})}},touch?1400:350)};
 inp.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){const r=cv.getBoundingClientRect();go((e.clientX-r.left)/r.width)}});inp.addEventListener('input',()=>go(inp.value/100));
 inp.addEventListener('pointerleave',e=>e.pointerType=='mouse'&&end());inp.addEventListener('change',()=>touch&&end());inp.addEventListener('blur',end);inp.addEventListener('click',e=>{if(!touch&&aim>=0&&e.detail)open(id(p),aim*T)});
 new ResizeObserver(size).observe(cv);size()});

/* ---- first version and final: one file, so they stay in step ---- */
$$('.cmp').forEach(cmp=>{const cv=$('canvas',cmp),cx=cv.getContext('2d'),rng=$('input',cmp),cv2=document.createElement('video'),still=new Image;cv2.muted=cv2.loop=cv2.playsInline=true;let on=false,aim=50,cur=50;
 const draw=(s,w,h)=>{const x=rng.value/100,c=Math.round(1120*x);cx.drawImage(s,0,h/2,w,h/2,0,0,1120,630);if(c>0)cx.drawImage(s,0,0,w*x,h/2,0,0,c,630);cmp.style.setProperty('--x',rng.value+'%')},paint=()=>cv2.readyState>1&&!calm?draw(cv2,cv2.videoWidth,cv2.videoHeight):still.complete&&still.naturalWidth&&draw(still,still.width,still.height);
 still.onload=paint;still.src=cmp.dataset.still;rng.addEventListener('input',()=>{aim=cur=+rng.value;paint()});cmp.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&!e.buttons&&!calm){const r=cmp.getBoundingClientRect();aim=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))}});
 const loop=()=>{if(on){if(Math.abs(aim-cur)>.05){cur+=(aim-cur)*.2;rng.value=cur}paint();requestAnimationFrame(loop)}};if(!calm)new IntersectionObserver(([e])=>{if(e.isIntersecting==on)return;on=e.isIntersecting;if(on){if(!cv2.src)cv2.src=cmp.dataset.video;cv2.play().catch(()=>{});loop()}else cv2.pause()},{rootMargin:'10% 0px'}).observe(cmp)});

/* ---- your name always fills the width ---- */
const h1=$('#name'),fit=()=>{const w=h1.parentElement.clientWidth-2*parseFloat(getComputedStyle(h1.parentElement).paddingLeft),two=innerWidth/innerHeight<.92||innerWidth<560;h1.classList.toggle('two',two);h1.style.fontSize='100px';const r=Math.max(...$$('span',h1).map(s=>s.offsetWidth)),sp=$$('span',h1),full=two?r:sp[0].offsetWidth+sp[1].offsetWidth+21;let f=100*w/full*1.002;const cap=innerHeight*(two?.27:.36);h1.style.fontSize=Math.min(f,cap)+'px';h1.dispatchEvent(new Event('fit'))};
let W0=innerWidth;addEventListener('resize',()=>{if(innerWidth!=W0||!touch){W0=innerWidth;fit()}});addEventListener('orientationchange',()=>setTimeout(fit,250));fit();document.fonts.load('570 100px Archivo','Mradul Chauhan').then(fit,()=>{});document.fonts.ready.then(fit);addEventListener('load',fit);

/* ---- small bar comes back when you scroll up ---- */
const mini=$('.mini');let ly=scrollY,acc=0;const bar=()=>{const y=scrollY,dy=y-ly;ly=y;acc=Math.sign(dy)==Math.sign(acc)?acc+dy:dy;const past=y>innerHeight*.8,show=past&&(acc<-30||(mini.classList.contains('up')&&acc<60));if(show!=mini.classList.contains('up')){mini.classList.toggle('up',show);mini.inert=!show}};addEventListener('scroll',bar,{passive:true});mini.inert=true;

const cp=$('#copy');cp.onclick=async()=>{const m=$('.mail');try{await navigator.clipboard.writeText(S.email);cp.textContent='Copied'}catch{getSelection().selectAllChildren(m);cp.textContent='Selected, now copy it'}setTimeout(()=>cp.textContent='Copy email',2600)};
})();
