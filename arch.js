(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const amLink=a=>a.apple||'https://music.apple.com/fr/search?term='+encodeURIComponent(a.title+' '+a.artist);
const fd=d=>{const p=String(d||'').split('-');return p.length===3?`${+p[2]} ${MO[+p[1]-1]} ${p[0]}`:''};
const sd=d=>{const p=String(d||'').split('-');return p.length===3?`${p[2]}.${p[1]}.${p[0].slice(2)}`:''};
const lum=([r,g,b])=>(.299*r+.587*g+.114*b)/255;
const hex=([r,g,b])=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');

/* palette de la pochette */
const CC=ls.get('spinePal2',{});
function palOf(src){return new Promise(res=>{
  if(!src)return res(null);if(CC[src])return res(CC[src]);
  const im=new Image();if(/^https?:/.test(src))im.crossOrigin='anonymous';im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,32,32);
    const d=x.getImageData(0,0,32,32).data,B={};
    for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],k=(r>>5)+','+(g>>5)+','+(b>>5);(B[k]=B[k]||{n:0,r:0,g:0,b:0});B[k].n++;B[k].r+=r;B[k].g+=g;B[k].b+=b}
    const tot=1024,pal=Object.values(B).filter(v=>v.n>=tot*.004).map(v=>[v.r/v.n,v.g/v.n,v.b/v.n,v.n/tot]).sort((p,q)=>q[3]-p[3]).slice(0,14).map(v=>v.map(n=>+n.toFixed(3)));
    CC[src]=pal;ls.set('spinePal2',CC);res(pal)}catch(e){res(null)}};
  im.onerror=()=>res(null);im.src=src;})}
const sat=([r,g,b])=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx?(mx-mn)/mx:0};
const dist=(p,q)=>{const rm=(p[0]+q[0])/2,dr=p[0]-q[0],dg=p[1]-q[1],db=p[2]-q[2];return Math.sqrt((2+rm/256)*dr*dr+4*dg*dg+(2+(255-rm)/256)*db*db)};
function assign(list){
  const used=[];
  list.forEach((a,k)=>{
    const pal=a.pal&&a.pal.length?a.pal:[[58,58,58,1]];
    const near=[...used.slice(-4)],glob=used;
    let best=null,bs=-1e9;
    for(const p of pal){const dn=near.length?Math.min(...near.map(q=>dist(p,q))):400,dg=glob.length?Math.min(...glob.map(q=>dist(p,q))):400;
      const mx=Math.max(p[0],p[1],p[2]),vivid=sat(p)*(mx/255);const sc=Math.min(dn,320)*1.1+Math.min(dg,260)*.6+vivid*520+Math.sqrt(p[3])*90-(mx<40?220:0)-(sat(p)<.12&&mx>225?80:0);if(sc>bs){bs=sc;best=p}}
    used.push(best);const col=best.slice(0,3);a.col={c:hex(col),t:lum(col)>.58?'#151515':'#f4efe4'};
  });
}

let ALL=[],A=[],open=null;
/* étagère 3D : boîtiers vus de biais, seuls ceux à l'écran sont dans la page */
const S=60,thumb=u=>String(u||'').replace(/\/\d+x\d+bb\.(jpg|png)$/,'/400x400bb.$1');
const loop={one:0,on:false,x:0,v:0,raf:0,moved:false},pool=new Map();
function box(k){const a=ALL[k];
  return `<button class="bx${a.ok?'':' pile'}" data-s="${k}" style="--c:${a.col?a.col.c:'#3a3a3a'};--t:${a.col?a.col.t:'#f4efe4'}" ${a.ok?`aria-label="${esc(a.artist)} — ${esc(a.title)}"`:'tabindex="-1" aria-hidden="true"'}><span class="cb"><span class="fc">${a.cover?`<img src="${esc(thumb(a.cover))}" alt="" loading="lazy" draggable="false">`:''}</span><span class="sd"><span class="tx"><b>${esc(a.title)}</b> ${esc(a.artist)}</span></span></span></button>`}
function shelf(){const rack=$('rack');if(!rack)return;rack.classList.add('d3');rack.innerHTML='<div class="trk" id="trk"></div>';pool.clear();requestAnimationFrame(measure)}
function measure(){const r=$('rack');if(!r||!$('trk')||!r.offsetParent)return;loop.one=ALL.length*S;loop.on=loop.one>r.clientWidth;$('ahint').hidden=!loop.on;if(!loop.on)loop.x=0;apply()}
function apply(){const t=$('trk'),r=$('rack');if(!t||!r)return;const N=ALL.length;if(!N)return;
  if(loop.on)loop.x=((loop.x%loop.one)+loop.one)%loop.one;
  const W=r.clientWidth,off=loop.on?0:(W-N*S)/2,j0=loop.on?Math.floor(loop.x/S)-3:0,j1=loop.on?j0+Math.ceil(W/S)+7:N-1,keep=new Set();
  for(let j=j0;j<=j1;j++){keep.add(j);let el=pool.get(j);const k=((j%N)+N)%N;
    if(!el){t.insertAdjacentHTML('beforeend',box(k));el=t.lastElementChild;pool.set(j,el);if(open===k)el.classList.add('out')}
    const px=j*S-loop.x+off;el.style.transform=`translate3d(${px.toFixed(1)}px,0,0)`;const L=px+S/2<W/2;if(el._L!==L){el._L=L;el.classList.toggle('L',L)}el.style.zIndex=1000-Math.abs(Math.round((j*S-loop.x+off+S/2-W/2)/S))}
  for(const [j,el] of pool)if(!keep.has(j)){el.remove();pool.delete(j)}
  cursor()}
