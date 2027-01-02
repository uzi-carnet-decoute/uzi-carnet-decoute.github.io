/* Bakus · la fermeture éclair. Quatre images 3D (le tissu, deux dents, le curseur) et une courbe : le tissu glisse par tranches, les dents suivent le bord.
   Elle sert à découvrir un nouveau podium (classement.js). Plus bas : le mètre ruban de « J'ai … minutes » (home.js). */
(()=>{
const U=UZI,{ls,esc}=U,PXU=72,calme=matchMedia('(prefers-reduced-motion: reduce)');
let IM=null;const images=()=>IM||(IM=Promise.all(['tissu','dentG','dentD','cur'].map(n=>new Promise((ok,ko)=>{const i=new Image();i.dataset.ko=1;i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok([n,i]));i.onerror=ko;i.src='fermeture/'+n+'.webp'}))).then(Object.fromEntries).catch(e=>{IM=null;throw e}));
/* couchée : s va de gauche à droite, le côté ouvert est à gauche du curseur. A : écart le plus grand, L : distance pour l'atteindre */
class Zip{
  constructor(cv,o){this.cv=cv;this.o=o;this.g=cv.getContext('2d');this.s=0;this.I=null;this.H=0}
  /* mesuré une fois, et quand l'écran change : jamais pendant qu'on tire */
  taille(){const c=this.cv,d=Math.min(3,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}this.W=h;this.H=w;if(this.d!==d){this.d=d;this.P=null}return true}
  /* les images sont mises à la bonne taille une seule fois, ombre du curseur comprise */
  prepare(){const{I,d}=this,u=this.o.u,k=u/PXU,n=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const g=c.getContext('2d');g.scale(d,d);g.imageSmoothingQuality='high';return[c,g]};
    const t=I.tissu,m=t.width/2,B=130,b=B*k,ih=t.height*k,bande=x=>{const[c,g]=n(b,ih);g.drawImage(t,x,0,B,t.height,0,0,b,ih);return c},T=u*1.02,dent=i=>{const[c,g]=n(T,T);g.drawImage(i,0,0,T,T);return c},z=u*7.4,[cu,g]=n(z,z);
    g.shadowColor='#0009';g.shadowBlur=9*d;g.shadowOffsetX=2*d;g.shadowOffsetY=4*d;g.drawImage(I.cur,0,0,z,z);
    const om=30,ombre=s=>{const[c,g]=n(om,2),l=g.createLinearGradient(s?om:0,0,s?0:om,0);for(let i=0;i<=10;i++)l.addColorStop(i/10,`rgba(0,0,0,${.72*(1-i/10)**2.2})`);g.fillStyle=l;g.fillRect(0,0,om,2);return c};
    this.P={om,og:ombre(0),od:ombre(1),g:bande(m-B),d:bande(m),b,ih,T,dg:dent(I.dentG),dd:dent(I.dentD),cu,z}}
  ec(d){if(d<=0)return 0;const{A,L}=this.o;return A*(1-Math.cos(Math.min(1.25,d/L)*Math.PI/1.95))}
  dessine(){if(!this.I||!this.H)return;if(!this.P)this.prepare();const{g,d,W,H,s,P}=this,u=this.o.u,c=W/2,y1=s-u*(this.o.nez||.55),e=y=>this.ec(y1-y),fin=Math.max(0,Math.min(H,y1)),pas=1;
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,H,W);g.translate(0,W);g.rotate(-Math.PI/2);
    /* l'ombre du tissu sur ce qu'il y a dedans : des tranches calées sur les pixels, pour ne laisser aucune raie */
    const po=Math.max(1,Math.round(d))/d;for(const sg of[-1,1])for(let y=0;y<fin;y+=po){const o=e(y+po/2);if(o<c+P.om)g.drawImage(sg<0?P.og:P.od,c+sg*o-(sg<0?0:P.om),y,P.om,po)}
    for(const sg of[-1,1]){
      /* le tissu uni, puis la bande cousue : par tranches là où ça s'ouvre, d'un seul morceau là où c'est fermé */
      const im=sg<0?P.g:P.d,D=(a,h,o)=>{let y=a;while(y<a+h-.01){const q=y%P.ih,l=Math.min(a+h-y,P.ih-q);g.drawImage(im,0,q*d,im.width,l*d,c+sg*o+(sg<0?-P.b:0),y,P.b,l);y+=l}},m=P.b-2;
      g.fillStyle='#9e1649';g.beginPath();g.moveTo(c+sg*(W+99),-8);g.lineTo(c+sg*(e(-8)+m),-8);for(let y=-4;y<fin;y+=4)g.lineTo(c+sg*(e(y)+m),y);g.lineTo(c+sg*(e(fin)+m),fin);g.lineTo(c+sg*(e(fin)+m),H+8);g.lineTo(c+sg*(W+99),H+8);g.fill();
      const f=Math.ceil(fin/pas)*pas;for(let y=0;y<f;y+=pas){const o=e(y+pas/2);if(o>c+4)continue;const q=y%P.ih;g.drawImage(im,0,q*d,im.width,Math.min(pas+.5,P.ih-q)*d,c+sg*o+(sg<0?-P.b:0),y,P.b,Math.min(pas+.5,P.ih-q))}
      if(f<H)D(f,H-f,0)}
    const p=u*.28,t=P.T;for(const sg of[-1,1]){const im=sg<0?P.dg:P.dd;for(let y=sg<0?0:p/2;y<H+p;y+=p){const o=e(y);if(o>c+u)continue;if(!o){g.drawImage(im,c-t/2,y-t/2,t,t);continue}g.save();g.translate(c+sg*o,y);g.rotate(Math.atan((e(y+1)-e(y-1))/2)*sg);g.drawImage(im,-t/2,-t/2,t,t);g.restore()}}
    if(s<H+P.z/2)g.drawImage(P.cu,c-P.z/2,s-P.z/2,P.z,P.z)}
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
/* le mouvement. vers : un ressort. suit : colle au doigt en lissant ses petits sauts (l'iPhone compte par points entiers, ça se voit quand on va doucement).
   fin : l'écart sous lequel on s'arrête */
