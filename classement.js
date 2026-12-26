/* Bakus · le classement : le podium, puis une bande par note. Pensé pour des centaines d'albums : la page garde la même longueur.
   Les duels départagent les albums qui ont la même note, tant que ça change le top 10. */
(()=>{
const U=UZI,{ls,esc,img,fr,nq}=U,K='uziRang',cle=a=>nq(a.title)+'|'+nq(a.artist),TOP=10;
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
let A=[],f='t',tout=false;
/* uziRang : pour chaque note, les albums déjà départagés, du préféré au moins aimé. Un album qui change de note sort de lui-même de son ancienne liste */
const lis=()=>{const r=ls.get(K,null);return r&&typeof r==='object'&&!Array.isArray(r)?r:{}};
const rec=(p,q)=>!!q.fav-!!p.fav||String(q.date).localeCompare(String(p.date));
U.rang=L=>{const r=lis(),pos=new Map();L.forEach(a=>{const l=r[a.rating];if(Array.isArray(l)){const i=l.indexOf(cle(a));if(i>=0)pos.set(a,i)}});
  return L.filter(a=>a.rating!=null).sort((p,q)=>q.rating-p.rating||(pos.has(p)?pos.get(p):1e6)-(pos.has(q)?pos.get(q):1e6)||rec(p,q))};
/* ce qui reste à départager : [note, places à remplir dans le top, déjà rangés, pas encore rangés] */
function reste(){
  const r=lis(),G=new Map();A.forEach(a=>{if(a.rating!=null)G.set(+a.rating,[...(G.get(+a.rating)||[]),a])});let deb=0;const o=[];
  for(const n of[...G.keys()].sort((p,q)=>q-p)){if(deb>=TOP)break;const l=G.get(n),m=new Map(l.map(a=>[cle(a),a])),S=(Array.isArray(r[n])?r[n]:[]).filter(k=>m.has(k)),D=l.filter(a=>!S.includes(cle(a))).sort(rec);
    if(l.length>1&&D.length)o.push({n,m,S,D,places:TOP-deb});deb+=l.length}
  return o}
const combien=R=>R.reduce((s,g)=>{let c=0,k=g.S.length;g.D.forEach(()=>{if(k)c+=k>=g.places?1.5:Math.ceil(Math.log2(k+1));k++});return s+c},0);
/* le prochain duel. On glisse le nouvel album à sa place dans la liste déjà rangée, en coupant en deux à chaque fois */
function prochain(){
  const r=lis();for(;;){const g=reste()[0];if(!g)return null;
    if(!g.S.length){r[g.n]=[cle(g.D[0])];ls.set(K,r);continue}
    let c=r._;const u=c&&c.n===g.n&&c.t===g.S.length&&c.lo<c.hi&&g.D.find(a=>cle(a)===c.k);
    if(!u)c={n:g.n,k:cle(g.D[0]),t:g.S.length,lo:0,hi:g.S.length};
    const bord=c.hi===g.S.length&&c.lo===0&&g.S.length>=g.places,mid=bord?g.places-1:(c.lo+c.hi)>>1;
    return{c,g,mid,bord,a:u||g.D[0],b:g.m.get(g.S[mid])}}}
function repond(d,v){ /* v : 1 le nouveau gagne, -1 il perd, 0 égalité */
  const r=lis(),c={...d.c};let i=-1;
  if(!v)i=d.mid+1;else if(v>0)c.hi=d.mid;else if(d.bord)i=d.g.S.length;else c.lo=d.mid+1;
  if(i<0&&c.lo>=c.hi)i=c.lo;
  if(i>=0){const l=[...d.g.S];l.splice(i,0,c.k);r[d.g.n]=l;delete r._}else r._=c;
  ls.set(K,r)}
function duel(){
  const v=U.sheet(`<div class="nt0 duel">${X}<div id="dA"></div><h3>Ton top 10</h3><ol class="dl" id="dL"></ol></div>`,'full'),z=v.querySelector('#dA'),l=v.querySelector('#dL');let d,inv;
  const tete=a=>`<b>${esc(a.title)}</b><small>${esc(a.artist)}</small>`;
  const va=()=>{d=prochain();
    l.innerHTML=U.rang(A).slice(0,TOP).map((a,i)=>`<li><i>${i+1}</i>${img(a,150)}<span>${tete(a)}</span><u>${esc(fr(a.rating))}</u></li>`).join('');
    if(!d){z.innerHTML='<h2 class="hh">C\'est<br>réglé.</h2><p>Ton top 10 est départagé. Les duels reviendront quand un nouvel album aura la même note.</p><button class="b1 w" type="button" data-x>Voir mon classement</button>';return}
    inv=Math.random()<.5;const n=Math.max(1,Math.round(combien(reste())-(d.c.lo||d.c.hi<d.g.S.length?1:0)));
    const c=(a,k)=>`<button type="button" data-v="${k}">${img(a,600)}${tete(a)}</button>`;
    z.innerHTML=`<h2 class="hh">Lequel tu<br>gardes ?</h2><p>Deux albums à ${esc(fr(d.a.rating))}/10. Touche ton préféré.</p><div class="du">${inv?c(d.b,-1)+c(d.a,1):c(d.a,1)+c(d.b,-1)}</div><div class="db"><button class="b3" type="button" data-v="0">Égalité</button><button class="b3" type="button" data-x>Plus tard</button></div><p class="dn">Encore ${n>1?`environ ${n} duels`:'un duel'} pour départager ton top 10.</p>`};
  z.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||!d)return;repond(d,+b.dataset.v);va()});
  v.onclose=()=>dessine();va()}
