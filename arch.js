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

/* couleur dominante de la pochette */
const CC=ls.get('spineCol',{});
function colorOf(src){return new Promise(res=>{
  if(!src)return res(null);if(CC[src])return res(CC[src]);
  const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=28;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,28,28);
    const d=x.getImageData(0,0,28,28).data,B={};
    for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?((mx-mn)/mx):0,k=(r>>5)+','+(g>>5)+','+(b>>5);
      const w=1+sat*3*(mx>40&&mx<245?1:.2);(B[k]=B[k]||{n:0,r:0,g:0,b:0});B[k].n+=w;B[k].r+=r*w;B[k].g+=g*w;B[k].b+=b*w}
    const top=Object.values(B).sort((p,q)=>q.n-p.n)[0];const col=[top.r/top.n,top.g/top.n,top.b/top.n];
    const out={c:hex(col),t:lum(col)>.58?'#151515':'#f4efe4'};CC[src]=out;ls.set('spineCol',CC);res(out)}catch(e){res(null)}};
  im.onerror=()=>res(null);im.src=src;})}

let ALL=[],A=[],open=null;
function shelf(){
  const rack=$('rack');if(!rack)return;
  const set=ALL.map((a,k)=>{const h=hash(a.title+a.artist),w=26+h%15,dh=(h>>4)%22;
    return `<button class="sp${a.ok?'':' pile'}" data-s="${k}" style="--w:${w}px;--dh:${dh}px;--c:${a.col?a.col.c:'#3a3a3a'};--t:${a.col?a.col.t:'#f4efe4'}" ${a.ok?`aria-label="${esc(a.artist)} — ${esc(a.title)}"`:'tabindex="-1" aria-hidden="true"'}><b>${esc(a.artist)}</b><i>${esc(a.title)}</i><small>${a.ok?sd(a.date):''}</small></button>`}).join('');
  rack.innerHTML=set+set+set;
  requestAnimationFrame(()=>{const one=rack.scrollWidth/3;loop.one=one;loop.on=one>rack.clientWidth;rack.scrollLeft=loop.on?one:0;
    $('ahint').hidden=!loop.on});
}
const loop={one:0,on:false};
function onScroll(){const r=$('rack');if(!loop.on)return;if(r.scrollLeft<loop.one*.35)r.scrollLeft+=loop.one;else if(r.scrollLeft>loop.one*1.65)r.scrollLeft-=loop.one}
function pick(btn){
  const k=+btn.dataset.s,a=ALL[k];if(!a||!a.ok)return;
  document.querySelectorAll('.sp.out').forEach(x=>x.classList.remove('out'));
  const af=$('af');
  if(open===k&&af.classList.contains('on')){close();return}
  open=k;document.querySelectorAll(`.sp[data-s="${k}"]`).forEach(x=>x.classList.add('out'));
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
function close(){$('af').classList.remove('on');document.querySelectorAll('.sp.out').forEach(x=>x.classList.remove('out'));open=null}

Promise.all([fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[]),fetch('data/queue.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[])]).then(async([L,P])=>{
  A=L.map((a,k)=>[a,k]).sort((a,b)=>String(b[0].date).localeCompare(String(a[0].date))||b[1]-a[1]).map(x=>x[0]);
  const seen=new Set();ALL=[];
  for(const a of L){const t=a.title.toLowerCase();if(seen.has(t))continue;seen.add(t);ALL.push({...a,ok:true,ref:a})}
  for(const a of P){const t=a.title.toLowerCase();if(seen.has(t))continue;seen.add(t);ALL.push({...a,ok:false})}
  const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  ALL.sort((p,q)=>key(p.artist).localeCompare(key(q.artist),'fr')||(p.year||0)-(q.year||0)||key(p.title).localeCompare(key(q.title),'fr'));
  $('acnt').textContent=`${L.length} écouté${L.length>1?'s':''} · ${P.length} dans la pile`;
  await Promise.all(ALL.map(async a=>{a.col=await colorOf(a.cover)}));
  shelf();
  const rack=$('rack');rack.addEventListener('scroll',onScroll,{passive:true});
  rack.addEventListener('click',e=>{const b=e.target.closest('.sp');if(b)pick(b)});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const r=$('rack');if(!r.offsetParent)return;const one=r.scrollWidth/3;loop.one=one;loop.on=one>r.clientWidth},200)});
  const fix=()=>{const r=$('rack');if(!r.offsetParent)return;loop.one=r.scrollWidth/3;loop.on=loop.one>r.clientWidth;$('ahint').hidden=!loop.on;if(loop.on&&r.scrollLeft<loop.one*.35)r.scrollLeft=loop.one};fix();new MutationObserver(()=>requestAnimationFrame(fix)).observe(document.querySelector('.view[data-v=carnet]'),{attributes:true,attributeFilter:['class']});
});
})();
