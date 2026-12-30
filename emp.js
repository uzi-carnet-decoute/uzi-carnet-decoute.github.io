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
/* toujours un bout de doigt : un ovale, un cœur qui tourne et, en bas, deux coins où les lignes se séparent.
   Ce sont les cinq premiers albums qui règlent le cœur, l'inclinaison et les coins ; ensuite chaque album ajoute son petit tremblé à sa ligne. Deux carnets n'ont donc jamais la même */
const gr=a=>{let h=U.hash(U.nq(a.title)+'|'+U.nq(a.artist))>>>0;return()=>{h=(Math.imul(h^h>>>15,2246822519)+1013904223)>>>0;return(h^h>>>13)>>>0}},nb=g=>g()/4294967296;
function traits(l,R,c){
  const D=[0,1,2,3,4].map(i=>gr(l[i]||l[0])),z=D.map(nb),z2=D.map(nb),z3=D.map(nb),al=gr(l[0]),
  sens=z[0]<.5?-1:1,pen=sens*(.10+.80*z[1]),lon=.05+.75*z[2]*z2[2],dx=sens*(.02+.12*z2[1]),dy=-.05-.13*z[3],e1=.55+.3*z[4],e2=Math.PI-.55-.3*z2[4],f1=.05+.1*z3[1],f2=.05+.1*z3[2],p1=z3[3]*6.283,p2=z3[4]*6.283,la=.80+.05*z2[0],
  g=(t,a,s)=>{const d=Math.atan2(Math.sin(t-a),Math.cos(t-a));return Math.exp(-(d*d)/(s*s))},si=v=>v<0?-1:1,
  pt=(q,t,w)=>{const x=Math.cos(t),y=Math.sin(t),k=q*q*(3-2*q)*.5+q*.5,m=4*q*(1-q),
    ox=si(x)*Math.pow(Math.abs(x),.93)*la*(1+.05*y),oy=y>0?.99*Math.pow(y,.86):1.07*y,
    /* le cœur : une boucle allongée, de plus en plus penchée vers le centre */
    a=pen*Math.pow(1-q,.8),u=.76*(1-.30*lon)*x,v=.86*(1+.62*lon)*y,cx=u*Math.cos(a)-v*Math.sin(a),cy=u*Math.sin(a)+v*Math.cos(a),
    r=q*(1+m*(f1*g(t,e1,.34)+f2*g(t,e2,.34)-.07*g(t,1.571,.42))+.012*Math.sin(3*t+p1)+.009*Math.sin(5*t+p2+q*3)+w(t));
    return[c+R*(r*(cx*(1-k)+ox*k)+dx*(1-k)),c+R*(r*(cy*(1-k)+oy*k)+dy*(1-k))]};
  const G=tours(l.length),m=G.length,o=[];let k=0;
  G.forEach((n,i)=>{const q=(i+.8)/m,a0=nb(al)*6.283,tr=n>1?Math.min(.16,Math.max(.035,R/m*1.35/(R*q))):.12+nb(al)*.12;
    for(let j=0;j<n;j++){const a=l[k++],ga=gr(a),h1=nb(ga)*6.283,h2=nb(ga)*6.283,am=.13/m,w=n===1?t=>am*(Math.sin(3*t+h1)+Math.sin(4*t+h2)):()=>0,f=a0+6.283*j/n+tr/2,b=a0+6.283*(j+1)/n-tr/2,co=n===1&&m>2?[[f,f+(b-f)*(.56+nb(al)*.1)],[f+(b-f)*(.7+nb(al)*.05),b]]:[[f,b]];
      o.push({a,w:R/m*.94*(a.rating==null?.6:.26+.056*a.rating),s:co.map(([u,v])=>{const N=Math.max(4,Math.ceil((v-u)*20));return Array.from({length:N+1},(_,z)=>pt(q,u+(v-u)*z/N,w))})})}});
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