function ressort(lit,pose,fin=.1){let raf=0,but=0,v=0,t0=0,cb=null,doigt=false;
  const part=()=>{if(!raf){t0=performance.now();raf=requestAnimationFrame(pas)}};
  function pas(t){raf=0;const dt=Math.max(.001,Math.min(.033,(t-t0)/1000||.016));t0=t;const s=lit();let n;
    if(doigt){n=s+(but-s)*(1-Math.exp(-dt*30));v=v*.7+(n-s)/dt*.3;if(Math.abs(but-n)<fin*.2){n=but;v=0;return pose(n)}}
    else{v+=((but-s)*150-v*21)*dt;n=s+v*dt;if(Math.abs(but-n)<fin&&Math.abs(v)<fin*12){v=0;pose(but);const f=cb;cb=null;f&&f();return}}
    pose(n);raf=requestAnimationFrame(pas)}
  return{suit(x){doigt=true;cb=null;but=x;part()},vers(x,f,v0){doigt=false;but=x;cb=f||null;if(v0!=null)v=v0;if(calme.matches){v=0;pose(x);const g=cb;cb=null;g&&g();return}part()},stop(){cancelAnimationFrame(raf);raf=0;v=0;cb=null},get actif(){return!!raf}}}
const pres=(el,f)=>{if(!('IntersectionObserver'in window))return f();const o=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){o.disconnect();f()}},{rootMargin:'500px'});o.observe(el)};

/* ---------- j'ai … minutes : un mètre ruban qu'on fait glisser sous deux repères, le même geste que pour tirer un album ---------- */
const MIN=15,MAX=90,PAS=11,BOUT=46,LR=(MAX-MIN)*PAS+2*BOUT,clou=(v,a,b)=>Math.max(a,Math.min(b,v));
/* le ruban est dessiné une fois, ensuite il ne fait que glisser. Son encre prend la couleur de la page */
const RUBAN=()=>{let t='';for(let k=MIN;k<=MAX;k++){const x=BOUT+(k-MIN)*PAS,g=k%5===0;t+=`<path d="M${x} 9v${g?19:10}M${x} 103v${g?-19:-10}" stroke-width="${g?3:1.7}"/>`}
  return`<div class="rbs" style="width:${LR}px"><svg viewBox="0 0 ${LR} 112" width="${LR}" height="112" aria-hidden="true"><path class="rbc" d="M8 5H${LR-8}M8 107H${LR-8}"/><g stroke="currentColor" fill="none">${t}</g></svg><i></i><i></i>${Array.from({length:(MAX-MIN)/5+1},(_,n)=>`<b style="left:${BOUT+n*5*PAS}px">${MIN+n*5}</b>`).join('')}</div>`};
