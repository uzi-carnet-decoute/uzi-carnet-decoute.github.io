(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rng=s=>{let x=hash(s)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}};
const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return .5;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
const MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];

/* doodles originaux (48×48) */
const DOO={
 star:'<path d="M24 5l5.6 12.4 13.4 1.4-10 9 2.9 13.2L24 34.3 12.1 41l2.9-13.2-10-9 13.4-1.4z"/>',
 flame:'<path d="M24 43c-8 0-13-5.5-13-12.5 0-7 6-10.5 6-18 5 3 6.5 7 6.5 10 2-2 3-5 2.5-9 7 4 11 10.5 11 17.5C37 38 32 43 24 43z"/><path d="M24 43c-3.5 0-5.5-2.5-5.5-5.5 0-3.5 3-5 3-8.5 3 2 5.5 4.5 5.5 8.5 0 3-1.5 5.5-3 5.5"/>',
 crown:'<polyline points="6,36 9,14 18,25 24,9 30,25 39,14 42,36 6,36"/><path d="M8 42h32"/>',
 bolt:'<polyline points="27,4 11,27 23,27 19,44 37,19 25,19 27,4"/>',
 heart:'<path d="M24 41S6 30.5 6 18.5C6 12 10.5 8 15.5 8c4 0 7 2.5 8.5 5.5C25.5 10.5 28.5 8 32.5 8 37.5 8 42 12 42 18.5 42 30.5 24 41 24 41z"/>',
 spiral:'<path d="M24 24c0-2 2-3 3.5-2s2 4-.5 5.5-6.5 0-7-3.5 2.5-8 7-8 9.5 4 9 9-6 10-12 9.5-11-6-10.5-12.5 6.5-12.5 13.5-12"/>',
 arrow:'<path d="M6 34c8-14 20-20 34-18"/><polyline points="31,9 40,16 32,24"/>',
 spark:'<path d="M24 4v12M24 32v12M4 24h12M32 24h12M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7"/>',
 eye:'<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="5"/>',
 smile:'<circle cx="24" cy="24" r="19"/><path d="M16 28c4 5 12 5 16 0M17 19v2M31 19v2"/>'
};
const DK=Object.keys(DOO);

let A=[],W=0,els=[],timers=[],seenSet=null,revealed=false;
const board=()=>$('mb');

function build(){
  const mb=board();if(!mb)return;W=mb.clientWidth||360;
  const cols=W<600?2:W<1000?3:4,colW=W/cols,cellH=colW*1.52;
  const out=[];let maxY=0;
  const chrono=[...A].reverse();
  A.forEach((a,k)=>{
    const r=rng(a.title+'|'+a.artist),R=()=>r(),sg=()=>(R()-.5)*2;
    const col=k%cols,row=Math.floor(k/cols),x0=col*colW,y0=row*cellH+(col%2)*cellH*.3+12;
    const seq=chrono.indexOf(a),id=a.title,acc=a.accent||'#c1121f',idx=k;
    const rated=typeof a.rating==='number';
    const s=Math.round(colW*(rated?.64+a.rating/10*.16:.7));
    const frame=['print','pola','torn','bare','print'][Math.floor(R()*5)];
    const extra=frame==='pola'?23:0;
    const cx=x0+colW*.5+sg()*colW*.07,top=y0+24+R()*10,cy=top+(s+extra)/2,left=cx-s/2,rot=sg()*6;
    const L=(kind,o,html,cls='',extraStyle='')=>out.push({id:id+':'+kind,seq,ord:o.ord,html:`<div class="${cls}" data-k="${kind}" style="left:${o.x.toFixed(1)}px;top:${o.y.toFixed(1)}px;${o.w?`width:${o.w.toFixed(1)}px;`:''}${o.h?`height:${o.h.toFixed(1)}px;`:''}--r:${(o.r||0).toFixed(1)}deg;${extraStyle}"${o.i!=null?` data-i="${o.i}"`:''}>${html}</div>`,y2:o.y+(o.h||40)});
    let o=0;
    /* pastilles de couleur */
    const dc=[acc,'#ff8a2b','#9fd3ef','#3a0f14','#ffc23d'];
    const nd=1+Math.floor(R()*2);
    for(let d=0;d<nd;d++){const z=colW*(.14+R()*.16);L('dot'+d,{x:x0+R()*(colW-z),y:y0+R()*(cellH*.75),w:z,h:z,ord:o++},'','dot',`background:${dc[Math.floor(R()*dc.length)]}`)}
    /* pochette */
    L('cov',{x:left,y:top,w:s+(frame==='print'?10:frame==='pola'?14:0),h:s+extra+(frame==='print'?10:frame==='pola'?37-23:0),r:rot,i:idx,ord:o++},`<img src="${esc(a.cover)}" alt="${esc(a.title)}" loading="lazy">${frame==='pola'?`<em>${esc(a.title)}</em>`:''}`,`it cov ${frame}`);
    /* fixation */
    if(frame==='bare'||frame==='pola'&&R()<.5)L('pin',{x:cx-8,y:top-4,ord:o++},'','pin');
    else{const tw=colW*(.26+R()*.1),dark=R()<.18,lft=R()<.5;L('tape',{x:lft?left-tw*.32:left+s-tw*.68,y:top-4,w:tw,r:(lft?-38:38)+sg()*6,ord:o++},'',`it tape${dark?' dark':''}`);
      if(frame==='torn')L('tape2',{x:left+s-colW*.16,y:top+s-8,w:colW*.24,r:-35+sg()*8,ord:o++},'','it tape')}
    /* sticker artiste */
    const art=a.artist.split(/\s*&\s*|\s*,\s*/)[0];const light=lum(acc)>.6;
    L('stk',{x:left-14+R()*8,y:top+s*(.16+R()*.14),r:sg()*8,i:idx,ord:o++},esc(art),`it stk${R()<.35?' rd':''}`,`background:${R()<.3?'#151515':acc};color:${R()<.3||!light?'#fff':'#151515'}`);
    /* tampon date */
    const p=String(a.date||'').split('-');if(p.length===3)L('stp',{x:left+s*.3+R()*s*.15,y:top-26-R()*6,r:-6+sg()*5,ord:o++},`${+p[2]} ${MO[+p[1]-1]} ${p[0].slice(2)}`,'it stp');
    /* post-it note */
    if(rated){const z=colW*.4;const c=a.rating>=8?'red':a.rating>=5?'yel':R()<.5?'blu':'ora';
      const w=a.rating>=9?'classique':a.rating>=7?'lourd':a.rating>=5?'pas mal':'bof';
      L('pi',{x:left+s-z*.62,y:top+s+extra-z*.55,w:z,h:z,r:sg()*9,i:idx,ord:o++},`<b>${a.rating}<small>/10</small></b><span>${w}</span>`,`it pi ${c}`)}
    /* son préféré */
    if(a.fav_track)L('fav',{x:left-10+R()*8,y:top+s*.72+extra,r:sg()*4,i:idx,ord:o++},`<i>♥</i>${esc(a.fav_track)}`,'it strip');
    /* origine */
    if(a.origin&&R()<.75){const city=a.origin.split('/')[0].trim();L('ori',{x:left+s-36+R()*8,y:top+s*.3+R()*s*.12,r:sg()*12,ord:o++},`<span>${esc(city)}</span>`,'it ori',`background:#151515;color:${light?acc:'#f4efe4'}`)}
    /* ton avis */
    if(a.note){let t=a.note.split(/(?<=[.!?])\s/)[0];if(t.length>78)t=t.slice(0,76).replace(/\s\S*$/,'')+'…';
      const mw=colW*.82;L('memo',{x:x0+colW*.09+sg()*colW*.04,y:top+s+extra+(rated?colW*.22:16),w:mw,r:sg()*3,ord:o++},esc(t),'it memo')}
    /* doodle */
    const dk=DK[hash(art)%DK.length],dz=34+R()*14;
    L('doo',{x:R()<.5?x0+4:x0+colW-dz-4,y:top+s*(.25+R()*.4),w:dz,h:dz,r:sg()*15,ord:o++},`<svg viewBox="0 0 48 48" width="100%" height="100%" style="stroke:${R()<.5?'#c1121f':'#151515'}">${DOO[dk]}</svg>`,'it doo');
  });
  out.forEach(e=>maxY=Math.max(maxY,e.y2));
  const H=Math.max(maxY+70,cellH);
  mb.style.height=H+'px';
  mb.innerHTML=out.map(e=>e.html).join('')+`<div class="end" style="top:${H-52}px">la suite au prochain album…</div>`;
  els=[...mb.children].slice(0,out.length).map((n,j)=>({n,id:out[j].id,seq:out[j].seq,ord:out[j].ord}));
  $('mbcount').textContent=`${A.length} album${A.length>1?'s':''} · ${els.length} éléments collés`;
  if(seenSet===null)seenSet=new Set(ls.get('mbSeen',[]));
  if(!revealed)els.forEach(e=>{if(!seenSet.has(e.id))e.n.classList.add('hid')});
}

