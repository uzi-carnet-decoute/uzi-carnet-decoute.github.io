/* Bakus · la fermeture éclair. Quatre images 3D (le tissu, deux dents, le curseur) et une courbe : le tissu glisse par tranches, les dents suivent le bord.
   Elle sert à deux choses : régler « J'ai … minutes » (home.js) et découvrir un nouveau podium (classement.js). */
(()=>{
const U=UZI,{ls,esc}=U,PXU=72,calme=matchMedia('(prefers-reduced-motion: reduce)');
let IM=null;const images=()=>IM||(IM=Promise.all(['tissu','dentG','dentD','cur'].map(n=>new Promise((ok,ko)=>{const i=new Image();i.dataset.ko=1;i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok([n,i]));i.onerror=ko;i.src='fermeture/'+n+'.webp'}))).then(Object.fromEntries).catch(e=>{IM=null;throw e}));
/* couchée : s va de gauche à droite, le côté ouvert est à gauche du curseur. A : écart le plus grand, L : distance pour l'atteindre */
class Zip{
  constructor(cv,o){this.cv=cv;this.o=o;this.g=cv.getContext('2d');this.s=0;this.I=null}
  taille(){const c=this.cv,d=Math.min(2.5,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}this.d=d;this.W=h;this.H=w;return true}
  ec(d){if(d<=0)return 0;const{A,L}=this.o;return A*(1-Math.cos(Math.min(1.25,d/L)*Math.PI/1.95))}
  dessine(){if(!this.I||!this.taille())return;const{g,d,W,H,I,s}=this,u=this.o.u,c=W/2,y1=s-u*(this.o.nez||.55),e=y=>this.ec(y1-y),pw=I.tissu.width/2,lh=u*pw/PXU,ih=I.tissu.height*lh/pw,pas=2;
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,H,W);g.translate(0,W);g.rotate(-Math.PI/2);
    for(const sg of[-1,1]){g.save();g.beginPath();g.moveTo(c+sg*(W+99),-60);for(let y=-60;y<=Math.min(H+20,y1);y+=6)g.lineTo(c+sg*(e(y)+u*.1),y);g.lineTo(c+sg*(W+99),Math.max(0,y1));g.closePath();g.shadowColor='#000d';g.shadowBlur=22*d;g.fillStyle='#5b0a2a';g.fill();g.restore()}
    for(let y=0;y<H;y+=pas){const o=e(y+pas/2);if(o>c+4)continue;const sy=(y%ih)/ih*I.tissu.height,sh=Math.min((pas+.6)/ih*I.tissu.height,I.tissu.height-sy);g.drawImage(I.tissu,0,sy,pw,sh,c-o-lh,y,lh,pas+.6);g.drawImage(I.tissu,pw,sy,pw,sh,c+o,y,lh,pas+.6)}
    const p=u*.28,t=u*1.02;for(const sg of[-1,1]){const im=sg<0?I.dentG:I.dentD;for(let y=sg<0?0:p/2;y<H+p;y+=p){const o=e(y);if(o>c+u)continue;g.save();g.translate(c+sg*o,y);g.rotate(Math.atan((e(y+1)-e(y-1))/2)*sg);g.drawImage(im,-t/2,-t/2,t,t);g.restore()}}
    const z=u*7.4;if(s<H+z/2){g.save();g.translate(c,s);g.shadowColor='#0009';g.shadowBlur=9*d;g.shadowOffsetX=2*d;g.shadowOffsetY=4*d;g.drawImage(I.cur,-z/2,-z/2,z,z);g.restore()}}
}
/* un doigt qui tire : on ne le prend que s'il part de côté, sinon la page défile. sens : 1 vers la droite, -1 vers la gauche */
function tire(el,sens,{debut,bouge,fin,touche}){
  let g=null;
  el.addEventListener('pointerdown',e=>{if(e.button)return;g={x:e.clientX,y:e.clientY,lx:e.clientX,t:performance.now(),v:0,on:0,id:e.pointerId}});
  el.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.on){if(Math.hypot(dx,dy)<6)return;if(Math.abs(dy)>Math.abs(dx)){g=null;return}g.on=1;g.x=e.clientX;try{el.setPointerCapture(e.pointerId)}catch(x){}debut();return}
    const n=performance.now();g.v=g.v*.6+(e.clientX-g.lx)/Math.max(4,n-g.t)*.4;g.lx=e.clientX;g.t=n;bouge((e.clientX-g.x)*sens)});
  const f=e=>{if(!g||e.pointerId!==g.id)return;const h=g;g=null;if(h.on)fin(h.v*sens*1000);else if(e.type==='pointerup'&&touche)touche(e)};
  el.addEventListener('pointerup',f);el.addEventListener('pointercancel',f);el.addEventListener('dragstart',e=>e.preventDefault())}