function glide(){cancelAnimationFrame(loop.raf);const step=()=>{loop.v*=.95;loop.x+=loop.v;apply();if(Math.abs(loop.v)>.25)loop.raf=requestAnimationFrame(step)};loop.raf=requestAnimationFrame(step)}
function drag(rack){
  let sx=0,sy=0,lx=0,lt=0,dir=null,down=false;
  rack.addEventListener('pointerdown',e=>{if(!loop.on)return;down=true;dir=null;loop.moved=false;sx=lx=e.clientX;sy=e.clientY;lt=performance.now();loop.v=0;cancelAnimationFrame(loop.raf)});
  rack.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!dir){if(Math.abs(dx)>6||Math.abs(dy)>6){dir=Math.abs(dx)>Math.abs(dy)?'x':'y';if(dir==='x'){loop.moved=true;try{rack.setPointerCapture(e.pointerId)}catch(_){}}}}
    if(dir!=='x')return;const now=performance.now(),d=e.clientX-lx;loop.x-=d;const dt=Math.max(1,now-lt);loop.v=loop.v*.4+(-d/dt*16)*.6;lx=e.clientX;lt=now;apply()});
  const up=()=>{if(!down)return;down=false;if(dir==='x'){if(performance.now()-lt>80)loop.v=0;glide()}};
  rack.addEventListener('pointerup',up);rack.addEventListener('pointercancel',up);
  rack.addEventListener('wheel',e=>{if(!loop.on||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();cancelAnimationFrame(loop.raf);loop.x+=e.deltaX;apply()},{passive:false});
  rack.addEventListener('click',e=>{if(loop.moved){e.stopPropagation();e.preventDefault();loop.moved=false}},true);
}
function pick(btn){
  const k=+btn.dataset.s,a=ALL[k];if(!a||!a.ok)return;
  document.querySelectorAll('.bx.out').forEach(x=>x.classList.remove('out'));
  const af=$('af');
  if(open===k&&af.classList.contains('on')){close();return}
  open=k;document.querySelectorAll(`.bx[data-s="${k}"]`).forEach(x=>x.classList.add('out'));
  const i=A.indexOf(a.ref);
  af.classList.remove('on');void af.offsetWidth;
  af.innerHTML=`<button class="x" id="afx" aria-label="Fermer">×</button>
<div class="cv"><img src="${esc(a.cover)}" alt=""></div>
<div><div class="k">${esc(sd(a.date))} · N° ${String(A.length-i).padStart(3,'0')}</div><h4>${esc(a.artist)}</h4><div class="tt">${esc(a.title)}</div>
<dl><dt>Écouté le</dt><dd>${esc(fd(a.date))}</dd><dt>Note</dt><dd>${typeof a.rating==='number'?`<span class="nt">${a.rating}/10</span>`:'pas notée'}</dd><dt>Son préféré</dt><dd>${a.fav_track?'♥ '+esc(a.fav_track):'—'}</dd></dl></div>
<div class="bts"><button data-i="${i}">Fiche complète</button><a href="${esc(amLink(a))}" target="_blank" rel="noopener">Apple Music</a></div>`;
  af.classList.add('on');$('afx').onclick=close;
  setTimeout(()=>{const r=af.getBoundingClientRect();if(r.bottom>innerHeight-80)scrollBy({top:r.bottom-innerHeight+100,behavior:'smooth'})},380);
}
function close(){$('af').classList.remove('on');document.querySelectorAll('.bx.out').forEach(x=>x.classList.remove('out'));open=null}
let curEl=null,cur=-1;
function cursor(){const r=$('rack');if(!r||!r.offsetParent||!ALL.length)return;const N=ALL.length,W=r.clientWidth,off=loop.on?0:(W-N*S)/2;
  const j=Math.round((loop.x+W/2-off-S/2)/S),k=((j%N)+N)%N;curEl=pool.get(j)||null;if(k===cur)return;cur=k;
  const a=ALL[k];const bt=$('acurb');bt.innerHTML=`<b>${esc(a.artist)}</b> · ${esc(a.title)}${a.ok?'':' · dans la pile'}`;bt.classList.toggle('pl',!a.ok);bt.dataset.s=k}

Promise.all([fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[]),fetch('data/queue.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[])]).then(async([L,P])=>{
  A=L.map((a,k)=>[a,k]).sort((a,b)=>String(b[0].date).localeCompare(String(a[0].date))||b[1]-a[1]).map(x=>x[0]);
  const seen=new Set();ALL=[];
  for(const a of L){const t=a.title.toLowerCase();if(seen.has(t))continue;seen.add(t);ALL.push({...a,ok:true,ref:a})}
  for(const a of P){const t=a.title.toLowerCase();if(seen.has(t))continue;seen.add(t);ALL.push({...a,ok:false})}
  const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  ALL.sort((p,q)=>key(p.artist).localeCompare(key(q.artist),'fr')||(q.year||0)-(p.year||0)||key(p.title).localeCompare(key(q.title),'fr'));
  $('acnt').textContent=`${L.length} écouté${L.length>1?'s':''} · ${P.length} dans la pile`;
  await Promise.all(ALL.map(async a=>{a.pal=await palOf(a.cover)}));assign(ALL);
  shelf();
  const rack=$('rack');drag(rack);
  rack.addEventListener('click',e=>{const b=e.target.closest('.bx');if(b)pick(b)});
  $('acurb').onclick=()=>{const k=+$('acurb').dataset.s;if(ALL[k]&&ALL[k].ok)pick({dataset:{s:k}})};
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(measure,200)});
  new MutationObserver(()=>requestAnimationFrame(measure)).observe(document.querySelector('.view[data-v=carnet]'),{attributes:true,attributeFilter:['class']});
});
})();