/* tous les albums d'une note */
function palier(t,L){
  /* « moins de 5 » s'ouvre sur toutes ses notes, de 4,5 à 0 */
  const N=[...new Set(L.map(a=>+a.rating))],al=l=>`${l} album${l>1?'s':''}`,g=l=>`<div class="pg">${l.map(a=>`<button type="button" data-k="${L.indexOf(a)}" aria-label="Ouvrir ${esc(a.title)}, ${esc(a.artist)}">${img(a,300,'loading="lazy"')}<b>${esc(a.title)}</b><small>${esc(a.artist)}</small></button>`).join('')}</div>`;
  const v=U.sheet(`<div class="nt0 pal">${X}<h2 class="hh">${esc(t)}</h2><p class="none">${al(L.length)}${L[0].rating==null?', du plus récent au plus ancien':L.length>1?', du préféré au moins aimé':''}</p>${L.some(a=>a.rating!=null&&a.rating<5)?N.map(n=>{const l=L.filter(a=>+a.rating===n);return`<h3 class="sn"><b>${esc(fr(n))}</b><small>${al(l.length)}</small></h3>${g(l)}`}).join(''):g(L)}</div>`,'paper');
  v.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)U.album(L[+b.dataset.k])})}
function filtres(R){
  const y=new Date().getFullYear(),g={},d={};R.forEach(a=>{if(a.genre)g[a.genre]=(g[a.genre]||0)+1;if(+a.year)d[Math.floor(a.year/10)*10]=(d[Math.floor(a.year/10)*10]||0)+1});
  const o=[['t','Tout',()=>true]],ok=(k,n,t)=>{const c=R.filter(t).length;if(c>2&&c<R.length)o.push([k,n,t])},gros=x=>Object.entries(x).sort((p,q)=>q[1]-p[1]).slice(0,4).map(e=>e[0]);
  ok('y','Écoutés en '+y,a=>String(a.date).startsWith(String(y)));gros(g).forEach(k=>ok('g'+k,k,a=>a.genre===k));
  gros(d).sort((p,q)=>q-p).forEach(k=>ok('d'+k,+k>=2000?'Années '+k:'Années '+String(k).slice(2),a=>Math.floor(a.year/10)*10===+k));return o}
