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

/* la couleur d'une tranche. D'abord l'ambiance : la vraie teinte qui domine la pochette. Si elle est surtout noire, blanche, grise ou très sombre,
   on prend plutôt le détail coloré qui saute aux yeux ; et s'il n'y a aucune couleur, son ton principal. Rien à voir avec les albums d'à côté.
   data/tranches-2.json donne celles déjà calculées ; les autres le sont ici, une seule fois */
const CC=ls.get('tranches2',{});try{['spinePal2','spinePal3','tranches1'].forEach(k=>localStorage.removeItem(k))}catch(e){}
let TR={};const cleT=s=>hash(s).toString(36),connue=s=>TR[cleT(s)]||CC[cleT(s)]||'';
const tranches=fetch('data/tranches-2.json').then(r=>r.json()).then(j=>{TR=j||{}}).catch(()=>{});
/*AMB*/
const lab=([r,g,b])=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},R=f(r),G=f(g),B=f(b),l=Math.cbrt(.4122*R+.5363*G+.0815*B),m=Math.cbrt(.2119*R+.6807*G+.1074*B),s=Math.cbrt(.0883*R+.2817*G+.63*B);
  return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
function ambiance(d,n){const B=new Map();let tot=0;
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const w=.55+.9*Math.exp(-(((x-n/2+.5)/(n*.354))**2+((y-n/2+.5)/(n*.354))**2)),k=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3,b=B.get(k)||[0,0,0,0];b[0]+=d[i]*w;b[1]+=d[i+1]*w;b[2]+=d[i+2]*w;b[3]+=w;tot+=w;B.set(k,b)}
  const F=[...B.values()].map(b=>{const c=[b[0]/b[3],b[1]/b[3],b[2]/b[3]],l=lab(c);return{c,l,n:b[3]/tot,s:Math.sqrt(b[3]/tot)*(Math.hypot(l[1],l[2])+.02)}}).sort((p,q)=>q.n-p.n),G=[];
  for(const f of F){let g=null,m=.075;for(const x of G){const e=Math.hypot((x.l[0]-f.l[0])*.6,Math.hypot(x.l[1]-f.l[1],x.l[2]-f.l[2])*2);if(e<m){m=e;g=x}}if(g){g.n+=f.n;if(f.s>g.h.s)g.h=f}else G.push({l:f.l,n:f.n,h:f})}
  const cherche=(ex,pc,mn,cl)=>{let best=null,bs=0;for(const g of G){const[L,a,b]=g.h.l,C=Math.hypot(a,b),t=(Math.atan2(b,a)*57.2958+360)%360;const gr=g.n>.2&&!(t>25&&t<100);if(g.n<mn||L<=cl&&!(gr&&L>.2)||C<=(gr?.03:.05))continue;
    const s=g.n**ex*C**pc*(t>25&&t<80&&C>.035&&C<.105&&L>.35&&L<.88?.4:1)*(L<.33?.6:1);if(s>bs){bs=s;best=g}}return best};
  return hex((cherche(1,.75,.07,.33)||cherche(.28,1.6,.006,.2)||G.reduce((p,q)=>q.n>p.n?q:p)).h.c)}
/*AMB*/
function teinteDe(src){return new Promise(res=>{const k=connue(src);if(k)return res(k);
  const va=(u,sec)=>{const im=new Image(),tp=setTimeout(()=>{im.onload=im.onerror=null;im.src='';sec?va(sec):res('')},6000);if(/^https?:/.test(u))im.crossOrigin='anonymous';im.dataset.ko=1;im.onerror=()=>{clearTimeout(tp);sec?va(sec):res('')};
    im.onload=()=>{clearTimeout(tp);try{const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,n,n);res(CC[cleT(src)]=ambiance(x.getImageData(0,0,n,n).data,n))}catch(e){res('')}};im.src=u},t=UZI.thumb(src,300);
  va(t,t!==src&&/^covers/.test(src)?src:'')})}
const srcT=a=>a.cover||UZI.gen(a),colD=(a,c)=>{if(c)a.col={c,t:lum([1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))>.58?'#151515':'#f4efe4'}};

let ALL=[],A=[],open=null;
/* un album dont on n'a pas encore la couleur reste gris : jamais de couleur inventée */
const colore=()=>document.querySelectorAll('#trk .sp').forEach(b=>{const a=ALL[+b.dataset.s];if(a&&a.col){b.style.setProperty('--c',a.col.c);b.style.setProperty('--t',a.col.t)}});
let essais=0;
const garde=()=>{const l=new Set(ALL.map(a=>cleT(srcT(a))));ls.set('tranches2',Object.fromEntries(Object.entries(CC).filter(([k])=>l.has(k)).slice(-1500)))};
/* chaque tranche prend sa couleur dès que sa pochette arrive, en commençant par celles qu'on a sous les yeux */
async function teinte(){const T=ALL;await tranches;if(T!==ALL)return;T.forEach(a=>colD(a,connue(srcT(a))));colore();
  const N=T.length,R=T.map((a,i)=>i).filter(i=>!T[i].col);if(!R.length)return;let fait=0;
  const ici=()=>curEl?+curEl.dataset.s:T.findIndex(a=>a.ok&&a.ref===A[0]),suivant=()=>{const m=ici();let b=0,bd=1e9;for(let k=0;k<R.length;k++){const d=Math.abs(R[k]-m),e=Math.min(d,N-d);if(e<bd){bd=e;b=k}}return R.splice(b,1)[0]};
  let rate=0;await Promise.all(Array.from({length:10},async()=>{while(R.length&&T===ALL){const i=suivant(),a=T[i];colD(a,await teinteDe(srcT(a)));if(T!==ALL)return;if(!a.col){rate++;continue}
    const t=$('trk');if(t)for(let z=0;z<3;z++){const b=t.children[i+z*N];if(b){b.style.setProperty('--c',a.col.c);b.style.setProperty('--t',a.col.t)}}if(++fait%25===0)garde()}}));
  if(fait)garde();if(T!==ALL)return;
  /* des pochettes n'ont pas répondu : on redemande un peu plus tard */
  if(rate&&essais++<6)setTimeout(()=>{if(T===ALL)teinte()},5000*essais)}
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
  ALL.forEach(a=>colD(a,connue(srcT(a))));shelf();teinte();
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
