/* Bakus · le bac : on feuillette une vingtaine de disques de la pile, rangés par intercalaires, et on sort celui qui parle.
   Le décor est une image 3D vide (bac/fond.webp, et bac/avant.webp pour le rebord qui passe devant) ; les pochettes sont posées dessus en direct, avec la même caméra que celle du rendu. */
(()=>{
const U=UZI,{ls,esc,nq,names,hash}=U,W=390,H=720,S=3.12,R=Math.PI/180;
/* caméra (place, point visé, focale), puis la rangée : profondeur du premier, écart avec le deuxième, écart ensuite, hauteurs, inclinaisons, nombre visible */
const DEC={
 c:{cam:[[0,-11,9.9],[0,1.75,1.78],48],y0:.12,g0:.62,g:.37,z0:.4,z1:.42,l0:3,l1:11,n:14,om:.07}};
/* ---------- la caméra : un point de l'espace vers l'image, en 390 x 720 ---------- */
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cro=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const n=Math.hypot(...a);return a.map(x=>x/n)};
Object.values(DEC).forEach(d=>{const [p,c,f]=d.cam,F=nor(sub(c,p)),X=nor(cro(F,[0,0,1])),Y=cro(X,F),k=f/36*H;d.pj=q=>{const v=sub(q,p),z=dot(v,F);return[W/2+dot(v,X)/z*k,H/2-dot(v,Y)/z*k]}});
/* les quatre coins d'une pochette posée sur son bord du bas, penchée de l degrés vers l'arrière */
const coins=(d,x,y,z,l,h=S,dy=.02)=>{const s=Math.sin(l*R),c=Math.cos(l*R),P=(a,t)=>d.pj([x+a,y+t*s-dy*c,z+t*c+dy*s]);return[P(-S/2,h),P(S/2,h),P(-S/2,0),P(S/2,0)]};
/* le rectangle w x h amené sur quatre coins (haut gauche, haut droit, bas gauche, bas droit) */
function quad(w,h,[a,b,c,d]){
  const dx1=b[0]-d[0],dx2=c[0]-d[0],dx3=a[0]-b[0]+d[0]-c[0],dy1=b[1]-d[1],dy2=c[1]-d[1],dy3=a[1]-b[1]+d[1]-c[1],D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,k=(dx1*dy3-dx3*dy1)/D;
  const m=[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(c[0]-a[0]+k*c[0])/h,(c[1]-a[1]+k*c[1])/h,0,k/h,0,0,1,0,a[0],a[1],0,1];
  return`matrix3d(${m.map(x=>+x.toFixed(7)).join()})`}
/* où est un disque à la place u : 0 devant, 1, 2… derrière ; entre 0 et -1 il bascule vers toi et glisse derrière le bord */
function place(d,u){
  if(u<0){const t=-u;return{y:d.y0-.35*t,z:d.z0-3.5*Math.pow(t,1.45),l:d.l0-24*Math.min(1,t*1.6),o:1}}
  const a=Math.min(1,u);return{y:d.y0+a*d.g0+Math.max(0,u-1)*d.g,z:d.z0+(d.z1-d.z0)*a,l:d.l0+(d.l1-d.l0)*a,o:u>d.n-1?Math.max(0,d.n-u):1}}
/* des disques posés à leur place dans la rangée (0 devant) : pour l'ampoule (scenes.js) */
U.bacPose=l=>l.map(u=>{const d=DEC.c,q=place(d,u);return{t:quad(260,260,coins(d,0,q.y,q.z,q.l)),o:q.o,n:Math.min(.42,d.om+u*.028)}});
/* ---------- ce qu'il y a dans le bac ---------- */
let D=null,no=0;
function remplis(j){
  const an=new Date().getFullYear(),con=new Set(D.L.flatMap(a=>names(a.artist).map(nq))),P=D.Q.filter(a=>a.cover&&(!U.libre||U.libre(a.artist))&&!(U.pasLa&&U.pasLa(a))),h=a=>hash(j+'|'+a.title+a.artist);
  const T=[['moins de 30 min',a=>a.minutes>0&&a.minutes<30],['plus d\'une heure',a=>a.minutes>=60],['sortis en '+an,a=>+a.year===an],['avant 2000',a=>a.year&&a.year<2000],['avant 2015',a=>a.year&&a.year<2015],['tu connais l\'artiste',a=>names(a.artist).some(n=>con.has(nq(n)))],['à découvrir',a=>!names(a.artist).some(n=>con.has(nq(n)))],['autour de 40 min',a=>a.minutes>=35&&a.minutes<=45]];
  const pris=new Set(),art=new Map(),G=[];
  for(const [t,f] of T.map(x=>[hash(j+x[0]),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1])){if(G.length===4)break;const l=[];
    for(const a of P.filter(a=>!pris.has(a)&&f(a)).sort((p,q)=>h(p)-h(q))){if(l.length===5)break;const k=nq(names(a.artist)[0]||'');if((art.get(k)||0)>1)continue;art.set(k,(art.get(k)||0)+1);l.push(a)}
    if(l.length<3)continue;l.forEach(a=>pris.add(a));G.push([t,l])}
  /* petite pile : un seul paquet, sans intercalaire */
  if(G.length<2){const l=[...P].sort((p,q)=>h(p)-h(q)).slice(0,20);return l.length>4?[['',l]]:null}
  return G}
const COU=[['#f3e7b8','#141313'],['#cfe0d2','#141313'],['#f6b9c8','#141313'],['#1d1a19','#f6f3ea']],DXO=[10,86,44,118];
/* ---------- la scène ---------- */
let but=null,p=0,v=0,raf=0,I=[],O=[],N=0;
const el=()=>document.getElementById('exB');
function monte(garde){
  const E=el();if(!E||!D)return;
  if(!garde){const G=remplis(U.dkey()+'|'+no);if(!G||U.mode==='visite'&&!D.Q.length){E.hidden=true;return}
    but=null;I=[];O=[];G.forEach(([t,l],g)=>{if(t)O.push({t,i:I.length,c:COU[g%4],x:DXO[g%4]});l.forEach(a=>I.push({a,t}))});N=I.length;p=0;v=0}
  E.hidden=false;E.dataset.j=U.dkey();E.className='bac';
  E.innerHTML=`<div class="bcs"><img class="bcf" src="bac/fond.webp" alt="" data-ko="1">
    <div class="bcr">${I.map((x,i)=>`<div class="bcd" data-k="${i}">${U.img(x.a,800,'draggable="false"')}<i></i></div>`).join('')}${O.map((o,i)=>`<div class="bco" data-o="${i}" style="--c:${o.c[0]};--e:${o.c[1]}"><b style="left:${o.x}px">${esc(o.t)}</b></div>`).join('')}</div>
    <img class="bcf av" src="bac/avant.webp" alt="" data-ko="1">
    <h2>Le bac.</h2><p class="bcp">${N} disques de ta pile. Glisse pour feuilleter, et sors celui qui te parle.</p>
    <span class="bcg" hidden aria-hidden="true"></span>
    <div class="bci"><small></small><b></b><span></span></div><div class="bcb"><button type="button" class="b1" data-ok>Je sors celui-là</button><button type="button" class="b3" data-no>Autre bac</button></div>
    <div class="bck"><button type="button" data-d="-1">Disque précédent</button><button type="button" data-d="1">Disque suivant</button></div></div>`;
  taille();pose()}
/* l'image fait 390 de large : tout est mis à l'échelle d'un coup */
function taille(){const E=el(),s=E&&E.querySelector('.bcs');if(s)E.style.setProperty('--z',E.clientWidth?Math.min(E.clientWidth,520)/W:1)}
let cou=-1;
function pose(){
  const E=el(),d=DEC.c,r=E.querySelector('.bcr');if(!r||!N)return;const mod=x=>((x%N)+N)%N,K=r.children;
  const dess=(e,u,z)=>{if(u>d.n-.02||u<-.97){if(e.style.display!=='none')e.style.display='none';return}
    const q=place(d,u);e.style.display='';e.style.opacity=q.o;e.style.zIndex=z;e.style.transform=quad(260,260,coins(d,0,q.y,q.z,q.l));return u};
  for(let i=0;i<N;i++){let u=mod(i-p);if(u>N-1)u-=N;const e=K[i];dess(e,u,1000-Math.round(u*20));e.lastElementChild.style.opacity=u<0?Math.min(.3,-u*.5):Math.min(.42,d.om+u*.028)}
  O.forEach((o,k)=>{let u=mod(o.i-.45-p);if(u>N-1)u-=N;const e=K[N+k];dess(e,u<0?u*2.3:u,1000-Math.round(u*20))});
  const c=mod(Math.round(p));if(c!==cou||!E.querySelector('.bci b').textContent){cou=c;const x=I[c],n=E.querySelector('.bci');n.children[0].textContent=x.t||'dans ta pile';n.children[1].textContent=x.a.title;n.children[2].textContent=[x.a.artist,x.a.year,x.a.minutes?x.a.minutes+' min':''].filter(Boolean).join(', ')}}
/* ---------- le mouvement : on glisse, ça file un peu, puis ça s'arrête sur un disque ---------- */
const calme=matchMedia('(prefers-reduced-motion: reduce)');let t0=0;
function anime(t){raf=0;const dt=Math.min(40,t-t0||16);t0=t;const e=but-p;if(Math.abs(e)<.002){p=but;pose();return}p+=e*(1-Math.exp(-dt/85));pose();raf=requestAnimationFrame(anime)}
const vers=x=>{but=x;if(calme.matches){p=x;pose();return}if(!raf){t0=performance.now();raf=requestAnimationFrame(anime)}};
let g=null,tap=null;const PAS=74;
function gestes(){const E=el();
  E.addEventListener('pointerdown',e=>{tap=null;stopDemo();if(!e.target.closest('.bcr,.bcf')||e.button)return;g={x:e.clientX,y:e.clientY,p,t:performance.now(),lx:e.clientX,v:0,on:0,id:e.pointerId}});
  E.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<7)return;if(Math.abs(dy)>Math.abs(dx)){g=null;return}g.on=1;appris();cancelAnimationFrame(raf);raf=0;g.p=p;g.x=e.clientX;try{E.setPointerCapture(e.pointerId)}catch(x){}return}
    const n=performance.now();g.v=g.v*.6+(e.clientX-g.lx)/Math.max(4,n-g.t)*.4;g.lx=e.clientX;g.t=n;p=g.p-dx/PAS;pose()});
  const fin=e=>{if(!g||e.pointerId!==g.id)return;const h=g;g=null;if(!h.on){if(e.type==='pointerup'){/* toucher : le disque de devant ouvre sa fiche, un disque derrière vient devant */
      const c=e.target.closest('.bcr .bcd');if(c)tap=()=>{let u=(((+c.dataset.k-Math.round(p))%N)+N)%N;if(!u)U.album(I[+c.dataset.k].a);else vers(Math.round(p)+u)}}return}
    const f=performance.now()-h.t<80?-h.v*150/PAS:0;vers(Math.round(p+Math.max(-5,Math.min(5,f))))};
  E.addEventListener('pointerup',fin);E.addEventListener('pointercancel',fin);E.addEventListener('dragstart',e=>e.preventDefault());
  E.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();vers(Math.round(but??p)+k)}});
  E.addEventListener('click',e=>{if(tap){const f=tap;tap=null;return f()}const b=e.target.closest('button');if(!b)return;const x=b.dataset;
    if(x.d)vers(Math.round(p)+ +x.d);if(x.no!=null){no++;monte()}
    if(x.ok!=null){if(U.mode==='visite')return U.invite();U.today(I[((Math.round(p)%N)+N)%N].a)}});
  new ResizeObserver(taille).observe(E);
  if('IntersectionObserver'in window)new IntersectionObserver(l=>{const a=vu;vu=l[l.length-1].isIntersecting;if(vu&&!a){montre.n=0;setTimeout(montre,900)}},{threshold:.55}).observe(E)}
