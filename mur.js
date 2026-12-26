/* UZI · le mur : trois styles, des pochettes de tailles différentes, de plus en plus chargé */
(()=>{
const U=UZI,{esc,ls}=U,$=id=>document.getElementById(id);
const STY=[['colle','Collage'],['bloc','Bloc'],['noyau','Noyau']];
let L=[],Q=[],sty=ls.get('uziWall','colle'),den=0,W=0;
if(!STY.some(s=>s[0]===sty))sty='colle';
const rng=s=>{let x=U.hash(s)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}};
// poids d'une pochette : ta note, ou un tirage stable quand il n'y en a pas
const wt=a=>typeof a.rating==='number'?a.rating/10:.25+(U.hash(a.title)%50)/100;
function set(){const S=[...L].sort((a,b)=>String(a.date).localeCompare(String(b.date)));return den>S.length?[...S,...[...Q].sort((a,b)=>U.hash(a.title)-U.hash(b.title)).slice(0,den-S.length)]:S}

/* 1 · collage : on colle par-dessus, les plus grandes dessous, ça déborde */
function colle(A){
  const n=A.length,H=W*Math.min(2.1,(W<700?1.15:.62)+n/170),fill=1.05+Math.min(1.5,Math.log2(1+n/8)*.42),base=Math.sqrt(W*H*fill/n),P=[],r=rng('mur'+n);
  const S=A.map(a=>({a,w:Math.min(W*.62,base*(.55+wt(a)*.75))})).sort((p,q)=>q.w-p.w);
  S.forEach((p,i)=>{const q=rng(p.a.title);let b=null,bs=-1e9;
    for(let t=0;t<46;t++){const x=r()*(W-p.w*.7)-p.w*.15,y=r()*(H-p.w*.8)-p.w*.1,cx=x+p.w/2,cy=y+p.w/2;let d=1e9;for(const o of P)d=Math.min(d,Math.hypot(cx-o.x-o.w/2,cy-o.y-o.w/2)/((p.w+o.w)/2));
      const s=Math.min(d,1.15)-(P.length?0:Math.hypot(cx-W/2,cy-H*.4)/W);if(s>bs){bs=s;b=[x,y]}}
    P.push({a:p.a,x:b[0],y:b[1],w:p.w,r:(q()-.5)*15,z:i+1,k:''})});
  /* quelques scotchs, pas plus */
  const nb=Math.max(2,Math.round(n*(n<20?.4:n<70?.2:.12)));[...P].sort((x,y)=>U.hash(x.a.title+'k')-U.hash(y.a.title+'k')).slice(0,nb).forEach((p,i)=>p.k=i%2?'scotch b':'scotch');
  return{P,H};
}
/* 2 · bloc : emboîté bord à bord. Les dernières pochettes changent un peu de taille pour que le bas tombe toujours juste */
function bloc(A){
  const n=A.length,mob=W<700,R=[...A].reverse(),C=(mob?[6,8,10,12]:[10,14,18,24])[n<16?0:n<40?1:n<90?2:3],u=W/C;
  const pref=R.map(a=>{const w=wt(a);return w>=.9?4:w>=.65?3:w>=.38?2:n<16?2:1}),S=[],h=Array(C).fill(0);
  /* h : la hauteur déjà remplie de chaque colonne. On pose toujours au point le plus haut, à gauche */
  const trou=()=>{let x=0;for(let i=1;i<C;i++)if(h[i]<h[x])x=i;let l=1;while(x+l<C&&h[x+l]===h[x])l++;return[x,l]};
  const pose=(x,s)=>{const y=h[x];for(let i=x;i<x+s;i++)h[i]+=s;return y},ote=(x,s)=>{for(let i=x;i<x+s;i++)h[i]-=s};
  let fin=null;
  if(!mob&&n<4)return{P:R.map((a,i)=>({a,x:i*W/3,y:0,w:W/3})),H:W/3};
  for(let q=Math.min(n,14);q<=Math.min(n,Math.max(14,C*2))&&!fin;q=q<n?Math.min(n,q+4):n+1){
    S.length=0;h.fill(0);
    for(let k=0;k<n-q;k++){const[x,l]=trou(),s=Math.min(pref[k],l);S.push([x,pose(x,s),s])}
    const base=Math.max(...h);let best=1e9;
    for(let T=Math.max(1,base);T<=base+Math.max(6,C);T++){
      let tours=0,V=[],aire=h.reduce((t,v)=>t+T-v,0);
      const go=(k,cost)=>{if(cost>=best||++tours>6000)return;const m=q-k;if(!m){if(!aire){best=cost;fin=V.map(v=>[...v])}return}
        if(aire<m)return;const[x,l]=trou(),mx=Math.min(l,T-h[x]);if(mx<1)return;const p=pref[n-q+k],o=[];for(let s=1;s<=mx;s++)o.push(s);o.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p)||b-a);
        for(const s of o){if(aire-s*s<m-1)continue;const y=pose(x,s);V.push([x,y,s]);aire-=s*s;go(k+1,cost+(s-p)**2);aire+=s*s;V.pop();ote(x,s)}};
      go(0,0)}
  }
  /* parmi les dernières posées, les mieux notées prennent les plus grandes places */
  if(fin){const d=S.length,q=R.slice(d).sort((a,b)=>wt(b)-wt(a));[...fin.keys()].sort((a,b)=>fin[b][2]-fin[a][2]).forEach((k,i)=>R[d+k]=q[i]);const Z=[...S,...fin];return{P:Z.map(([x,y,s],k)=>({a:R[k],x:x*u,y:y*u,w:s*u})),H:Math.max(...Z.map(([,y,s])=>y+s))*u}}
  /* à défaut : des rangées pleines */
  const c=Math.max(1,Math.round(Math.sqrt(n*(mob?1:2)))),l=Math.ceil(n/c),Z=[];let y=0;for(let r=0,k=0;r<l;r++){const m=Math.floor(n/l)+(r<n%l?1:0),w=W/m;for(let i=0;i<m;i++)Z.push({a:R[k++],x:i*w,y,w});y+=w}
  return{P:Z,H:y};
}
/* 3 · noyau : tes meilleurs au centre, tout s'agglutine autour */
function noyau(A){
  /* plus il y a d'albums, plus ils sont petits : tous doivent tenir */
  const f=Math.min(1,Math.sqrt(38/A.length)),S=A.map(a=>({a,w:(42+Math.pow(wt(a),1.6)*105)*f})).sort((p,q)=>q.w-p.w||U.hash(p.a.title)-U.hash(q.a.title)),P=[],asp=W<700?1.25:.6,C=S[0].w,g=new Map(),cell=(x,y)=>Math.floor(x/C)*9973+Math.floor(y/C);
  /* seules les pochettes voisines peuvent se toucher */
  const libre=(x,y,w)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of g.get(cell(x+a*C,y+b*C))||[])if(x<o.x+o.w-3*f&&x+w>o.x+3*f&&y<o.y+o.w-3*f&&y+w>o.y+3*f)return false;return true};
  let der=0;S.forEach(p=>{const t0=(U.hash(p.a.title)%628)/100;for(let i=A.length>200?Math.floor(der*.75):0;i<40000;i++){const t=t0+i*.21,d=Math.sqrt(i)*4.6*Math.sqrt(f),x=Math.cos(t)*d-p.w/2,y=Math.sin(t)*d*asp-p.w/2;
    if(libre(x,y,p.w)){const o={a:p.a,x,y,w:p.w,r:((U.hash(p.a.artist)%9)-4)*.8},k=cell(x,y);der=Math.max(der,i);P.push(o);g.has(k)?g.get(k).push(o):g.set(k,[o]);break}}});
  const x0=Math.min(...P.map(p=>p.x)),x1=Math.max(...P.map(p=>p.x+p.w)),y0=Math.min(...P.map(p=>p.y)),y1=Math.max(...P.map(p=>p.y+p.w)),k=Math.min((W-20)/(x1-x0),W<700?1.6:2.4),ox=(W-(x1-x0)*k)/2;
  P.forEach((p,i)=>{p.x=(p.x-x0)*k+ox;p.y=(p.y-y0)*k+26;p.w*=k;p.z=P.length-i});return{P,H:(y1-y0)*k+52};
}
function draw(anim){
  const mb=$('mb');W=mb.clientWidth;if(!W)return;const A=set();
  $('wStyle').innerHTML=STY.map(([k,t])=>`<button type="button" data-s="${k}" aria-pressed="${k===sty}">${t}</button>`).join('');
  $('wDen').innerHTML=[0,50,150].filter(d=>!d||(d>L.length&&L.length+Q.length>=d)).map(d=>`<button type="button" data-d="${d}" aria-pressed="${d===den}">${d||`mes ${L.length}`}</button>`).join('');
  $('wDen').parentNode.hidden=!L.length;$('wall').dataset.s=sty;
  if(!A.length){mb.style.height='';mb.innerHTML='<p class="none wrap">Ton mur se remplit dès ta première écoute.</p>';$('mbcount').textContent='';return}
  const {P,H}={colle,bloc,noyau}[sty](A),ms=Math.min(120,3200/P.length);
  mb.style.height=Math.round(H)+'px';mb.classList.toggle('an',!!anim);
  const seq=new Map(A.map((a,i)=>[a,i]));
  mb.innerHTML=P.map((p,i)=>{const st=`left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;width:${(p.w+.4).toFixed(1)}px;height:${((p.h||p.w)+.4).toFixed(1)}px;--r:${(p.r||0).toFixed(1)}deg;z-index:${p.z||1};animation-delay:${Math.round(seq.get(p.a)*ms)}ms`;
    return`<button type="button" class="${p.k||''}" data-n="${seq.get(p.a)}" title="${esc(p.a.title)}" aria-label="${esc(p.a.title)}, ${esc(p.a.artist)}" style="${st}">${U.img(p.a,p.w>200?800:p.w>100?600:p.w>50?300:150,'loading="lazy"')}</button>`}).join('');
  mb.onclick=e=>{const b=e.target.closest('[data-n]');if(b)U.album(A[+b.dataset.n])};
  $('mbcount').textContent=den?`Aperçu : tes ${L.length} écoutes et ${A.length-L.length} albums de ta pile, pour voir le mur se remplir.`:'Plus la note est haute, plus la pochette est grande.';
}
U.data.then(d=>{L=d.L;Q=d.Q;draw();
  $('wStyle').onclick=e=>{const b=e.target.closest('button');if(!b)return;sty=b.dataset.s;ls.set('uziWall',sty);draw(true)};
  $('wDen').onclick=e=>{const b=e.target.closest('button');if(!b)return;den=+b.dataset.d;draw(true)};$('mbrep').onclick=()=>draw(true);
  let t;new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>{if(Math.abs($('mb').clientWidth-W)>2)draw()},150)}).observe($('mb'))});
})();