/* un ressort vers une position */
function ressort(lit,pose){let raf=0,but=0,v=0,t0=0,cb=null;const pas=t=>{raf=0;const dt=Math.min(.033,(t-t0)/1000||.016);t0=t;const s=lit();v+=((but-s)*150-v*21)*dt;const n=s+v*dt;if(Math.abs(but-n)<.4&&Math.abs(v)<8){v=0;pose(but);const f=cb;cb=null;f&&f();return}pose(n);raf=requestAnimationFrame(pas)};
  return{vers(x,f,v0){but=x;cb=f||null;if(v0!=null)v=v0;if(calme.matches){v=0;pose(x);const g=cb;cb=null;g&&g();return}if(!raf){t0=performance.now();raf=requestAnimationFrame(pas)}},stop(){cancelAnimationFrame(raf);raf=0;v=0;cb=null},get actif(){return!!raf}}}
const pres=(el,f)=>{if(!('IntersectionObserver'in window))return f();const o=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){o.disconnect();f()}},{rootMargin:'500px'});o.observe(el)};

/* ---------- j'ai … minutes : la fermeture est le curseur, la cassette est dedans ---------- */
const MIN=15,MAX=90,R=[20,30,40,50,60,90];
function minutes(el,change){
  if(el.fermeture)return;
  el.className='fmz';el.removeAttribute('role');el.removeAttribute('aria-label');
  el.innerHTML=`<div class="fmi"><div class="fmd"><div class="k7" aria-hidden="true"><u></u><u></u><img src="fermeture/bobine.webp" alt="" data-ko="1"><img src="fermeture/bobine.webp" alt="" data-ko="1"><img class="kc" src="fermeture/cassette.webp" alt="" data-ko="1"><b></b></div></div><canvas></canvas><span class="fmt">tire, selon ton temps</span></div>
  <div class="fmr">${R.map(m=>`<button type="button" tabindex="-1" data-m="${m}" aria-label="${m} minutes">${m}</button>`).join('')}${Array.from({length:16},()=>'<i></i>').join('')}</div>`;
  const D=el.querySelector('.fmi'),c=el.querySelector('canvas'),z=new Zip(c,{u:33,A:215,L:262,nez:.95}),k=el.querySelector('.k7'),[p1,p2]=k.querySelectorAll('u'),[b1,b2]=k.querySelectorAll('img'),nom=k.querySelector('b'),B=[...el.querySelectorAll('.fmr button')],dd=el.querySelector('.fmd');
  let m=MIN,dit=0,s0=0;const X=v=>31+(v-MIN)/(MAX-MIN)*(z.H-101),V=x=>MIN+(x-31)/(z.H-101)*(MAX-MIN);
  Object.assign(D,{tabIndex:0});D.setAttribute('role','slider');D.setAttribute('aria-label','J\'ai combien de minutes ?');D.setAttribute('aria-valuemin',MIN);D.setAttribute('aria-valuemax',MAX);
  const pose=v=>{m=Math.max(MIN-3,Math.min(MAX+3,v));z.taille();if(!z.H)return;z.s=X(m);z.dessine();dd.style.width=z.s+'px';const q=(m-MIN)/(MAX-MIN),r=(m-MIN)*26;
    b1.style.transform=`rotate(${r}deg)`;b2.style.transform=`rotate(${r*1.25+17}deg)`;p1.style.transform=`scale(${1-.5*q})`;p2.style.transform=`scale(${.5+.5*q})`;
    const n=Math.round(Math.max(MIN,Math.min(MAX,m)));D.setAttribute('aria-valuenow',n);D.setAttribute('aria-valuetext',n+' minutes');if(dit){D.classList.add('vu');nom.textContent=n+' min';B.forEach(b=>b.classList.toggle('on',+b.dataset.m<=n));if(n!==dit){dit=n;change(n)}}};
  const sp=ressort(()=>m,pose),prend=()=>{sp.stop();if(!dit)dit=-1;ls.get('uziFermG',0)||ls.set('uziFermG',1)};
  tire(D,1,{debut(){prend();s0=X(m)},bouge(dx){pose(V(s0+dx))},fin(){sp.vers(Math.round(Math.max(MIN,Math.min(MAX,m))))},touche(e){prend();sp.vers(Math.round(Math.max(MIN,Math.min(MAX,V(e.clientX-D.getBoundingClientRect().left)))))}});
  el.querySelector('.fmr').onclick=e=>{const b=e.target.closest('button');if(b){prend();sp.vers(+b.dataset.m)}};
  D.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(!d)return;e.preventDefault();prend();pose(Math.max(MIN,Math.min(MAX,Math.round(m)+d)))};
  const regle=()=>{if(!z.taille())return;B.forEach(b=>b.style.left=X(+b.dataset.m)+'px');el.querySelectorAll('.fmr i').forEach((i,n)=>i.style.left=X(MIN+n*5)+'px');pose(m)};
  new ResizeObserver(regle).observe(D);regle();el.fermeture=true;
  pres(D,()=>images().then(I=>{z.I=I;D.classList.add('pret');regle();
    /* deux petits coups, tant qu'on ne l'a jamais tirée */
    if(ls.get('uziFermG',0)||calme.matches||!('IntersectionObserver'in window))return;let n=0;const o=new IntersectionObserver(l=>{if(!l.some(x=>x.isIntersecting)||n>1||dit)return;n++;setTimeout(()=>{if(!dit)sp.vers(23,()=>{if(!dit)sp.vers(MIN)})},700)},{threshold:.9});o.observe(D)}).catch(()=>{}))}

