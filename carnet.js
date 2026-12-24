/* Bakus · badge, calendrier, relevé, grille et mur de pochettes */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const WD=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fdate=s=>UZI.fdate(s);
const root=document.documentElement.style;
let A=[],i=0,cm,per='m';

/* ---------- couleurs : celles de la pochette, calculées dans uzi.js ---------- */
const colors=a=>UZI.palette(a).then(p=>({dom:p.dom,acc:p.acc,ink:'#f4f1ea',stamp:p.ink}));
function paint(a){colors(a).then(p=>{if(A[i]!==a)return;
  root.setProperty('--acc',p?.acc||a.accent||'#6fcf97');root.setProperty('--dom',p?.dom||'#2a2a2a');root.setProperty('--hink',p?.ink||'#f4f1ea');
  if(p?.stamp)root.setProperty('--stamp',p.stamp);else root.removeProperty('--stamp')})}

/* ---------- badge ---------- */
const bars=s=>{let h=0,o='';for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;for(let k=0;k<46;k++){h=(h*1103515245+12345)>>>0;o+=`<i style="width:${1+(h>>>28)%3}px;margin-right:${1+(h>>>24)%3}px"></i>`}return o};
const clip=`<svg class="clip" viewBox="0 0 62 86" aria-hidden="true"><defs><linearGradient id="mtl" x1="0" x2="1"><stop offset="0" stop-color="#6d6d6d"/><stop offset=".35" stop-color="#f4f4f4"/><stop offset=".6" stop-color="#9a9a9a"/><stop offset="1" stop-color="#e6e6e6"/></linearGradient></defs><ellipse cx="31" cy="20" rx="12" ry="17" fill="none" stroke="url(#mtl)" stroke-width="5"/><path d="M22 34 C14 46 16 62 24 72 L38 72 C46 62 48 46 40 34" fill="none" stroke="url(#mtl)" stroke-width="5.5" stroke-linecap="round"/><rect x="21" y="68" width="20" height="16" rx="5" fill="url(#mtl)"/></svg>`;
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*\(feat.*$/,'').trim();
const circ=(t,c='')=>`<span class="circ${c}">${t}<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M3 24 C0 8,8 3,48 2 C92 0,101 4,99 21 C98 37,90 39,50 39 C9 40,1 36,1.5 21 C2 10,3 5,14 0.8"/></svg></span>`;
/* le coup de cœur : l'invité passe dessous en plus petit, l'écriture suit la longueur du titre, et un titre long prend toute la largeur */
const coup=t=>{const m=/^(.+?)\s*[([]\s*((?:feat|ft|avec|with)\b\.?\s*[^)\]]+)[)\]]\s*(.*)$/i.exec(t),a=m?(m[1]+' '+m[3]).trim():String(t),g=m?m[2].trim():'',mot=Math.max(...a.split(/\s+/).map(x=>x.length)),n=Math.max(a.length,mot>14?mot*2.2:0);
  return `<div class="row cdc${n>12||g?' lg':''}"><span>Coup de cœur</span><div class="hand">${circ(`<b>${esc(a)}</b>${g?`<small>${esc(g)}</small>`:''}`,n>50?' s3':n>30?' s2':n>18?' s1':'')}</div></div>`};
const trk=(a,t)=>a.fav_track&&norm(t)===norm(a.fav_track)?circ(esc(t)):esc(t);
const holes='<div class="holes"><i></i><i class="slot"></i><i></i></div>';
const row=(l,v)=>v?`<div class="row"><span>${l}</span><div class="hand">${v}</div></div>`:'';
const secs=t=>String(t||'').split(':').map(Number).reduce((a,v)=>a*60+(v||0),0);
const dur=t=>{const p=String(t||'').split(':');return p.length===3?`${+p[0]} h ${p[1]}`:t};