function minutes(el,change){
  if(el.ruban)return;el.ruban=true;
  el.className='rbn';el.removeAttribute('role');el.removeAttribute('aria-label');
  el.innerHTML=`<div class="rbz">${RUBAN()}</div><span class="rbt">fais glisser, selon ton temps</span>`;
  const D=el.querySelector('.rbz'),R=el.querySelector('.rbs'),B=[...R.querySelectorAll('b')];
  /* au repos, il est posé au milieu : 15 comme 90 sont à un geste */
  let m=45,dit=0,m0=0,lu=0,lg=null;
  D.tabIndex=0;D.setAttribute('role','slider');D.setAttribute('aria-label','J\'ai combien de minutes ?');D.setAttribute('aria-valuemin',MIN);D.setAttribute('aria-valuemax',MAX);
  const pose=v=>{m=v;R.style.transform=`translate3d(${(-BOUT-(m-MIN)*PAS).toFixed(2)}px,0,0)`;
    const g=B[Math.round((clou(m,MIN,MAX)-MIN)/5)],p=Math.abs(m-g.textContent)<1.3?g:null;if(p!==lg){lg&&lg.classList.remove('on');p&&p.classList.add('on');lg=p}
    const n=Math.round(clou(m,MIN,MAX));if(n===lu&&(!dit||n===dit))return;lu=n;D.setAttribute('aria-valuenow',n);D.setAttribute('aria-valuetext',n+' minutes');if(dit){if(dit<0)el.classList.add('vu');dit=n;change(n)}};
  const sp=ressort(()=>m,pose,.02),prend=()=>{sp.stop();if(!dit)dit=-1;ls.get('uziRubG',0)||ls.set('uziRubG',1)},
    /* au bout du ruban, ça résiste un peu */
    mou=v=>v<MIN?MIN-Math.min(4,(MIN-v)*.3):v>MAX?MAX+Math.min(4,(v-MAX)*.3):v;
  tire(D,-1,{debut(){prend();m0=m},bouge(dx){sp.suit(mou(m0+dx/PAS))},
    /* lancé, il file et s'arrête sur un multiple de 5. Posé doucement, à la minute près */
    fin(v){const q=m+v*.3/PAS;sp.vers(clou(Math.abs(v)>160?Math.round(q/5)*5:Math.round(m),MIN,MAX),null,v/PAS*.5)},
    touche(e){const r=D.getBoundingClientRect();prend();sp.vers(clou(Math.round((m+(e.clientX-r.left-r.width/2)/PAS)/5)*5,MIN,MAX))}});
  D.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(!d&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();prend();pose(e.key==='Home'?MIN:e.key==='End'?MAX:clou(Math.round(m)+d,MIN,MAX))};
  pose(m);
  /* un petit va-et-vient, tant qu'on ne l'a jamais fait glisser */
  if(ls.get('uziRubG',0)||calme.matches||!('IntersectionObserver'in window))return;
  let n=0;const o=new IntersectionObserver(l=>{if(n>1||dit){o.disconnect();return}if(!l.some(x=>x.isIntersecting))return;n++;setTimeout(()=>{if(!dit)sp.vers(51,()=>{if(!dit)sp.vers(45)})},700)},{threshold:.9});o.observe(D)}

/* ---------- le podium : fermé quand il a changé, on tire vers la gauche et le premier arrive en dernier ---------- */
function podium(s,pod,titre,ouvert){
  const d=document.createElement('div');d.className='fpo';d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label',titre+' Ouvrir pour le découvrir');
  d.innerHTML=`<canvas></canvas><div class="fpt"><b>${esc(titre)}</b><span>tire pour voir</span></div>`;
  pod.classList.add('ferme9');pod.inert=true;s.appendChild(d);
  const z=new Zip(d.querySelector('canvas'),{u:36,A:225,L:430}),T0=62;let x=T0,x0=0,fini=false,fd=0;const txt=d.querySelector('.fpt');
  const pose=v=>{x=Math.max(T0-10,v);if(!z.H)return;z.s=x;z.dessine();txt.style.opacity=Math.max(0,1-(x-T0)/95);const u=Math.max(0,Math.min(1,(x-z.H*.97)/(z.H*.55)));if(u!==fd){fd=u;pod.style.setProperty('--fd',1-u)}pod.style.clipPath=`inset(-20px -40px -20px ${Math.max(-40,z.H-x-18).toFixed(1)}px)`};
  const sp=ressort(()=>x,pose),fin=v=>{if(fini)return;fini=true;d.style.pointerEvents='none';sp.vers(z.H*2.35,()=>{d.remove();pod.classList.remove('ferme9');pod.style.clipPath='';pod.inert=false;},Math.max(v||0,500));ouvert();const a=pod.querySelector('.c1');if(a&&a.animate&&!calme.matches)a.animate([{transform:'none'},{transform:'scale(1.06)'},{transform:'none'}],{duration:480,delay:620,easing:'ease-out'})};
  tire(d,-1,{debut(){sp.stop();x0=x},bouge(dx){if(!fini)sp.suit(Math.max(T0-10,x0+dx))},fin(v){if(fini)return;x>z.H*.5||(v>500&&x>T0+50)?fin(v):sp.vers(T0)},touche(){if(!sp.actif&&!fini)sp.vers(T0+34,()=>{if(!fini)sp.vers(T0)})}});
  d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fin()}};
  const place=()=>{const a=s.getBoundingClientRect(),b=pod.getBoundingClientRect();if(!b.height)return;d.style.top=b.top-a.top-14+'px';d.style.height=b.height+25+'px';if(z.taille()){z.o.A=z.W*.86;z.o.L=z.H*1.1}pose(x)},o=new ResizeObserver(()=>{if(d.isConnected)place();else o.disconnect()});o.observe(pod);o.observe(s);place();
  pres(d,()=>images().then(I=>{z.I=I;d.classList.add('pret');pose(x)}).catch(()=>fin()))}
/* le même ruban, seul, pour l'ampoule (scenes.js) : rend une fonction qui le pose à m minutes */
const dessin=e=>{e.innerHTML=RUBAN();const R=e.firstChild,B=[...R.querySelectorAll('b')];return m=>{R.style.transform=`translate3d(${-BOUT-(m-MIN)*PAS}px,0,0)`;B.forEach(b=>b.classList.toggle('on',Math.abs(m-b.textContent)<1.3))}};
U.ferm={minutes,podium,dessin};
})();
