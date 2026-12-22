(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NS='http://www.w3.org/2000/svg';
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rnd=s=>{let x=hash(s)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}};
const amLink=a=>a.apple||'https://music.apple.com/fr/search?term='+encodeURIComponent(a.title+' '+a.artist);

let G=null;

function build(L,P,F){
  const seen=new Set(),albums=[];
  for(const a of L){const k=a.title.toLowerCase();if(!seen.has(k)){seen.add(k);albums.push({...a,ok:true})}}
  for(const a of P){const k=a.title.toLowerCase();if(!seen.has(k)){seen.add(k);albums.push({...a,ok:false})}}
  const N=new Map(),key=n=>n.toLowerCase().replace(/\s+/g,' ').trim();
  const node=n=>{const k=key(n);if(!N.has(k))N.set(k,{id:k,name:n.trim(),main:false,albums:[],proj:0,deg:0});return N.get(k)};
  const split=s=>String(s||'').split(/\s*(?:,|&)\s*/).map(x=>x.trim()).filter(Boolean);
  const E=new Map(),projects=[];
  const link=(arts,p)=>{const u=[...new Map(arts.map(n=>[n.id,n])).values()];u.forEach(n=>n.proj++);
    for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++){const [a,b]=[u[i],u[j]].sort((x,y)=>x.id<y.id?-1:1),k=a.id+'|'+b.id;
      if(!E.has(k))E.set(k,{id:k,a,b,p:[],ok:false});const e=E.get(k);e.p.push(p);if(p.al.ok)e.ok=true}};
  for(const al of albums){
    const aa=split(al.artist).map(node);aa.forEach(n=>{n.main=true;n.albums.push(al)});
    if(aa.length>1){const p={k:'album',t:al.title,al,arts:aa};projects.push(p);link(aa,p)}
    for(const [t,g] of (F[al.title]||[])){const arts=[...aa,...g.map(node)];const p={k:'son',t,al,arts};projects.push(p);link(arts,p)}
  }
  const nodes=[...N.values()],edges=[...E.values()];
  edges.forEach(e=>{e.a.deg++;e.b.deg++});
  nodes.forEach(n=>{
    n.ok=n.albums.some(a=>a.ok)||edges.some(e=>e.ok&&(e.a===n||e.b===n));
    if(n.main){n.w=88+Math.min(5,n.albums.length)*5;n.h=n.w*1.24}else{n.w=58+Math.min(4,n.deg)*3;n.h=n.w*1.26}
    n.r=(rnd(n.id)()-.5)*9;n.rad=Math.hypot(n.w,n.h)/2;
  });
  return{nodes,edges,projects,albums};
}

const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function today(g){
  const p=ls.get('qpick',null);g.gold={n:new Set(),e:new Set(),al:null};
  if(!p||p.date!==dkey(new Date()))return;const al=g.albums.find(a=>a.title===p.title);if(!al)return;g.gold.al=al;
  g.nodes.forEach(n=>{if(n.albums.includes(al))g.gold.n.add(n)});
  g.edges.forEach(e=>{if(e.p.some(p=>p.al===al)){g.gold.e.add(e);g.gold.n.add(e.a);g.gold.n.add(e.b)}});
}
function visible(g,mode){
  if(mode!=='mine'){g.vn=new Set(g.nodes);g.ve=new Set(g.edges);return}
  g.ve=new Set(g.edges.filter(e=>e.ok));g.vn=new Set(g.nodes.filter(n=>n.albums.some(a=>a.ok)));g.ve.forEach(e=>{g.vn.add(e.a);g.vn.add(e.b)});
}
function bbOf(list){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;list.forEach(n=>{x0=Math.min(x0,n.x-n.w/2);x1=Math.max(x1,n.x+n.w/2);y0=Math.min(y0,n.y-n.h/2-10);y1=Math.max(y1,n.y+n.h/2)});return{x0:x0-40,y0:y0-40,x1:x1+40,y1:y1+40}}