function badge(a,n){
  const no=`N° ${String(n).padStart(3,'0')}.`,nt=a.tracklist?.length;
  const avg=nt&&a.duration?Math.round(secs(a.duration)/nt):0;
  const same=A.slice(A.indexOf(a)).filter(x=>x.artist===a.artist).length; // A va du plus récent au plus ancien
  const wd=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][pd(a.date).getDay()];
  const front=`<div class="sleeve front">${holes}<article class="card">
    <div class="top"><h2 class="big">Album<br>du jour.</h2><span class="no">${no}</span></div>
    <div class="rule"></div>
    <p class="sub">${esc(a.title)}<br>${esc(a.artist)}${a.year?`, ${esc(a.year)}`:''}</p>
    <div class="photo"><img src="${esc(a.cover||UZI.gen(a))}" alt="Pochette de ${esc(a.title)}">${a.fav?'<div class="fav">★ Album de l\'année</div>':''}<div class="stamp">ÉCOUTÉ<b>${esc(fdate(a.date).replace(/ \d{4}$/,''))}</b></div></div>
    <div class="rows">
      ${row('Artiste',esc(a.artist)+(a.origin?` <small>· ${esc(a.origin)}</small>`:''))}
      ${row('Sortie',esc(a.released)+(a.label?` <small>· ${esc(a.label)}</small>`:''))}
      ${row('Durée',esc(dur(a.duration))+(nt?` <small>· ${nt} titres</small>`:''))}
      ${row('Genre',esc(a.genre))}
      ${a.fav_track?coup(a.fav_track):''}
      ${a.producers?row('Prods',`<small>${esc(a.producers)}</small>`):''}
      ${a.about?`<div class="row wide"><span>À savoir</span><div class="hand about">${esc(a.about)}</div></div>`:''}
    </div>
    ${UZI.mus(a,{c:'listen',p:'Écouter sur ',i:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5.2l12-2.7v12.8a2.5 2.5 0 1 1-2-2.45V7.1l-8 1.8z"/></svg>'})}
    <div class="foot"><span class="big">Played.</span><div class="bars">${bars(a.date+a.title)}</div></div>
  </article><div class="glare"></div></div>`;
  const back=`<div class="sleeve back">${holes}<article class="card">
    <div class="top"><h2 class="big">Face B.</h2><span class="no">${no}</span></div>
    <div class="rule"></div>
    <p class="sub">Écouté un ${wd}<br>${esc(fdate(a.date))}</p>
    <div class="row" style="grid-template-columns:7.2em minmax(0,1fr)"><span>Ma note</span><div class="score">${a.rating!=null?`<b>${esc(String(a.rating).replace('.',','))}</b><span class="hand">/ 10</span>`:'<span class="hand">à noter…</span>'}</div></div>
    ${a.note?row('Mon avis',`<div class="about">${esc(a.note)}</div>`):''}
    ${(a.re||[]).map(r=>row('Réécouté',`<div class="about">${esc(fdate(r.date))}${r.rating!=null?` · ${esc(String(r.rating).replace('.',','))}/10`:''}${r.note?`<br>${esc(r.note)}`:''}</div>`)).join('')}
    <div class="rows" style="margin-top:0">
      ${nt>12?`<div class="row" style="display:block"><span>Titres · ${nt}</span><ol class="tl hand long">${a.tracklist.map(t=>`<li>${trk(a,t)}</li>`).join('')}</ol></div>`:nt?row('Titres',`<ol class="tl">${a.tracklist.map(t=>`<li>${trk(a,t)}</li>`).join('')}</ol>`):''}
    </div>
    <div class="chips">${avg?`<span>${Math.floor(avg/60)}:${String(avg%60).padStart(2,'0')} / titre</span>`:''}<span>${same>1?`${same}ᵉ album de ${esc(a.artist)} ici`:`1er album de ${esc(a.artist)} ici`}</span>${a.year?`<span>${esc(a.year)}</span>`:''}</div>
    <div class="foot"><span class="big">Side B.</span><div class="bars">${bars(a.title+a.date)}</div></div>
  </article><div class="glare"></div></div>`;
  return `${clip}<div class="inner" id="inner" role="button" tabindex="0" aria-label="Retourner le badge">${front}${back}</div>`;
}
function kick(){const b=$('badge');b.classList.remove('kick');void b.offsetWidth;b.classList.add('kick')}