/* ---------- le podium : fermé quand il a changé, on tire vers la gauche et le premier arrive en dernier ---------- */
function podium(s,pod,titre,caches,ouvert){
  const d=document.createElement('div');d.className='fpo';d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label',titre+' Ouvrir pour le découvrir');
  d.innerHTML=`<canvas></canvas><div class="fpt"><b>${esc(titre)}</b><span>tire pour voir</span></div>`;
  pod.classList.add('ferme9');pod.inert=true;caches.forEach(x=>x.classList.add('cache9'));s.appendChild(d);
  const z=new Zip(d.querySelector('canvas'),{u:36,A:225,L:430}),T0=62;let x=T0,x0=0,fini=false;
  const pose=v=>{x=Math.max(T0-10,v);if(!z.taille())return;z.o.A=z.W*.86;z.o.L=z.H*1.1;z.s=x;z.dessine();d.style.setProperty('--o',Math.max(0,1-(x-T0)/95));const u=Math.max(0,Math.min(1,(x-z.H*.97)/(z.H*.55)));pod.style.setProperty('--fd',1-u);if(u>.25)caches.forEach(y=>y.classList.remove('cache9'))};
  const sp=ressort(()=>x,pose),fin=v=>{if(fini)return;fini=true;d.style.pointerEvents='none';sp.vers(z.H*2.35,()=>{d.remove();pod.classList.remove('ferme9');pod.inert=false;caches.forEach(y=>y.classList.remove('cache9'))},Math.max(v||0,500));ouvert();const a=pod.querySelector('.c1');if(a&&a.animate&&!calme.matches)a.animate([{transform:'none'},{transform:'scale(1.06)'},{transform:'none'}],{duration:480,delay:620,easing:'ease-out'})};
  tire(d,-1,{debut(){sp.stop();x0=x},bouge(dx){if(!fini)pose(x0+dx)},fin(v){if(fini)return;x>z.H*.5||(v>500&&x>T0+50)?fin(v):sp.vers(T0)},touche(){if(!sp.actif&&!fini)sp.vers(T0+34,()=>{if(!fini)sp.vers(T0)})}});
  d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fin()}};
  const place=()=>{const a=s.getBoundingClientRect(),b=pod.getBoundingClientRect();if(!b.height)return;d.style.top=b.top-a.top-14+'px';d.style.height=b.height+25+'px';pose(x)},o=new ResizeObserver(()=>{if(d.isConnected)place();else o.disconnect()});o.observe(pod);o.observe(s);place();
  pres(d,()=>images().then(I=>{z.I=I;d.classList.add('pret');pose(x)}).catch(()=>fin()))}
U.ferm={minutes,podium};
})();
