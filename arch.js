(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const fd=d=>{const p=String(d||'').split('-');return p.length===3?`${+p[2]} ${MO[+p[1]-1]} ${p[0]}`:''};
const sd=d=>{const p=String(d||'').split('-');return p.length===3?`${p[2]}.${p[1]}.${p[0].slice(2)}`:''};
const lum=([r,g,b])=>(.299*r+.587*g+.114*b)/255;
const hex=([r,g,b])=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');

/* les couleurs qui se voient vraiment sur la pochette : [r,g,b,part de la surface]. On regroupe les teintes voisines, et chaque groupe
   est représenté par sa nuance la plus présente, jamais par une moyenne qui n'existerait nulle part sur l'image */
const CC=ls.get('spinePal3',{});try{localStorage.removeItem('spinePal2')}catch(e){}
const lab=([r,g,b])=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},R=f(r),G=f(g),B=f(b),l=Math.cbrt(.4122*R+.5363*G+.0815*B),m=Math.cbrt(.2119*R+.6807*G+.1074*B),s=Math.cbrt(.0883*R+.2817*G+.63*B);
  return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
const ecart=(p,q)=>Math.hypot((p[0]-q[0])*.8,(p[1]-q[1])*1.7,(p[2]-q[2])*1.7),vif=p=>Math.hypot(p[1],p[2]);
function nuances(d){const B=new Map(),tot=d.length/4;
  for(let i=0;i<d.length;i+=4){const k=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3,b=B.get(k)||[0,0,0,0];b[0]+=d[i];b[1]+=d[i+1];b[2]+=d[i+2];b[3]++;B.set(k,b)}
  const F=[...B.values()].map(b=>{const c=[b[0]/b[3],b[1]/b[3],b[2]/b[3]];return{c,l:lab(c),n:b[3]}}).sort((p,q)=>q.n-p.n),G=[];
  for(const f of F){let g=null,m=.085;for(const x of G){const e=ecart(x.l,f.l);if(e<m){m=e;g=x}}g?g.n+=f.n:G.push({...f})}
  const P=G.map(g=>[...g.c.map(Math.round),+(g.n/tot).toFixed(3),vif(g.l)]).sort((p,q)=>q[3]-p[3]),ok=P.filter(p=>p[3]>=(p[4]>.13?.006:p[4]>.08?.012:.03));
  return(ok.length?ok:P.slice(0,1)).slice(0,10).map(p=>p.slice(0,4))}
function palOf(src){return new Promise(res=>{
  if(!src)return res(null);if(CC[src])return res(CC[src]);
  const va=(u,sec)=>{const im=new Image();if(/^https?:/.test(u))im.crossOrigin='anonymous';im.dataset.ko=1;im.onerror=()=>sec?va(sec):res(null);
    im.onload=()=>{try{const n=80,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,n,n);res(CC[src]=nuances(x.getImageData(0,0,n,n).data))}catch(e){res(null)}};im.src=u},t=UZI.thumb(src,200);
  va(t,t!==src&&/^covers/.test(src)?src:'')})}
/* chaque dos prend, parmi les couleurs de sa pochette, celle qui tranche le plus avec ses voisins (l'étagère boucle), puis avec tout le rayon.
   On repasse plusieurs fois : un choix peut s'améliorer quand les suivants sont connus */
const VOIS=[1,.62,.4,.26,.18,.12,.08];
function assign(list){
  const N=list.length;if(!N)return;
  const O=list.map(a=>{const pal=a.pal&&a.pal.length?a.pal:[0,1].map(k=>{const h=hash(a.title+k);return[h%170+40,(h>>>8)%130+30,(h>>>16)%150+30,.5]});
    return pal.map(p=>{const l=lab(p),v=vif(l);return{c:p.slice(0,3),l,f:Math.min(v,.17)*2.6+Math.sqrt(p[3])*.5-(l[0]<.24?.42:0)-(l[0]>.9&&v<.035?.3:0)}})}),
    S=O.map(o=>o.reduce((m,x)=>x.f>m.f?x:m,o[0]));
  const note=(i,p)=>{let s=p.f;for(let d=1;d<=VOIS.length&&d*2<=N;d++)for(const j of[(i+d)%N,(i-d+N)%N])s+=VOIS[d-1]*Math.min(ecart(p.l,S[j].l),.42);
    let m=.3;for(let d=1;d<=30&&d*2<=N;d++)m=Math.min(m,ecart(p.l,S[(i+d)%N].l),ecart(p.l,S[(i-d+N)%N].l));return s+m*1.2};
  for(let t=0;t<6;t++){let ch=0;for(let i=0;i<N;i++){if(O[i].length<2)continue;let b=S[i],bs=note(i,b);for(const p of O[i])if(p!==b){const s=note(i,p);if(s>bs+1e-6){bs=s;b=p}}if(b!==S[i]){S[i]=b;ch++}}if(!ch)break}
  list.forEach((a,i)=>{const c=S[i].c;a.col={c:hex(c),t:lum(c)>.58?'#151515':'#f4efe4'}});
}