function layout(g){
  const pos=ls.get('filPos3',{}),nodes=g.nodes,n=nodes.length;
  let known=0;
  const mains=nodes.filter(x=>x.main);
  mains.forEach((m,i)=>{const r=rnd(m.id);const a=i/mains.length*Math.PI*2+r()*.4,R=1000+r()*600;m.x=Math.cos(a)*R;m.y=Math.sin(a)*R*.8});
  for(const x of nodes){
    if(pos[x.id]){x.x=pos[x.id][0];x.y=pos[x.id][1];x.fixed=true;known++;continue}
    if(!x.main){const e=g.edges.find(e=>(e.a===x&&e.b.main)||(e.b===x&&e.a.main));const m=e?(e.a===x?e.b:e.a):null;const r=rnd(x.id);const a=r()*Math.PI*2,d=300+r()*220;
      x.x=(m&&m.x!=null?m.x:0)+Math.cos(a)*d;x.y=(m&&m.y!=null?m.y:0)+Math.sin(a)*d}
  }
  nodes.forEach(x=>{if(pos[x.id])return;const ne=g.edges.filter(e=>e.a===x||e.b===x).map(e=>e.a===x?e.b:e.a).filter(o=>pos[o.id]);if(ne.length&&x.main){const r=rnd(x.id);x.x=ne[0].x+(r()-.5)*300;x.y=ne[0].y+(r()-.5)*300}});
  const fresh=known<n*.5,iters=fresh?600:180;
  for(let it=0;it<iters;it++){
    const t=1-it/iters,alpha=(fresh?1:.35)*(.08+.92*t);
    for(const x of nodes){x.vx=0;x.vy=0}
    for(let i=0;i<n;i++){const a=nodes[i];for(let j=i+1;j<n;j++){const b=nodes[j];let dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<1){dx=Math.random()-.5;dy=Math.random()-.5;d2=1}
      const d=Math.sqrt(d2),min=a.rad+b.rad+70;let f=(a.main&&b.main?420000:150000)/d2;if(d<min)f+=(min-d)*.9;
      if(d>5000)continue;const fx=dx/d*f,fy=dy/d*f;a.vx-=fx;a.vy-=fy;b.vx+=fx;b.vy+=fy}}
    for(const e of g.edges){const a=e.a,b=e.b;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const L=(a.main&&b.main?640:300)+a.rad*.6+b.rad*.6;const k=(d-L)*(a.main&&b.main?.02:.05);const fx=dx/d*k,fy=dy/d*k;
      const wa=a.main&&!b.main?.25:1,wb=b.main&&!a.main?.25:1;a.vx+=fx*wa;a.vy+=fy*wa;b.vx-=fx*wb;b.vy-=fy*wb}
    for(const x of nodes){x.vx-=x.x*.0022;x.vy-=x.y*.0006;const m=x.fixed&&!fresh?.15:1;const v=Math.hypot(x.vx,x.vy),cap=70*alpha+2;const s=v>cap?cap/v:1;x.x+=x.vx*s*alpha*m*2.2;x.y+=x.vy*s*alpha*m*2.2}
  }
  const p={};nodes.forEach(x=>p[x.id]=[Math.round(x.x),Math.round(x.y)]);ls.set('filPos3',p);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;nodes.forEach(x=>{x0=Math.min(x0,x.x-x.w/2);x1=Math.max(x1,x.x+x.w/2);y0=Math.min(y0,x.y-x.h/2-10);y1=Math.max(y1,x.y+x.h/2)});
  g.bb={x0:x0-40,y0:y0-40,x1:x1+40,y1:y1+40};
}

const pin=n=>[n.vx0??n.x,n.vy0??n.y];
function epath(e,o=0){const [ax,ay]=pin(e.a),[bx,by]=pin(e.b);const d=Math.hypot(bx-ax,by-ay);const sag=Math.min(60,d*.09)+o*5;const mx=(ax+bx)/2+o*4,my=(ay+by)/2+sag;return`M${ax.toFixed(1)} ${ay.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`}
function cardSVG(n){
  const w=n.w,h=n.h,ph=w-12,fs=Math.max(9,Math.min(n.main?15:12,(w-10)*1.75/Math.max(4,n.name.length)));
  const nm=n.name.length>16&&!n.main?n.name.slice(0,15)+'…':n.name;
  return`<g class="ni" style="--r:${n.r.toFixed(1)}deg">
<rect class="hl" x="${-w/2-7}" y="${-h/2-7}" width="${w+14}" height="${h+14}" rx="6"/><rect x="${-w/2+3}" y="${-h/2+5}" width="${w}" height="${h}" fill="#0000001c"/>
<rect class="pp" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#fbfaf6" stroke="#0000001f" stroke-width=".8"/>
<rect x="${-w/2+6}" y="${-h/2+6}" width="${ph}" height="${ph}" fill="${n.ok?'#d9d5ca':'#e4e1d8'}"/>
<rect x="${-w/2+6.5}" y="${-h/2+6.5}" width="${ph-1}" height="${ph-1}" fill="none" stroke="#00000014"/>
${n.main?`<path d="M${-w/2+6+ph*.3} ${-h/2+6+ph*.72}l${ph*.14} ${-ph*.16}l${ph*.1} ${ph*.1}l${ph*.12} ${-ph*.2}l${ph*.18} ${ph*.26}z" fill="#0000000d"/>`:''}
${n.albums.length?`<image class="pc" x="${-w/2+6}" y="${-h/2+6}" width="${ph}" height="${ph}" preserveAspectRatio="xMidYMid slice"/>`:''}
<text x="0" y="${-h/2+6+ph+(h-ph-6)/2+fs*.36}" text-anchor="middle" font-family="'Shadows Into Light Two',cursive" font-size="${fs.toFixed(1)}" fill="#151515">${esc(nm)}</text>
${n.main?`<rect x="${-w*.2}" y="${-h/2-8}" width="${w*.4}" height="15" fill="#f3e7b8b3" transform="rotate(${(-n.r*.6).toFixed(1)} 0 ${-h/2})"/>`:''}
<circle class="pn" cx="0" cy="${-h/2+7}" r="${n.main?5.2:4.2}" fill="#c1121f"/><circle cx="${n.main?-1.6:-1.3}" cy="${-h/2+5.4}" r="${n.main?1.7:1.3}" fill="#ff8a8a"/>
</g>`;
}
function render(svg,g,interactive){
  const ew=e=>{const c=e.p.length;return c>=3?2.6:c===2?1.9:1.25};
  let s=`<g class="cam"><g class="fs-es">`;
  g.edges.forEach((e,i)=>{s+=`<g class="fs-e${e.ok?'':' p'}${g.gold&&g.gold.e.has(e)?' gd':''}" data-i="${i}">${interactive?`<path class="hit" d="${epath(e)}"/>`:''}<path class="gl" d="${epath(e)}" style="--w:${ew(e)}"/><path class="y" d="${epath(e)}" style="--w:${ew(e)}"/>${e.p.length>1?`<path class="y" d="${epath(e,1)}" style="--w:${(ew(e)*.6).toFixed(2)}"/>`:''}</g>`});
  s+=`</g><g class="fs-ns">`;
  const order=[...g.nodes].map((n,i)=>[n,i]).sort((a,b)=>(a[0].main-b[0].main)||(a[0].deg-b[0].deg));
  order.forEach(([n,i])=>{s+=`<g class="fs-n${n.main?'':' g'}${g.gold&&g.gold.n.has(n)?' gd':''}" data-i="${i}" transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})"><g class="sc">${cardSVG(n)}</g><circle class="dh" r="13"/><circle class="dt${n.main?' m':''}${n.ok?' o':''}" r="${n.main?5:3}"/></g>`});
  svg.innerHTML=s+`</g></g>`;
}