function dessine(){
  const s=document.getElementById('clst');if(!s)return;const T0=U.rang(A),Z=A.filter(a=>a.rating==null).sort(rec),T=[...T0,...Z];
  if(!T0.length&&!Z.length){s.innerHTML='<div class="wrap ch0"><h3 class="ct0">Classement.</h3><p class="cs">Donne une note à tes albums pour voir ton classement ici.</p></div>';return}
  const F=filtres(T0),fi=F.find(x=>x[0]===f)||F[0],R=T0.filter(fi[2]),nn=Z.filter(fi[2]),P=R.slice(0,3),B=[];
  /* une bande par note ; tout ce qui est sous 5 tient dans la dernière */
  R.forEach(a=>{const n=+a.rating,k=n<5?-1:n,b=B.find(x=>x.k===k);b?b.l.push(a):B.push({k,l:[a]})});
  const D=U.mode!=='visite'&&fi[0]==='t'?reste():[],eg=D.length?D[0].m.size:0,vu=tout?B:B.slice(0,6);
  const c=(a,k)=>`<button type="button" class="c${k}" data-a="${T.indexOf(a)}" aria-label="Numéro ${k} : ${esc(a.title)}, ${esc(a.artist)}">${img(a,k===1?600:300)}<span><i>${k}</i><b>${esc(a.title)}</b>${k===1?`<small>${esc(a.artist)}</small>`:''}</span></button>`;
  const nom=k=>k===-2?'Sans note':k<0?'Moins de 5':fr(k)+'/10',bande=(b,i)=>`<div class="ban${b.k===-2?' sno':''}" style="--k:${Math.min(5,i)}"><button type="button" class="bn" data-b="${b.k}" aria-label="${esc(nom(b.k))} : voir les ${b.l.length} albums"><b>${b.k===-2?'Sans<br>note':b.k<0?'&lt;5':esc(fr(b.k))}</b><small>${b.l.length} album${b.l.length>1?'s':''}</small></button><div class="bl">${b.l.slice(0,15).map(a=>`<button type="button" data-a="${T.indexOf(a)}" aria-label="${esc(a.title)}, ${esc(a.artist)}">${img(a,200,'loading="lazy"')}</button>`).join('')}${b.l.length>15?`<button type="button" class="pl9" data-b="${b.k}">Voir<br>les ${b.l.length}</button>`:''}</div></div>`;
  s.innerHTML=`<div class="wrap ch0"><h3 class="ct0">Classement.</h3><p class="cs">${T0.length?`${T0.length} album${T0.length>1?'s':''} noté${T0.length>1?'s':''}`:'Donne une note à tes albums pour voir ton classement ici.'}</p>${F.length>1?`<div class="cf" role="group" aria-label="Filtrer">${F.map(x=>`<button type="button" data-f="${esc(x[0])}" aria-pressed="${x===fi}">${esc(x[1])}</button>`).join('')}</div>`:''}<div class="pod n${P.length}">${P.map((a,i)=>c(a,i+1)).join('')}</div>${D.length?`<button type="button" class="b1 w" data-duel>${eg} albums à ${esc(fr(D[0].n))}/10 : départage-les</button>`:''}</div>
  ${vu.map(bande).join('')}
  ${B.length>vu.length?'<div class="ban fin" style="--k:5"><button type="button" class="b2" data-tout>Voir les notes en dessous</button></div>':''}${nn.length?bande({k:-2,l:nn},5):''}`;
  /* le podium a changé depuis la dernière fois : il reste fermé, et ses pochettes sont cachées plus bas, jusqu'à ce qu'on tire */
  if(U.mode!=='visite'&&fi[0]==='t'&&P.length===3){const k=P.map(cle).join('||'),av=ls.get('uziPod','');if(k!==av){const n=new Set(P.map(a=>String(T.indexOf(a))));
    U.ferm.podium(s,s.querySelector('.pod'),av?'Ton podium a changé.':'Voilà ton podium.',[...s.querySelectorAll('.bl [data-a]')].filter(b=>n.has(b.dataset.a)),()=>ls.set('uziPod',k))}}
  s.onclick=e=>{const q=x=>e.target.closest(x);let b;if(b=q('[data-a]'))return U.album(T[+b.dataset.a]);if(b=q('[data-f]')){const x=q('.cf').scrollLeft;f=b.dataset.f;tout=false;dessine();s.querySelector('.cf').scrollLeft=x;return}
    if(b=q('[data-b]')){const g=[...B,{k:-2,l:nn}].find(x=>x.k===+b.dataset.b);return palier(nom(g.k),g.l)}if(q('[data-duel]'))return duel();if(q('[data-tout]')){tout=true;dessine()}}}
U.classe=L=>{A=L;dessine()};
})();