let ALL=[],A=[],open=null;
/* d'abord l'étagère avec des couleurs d'attente, puis les vraies quand les pochettes arrivent */
const colore=()=>document.querySelectorAll('#trk .sp').forEach(b=>{const a=ALL[+b.dataset.s];if(a&&a.col){b.style.setProperty('--c',a.col.c);b.style.setProperty('--t',a.col.t)}});
let essais=0;
async function teinte(){const T=ALL;let k=0;await Promise.all(Array.from({length:12},async()=>{while(k<T.length&&T===ALL){const a=T[k++];a.pal=await palOf(a.cover)}}));if(T!==ALL)return;assign(ALL);colore();
  /* des pochettes n'ont pas répondu : on redemande un peu plus tard, pour ne pas laisser une couleur inventée */
  if(T.some(a=>a.cover&&!a.pal)&&essais++<4)setTimeout(()=>{if(T===ALL)teinte()},5000*essais);
  const l=new Set(ALL.map(a=>a.cover)),e=Object.entries(CC).filter(([k])=>l.has(k));ls.set('spinePal3',Object.fromEntries(e.slice(-600)))}
/* épaisseur du dos, d'après la durée : court, normal, double */
const epais=a=>{const m=+a.minutes||0;return m>75?18:m>55?16:m>=28||!m?14:13};
function shelf(){
  const rack=$('rack');if(!rack)return;curEl=null;open=null;$('acurb').parentNode.hidden=!ALL.length;
  if(!ALL.length){rack.innerHTML='<p class="none vide">Tes albums se rangeront ici.</p>';$('ahint').hidden=true;decor(true);return}
  const set=z=>ALL.map((a,k)=>{const h=hash(a.title+a.artist),w=epais(a),dh=(h>>>4)%60-30;
    return `<button class="sp${a.ok?'':' pile'}${z?' bis':''}" data-s="${k}" style="--w:${w}px;--dh:${dh}px;--c:${a.col?a.col.c:'#3a3a3a'};--t:${a.col?a.col.t:'#f4efe4'}" ${a.ok?`aria-label="${esc(a.artist)} — ${esc(a.title)}"`:'tabindex="-1" aria-hidden="true"'}><b>${esc(a.artist)}</b><i>${esc(a.title)}</i>${a.ok?`<small><u>${sd(a.date)}</u></small>`:''}</button>`}).join('');
  rack.innerHTML=`<div class="trk" id="trk">${set(0)}${set(1)}${set(1)}</div>`;
  requestAnimationFrame(measure);
}
/* peu d'albums : on voit le fond de l'étagère, donc l'image sans l'ombre de la rangée */
const decor=v=>{const e=document.querySelector('.arc'),i=e.querySelector('.arf'),s=`archives/${v?'vide':'etagere'}.webp`;e.classList.toggle('vide',v);if(i.getAttribute('src')!==s)i.src=s};
const loop={one:0,on:false,x:0,v:0,raf:0,moved:false};
function measure(){const r=$('rack'),t=$('trk');if(!r||!t||!r.offsetParent)return;t.classList.remove('peu');loop.one=t.scrollWidth/3;loop.on=loop.one>r.clientWidth;$('ahint').hidden=!loop.on;decor(!loop.on);t.classList.toggle('peu',!loop.on);if(!loop.on)loop.x=0;else if(!loop.pose)debut();apply()}
/* on ouvre l'étagère sur le dernier album écouté, au milieu */
function debut(){const k=ALL.findIndex(a=>a.ok&&a.ref===A[0]),b=k<0?null:$('trk').children[k];if(!b)return;loop.pose=true;loop.x=b.offsetLeft+b.offsetWidth/2-$('rack').clientWidth/2}
function apply(){const t=$('trk');if(!t)return;let x=loop.x;if(loop.on){x=((x%loop.one)+loop.one)%loop.one;loop.x=x;t.style.transform=`translate3d(${-(x+loop.one).toFixed(1)}px,0,0)`}else t.style.transform='translate3d(0,0,0)';cursor()}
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
  document.querySelectorAll('.sp.out,.sp.nl,.sp.nr').forEach(x=>x.classList.remove('out','nl','nr'));
  const af=$('af');
  if(open===k&&af.classList.contains('on')){close();return}
  open=k;document.querySelectorAll(`.sp[data-s="${k}"]`).forEach(x=>{x.classList.add('out');const p=x.previousElementSibling,n=x.nextElementSibling;p&&p.classList.add('nl');n&&n.classList.add('nr')});
  const i=A.indexOf(a.ref);
  af.classList.remove('on');void af.offsetWidth;
  af.innerHTML=`<button class="x" id="afx" aria-label="Fermer">×</button>
<div class="cv"><img src="${esc(UZI.thumb(a.cover,400)||UZI.gen(a))}" data-t="${esc(a.title)}" alt=""></div>
<div><div class="k">${esc(sd(a.date))} · N° ${String(A.length-i).padStart(3,'0')}</div><h4>${esc(a.artist)}</h4><div class="tt">${esc(a.title)}</div>
<dl><dt>Écouté le</dt><dd>${esc(fd(a.date))}</dd><dt>Note</dt><dd>${typeof a.rating==='number'?`<span class="nt">${String(a.rating).replace('.',',')}/10</span>`:'pas notée'}</dd><dt>Son préféré</dt><dd>${a.fav_track?'♥ '+esc(a.fav_track):'—'}</dd></dl></div>
<div class="bts"><button data-i="${i}">Fiche complète</button>${UZI.mus(a)}</div>`;
  af.classList.add('on');$('afx').onclick=close;
  setTimeout(()=>{const r=af.getBoundingClientRect();if(r.bottom>innerHeight-80)scrollBy({top:r.bottom-innerHeight+100,behavior:'smooth'})},380);
}
function close(){$('af').classList.remove('on');document.querySelectorAll('.sp.out,.sp.nl,.sp.nr').forEach(x=>x.classList.remove('out','nl','nr'));open=null}
let curEl=null;
function cursor(){const r=$('rack');if(!r||!r.offsetParent||!$('trk'))return;const mid=r.getBoundingClientRect().left+r.clientWidth/2;let best=null,bd=1e9;
  for(const b of $('trk').children){if(!loop.on&&b.classList.contains('bis'))break;const q=b.getBoundingClientRect();const d=Math.abs(q.left+q.width/2-mid);if(d<bd){bd=d;best=b}}
  if(!best||best===curEl)return;curEl=best;const a=ALL[+best.dataset.s];const bt=$('acurb');bt.innerHTML=`<b>${esc(a.artist)}</b>, ${esc(a.title)}${a.ok?'':'<u>, dans la pile</u>'}`;bt.classList.toggle('inpile',!a.ok);bt.dataset.s=best.dataset.s}

