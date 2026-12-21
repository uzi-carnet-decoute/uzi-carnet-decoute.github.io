(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

/* ---------- onglets ---------- */
let cur='today';const pos={};
function go(t,keep){
  if(t===cur){if(t!=='fil')scrollTo({top:0,behavior:'smooth'});return}
  pos[cur]=scrollY;
  if(cur==='fil'){document.body.classList.remove('tfil');window.ICEfil&&ICEfil.close()}
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.dataset.v===t));
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-current',b.dataset.t===t?'page':'false'));
  cur=t;
  if(t==='fil'){document.body.classList.add('tfil');window.ICEfil&&ICEfil.open()}
  else if(!keep)requestAnimationFrame(()=>scrollTo(0,pos[t]||0));
}
window.ICEtab=go;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>go(b.dataset.t));

/* ---------- fiche d'envoi ---------- */
let Q=[],L=[],sel=null;
const draft=ls.get('sendDraft',{});
Promise.all([fetch('data/queue.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[]),fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>[])]).then(([q,l])=>{Q=q;L=l;const m=l.reduce((t,x)=>t+(+x.minutes||0),0);$('vcS').textContent=`${l.length} écoute${l.length>1?'s':''} · ${q.length} dans la pile`;$('vrS').textContent=`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} d'écoute`});
const S=$('send'),C=$('scard');
function todayPick(){const p=ls.get('qpick',null);if(p&&p.date===dkey(new Date()))return Q.find(a=>a.title===p.title)||null;return null}
function cover(a){return a&&a.cover?`<img src="${esc(a.cover)}" alt="">`:`${esc(((a&&a.title)||'?').trim()[0]||'?')}`}
const fr=v=>String(v).replace('.',',');
function msg(){
  const a=sel||{title:$('zoT').value.trim(),artist:$('zoA').value.trim()};
  const d=$('zsD').value?new Date($('zsD').value+'T12:00'):new Date();
  const nn=$('zsNN').checked,n=$('zsN').value,f=$('zsF').value.trim(),r=$('zsR').value.trim();
  const lines=['ICE · nouvelle écoute',`Album : ${a.title||'?'}${a.artist?' — '+a.artist:''}${a.year?' ('+a.year+')':''}`,`Écouté le : ${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`,`Note : ${nn?'pas noté':fr(n)+'/10'}`];
  if(f)lines.push(`Son préféré : ${f}`);
  if(r)lines.push(`Mon avis : ${r}`);
  if(a.apple)lines.push(`Apple Music : ${a.apple}`);
  lines.push('',sel&&L.includes(sel)&&!sel.pending?'Mets à jour sa fiche dans mon carnet.':'Ajoute-le à mon carnet'+(sel&&Q.includes(sel)?' et enlève-le de la pile.':'.'));
  return lines.join('\n');
}
function pend(cp){
  if(!window.ICEpending||(sel&&L.includes(sel)&&!sel.pending))return toast('Fiche envoyée','Elle arrive dans ton carnet dès que je la reçois.');
  const a=sel||{title:$('zoT').value.trim(),artist:$('zoA').value.trim()};if(!a.title)return;
  const nn=$('zsNN').checked;
  ICEpending.add({date:$('zsD').value||dkey(new Date()),title:a.title,artist:a.artist,year:a.year,cover:a.cover,apple:a.apple,minutes:a.minutes,rating:nn?null:+$('zsN').value,fav_track:$('zsF').value.trim(),note:$('zsR').value.trim()});
  delete draft[(sel&&sel.title)||'_autre'];ls.set('sendDraft',draft);
  try{sessionStorage.setItem('iceJust',a.title)}catch(e){}
  toast('Ajouté à ton carnet','En attente, le temps que je complète la fiche.');setTimeout(()=>location.reload(),cp?2200:1400);
}
function save(){const k=(sel&&sel.title)||'_autre';draft[k]={n:$('zsN').value,nn:$('zsNN').checked,f:$('zsF').value,r:$('zsR').value,oT:$('zoT').value,oA:$('zoA').value};ls.set('sendDraft',draft);$('zsP').textContent=msg()}
function setAlb(a){
  sel=a;$('zpick').classList.remove('on');
  const isO=!a;$('zother').classList.toggle('on',isO);
  $('zalb').innerHTML=`<span class="cv">${isO?'+':cover(a)}</span><span><b>${isO?'Autre album':esc(a.title)}</b><small>${isO?'Écris le titre et l\'artiste':esc(a.artist)+(a.year?' · '+esc(a.year):'')}</small></span><em>Changer</em>`;
  const d=draft[(a&&a.title)||'_autre']||{};
  $('zsN').value=d.n!=null?d.n:7;$('zsNN').checked=!!d.nn;$('zsF').value=d.f||'';$('zsR').value=d.r||'';$('zoT').value=d.oT||'';$('zoA').value=d.oA||'';
  note();$('zsP').textContent=msg();
}
const nq=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const byArt=(p,q)=>nq(p.artist).localeCompare(nq(q.artist),'fr')||(q.year||0)-(p.year||0)||nq(p.title).localeCompare(nq(q.title),'fr');
const findA=t=>Q.find(a=>a.title===t)||L.find(a=>a.title===t);
function list(q){
  const t=todayPick(),k=nq(q||''),m=a=>!k||nq(a.title+' '+a.artist).includes(k);
  const row=(a,tag,cls='')=>`<button data-t="${esc(a.title)}" class="${cls}">${a.cover?`<img src="${esc(a.cover)}" alt="" loading="lazy">`:'<i></i>'}<span><b>${esc(a.title)}</b><span>${esc(a.artist)}${tag}</span></span></button>`;
  let h='';if(t&&m(t))h+=row(t,' · tiré ce matin','td');
  h+=[...Q].filter(a=>a!==t&&m(a)).sort(byArt).map(a=>row(a,'')).join('');
  const ls2=[...L].filter(m).sort(byArt);if(ls2.length)h+=ls2.map(a=>row(a,' · déjà écouté')).join('');
  $('zplist').innerHTML=h+`<button data-o="1"><i></i><span><b>Autre album…</b><span>pas dans la pile</span></span></button>`;
  $('zplist').querySelectorAll('button').forEach(b=>b.onclick=()=>setAlb(b.dataset.o?null:findA(b.dataset.t)));
}
function note(){$('zsNo').innerHTML=$('zsNN').checked?'—':`${fr($('zsN').value)}<small>/10</small>`;$('zsN').disabled=$('zsNN').checked}
async function open(){
  try{const [q,l]=await Promise.all([fetch('data/queue.json',{cache:'no-store'}).then(r=>r.json()),fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json())]);Q=q;L=l}catch(e){}
  C.innerHTML=`<button class="x" id="zsx" aria-label="Fermer">×</button>
<h3>Envoyer<br>à Claude.</h3><p class="zsub">Ta fiche d'écoute, prête à coller dans notre conversation.</p>
<label class="fl">Album</label><button class="zalb" id="zalb" type="button"></button>
<div class="zpick" id="zpick"><input id="zpq" type="text" placeholder="Chercher dans la pile" autocomplete="off"><div id="zplist"></div></div>
<div class="zother" id="zother"><input id="zoT" type="text" placeholder="Titre"><input id="zoA" type="text" placeholder="Artiste"></div>
<label class="fl" for="zsD">Écouté le</label><input id="zsD" type="date" value="${dkey(new Date())}">
<label class="fl" for="zsN">Ma note</label><div class="znote"><output id="zsNo"></output><input id="zsN" type="range" min="0" max="10" step="0.5" value="7" aria-label="Note sur 10"></div>
<label class="nn"><input id="zsNN" type="checkbox">Je ne note pas cet album</label>
<label class="fl" for="zsF">Son préféré</label><input id="zsF" type="text" placeholder="Le titre qui t'a marqué">
<label class="fl" for="zsR">Mon avis</label><textarea id="zsR" placeholder="Ce que t'en as pensé…"></textarea>
<details class="zprev"><summary>Aperçu du message</summary><div id="zsP"></div></details>
<div class="sact"><button class="go" id="zsgo">Envoyer</button><button class="cp" id="zscp">Copier</button></div>
<p class="hint2">« Envoyer » ouvre le partage de ton iPhone. Choisis Claude, ou colle le message ici dans notre conversation.</p>`;
  $('zsx').onclick=close;$('zalb').onclick=()=>{const p=$('zpick');p.classList.toggle('on');if(p.classList.contains('on')){list('');$('zpq').value='';$('zpq').focus()}};
  $('zpq').oninput=e=>list(e.target.value);
  ['zsN','zsNN','zsF','zsR','zsD','zoT','zoA'].forEach(id=>$(id).addEventListener('input',()=>{note();save()}));$('zsNN').addEventListener('change',()=>{note();save()});
  $('zsgo').onclick=async()=>{const t=msg();if(navigator.share){try{await navigator.share({text:t});pend();return}catch(e){if(e&&e.name==='AbortError')return}}copy(t,true).then(ok=>{if(ok)setTimeout(()=>pend(1),1600)})};
  $('zscp').onclick=()=>copy(msg());
  setAlb(todayPick()||Q[0]||null);
  S.classList.add('on');document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>requestAnimationFrame(()=>S.classList.add('show')));
}
function close(){S.classList.remove('show');document.documentElement.style.overflow=cur==='fil'?'hidden':'';setTimeout(()=>S.classList.remove('on'),280)}
async function copy(t,fb){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(_){}ta.remove()}
  toast(ok?'Message copié':'Copie impossible',ok?'Colle-le dans notre conversation Claude.':'Ouvre l\'aperçu et copie-le à la main.');return ok}
addEventListener('load',()=>{let j=null;try{j=sessionStorage.getItem('iceJust');sessionStorage.removeItem('iceJust')}catch(e){}if(j)setTimeout(()=>toast(j,'En attente dans ton carnet'),600)});
let tt;function toast(a,b){const t=$('toast');t.innerHTML=`${esc(a)}<small>${esc(b)}</small>`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
$('sendbtn').onclick=open;
S.addEventListener('click',e=>{if(e.target===S)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.classList.contains('on'))close()});

/* ---------- calendrier : albums du jour ---------- */
const JO=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
let pop=null;
function closePop(){if(pop){pop.remove();pop=null;document.querySelectorAll('.day.sel').forEach(x=>x.classList.remove('sel'))}}
document.addEventListener('click',async e=>{
  const d=e.target.closest('.day[data-d]');
  if(!d){if(pop&&!e.target.closest('.dpop'))closePop();return}
  e.stopPropagation();
  if(pop&&pop.dataset.d===d.dataset.d){closePop();return}
  closePop();
  let all=L;if(!all.length){try{all=await fetch('data/albums.json',{cache:'no-store'}).then(r=>r.json());L=all}catch(_){}}
  const A=all.map((a,k)=>[a,k]).sort((p,q)=>String(q[0].date).localeCompare(String(p[0].date))||q[1]-p[1]).map(x=>x[0]);
  const day=A.filter(a=>a.date===d.dataset.d).reverse();if(!day.length)return;
  const dt=new Date(d.dataset.d+'T12:00');
  pop=document.createElement('div');pop.className='dpop';pop.dataset.d=d.dataset.d;
  pop.innerHTML=`<div class="dk">${JO[dt.getDay()]} ${dt.getDate()} ${MS[dt.getMonth()]}</div><div class="dn2">${day.length} album${day.length>1?'s':''} écouté${day.length>1?'s':''}</div>`+day.map(a=>`<button class="dr" data-i="${A.indexOf(a)}"><img src="${esc(a.cover)}" alt=""><span><b>${esc(a.title)}</b><small>${esc(a.artist)}</small></span></button>`).join('');
  document.body.appendChild(pop);d.classList.add('sel');
  const r=d.getBoundingClientRect(),w=pop.offsetWidth,hh=pop.offsetHeight,vw=document.documentElement.clientWidth;
  let x=r.left+r.width/2-w/2;x=Math.max(10,Math.min(vw-w-10,x));
  const below=r.bottom+10+hh<innerHeight-80;const y=below?r.bottom+10:r.top-10-hh;
  pop.style.left=x+'px';pop.style.top=(y+scrollY)+'px';pop.classList.add(below?'bl':'ab');
  pop.style.setProperty('--ax',(r.left+r.width/2-x)+'px');
  requestAnimationFrame(()=>pop&&pop.classList.add('on'));
  pop.querySelectorAll('.dr').forEach(b=>b.addEventListener('click',()=>setTimeout(closePop,0)));
},true);
addEventListener('resize',closePop);
})();
