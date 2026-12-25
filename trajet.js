/* Bakus · le trajet : trois albums reliés par des artistes qu'ils partagent. On part d'un album aimé, puis deux albums de la pile.
   Un nouveau chaque jour, sauf si on le garde : il reste alors jusqu'à ce que les trois soient écoutés.
   Rien n'est inventé : chaque lien vient des crédits (artistes de l'album, invités d'un son). */
(()=>{
const U=UZI,{ls,esc,nq,names,hash}=U,K='uziTrajet',N=3;
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12.8l4.3 4.3L14.6 8M10.4 15.6l1.6 1.5L21.5 7.5"/></svg>';
const libre=n=>!U.libre||U.libre(n),de=a=>({t:a.title,a:a.artist});
/* qui est sur l'album : les artistes (son = null) et les invités, avec le son */
function monde(a,F){const m=new Map();names(a.artist).forEach(n=>m.set(nq(n),{n,s:null}));(F[a.title]||[]).forEach(([s,g])=>g.forEach(n=>{const k=nq(n);if(!m.has(k))m.set(k,{n,s})}));return m}
function trace(d,jour){
  const {L,Q,F}=d,rg=a=>hash(jour+'|'+a.title+'|'+a.artist),mel=l=>l.map(a=>[rg(a),a]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
  const pile=mel(Q.filter(a=>libre(a.artist)&&!(U.pasLa&&U.pasLa(a)))),par=new Map(),M=new Map(),mo=a=>{let m=M.get(a);if(!m)M.set(a,m=monde(a,F));return m};
  pile.forEach(a=>mo(a).forEach((_,k)=>(par.get(k)||par.set(k,[]).get(k)).push(a)));
  const lus=mel(L.filter(a=>libre(a.artist))),aime=lus.filter(a=>a.rating>=7),dep=[...aime,...lus.filter(a=>!aime.includes(a)),...(lus.length?[]:pile.slice(0,40))];
  /* les suites possibles d'un album. D'abord les meilleures : un invité qui a son propre album dans la pile */
  const suite=(a,pris,ks)=>{const o=[];mo(a).forEach((x,k)=>{if(ks.has(k)||!libre(x.n))return;(par.get(k)||[]).forEach(b=>{if(b===a||names(b.artist).some(n=>pris.has(nq(n))&&nq(n)!==k))return;const y=mo(b).get(k);
      if(!x.s&&!y.s)return;/* le même artiste deux fois de suite, ce n'est pas un voyage */
      if(!y.s&&names(b.artist).some(n=>pris.has(nq(n))))return;o.push({b,k,r:x.s&&!y.s?0:1,l:x.s?`${x.s},|avec ${x.n}`:`${x.n} est sur|${y.s}`,f:x.s&&y.s?`${x.n} y est aussi.`:''})})});
    return o.sort((p,q)=>p.r-q.r||rg(p.b)-rg(q.b))};
  const va=(ch,pris,ks)=>{if(ch.length===N)return ch;for(const s of suite(ch[ch.length-1].b,pris,ks).slice(0,24)){const r=va([...ch.slice(0,-1),{...ch[ch.length-1],l:s.l},{b:s.b,f:s.f,l:''}],new Set([...pris,...names(s.b.artist).map(nq)]),new Set([...ks,s.k]));if(r)return r}return null};
  for(const a of dep){const r=va([{b:a,l:'',f:''}],new Set(names(a.artist).map(nq)),new Set());if(r)return r.map(x=>({...de(x.b),l:x.l,f:x.f}))}
  return null}
U.traceTrajet=trace;
const trouve=(d,x)=>{const p={title:x.t,artist:x.a};return d.L.find(a=>U.same(a,p))||d.Q.find(a=>U.same(a,p))};
/* celui du jour : gardé en mémoire, pour qu'il ne bouge pas quand un album passe de la pile au carnet */
function actuel(d){
  const j=U.dkey(),v=U.mode==='visite',s=v?null:ls.get(K,null),lu=x=>d.L.some(a=>U.same(a,{title:x.t,artist:x.a}));
  if(s&&Array.isArray(s.a)&&s.a.length===N&&s.a.every(x=>trouve(d,x))){
    const fini=s.a.every(lu);if(fini&&!s.fini){s.fini=j;ls.set(K,s)}
    if(s.d===j||(s.g&&(!s.fini||s.fini===j)))return s}
  const a=trace(d,j);if(!a)return null;const n={d:j,a,g:false};if(!v)ls.set(K,n);return n}
const el=()=>document.getElementById('exT');let D=null;
function peint(){
  const S=el();if(!S||!D)return;let s=null;try{s=actuel(D)}catch(e){}
  if(!s){S.hidden=true;return}S.hidden=false;S.dataset.j=U.dkey();
  const A=s.a.map(x=>({...x,o:trouve(D,x)})),lu=a=>D.L.includes(a),un=t=>names(t)[0]||t,reste=A.filter(x=>!lu(x.o)).length;
  const P=[[1.6,19.6],[19.6,37.2],[1.6,56]],R=[-3,3,-2],vis=U.mode==='visite';
  S.innerHTML=`<h2>Le trajet.</h2><p>De <b>${esc(un(A[0].a))}</b> à <b>${esc(un(A[N-1].a))}</b> en ${N} albums. Chaque album mène au suivant par un artiste qu'ils ont en commun.</p>
  <div class="tj"><svg viewBox="0 0 350 600" aria-hidden="true"><path d="M91 24C130 246 242 156 251 200"/><path d="M251 200C242 436 110 326 91 388"/></svg>${A.map((x,i)=>{const ok=lu(x.o),nom=x.o.artist;
    return `<button type="button" class="pl${i}" data-al="${i}" aria-label="Voir ${esc(x.o.title)}, ${esc(nom)}${ok?', écouté':''}"><span class="cv">${U.img(x.o,300,'loading="lazy"')}${ok?`<em class="vuc">${OK}</em>`:''}</span><span class="nm" style="--n:${Math.max(16,nom.length)}">${esc(nom)}</span></button><div class="tx${i}"><b>${esc(x.o.title)}</b><span>${ok?x.o.rating!=null?`Tu lui as mis ${U.fr(x.o.rating)}`:'Écouté':'Dans ta pile'}${x.f?`<br>${esc(x.f)}`:''}</span>${x.l?`<i>${x.l.split('|').map(esc).join('<br>')}</i>`:''}</div>`}).join('')}</div>
  ${vis?'':`<div class="tjb">${reste?`<button type="button" class="b1" data-g aria-pressed="${!!s.g}">${s.g?'Trajet gardé':'Je garde ce trajet'}</button>`:'<b>Trajet bouclé.</b>'}<small>${!reste?'Un nouveau demain.':s.g?'Il reste là jusqu\'à ce que tu l\'aies fini.':'Un nouveau demain, sauf si tu le gardes.'}</small></div>`}`;
  S.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.al!=null)return U.album(A[+b.dataset.al].o);if(b.dataset.g!=null){s.g=!s.g;ls.set(K,s);peint();const g=S.querySelector('[data-g]');g&&g.focus({preventScroll:true})}}}
/* appelé à l'ouverture de Fouille, et quand le carnet change */
U.trajet=()=>U.data.then(d=>{D=d;peint()});
})();