/* ---------- preview ---------- */
function preview(){
  const host=$('filprev');if(!host)return;
  const svg=document.createElementNS(NS,'svg');const b=G.bb;
  svg.setAttribute('viewBox',`${b.x0} ${b.y0} ${b.x1-b.x0} ${b.y1-b.y0}`);svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.style.setProperty('--sw','2.6');
  render(svg,G,false);host.prepend(svg);
  $('filcount').textContent=`${G.nodes.length} artistes · ${G.edges.length} fils`;
  host.onclick=open;
}

/* ---------- carte plein écran ---------- */
let built=false,cam={k:1,x:0,y:0},camEl,svg,sel=null,anim=null;
const NODES=()=>G.nodes,EDGES=()=>G.edges;
/* ---------- lisibilité automatique ----------
   À chaque niveau de zoom, seuls les artistes qui ont la place gardent leur carte (les plus reliés d'abord).
   Les autres deviennent des points et se déplient quand on s'approche. */
const pic=n=>{if(n.pd||!n.albums.length)return;n.pd=1;const a=n.albums.find(x=>x.ok&&x.cover)||n.albums.find(x=>x.cover)||n.albums[0],im=nEl(NODES().indexOf(n)).querySelector('.pc');if(!im)return;im.addEventListener('error',()=>im.setAttribute('href',UZI.gen(a)),{once:true});im.setAttribute('href',a.cover?UZI.thumb(a.cover,200):UZI.gen(a))};
const FMIN=.7;let lodKey='',NE=null,EE=null,order=null;const lodC=new Map();
function lod(force){
  const b=Math.round(Math.log(cam.k)/.16),key=mode+b;if(!force&&key===lodKey)return;lodKey=key;
  NE=NE||NODES().map((n,i)=>nEl(i));EE=EE||EDGES().map((e,i)=>eEl(i));
  order=order||NODES().map((n,i)=>i).sort((p,q)=>{const a=NODES()[p],c=NODES()[q],w=n=>n.deg+(n.main?14:0)+(n.albums.some(x=>x.ok)?30:0)+n.albums.length;return w(c)-w(a)});
  let on=lodC.get(key);
  if(!on){on=new Set();const k=Math.exp(b*.16),f=Math.max(FMIN,k),C=150,G2=new Map();
    for(const i of order){const n=NODES()[i];if(!G.vn.has(n))continue;const w=n.w*f+14,h=n.h*f+18,x=n.x*k,y=n.y*k,cx=Math.floor(x/C),cy=Math.floor(y/C);let ok=true;
      for(let a=-1;a<=1&&ok;a++)for(let c=-1;c<=1&&ok;c++){const l=G2.get((cx+a)+','+(cy+c));if(l)for(const o of l)if(Math.abs(o.x-x)<(o.w+w)/2&&Math.abs(o.y-y)<(o.h+h)/2){ok=false;break}}
      if(ok){on.add(n);const kk=cx+','+cy;(G2.get(kk)||G2.set(kk,[]).get(kk)).push({x,y,w,h})}}
    lodC.set(key,on)}
  NODES().forEach((n,i)=>{const v=on.has(n);NE[i].classList.toggle('pt',!v);if(v)pic(n)});
  EDGES().forEach((e,i)=>EE[i].classList.toggle('q',!(on.has(e.a)&&on.has(e.b))));
  $('filstat').textContent=on.size<G.vn.size?`${on.size} artistes sur ${G.vn.size}. Zoome pour voir les autres.`:`${G.vn.size} artistes, ${G.ve.size} fils`;
}
/* ---------- mise au clair ----------
   Quand on touche un artiste, ses liens viennent se ranger autour de lui, sans se chevaucher. */