function stop(){timers.forEach(clearTimeout);timers=[];els.forEach(e=>e.n.classList.remove('hid','in'));$('mbrep').classList.remove('run')}
function play(list,rep){
  timers.forEach(clearTimeout);timers=[];
  list.forEach(e=>{e.n.classList.remove('in');e.n.classList.add('hid')});
  list.sort((a,b)=>a.seq-b.seq||a.ord-b.ord);
  const n=list.length,albums=new Set(list.map(e=>e.seq)).size;
  const per=Math.max(45,Math.min(120,(rep?9000:4500)/Math.max(1,n))),gap=Math.max(120,Math.min(500,(rep?2500:1200)/Math.max(1,albums)));
  let t=150,last=null;
  list.forEach(e=>{if(last!==null&&e.seq!==last)t+=gap;last=e.seq;const at=t;t+=per;
    timers.push(setTimeout(()=>{e.n.classList.remove('hid');e.n.classList.add('in')},at))});
  timers.push(setTimeout(()=>{list.forEach(e=>e.n.classList.remove('in'));$('mbrep').classList.remove('run')},t+700));
  if(rep)$('mbrep').classList.add('run');
}
function reveal(){
  if(revealed)return;revealed=true;
  const nw=els.filter(e=>!seenSet.has(e.id));
  els.forEach(e=>seenSet.add(e.id));ls.set('mbSeen',[...seenSet]);
  if(nw.length)play(nw,false);
}
function replay(){if($('mbrep').classList.contains('run')){stop();return}revealed=true;play([...els],true)}

function init(){
  const mb=board();if(!mb)return;
  build();
  $('mbrep').onclick=replay;
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting&&en.intersectionRatio>0){reveal();io.disconnect()}})},{threshold:[0,.05]});io.observe(mb)}
  else reveal();
  let rt;const re=()=>{clearTimeout(rt);rt=setTimeout(()=>{const w=board().clientWidth;if(w&&Math.abs(w-W)>2&&!$('mbrep').classList.contains('run')){build()}},200)};
  addEventListener('resize',re);if('ResizeObserver' in window)new ResizeObserver(re).observe(mb);
}
fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{
  A=d.map((a,k)=>[a,k]).sort((a,b)=>String(b[0].date).localeCompare(String(a[0].date))||b[1]-a[1]).map(x=>x[0]);init();
}).catch(()=>{});
})();
