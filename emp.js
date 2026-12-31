/* Bakus · l'empreinte : un trait par album, le premier au centre, le dernier au bord. Sa couleur vient de la pochette, son épaisseur de la note.
   Une petite dans « Ma trace », en grand quand on la touche */
(()=>{
const U=UZI,{esc,img,ls}=U,$=id=>document.getElementById(id),K='uziEmp2',MIN=30;
let L=[],CO=U.live.get(K,null)||{},TMP={},tm;
const cle=a=>a.cover||U.nq(a.title);
const annees=()=>DOIGT.annees(L),{traits,taille}=DOIGT,co=a=>CO[cle(a)]||TMP[cle(a)]||'#b84a72',dess=(T,an)=>DOIGT.dess(T,co,(i,n)=>` data-i="${i}"${an?` style="--k:${(i/n).toFixed(3)}"`:''}`);
/* les couleurs sont prises une fois sur chaque pochette, puis gardées */
const teinte=a=>DOIGT.teinte(a.cover&&U.thumb(a.cover,200),a.cover);
async function couleurs(l,maj){const M=l.filter(a=>!CO[cle(a)]&&!TMP[cle(a)]);for(let i=0;i<M.length;i+=8){await Promise.all(M.slice(i,i+8).map(a=>teinte(a).then(c=>{CO[cle(a)]=c},()=>U.palette(a).then(p=>{TMP[cle(a)]=p.acc})).catch(()=>{})));maj()}
  if(M.length){const ok=new Set(L.map(cle));CO=Object.fromEntries(Object.entries(CO).filter(([k])=>ok.has(k)));U.live.set(K,CO)}}
/* ---------- la petite ---------- */
function petite(){const b=$('empB');if(!b)return;const G=annees();b.hidden=!G.length;if(!G.length)return;const l=G[G.length-1].l,f=()=>{b.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${dess(traits(l,43,50))}</svg>`};f();couleurs(l,f)}
/* ---------- la grande ---------- */
function grande(){
  const G=annees();if(!G.length)return;let g=G.length-1,T=[],sel=0;const vis=U.mode==='visite';
  const v=U.sheet(`<div class="emp"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>${vis?'Une':'Ton'} empreinte.</h2><p class="ems"></p><div class="emz"></div><button type="button" class="ln emr"></button>${G.length>1?`<div class="emy">${G.map((x,i)=>`<button type="button" data-g="${i}">${esc(x.y)}</button>`).join('')}</div>`:''}<p class="emh">Chaque trait prend la couleur de la pochette. Plus la note est haute, plus il est épais.</p></div>`,'full empv');
  const q=s=>v.querySelector(s),Z=q('.emz');
  const choisi=i=>{sel=i;const a=T[i].a;Z.querySelectorAll('path').forEach((p,k)=>p.classList.toggle('on',k===i));q('.emr').innerHTML=`${img(a,200)}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}, ${U.fdate(a.date)}</small></span>`};
  const pose=an=>{const l=G[g].l,n=l.length;T=traits(l,taille(n,180),200);q('.ems').textContent=`${n} album${n>1?'s':''}, ${n} trait${n>1?'s':''}. ${n>1?'Le premier est au centre, le dernier au bord.':'Le premier d\'une longue série.'}`;Z.innerHTML=`<svg viewBox="0 0 400 400" role="img" aria-label="Empreinte de ${n} album${n>1?'s':''}">${dess(T,an)}</svg>`;Z.classList.toggle('an',!!an);v.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===g));choisi(Math.min(sel,n-1))};
  const va=()=>{sel=1e9;pose(1);couleurs(G[g].l,()=>{if(v.isConnected)Z.querySelectorAll('path').forEach((p,i)=>p.setAttribute('stroke',co(T[i].a)))})};va();
  /* le trait le plus proche du doigt, même en glissant */
  let bas=0;const vise=e=>{const r=Z.firstChild.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*400;let b=-1,m=900;T.forEach((t,i)=>t.s.forEach(s=>s.forEach(p=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<m){m=d;b=i}})));if(b>=0){Z.classList.add('vu');if(b!==sel||!Z.querySelector('.on'))choisi(b)}else if(e.type==='pointerdown')Z.classList.remove('vu')};
  Z.addEventListener('pointerdown',e=>{bas=1;try{Z.setPointerCapture(e.pointerId)}catch(x){}vise(e)});Z.addEventListener('pointermove',e=>{if(bas)vise(e)});Z.addEventListener('pointerup',()=>{bas=0});Z.addEventListener('pointercancel',()=>{bas=0});
  v.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){g=+b.dataset.g;Z.classList.remove('vu');return va()}if(e.target.closest('.emr'))U.album(T[sel].a)});
}
/* ---------- le secret : le doigt reste posé sur le logo de l'accueil, l'empreinte apparaît dessous, à l'encre claire. On lâche, elle s'en va ---------- */
function secret(){
  const h=document.querySelector('.hero0 .uzi');if(!h)return;let t=0,e0=null,s=null;
  const fin=()=>{clearTimeout(t);e0=null;if(s){const x=s;s=null;x.classList.remove('la');setTimeout(()=>x.remove(),500)}};
  h.addEventListener('pointerdown',e=>{if(e.button)return;fin();e0=e;try{h.setPointerCapture(e.pointerId)}catch(x){}t=setTimeout(()=>{const d=DOIGT.encre(L);if(!d||!e0)return;s=document.createElement('div');s.className='secr';s.setAttribute('aria-hidden','true');s.innerHTML=d;s.style.left=Math.max(120,Math.min(innerWidth-120,e.clientX))+'px';s.style.top=e.clientY+'px';document.body.append(s);void s.offsetWidth;s.classList.add('la')},420)});
  h.addEventListener('pointermove',e=>{if(e0&&!s&&Math.hypot(e.clientX-e0.clientX,e.clientY-e0.clientY)>12)fin()});
  for(const k of['pointerup','pointercancel'])h.addEventListener(k,fin);h.addEventListener('contextmenu',e=>e.preventDefault())}
U.empreinte=grande;U.empCo={co,couleurs:(l,f)=>couleurs(l,f)};U.empFresh=()=>{clearTimeout(tm);tm=setTimeout(petite,60)};
U.data.then(d=>{L=d.L;secret();const g=document.querySelector('#moT');if(!g)return;const b=document.createElement('button');b.type='button';b.id='empB';b.className='empb';b.hidden=true;b.setAttribute('aria-label','Ton empreinte');b.onclick=grande;g.after(b);(window.requestIdleCallback||(f=>setTimeout(f,600)))(petite)});
})();