let moved=[],mv=0;
const place=n=>{const i=NODES().indexOf(n);nEl(i).setAttribute('transform',`translate(${pin(n).map(v=>v.toFixed(1)).join(' ')})`)};
const redraw=l=>{l.forEach(e=>{const d=epath(e);eEl(EDGES().indexOf(e)).querySelectorAll('path').forEach(p=>p.setAttribute('d',d))})};
function arrange(c,list,es){
  const m=list.length,v=view(),asp=Math.max(.45,(v.w)/(Math.max(220,v.h-v.top))),T=new Map([[c,[c.x,c.y]]]);
  if(m===1)T.set(list[0],[c.x+170,c.y]);
  else if(m<=7)list.forEach((n,i)=>{const t=-Math.PI/2+i/m*Math.PI*2+(m%2?0:Math.PI/m);T.set(n,[c.x+Math.cos(t)*(asp<1?150:210),c.y+Math.sin(t)*(asp<1?205:165)])});
  else{const dx=118,dy=146,cells=[];for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){if(!i&&!j)continue;const x=(i+(j%2?.5:0))*dx,y=j*dy;cells.push([x,y,Math.hypot(x/Math.max(.62,asp),y)])}cells.sort((p,q)=>p[2]-q[2]);list.forEach((n,i)=>{const q=cells[i%cells.length];T.set(n,[c.x+q[0],c.y+q[1]])})}
  moved=[...T.keys()].map(n=>({n,ox:n.x,oy:n.y}));T.forEach((p,n)=>{n.vx0=n.x;n.vy0=n.y;n.x=p[0];n.y=p[1]});
  cancelAnimationFrame(mv);const M=moved.map(o=>({...o,tx:o.n.x,ty:o.n.y})),t0=performance.now(),D=matchMedia('(prefers-reduced-motion: reduce)').matches?1:620;
  const step=now=>{const t=Math.min(1,(now-t0)/D),e=1-Math.pow(1-t,3);M.forEach(o=>{o.n.vx0=o.ox+(o.tx-o.ox)*e;o.n.vy0=o.oy+(o.ty-o.oy)*e;place(o.n)});redraw(es);if(t<1)mv=requestAnimationFrame(step)};step(t0);
}
function restore(){cancelAnimationFrame(mv);if(!moved.length)return;const S=new Set(moved.map(o=>o.n));moved.forEach(o=>{o.n.x=o.ox;o.n.y=o.oy;delete o.n.vx0;delete o.n.vy0;place(o.n)});redraw(EDGES().filter(e=>S.has(e.a)||S.has(e.b)));moved=[]}
function apply(){lod();svg.style.setProperty('--z',Math.max(1,FMIN/cam.k).toFixed(3));svg.style.setProperty('--d',(1/cam.k).toFixed(3));svg.style.setProperty('--sw',Math.max(1,Math.min(3.2,Math.pow(cam.k,-.65))).toFixed(2));camEl.setAttribute('transform',`translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${cam.k.toFixed(4)})`)}
function tween(to,ms=650){cancelAnimationFrame(anim);const from={...cam},t0=performance.now();const ease=t=>1-Math.pow(1-t,3);
  const step=now=>{const t=Math.min(1,(now-t0)/ms),e=ease(t);cam.k=from.k*Math.pow(to.k/from.k,e);cam.x=from.x+(to.x-from.x)*e;cam.y=from.y+(to.y-from.y)*e;apply();if(t<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function view(){const r=svg.getBoundingClientRect(),sh=$('fil').classList.contains('sheet')&&innerWidth<760?$('fsheet').offsetHeight:0;const fb=document.querySelector('.fbar');return{w:r.width-56,h:r.height-sh,top:fb?fb.offsetHeight+8:70}}
function fitTo(x0,y0,x1,y1,ms,maxk=1.6){const v=view();const k=Math.min(maxk,(v.w-40)/(x1-x0),(v.h-v.top-30)/(y1-y0));const cx=(x0+x1)/2,cy=(y0+y1)/2;const to={k,x:v.w/2-cx*k,y:v.top+(v.h-v.top)/2-cy*k};ms===0?(Object.assign(cam,to),apply()):tween(to,ms)}
function fitAll(ms){const b=G.vn&&G.vn.size<G.nodes.length?bbOf([...G.vn]):G.bb,v=view();const wk=(v.w-30)/(b.x1-b.x0),hk=(v.h-v.top-20)/(b.y1-b.y0);const k=Math.min(hk,wk*(mode==='mine'?1:1.6),1.6);const to={k,x:v.w/2+28-(b.x0+b.x1)/2*k,y:v.top+(v.h-v.top)/2-(b.y0+b.y1)/2*k};ms===0?(Object.assign(cam,to),apply()):tween(to,ms)}
function fitNodes(list,ms){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;list.forEach(n=>{x0=Math.min(x0,n.x-n.w/2);x1=Math.max(x1,n.x+n.w/2);y0=Math.min(y0,n.y-n.h/2-10);y1=Math.max(y1,n.y+n.h/2)});fitTo(x0-14,y0-14,x1+14,y1+14,ms,1.35)}

function nEl(i){return svg.querySelector(`.fs-n[data-i="${i}"]`)}
function eEl(i){return svg.querySelector(`.fs-e[data-i="${i}"]`)}
function clear(){sel=null;restore();const fg=$('fgold');fg&&fg.classList.remove('act');svg.classList.remove('sel');svg.querySelectorAll('.on,.fo,.nb,.pk').forEach(x=>x.classList.remove('on','fo','nb','pk'));closeSheet()}
const PER=12;let page=0,home=null;
const goHome=()=>{clear();if(home){tween(home,600);home=null}};
function selectNode(n,focus=true,pg=0){
  if(!sel)home={...cam};clear();sel={t:'n',n};page=pg;svg.classList.add('sel');
  const ln=EDGES().filter(e=>(e.a===n||e.b===n)&&G.ve.has(e)).map(e=>({e,o:e.a===n?e.b:e.a})).sort((x,y)=>y.e.p.length-x.e.p.length||y.o.main-x.o.main||y.o.deg-x.o.deg),tot=Math.ceil(ln.length/PER),L=ln.slice(pg*PER,pg*PER+PER);
  const el=nEl(NODES().indexOf(n));pic(n);el.classList.add('on','fo');
  L.forEach(({e,o})=>{eEl(EDGES().indexOf(e)).classList.add('on');pic(o);const oe=nEl(NODES().indexOf(o));oe.classList.add('on','nb');oe.parentNode.appendChild(oe)});el.parentNode.appendChild(el);
  sheetNode(n);
  if(tot>1){const b=document.createElement('button');b.type='button';b.className='fplus';b.textContent=`${pg*PER+1} à ${pg*PER+L.length} sur ${ln.length}, voir la suite`;b.onclick=()=>selectNode(n,true,(pg+1)%tot);$('fsheet').querySelector('.fact').prepend(b)}
  requestAnimationFrame(()=>{if(!sel||sel.n!==n||page!==pg)return;arrange(n,L.map(x=>x.o),L.map(x=>x.e));if(focus)fitNodes([n,...L.map(x=>x.o)],700)});
}
function selectEdge(e,focus=true){
  if(!sel)home={...cam};
  clear();sel={t:'e',e};svg.classList.add('sel');const k=EDGES().indexOf(e);const el=eEl(k);el.classList.add('on','pk');el.parentNode.appendChild(el);
  [e.a,e.b].forEach(n=>{pic(n);const ne=nEl(NODES().indexOf(n));ne.classList.add('on','nb');ne.parentNode.appendChild(ne)});
  sheetEdge(e);requestAnimationFrame(()=>{if(!sel||sel.e!==e)return;arrange(e.a,[e.b],[e]);if(focus)fitNodes([e.a,e.b],700)});
}
function setSh(){const s=$('fsheet');$('fil').style.setProperty('--sh',(innerWidth<760?s.offsetHeight:0)+'px')}
function openSheet(head,more,label){const s=$('fsheet');s.classList.remove('full');
  s.innerHTML=`<button class="sx" aria-label="Fermer">×</button>`+head+(more?`<div class="fact">${s._act||''}<button type="button" class="fplus" aria-expanded="false"><span>+</span>${label}</button></div><div class="fmc">${more}</div>`:(s._act?`<div class="fact">${s._act}</div>`:''));s._act='';
  s.scrollTop=0;s.querySelector('.sx').onclick=goHome;
  const pl=s.querySelector('.fplus');if(pl)pl.onclick=()=>{const f=s.classList.toggle('full');pl.setAttribute('aria-expanded',f);pl.querySelector('span').textContent=f?'−':'+';pl.lastChild.textContent=f?'Moins':label;s.scrollTop=0;requestAnimationFrame(setSh)};
  $('fil').classList.add('sheet');requestAnimationFrame(setSh)}
function closeSheet(){$('fil').classList.remove('sheet')}

let ART={};
function artistLink(n,btn){const id=ART[n.id];btn.href=id?'https://music.apple.com/fr/artist/'+id:'https://music.apple.com/fr/search?term='+encodeURIComponent(n.name)}
function sheetNode(n){
  const es=EDGES().filter(e=>(e.a===n||e.b===n)&&G.ve.has(e)).map(e=>({o:e.a===n?e.b:e.a,e})).sort((x,y)=>y.e.p.length-x.e.p.length||x.o.name.localeCompare(y.o.name,'fr'));
  const own=n.albums;const okA=own.filter(a=>a.ok).length;
  const sub=[`${es.length} connexion${es.length>1?'s':''}`];if(own.length)sub.push(`${okA}/${own.length} album${own.length>1?'s':''} écouté${own.length>1?'s':''}`);
  const h=`<div class="sk">${n.main?'Artiste':'Invité'}</div><h4>${esc(n.name)}</h4><p class="ss">${sub.join(' · ')}</p>`;let m='';
  $('fsheet')._act=`<a class="fam" id="fam" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 12.5V4l7-1.5v8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="4.3" cy="12.5" r="1.9" fill="currentColor"/><circle cx="11.3" cy="11" r="1.9" fill="currentColor"/></svg>Apple Music</a>`;
  if(es.length)m+=`<div class="fsec">Relié à</div><div class="fchips">${es.map(x=>`<button data-e="${EDGES().indexOf(x.e)}" class="${x.o.main?'main':''}">${esc(x.o.name)}${x.e.p.length>1?`<b>×${x.e.p.length}</b>`:''}</button>`).join('')}</div>`;
  if(own.length)m+=`<div class="fsec">Dans ton carnet</div><ul class="fpl">${own.sort((a,b)=>(b.year||0)-(a.year||0)).map(a=>`<li class="${a.ok?'ok':'no'}"><div class="cv">${a.cover?`<img src="${esc(UZI.thumb(a.cover,150))}" data-t="${esc(a.title)}" alt="" loading="lazy">`:''}</div><div><b>${esc(a.title)}</b><small>${esc(a.year||'')}</small><div class="row">${a.ok?'<span class="st">Écouté</span>':'<span class="st p">Dans la pile</span>'}<a href="${esc(amLink(a))}" target="_blank" rel="noopener">Apple Music</a></div></div></li>`).join('')}</ul>`;
  openSheet(h,m,es.length?`${es.length} connexion${es.length>1?'s':''}`:'Détails');artistLink(n,$('fam'));
  if(n.main){const b=document.createElement('button');b.type='button';b.className='fplus';b.textContent='Page artiste';b.onclick=()=>UZI.artist(n.name);$('fsheet').querySelector('.fact').appendChild(b)}
  $('fsheet').querySelectorAll('.fchips button').forEach(b=>b.onclick=()=>selectEdge(EDGES()[+b.dataset.e]));
}
function sheetEdge(e){
  const ps=[...e.p].sort((x,y)=>(y.al.year||0)-(x.al.year||0));
  const h=`<div class="sk">${ps.length} projet${ps.length>1?'s':''} ensemble</div><h4><span data-n="a">${esc(e.a.name)}</span><em>×</em><span data-n="b">${esc(e.b.name)}</span></h4><p class="ss">Touche un nom pour suivre ses fils.</p>`,m=`<ul class="fpl">${ps.map(p=>`<li class="${p.al.ok?'ok':'no'}"><div class="cv">${p.al.cover?`<img src="${esc(UZI.thumb(p.al.cover,150))}" data-t="${esc(p.al.title)}" alt="" loading="lazy">`:''}</div><div><b>${esc(p.t)}</b><small>${p.k==='album'?'Album':'Son · '+esc(p.al.title)} · ${esc(p.al.year||'')}</small><div class="row">${p.al.ok?'<span class="st">Écouté</span>':'<span class="st p">Dans la pile</span>'}<a href="${esc(amLink(p.al))}" target="_blank" rel="noopener">Apple Music</a></div></div></li>`).join('')}</ul>`;
  openSheet(h,m,`Voir ${ps.length>1?'les '+ps.length+' projets':'le projet'}`);
  $('fsheet').querySelectorAll('h4 span').forEach(s=>{s.style.cursor='pointer';s.onclick=()=>selectNode(s.dataset.n==='a'?e.a:e.b)});
}

/* ---------- apparition / replay ---------- */
let timers=[];
function stopAnim(){timers.forEach(clearTimeout);timers=[];
  svg.querySelectorAll('.fs-n.hid').forEach(x=>x.classList.remove('hid'));
  svg.querySelectorAll('.fs-e.draw').forEach(g=>{g.classList.remove('draw');const gl=g.querySelector('.gl');if(gl)gl.style.visibility='';g.querySelectorAll('.y').forEach(y=>{y.style.strokeDasharray='';y.style.strokeDashoffset='';y.style.transition=''})});
  $('fcap').classList.remove('on');$('frep').classList.remove('run')}
function play(seqN,newE,already,step,cap){
  stopAnim();
  const vis=new Set(already);
  seqN.forEach(x=>nEl(NODES().indexOf(x.n)).classList.add('hid'));
  const prep=newE.map(e=>{const k=EDGES().indexOf(e),g=eEl(k);const ys=[...g.querySelectorAll('.y')];
    ys.forEach(y=>{const L=y.getTotalLength();y.style.transition='none';y.style.strokeDasharray=L;y.style.strokeDashoffset=L});const gl=g.querySelector('.gl');if(gl)gl.style.visibility='hidden';g.classList.add('draw');return{e,k,ys,gl,done:false}});
  const draw=()=>prep.forEach(p=>{if(p.done||!vis.has(p.e.a)||!vis.has(p.e.b))return;p.done=true;
    timers.push(setTimeout(()=>{p.ys.forEach(y=>{y.style.transition='stroke-dashoffset .7s cubic-bezier(.4,0,.2,1)';y.style.strokeDashoffset=0});
      timers.push(setTimeout(()=>{p.ys.forEach(y=>{y.style.strokeDasharray='';y.style.strokeDashoffset='';y.style.transition=''});if(p.gl)p.gl.style.visibility='';eEl(p.k).classList.remove('draw')},800))},30))});
  draw();
  if(cap)$('frep').classList.add('run');
  seqN.forEach((x,k)=>timers.push(setTimeout(()=>{const el=nEl(NODES().indexOf(x.n));el.classList.remove('hid');el.classList.add('pop');setTimeout(()=>el.classList.remove('pop'),600);vis.add(x.n);draw();
    if(cap&&x.cap){$('fcap').innerHTML=x.cap;$('fcap').classList.add('on')}
    if(k===seqN.length-1)timers.push(setTimeout(()=>{$('fcap').classList.remove('on');$('frep').classList.remove('run')},1600))},250+k*step)));
}
function reveal(){
  const seenN=new Set(ls.get('filSeenN',[])),seenE=new Set(ls.get('filSeenE',[]));
  const newN=NODES().filter(n=>!seenN.has(n.id)&&G.vn.has(n)),newE=EDGES().filter(e=>!seenE.has(e.id)&&G.ve.has(e));
  ls.set('filSeenN',[...new Set([...seenN,...[...G.vn].map(n=>n.id)])]);ls.set('filSeenE',[...new Set([...seenE,...[...G.ve].map(e=>e.id)])]);
  if((!newN.length&&!newE.length)||newN.length>60)return;
  newN.sort((a,b)=>(b.main-a.main)||(b.deg-a.deg));
  play(newN.map(n=>({n})),newE,NODES().filter(n=>!newN.includes(n)),Math.max(28,Math.min(220,3600/Math.max(1,newN.length))),false);
}
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function replay(){
  if($('frep').classList.contains('run')){stopAnim();return}
  clear();fitAll(400);
  const L=G.albums.map((a,i)=>({a,i})).filter(x=>x.a.ok).sort((x,y)=>(x.a.date||'').localeCompare(y.a.date||'')||x.i-y.i).map(x=>x.a);
  const order=[...L,...G.albums.filter(a=>!a.ok)];
  const seq=[],got=new Set();
  const fd=d=>{if(!d)return'';const p=d.split('-');return `${+p[2]} ${MOIS[+p[1]-1]}`};
  for(const al of order){let first=true;
    const add=n=>{if(got.has(n)||!G.vn.has(n))return;got.add(n);seq.push({n,cap:first?`<span>${al.ok?'Écouté le '+esc(fd(al.date)):'Dans la pile'}</span>${esc(al.title)}`:null});first=false};
    G.nodes.filter(n=>n.albums.includes(al)).forEach(add);
    G.edges.filter(e=>G.ve.has(e)&&e.p.some(p=>p.al===al)).forEach(e=>{add(e.a);add(e.b)})}
  G.nodes.forEach(n=>{if(G.vn.has(n)&&!got.has(n))seq.push({n})});
  play(seq,EDGES().filter(e=>G.ve.has(e)),[],Math.max(45,Math.min(260,12000/Math.max(1,seq.length))),true);
}

/* ---------- gestes ---------- */
function gestures(){
  const P=new Map();let start=null,moved=false,pinch=null;
  const pt=e=>{const r=svg.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);P.set(e.pointerId,pt(e));cancelAnimationFrame(anim);
    if(P.size===1){start={...pt(e),cx:cam.x,cy:cam.y,t:e.target};moved=false}
    if(P.size===2){const [a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:cam.k,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,cx:cam.x,cy:cam.y};moved=true}});
  svg.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,pt(e));
    if(P.size===2&&pinch){const [a,b]=[...P.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;const k=Math.max(.05,Math.min(3.5,pinch.k*d/pinch.d));const wx=(pinch.mx-pinch.cx)/pinch.k,wy=(pinch.my-pinch.cy)/pinch.k;cam.k=k;cam.x=mx-wx*k;cam.y=my-wy*k;apply();return}
    if(P.size===1&&start){const p=pt(e),dx=p.x-start.x,dy=p.y-start.y;if(!moved&&Math.hypot(dx,dy)>7){moved=true;svg.classList.add('drag')}if(moved){cam.x=start.cx+dx;cam.y=start.cy+dy;apply()}}});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)pinch=null;
    if(P.size===0){svg.classList.remove('drag');if(!moved&&start)tap(start.t);start=null}
    else if(P.size===1){const [p]=[...P.values()];start={...p,cx:cam.x,cy:cam.y,t:null}}};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);const p=pt(e);const k=Math.max(.05,Math.min(3.5,cam.k*Math.exp(-e.deltaY*.0015)));cam.x=p.x-(p.x-cam.x)*k/cam.k;cam.y=p.y-(p.y-cam.y)*k/cam.k;cam.k=k;apply()},{passive:false});
}
function tap(t){
  const n=t&&t.closest&&t.closest('.fs-n'),e=t&&t.closest&&t.closest('.fs-e');
  if(n){const node=NODES()[+n.dataset.i];if(sel&&sel.t==='n'&&sel.n===node){goHome();return}selectNode(node);return}
  if(e){selectEdge(EDGES()[+e.dataset.i]);return}
  if(sel)goHome();
}
function zoomBy(f){const v=view();const cx=v.w/2,cy=v.h/2;const k=Math.max(.05,Math.min(3.5,cam.k*f));tween({k,x:cx-(cx-cam.x)*k/cam.k,y:cy-(cy-cam.y)*k/cam.k},300)}

