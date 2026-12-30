/* Bakus · l'empreinte : un trait par album, le premier au centre, le dernier au bord. Sa couleur vient de la pochette, son épaisseur de la note.
   Une petite dans « Ma trace », en grand quand on la touche */
(()=>{
const U=UZI,{esc,img,ls}=U,$=id=>document.getElementById(id),K='uziEmp2',MIN=30;
let L=[],CO=U.live.get(K,null)||{},TMP={},tm;
const cle=a=>a.cover||U.nq(a.title);
/* une empreinte par année. Une année de moins de trente albums se joint à la suivante, sauf la dernière */
function annees(){
  const A=L.map((a,i)=>[a,i]).filter(([a])=>/^\d{4}/.test(a.date||'')).sort(([a,i],[b,j])=>String(a.date).localeCompare(String(b.date))||(+a.at||0)-(+b.at||0)||i-j).map(x=>x[0]),G=[];let g=null;
  for(const a of A){const y=a.date.slice(0,4);if(!g||(g.y!==y&&g.l.length>=MIN))G.push(g={y,l:[]});g.y=y;g.l.push(a)}return G}
/* les tours du bord sont plus longs : ils portent plus d'albums */
function tours(n){const m=n<=22?n:Math.min(46,Math.round(22+1.32*Math.sqrt(n-22))),T=m*(m-1)/2+.8*m,o=Array.from({length:m},(_,i)=>Math.max(1,Math.floor(n*(i+.8)/T)));let s=o.reduce((x,y)=>x+y,0);
  while(s>n){let k=0;o.forEach((x,i)=>{if(x>=o[k])k=i});o[k]--;s--}for(let i=m-1;s<n;i=(i+m-1)%m){o[i]++;s++}return o}
/* la forme est tirée du tout premier album : elle ne change plus jamais */
function traits(l,R,c){
  let h=U.hash(U.nq(l[0].title)+l[0].date)>>>0;const al=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296},P=[0,0,0,0].map(()=>al()*6.283);
  const pt=(q,t)=>{const y=Math.sin(t),x=Math.cos(t),k=R*q*(1+.1*Math.sin(2*t+P[0]+q*2.2)+.055*Math.sin(3*t+P[1]-q*3)+.03*Math.sin(5*t+P[2]+q*5));return[c+k*x*.8,c+k*y*1.08-R*.05*(1-q)+Math.max(0,y)**2*R*.1*Math.sin(x*3+P[3])*q]};
  const G=tours(l.length),m=G.length,o=[];let k=0;
  G.forEach((n,i)=>{const q=(i+.8)/m,a0=al()*6.283,tr=n>1?Math.min(.16,Math.max(.035,R/m*1.35/(R*q))):.12+al()*.12;
    for(let j=0;j<n;j++){const a=l[k++],f=a0+6.283*j/n+tr/2,b=a0+6.283*(j+1)/n-tr/2,co=n===1&&m>2?[[f,f+(b-f)*(.56+al()*.1)],[f+(b-f)*(.7+al()*.05),b]]:[[f,b]];
      o.push({a,w:R/m*(a.rating==null?.6:.26+.056*a.rating),s:co.map(([u,v])=>{const N=Math.max(4,Math.ceil((v-u)*20));return Array.from({length:N+1},(_,z)=>pt(q,u+(v-u)*z/N))})})}});
  return o}
const taille=(n,M)=>M*Math.min(1,.2+.8*Math.sqrt(n/22));
const dess=(T,x='')=>T.map((t,i)=>`<path data-i="${i}" d="${t.s.map(p=>'M'+p.map(z=>z[0].toFixed(1)+' '+z[1].toFixed(1)).join('L')).join('')}" stroke="${CO[cle(t.a)]||TMP[cle(t.a)]||'#b84a72'}" stroke-width="${t.w.toFixed(2)}"${x?` style="--k:${(i/T.length).toFixed(3)}"`:''}/>`).join('');
/* la couleur la plus franche de la pochette (la médiane de ses points les plus vifs), gardée ensuite. Jamais trop sombre : elle se perdrait sur le noir */
const teinte=a=>new Promise((y,n)=>{const im=new Image();if(!a.cover)return n();const u=U.thumb(a.cover,200);if(/^https?:/.test(u))im.crossOrigin='anonymous';im.dataset.ko=1;im.onerror=()=>{if(im.src2||u===a.cover)return n();im.src2=1;if(!/^https?:/.test(a.cover))im.removeAttribute('crossorigin');im.src=a.cover};im.onload=()=>{try{
  const N=36,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N).data,P=[];
  for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,M=Math.max(r,g,b),e=M-Math.min(r,g,b),h=!e?0:M===r?((g-b)/e+6)%6:M===g?(b-r)/e+2:(r-g)/e+4;P.push([h*60,M?e/M:0,M])}
  P.sort((p,q)=>q[1]**1.5*q[2]-p[1]**1.5*p[2]);const T=P.slice(0,100),h0=T[0][0],me=k=>T.map(p=>k?p[k]:(p[0]-h0+540)%360).sort((p,q)=>p-q)[50],h=(me(0)+h0+180)%360,s=Math.max(.5,Math.min(.95,me(1))),v=Math.max(.64,me(2));
  const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))};y('#'+[f(5),f(3),f(1)].map(z=>z.toString(16).padStart(2,'0')).join(''))}catch(e){n(e)}};im.src=u});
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
  const va=()=>{sel=1e9;pose(1);couleurs(G[g].l,()=>{if(v.isConnected)Z.querySelectorAll('path').forEach((p,i)=>p.setAttribute('stroke',CO[cle(T[i].a)]||TMP[cle(T[i].a)]||'#b84a72'))})};va();
  /* le trait le plus proche du doigt, même en glissant */
  let bas=0;const vise=e=>{const r=Z.firstChild.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*400;let b=-1,m=900;T.forEach((t,i)=>t.s.forEach(s=>s.forEach(p=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<m){m=d;b=i}})));if(b>=0){Z.classList.add('vu');if(b!==sel||!Z.querySelector('.on'))choisi(b)}else if(e.type==='pointerdown')Z.classList.remove('vu')};
  Z.addEventListener('pointerdown',e=>{bas=1;try{Z.setPointerCapture(e.pointerId)}catch(x){}vise(e)});Z.addEventListener('pointermove',e=>{if(bas)vise(e)});Z.addEventListener('pointerup',()=>{bas=0});Z.addEventListener('pointercancel',()=>{bas=0});
  v.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){g=+b.dataset.g;Z.classList.remove('vu');return va()}if(e.target.closest('.emr'))U.album(T[sel].a)});
}
U.empreinte=grande;U.empFresh=()=>{clearTimeout(tm);tm=setTimeout(petite,60)};
U.data.then(d=>{L=d.L;const g=document.querySelector('#moT');if(!g)return;const b=document.createElement('button');b.type='button';b.id='empB';b.className='empb';b.hidden=true;b.setAttribute('aria-label','Ton empreinte');b.onclick=grande;g.after(b);(window.requestIdleCallback||(f=>setTimeout(f,600)))(petite)});
})();