function show(k,scroll){
  i=Math.max(0,Math.min(A.length-1,k));const a=A[i];
  $('badge').innerHTML=badge(a,A.length-i);kick();paint(a);
  $('pos').textContent=fdate(a.date);acts(a);
  $('prev').disabled=i>=A.length-1;$('next').disabled=i<=0;
  if(location.hash)history.replaceState(null,'',location.pathname);
  if(scroll){window.ICEtab&&ICEtab('today',1);requestAnimationFrame(()=>$('stage').scrollIntoView({behavior:'smooth'}))}
}

function acts(a){
  const vis=UZI.mode==='visite',B=[['Page artiste',()=>UZI.artist(UZI.names(a.artist)[0])],['Partager',()=>UZI.share(a)]];
  if(!vis){B.push(['Réécouté',()=>UZI.note(a)]);if(UZI.db.local(a)&&UZI.reste(a))B.push(['Modifier',()=>UZI.note(a,{edit:true})])}
  $('bacts').replaceChildren(...B.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;return b}));
}

/* ---------- calendrier ---------- */
function cal(){
  const y=cm.getFullYear(),m=cm.getMonth(),f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),t=key(new Date());
  $('mt').textContent=MO[m][0].toUpperCase()+MO[m].slice(1)+' '+y;
  let o=['L','M','M','J','V','S','D'].map(d=>`<div class="dn">${d}</div>`).join('');
  for(let k=0;k<f;k++)o+='<div class="day off"></div>';
  for(let d=1;d<=n;d++){const s=key(new Date(y,m,d)),j=A.filter(a=>UZI.jours(a).includes(s)),x=j.length?A.indexOf(j.find(a=>a.date===s)||j[0]):-1,c=j.length,W=UZI.vidsDu?UZI.vidsDu(s):[],w=W.length?'<i class="vj"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg></i>':'',wl=W.length?`${W.length} vidéo${W.length>1?'s':''}`:'';
    o+=x>=0?`<button class="day has${s===t?' today':''}" data-d="${s}" aria-label="${d} ${MO[m]} : ${j.map(a=>esc(a.title)).join(', ')}${wl&&', '+wl}"><img src="${esc(UZI.thumb(A[x].cover,200))}" alt=""><span>${d}</span>${w}${c>1?`<b class="ct">×${c}</b>`:''}</button>`:w?`<button class="day vid${s===t?' today':''}" data-d="${s}" aria-label="${d} ${MO[m]} : ${wl}"><u>${d}</u>${w}</button>`:`<div class="day${s===t?' today':''}">${d}</div>`}
  $('cal').innerHTML=o;$('calV').hidden=!/class="vj"/.test(o);
}
UZI.recal=()=>{if($('cal').innerHTML)cal()};