function range(L,P){
  A=L.map((a,k)=>[a,k]).sort((a,b)=>String(b[0].date).localeCompare(String(a[0].date))||b[1]-a[1]).map(x=>x[0]);
  const seen=new Set();ALL=[];
  for(const [l,ok] of [[L,true],[P,false]])for(const a of l){const t=UZI.nq(a.title)+'|'+UZI.nq(a.artist);if(seen.has(t))continue;seen.add(t);ALL.push(ok?{...a,ok,ref:a}:{...a,ok})}
  const cl=new Map(),key=s=>{let k=cl.get(s);if(k==null)cl.set(s,k=String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));return k},co=new Intl.Collator('fr').compare;
  ALL.sort((p,q)=>co(key(p.artist),key(q.artist))||(q.year||0)-(p.year||0)||co(key(p.title),key(q.title)));
  $('acnt').textContent=`${L.length} écouté${L.length>1?'s':''}, ${P.length} dans la pile`;
  ALL.forEach(a=>{a.pal=CC[a.cover]||null});assign(ALL);shelf();teinte();
}
UZI.data.then(({L,Q})=>{
  range(L,Q);UZI.etagere=()=>{close();range(L,Q)};
  const rack=$('rack');drag(rack);
  rack.addEventListener('click',e=>{let b=e.target.closest('.sp:not(.pile)'),m=16;/* dos fins : le doigt vise le disque écouté le plus proche */if(!b)rack.querySelectorAll('.sp:not(.pile)').forEach(x=>{const q=x.getBoundingClientRect(),d=Math.max(q.left-e.clientX,e.clientX-q.right);if(q.width&&d<m){m=d;b=x}});if(b)pick(b)});
  $('acurb').onclick=()=>{if(curEl&&!curEl.classList.contains('pile'))pick(curEl)};
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(measure,200)});
  new MutationObserver(()=>requestAnimationFrame(measure)).observe(document.querySelector('.view[data-v=carnet]'),{attributes:true,attributeFilter:['class']});
});
})();