let pret=false;
/* montrer le geste : tant qu'on n'a jamais feuilleté, un doigt glisse sur la pochette et le disque de devant bascule un peu avec lui, puis revient */
let demo=0,vu=false;
function montre(){
  const E=el();if(demo||g||raf||ls.get('uziBacG',0)||calme.matches||U.open||!vu)return;const q=E.querySelector('.bcg');if(!q)return;const p0=Math.round(p),D=2600;let t1=0;demo=1;q.hidden=false;
  const f=t=>{if(!demo||!q.isConnected){demo=0;if(q.isConnected)q.hidden=true;return}t1=t1||t;const x=(t-t1)/D,e=a=>a*a*(3-2*a),k=a=>e(Math.max(0,Math.min(1,a)));
    /* le doigt se pose, glisse, tient un instant, relâche */
    const m=k((x-.14)/.38)-k((x-.68)/.26);p=p0+m*.46;pose();const o=Math.min(k(x/.12),1-k((x-.6)/.12));q.style.opacity=o;q.style.transform=`translateX(${46-k((x-.14)/.38)*92}px) scale(${1.25-.25*k(x/.12)})`;
    if(x<1)requestAnimationFrame(f);else{demo=0;p=p0;pose();q.hidden=true;if(++n<3)setTimeout(montre,3800)}};let n=montre.n||0;montre.n=n+1;n=montre.n;requestAnimationFrame(f)}
const stopDemo=()=>{if(demo){demo=0;p=Math.round(p);pose()}};
const appris=()=>{stopDemo();if(!ls.get('uziBacG',0))ls.set('uziBacG',1)};
U.bac=()=>U.data.then(d=>{D=d;const E=el();if(!E)return;if(!pret){pret=true;gestes()}
  /* le carnet a changé : on garde le même bac tant que ses disques sont encore dans la pile */
  monte(!!N&&E.dataset.j===U.dkey()&&I.every(x=>d.Q.includes(x.a)))});
})();