/* ---------- récap ---------- */
const streaks=L=>UZI.record(L.flatMap(UZI.jours));
function barsHTML(m,lab){const e=Object.entries(m).sort((p,q)=>q[1]-p[1]).slice(0,5);if(!e.length)return '<p class="none">Rien encore.</p>';const mx=e[0][1];return e.map(([k,v])=>`<div class="bar"><em>${esc(lab?lab(k):k)}</em><span><i style="width:${v/mx*100}%"></i></span><b>${v}</b></div>`).join('')}
function lineup(L){
  const c={};L.forEach(a=>UZI.names(a.artist).flatMap(n=>n.split(/\s+x\s+/i)).forEach(n=>{n=n.trim();if(n)c[n]=(c[n]||0)+1}));
  L.forEach(a=>(a.tracklist||[]).forEach(t=>{const m=t.match(/feat\.?\s*([^)]+)\)/i);if(m)UZI.names(m[1]).forEach(n=>{n=n.trim();if(n&&!(n in c))c[n]=0})}));
  const e=Object.entries(c).sort((p,q)=>q[1]-p[1]||p[0].localeCompare(q[0]));
  if(!e.length)return '<p class="none">Personne à l\'affiche pour l\'instant.</p>';
  const main=e.filter(x=>x[1]>0),guests=e.filter(x=>x[1]===0).slice(0,18);
  const top=main[0][1],t1=main.filter(x=>x[1]===top),t2=main.filter(x=>x[1]<top);
  const j=(arr,cl)=>arr.length?`<span class="r ${cl}">${arr.map(([n,v])=>`<span>${esc(n)}${v>1?`<sup>×${v}</sup>`:''}</span>`).join('<span class="dot">•</span>')}</span>`:'';
  return j(t1,'r1')+j(t2,'r2')+(guests.length?`<span class="rule"></span>${j(guests,'r3')}`:'');
}
function recap(){
  const now=new Date(),L=A.filter(a=>{const d=pd(a.date);return per==='a'||(d.getFullYear()===now.getFullYear()&&(per==='y'||d.getMonth()===now.getMonth()))});
  const min=L.reduce((s,a)=>s+(a.minutes||Math.round(secs(a.duration)/60)||0),0),R=L.filter(a=>a.rating!=null);
  const art={},gen={},day={};L.forEach(a=>{art[a.artist]=(art[a.artist]||0)+1;if(a.genre)gen[a.genre]=(gen[a.genre]||0)+1;const w=(pd(a.date).getDay()+6)%7;day[w]=(day[w]||0)+1});
  const k=[[L.length,'albums écoutés',1],[min>=120?(min/60).toFixed(1).replace('.',','):min,min>=120?'heures':'minutes'],[Object.keys(art).length,'artistes différents'],[R.length?(R.reduce((s,a)=>s+ +a.rating,0)/R.length).toFixed(1).replace('.',','):'–','note moyenne'],[streaks(L),'meilleure série (jours)']];
  const now2=new Date(),hh=String(now2.getHours()).padStart(2,'0')+':'+String(now2.getMinutes()).padStart(2,'0');
  const ln=(l,v)=>`<div class="l"><span>${l}</span><i></i><b>${esc(v)}</b></div>`;
  const tm=min>=60?`${Math.floor(min/60)} h ${String(min%60).padStart(2,'0')}`:`${min} min`;
  const avg=R.length?(R.reduce((s,a)=>s+ +a.rating,0)/R.length).toFixed(1).replace('.',',')+'/10':'—';
  $('kpis').innerHTML=`<div class="c"><div class="shop">Bakus</div><div class="sm">${esc({m:'Relevé du mois',y:'Relevé de l\'année',a:'Relevé complet'}[per])} — ${esc(fdate(key(now2)))} ${hh}</div></div><hr>
  ${ln('Albums écoutés',L.length)}${ln('Temps d\'écoute',tm)}${ln('Artistes',new Set(L.flatMap(a=>UZI.names(a.artist))).size)}${ln('Note moyenne',avg)}${ln('Meilleure série',streaks(L)+' j')}<hr>
  <div class="l tot"><span>Total</span><i></i><b>${L.length} album${L.length>1?'s':''}</b></div><div class="l sm"><span>Payé en</span><i></i><b>oreilles</b></div><hr>
  <div class="c sm">Merci de votre visite<br>À la prochaine écoute</div><div class="bc">${bars('ticket'+per+L.length)}</div><div class="c sm">N° ${String(L.length).padStart(6,'0')}</div>`;
  $('rA').innerHTML=lineup(L);$('pP').textContent={m:'Ce mois',y:'Cette année',a:'Depuis le début'}[per];{const h=new Set(L.flatMap(a=>UZI.names(a.artist))).size;$('pC').textContent=`${L.length} album${L.length>1?'s':''} · ${h} tête${h>1?'s':''} d'affiche`;}
  const ink=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return '#fff';const n=parseInt(m[1],16),l=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255;return l>.6?'#111':'#fff'};
  const rk=[...R].sort((p,q)=>q.rating-p.rating);
  $('rB').innerHTML=rk.length?`<div class="rk${rk.length>10?' sl':''}">${rk.map((a,k)=>{const c=a.accent||'#555';return `<button data-i="${A.indexOf(a)}" style="background:${esc(c)};--ri:${ink(c)}" aria-label="Ouvrir ${esc(a.title)}"><span class="rn">${k+1}</span><img src="${esc(UZI.thumb(a.cover,150))}" alt=""><span class="rm"><span class="rt">${esc(a.title)}</span><span class="ra">${esc(a.artist)}${a.year?' · '+esc(a.year):''}</span></span><span class="rsc">${esc(String(a.rating).replace('.',','))}</span></button>`}).join('')}</div>${rk.length>10?`<p class="rkh">${rk.length} albums notés · fais défiler</p>`:''}`:'<p class="none">Donne une note à tes albums pour voir ton classement ici.</p>';
}

