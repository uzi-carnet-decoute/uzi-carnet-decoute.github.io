/* Bakus · sous film : la première écoute d'un album de la pile. On fend la tranche du bout du doigt, le disque sort, la bulle démarre.
   Une seule fois par album ; un simple appui l'ouvre aussi. film-1 : le film neuf, film-2 : le même, fendu à droite */
(()=>{
const U=UZI,{esc,img}=U,K='uziFilm',bulle=U.bulle,IM=['film-1.webp?v=2','film-2.webp?v=2','disque.webp?v=1'],cle=a=>U.nq(a.title)+'|'+U.nq(a.artist);
let L=[],pret=null;U.data.then(d=>{L=d.L});
const charge=()=>pret||(pret=Promise.all(IM.map(u=>new Promise((y,n)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(y,y);i.onerror=n;i.src=u}))).catch(e=>{pret=null;throw e}));
const vus=()=>U.live.get(K,null)||[],neuf=a=>{const b=U.live.get('uziBulle',null);return!(b&&U.same(b,a))&&!L.some(x=>U.same(x,a))&&!vus().includes(cle(a))};
addEventListener('load',()=>setTimeout(()=>charge().catch(()=>{}),4000));
/* si les images tardent, on n'attend pas : la musique d'abord */
U.bulle=a=>{if(!neuf(a)||matchMedia('(prefers-reduced-motion:reduce)').matches)return bulle(a);
  let parti=0;const va=f=>{if(!parti){parti=1;f()}};charge().then(()=>va(()=>film(a)),()=>va(()=>bulle(a)));setTimeout(()=>va(()=>bulle(a)),1500)};
function film(a){
  const v=U.sheet(`<div class="flm"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Fends<br>la tranche.</h2>
  <div class="fls"><div class="fld"><img src="${IM[2]}" alt=""><span><i>Face A</i></span></div><div class="flp">${img(a,1000)}<div class="flf"><img class="f1" src="${IM[0]}" alt=""><img class="f2" src="${IM[1]}" alt=""></div></div><u></u></div>
  <div class="flt"><b>${esc(a.title)}</b><p>${esc(a.artist)}</p></div><p class="fla">Descends le doigt le long du bord droit.</p><button type="button" class="lk flo">Ouvrir d'un coup</button></div>`,'full flmv');
  U.palette(a).then(p=>{v.style.setProperty('--h1',p.vdom||p.dom);v.style.setProperty('--h2',p.vacc||p.acc)});
  const q=s=>v.querySelector(s),S=q('.fls'),C=q('.flp');let p=0,y0=null,fini=0,bouge=0;
  const met=x=>{p=Math.max(p,Math.min(1,x));S.style.setProperty('--c',(p*100).toFixed(1)+'%');S.classList.toggle('ent',p>0);if(p>.93)sort()};
  const seul=()=>{if(fini||S.classList.contains('auto'))return;S.classList.add('auto');const t0=performance.now(),d0=p,f=t=>{if(!v.isConnected||fini)return;const e=Math.min(1,(t-t0)/420);met(d0+(1-d0)*e*e*(3-2*e));if(e<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  function sort(){if(fini)return;fini=1;S.style.setProperty('--c','100%');q('h2').innerHTML='Bonne<br>écoute.';v.firstChild.firstChild.classList.add('fin');
    U.live.set(K,[...vus().filter(x=>x!==cle(a)),cle(a)].slice(-300));
    let f=0;const va=()=>{if(f)return;f=1;const la=v.classList.contains('show');if(!la)return;bulle(a);setTimeout(()=>v.close(),320)};setTimeout(va,1750);setTimeout(()=>v.addEventListener('click',e=>{if(!e.target.closest('[data-x]'))va()}),350)}
  /* le doigt : il part de la moitié droite de la pochette et descend. Un appui sans bouger ouvre tout seul */
  S.addEventListener('pointerdown',e=>{if(fini)return;const r=C.getBoundingClientRect();y0=e.clientX>r.left+r.width*.5?{r}:{r,non:1};bouge=e.clientY;try{S.setPointerCapture(e.pointerId)}catch(x){}});
  S.addEventListener('pointermove',e=>{if(!y0||y0.non||fini)return;const h=(e.clientY-y0.r.top)/y0.r.height;if(Math.abs(e.clientY-bouge)>6&&h<=p+.55)met(h)});
  S.addEventListener('pointerup',e=>{if(!y0)return;y0=null;if(Math.abs(e.clientY-bouge)<7||p>.62)seul()});S.addEventListener('pointercancel',()=>{y0=null});
  q('.flo').onclick=seul;
}
})();