function search(){
  const inp=$('fsq'),box=$('fsug');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  inp.oninput=()=>{const q=norm(inp.value.trim());if(!q){box.classList.remove('on');return}
    const r=NODES().filter(n=>G.vn.has(n)&&norm(n.name).includes(q)).sort((a,b)=>(norm(a.name).startsWith(q)?0:1)-(norm(b.name).startsWith(q)?0:1)||b.deg-a.deg).slice(0,6);
    box.innerHTML=r.length?r.map(n=>`<button data-i="${NODES().indexOf(n)}">${esc(n.name)}<span>${n.deg} fil${n.deg>1?'s':''}</span></button>`).join(''):'<button disabled>Aucun artiste</button>';box.classList.add('on');
    box.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{box.classList.remove('on');inp.value='';inp.blur();selectNode(NODES()[+b.dataset.i])})};
  inp.onkeydown=e=>{if(e.key==='Enter'){const b=box.querySelector('button[data-i]');b&&b.click()}if(e.key==='Escape'){inp.value='';box.classList.remove('on');inp.blur()}};
  inp.onblur=()=>setTimeout(()=>box.classList.remove('on'),180);
}

let mode=ls.get('filMode','all');
function setMode(m){mode=m;ls.set('filMode',m);visible(G,m);
  svg.querySelectorAll('.fs-n').forEach(el=>el.classList.toggle('off',!G.vn.has(NODES()[+el.dataset.i])));
  svg.querySelectorAll('.fs-e').forEach(el=>el.classList.toggle('off',!G.ve.has(EDGES()[+el.dataset.i])));
  document.querySelectorAll('.fseg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
  if(camEl)lod(true)}
function gold(){today(G);
  svg.querySelectorAll('.fs-n').forEach(el=>el.classList.toggle('gd',G.gold.n.has(NODES()[+el.dataset.i])));
  svg.querySelectorAll('.fs-e').forEach(el=>el.classList.toggle('gd',G.gold.e.has(EDGES()[+el.dataset.i])));svg.querySelectorAll('.fs-e.gd,.fs-n.gd').forEach(el=>el.parentNode.appendChild(el));
  const c=$('fgold');if(G.gold.al){c.innerHTML=`<i></i>Aujourd'hui · ${esc(G.gold.al.title)}`;c.hidden=false}else c.hidden=true}
function open(){
  const F=$('fil');
  if(!built){built=true;svg=$('filsvg');render(svg,G,true);camEl=svg.querySelector('.cam');gestures();search();
    $('fzin').onclick=()=>zoomBy(1.4);$('fzout').onclick=()=>zoomBy(1/1.4);$('fzfit').onclick=()=>{home=null;clear();fitAll(600)};
    document.querySelectorAll('.fseg button').forEach(b=>b.onclick=()=>{if(mode===b.dataset.m)return;stopAnim();clear();setMode(b.dataset.m);fitAll(600)});
    $('frep').onclick=replay;$('fgold').onclick=()=>{if(sel&&sel.t==='g'){clear();return}clear();sel={t:'g'};svg.classList.add('sel');svg.querySelectorAll('.fs-n.gd,.fs-e.gd').forEach(el=>{el.classList.add('on');el.parentNode.appendChild(el)});$('fgold').classList.add('act');const l=[...G.gold.n].filter(n=>G.vn.has(n)).sort((a,b)=>b.albums.includes(G.gold.al)-a.albums.includes(G.gold.al));if(l.length){if(l.length>1)arrange(l[0],l.slice(1),[...G.gold.e]);fitNodes(l,700)}};
    addEventListener('keydown',e=>{if(e.key==='Escape'&&F.classList.contains('on')&&document.activeElement!==$('fsq')){sel?clear():close()}});
  }
  F.classList.add('on');document.documentElement.style.overflow='hidden';const lg=F.querySelector('.fleg');lg.classList.remove('out');clearTimeout(open.t);open.t=setTimeout(()=>lg.classList.add('out'),6000);
  setMode(mode);gold();requestAnimationFrame(()=>{fitAll(0);reveal()});
}
let pend=false;window.ICEfil={open:()=>{if(G)open();else pend=true},close:()=>{pend=false;if(built||$('fil').classList.contains('on'))close()}};
function close(){$('fil').classList.remove('on');document.documentElement.style.overflow='';if(svg){stopAnim();clear()}}

Promise.all([fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[]),fetch('data/queue.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[]),fetch('data/feats.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>({})),fetch('data/artists.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>({}))])
.then(([L,P,F,A])=>{for(const k in A)ART[k.toLowerCase().replace(/\s+/g,' ').trim()]=A[k];G=build(L,P,F);if(!G.nodes.length)return;layout(G);today(G);visible(G,'all');preview();if(pend){pend=false;open()}});
})();