function grid(){
  $('grid').innerHTML=A.map((a,k)=>`<button class="mini" data-i="${k}"><div class="pc"><img loading="lazy" src="${esc(UZI.thumb(a.cover,400))}" alt="Pochette de ${esc(a.title)}">${a.pending?'<span class="wt">En attente</span>':''}<em>${esc(a.artist)}</em></div><p><b>${esc(a.title)}</b>${esc(fdate(a.date))}</p></button>`).join('')+`<div class="slot">Prochain album ?</div>`;
}
function wall(){
  const cols=innerWidth>=1000?12:innerWidth>=640?8:6,n=Math.max(cols*3,Math.ceil((A.length+1)/cols)*cols),R=[...A].reverse();
  $('mosaic').style.setProperty('--cols',cols);
  let o=R.map(a=>`<button data-i="${A.indexOf(a)}" aria-label="${esc(a.title)}"><img loading="lazy" src="${esc(UZI.thumb(a.cover,150))}" alt=""></button>`).join('');
  for(let k=A.length;k<n;k++)o+=`<div class="ghost">${String(k+1).padStart(3,'0')}</div>`;
  $('mosaic').innerHTML=o;
  $('wcount').textContent=`${A.length} pochette${A.length>1?'s':''} · ${n-A.length} cases à remplir`;
}
let rw;addEventListener('resize',()=>{clearTimeout(rw);rw=setTimeout(wall,200)});
function stats(){
  $('sN').textContent=A.length;
  $('sM').textContent=A.reduce((s,a)=>s+(a.minutes||0),0);
  const c=UZI.serie(A.flatMap(UZI.jours)).n;
  $('sS').textContent=c;$('sSl').textContent=c>1?'jours d\'affilée':'jour d\'affilée';document.querySelector('.serie').hidden=!c;
}

/* ---------- événements ---------- */
addEventListener('click',e=>{
  if(e.target.closest('#fil,.ov'))return;
  if(e.target.closest('a'))return;
  const f=e.target.closest('#inner');if(f){f.classList.toggle('on');kick();return}
  const t=e.target.closest('.tabs button');if(t){per=t.dataset.p;document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===t));recap();return}
  const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i,true)});
addEventListener('keydown',e=>{
  if(UZI.open||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(e.target.id==='inner'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.classList.toggle('on');kick();return}
  if(e.key==='ArrowLeft'&&i<A.length-1)show(i+1);if(e.key==='ArrowRight'&&i>0)show(i-1)});
$('prev').onclick=()=>show(i+1);$('next').onclick=()=>show(i-1);
$('mp').onclick=()=>{cm.setMonth(cm.getMonth()-1);cal()};$('mn').onclick=()=>{cm.setMonth(cm.getMonth()+1);cal()};
let ly=scrollY,lt=0;addEventListener('scroll',()=>{const now=Date.now();if(Math.abs(scrollY-ly)>140&&now-lt>1800&&scrollY<900){kick();lt=now}ly=scrollY},{passive:true});
addEventListener('claude:export',e=>e.detail.setRows('#grid',A.map(a=>({Date:a.date,Album:a.title,Artiste:a.artist,Année:String(a.year),Note:a.rating??''}))));

fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{
  A=d.map(a=>a.cover?a:{...a,cover:UZI.gen(a)}).map((a,k)=>[a,k]).sort((a,b)=>b[0].date.localeCompare(a[0].date)||b[1]-a[1]).map(x=>x[0]);
  const start=-1;
  cm=pd(A[0]?.date||key(new Date()));cm.setDate(1);
  stats();cal();recap();grid();wall();
  if(A.length)show(start>=0?start:0);else $('stage').hidden=true;
  $('upd').textContent='Dernière écoute : '+(A[0]?fdate(A[0].date):'—');
}).catch(()=>{$('badge').innerHTML='<p class="empty">Le carnet ne charge pas. Vérifie ta connexion et rouvre la page.</p>'});

}
