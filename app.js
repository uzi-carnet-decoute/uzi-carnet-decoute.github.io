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
function msg(){
  const a=sel||{title:$('oT').value.trim(),artist:$('oA').value.trim()};
  const d=$('sD').value?new Date($('sD').value+'T12:00'):new Date();
  const nn=$('sNN').checked,n=$('sN').value,f=$('sF').value.trim(),r=$('sR').value.trim();
  const lines=['ICE · nouvelle écoute',`Album : ${a.title||'?'}${a.artist?' — '+a.artist:''}${a.year?' ('+a.year+')':''}`,`Écouté le : ${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`,`Note : ${nn?'pas noté':n+'/10'}`];
  if(f)lines.push(`Son préféré : ${f}`);
  if(r)lines.push(`Mon avis : ${r}`);
  if(a.apple)lines.push(`Apple Music : ${a.apple}`);
  lines.push('','Ajoute-le à mon carnet'+(sel&&Q.includes(sel)?' et enlève-le de la pile.':'.'));
  return lines.join('\n');
}
function save(){const k=(sel&&sel.title)||'_autre';draft[k]={n:$('sN').value,nn:$('sNN').checked,f:$('sF').value,r:$('sR').value,oT:$('oT').value,oA:$('oA').value};ls.set('sendDraft',draft);$('sP').textContent=msg()}
function setAlb(a){
  sel=a;$('pick').classList.remove('on');
  const isO=!a;$('other').classList.toggle('on',isO);
  $('alb').innerHTML=`<span class="cv">${isO?'+':cover(a)}</span><span><b>${isO?'Autre album':esc(a.title)}</b><small>${isO?'Écris le titre et l\'artiste':esc(a.artist)+(a.year?' · '+esc(a.year):'')}</small></span><em>Changer</em>`;
  const d=draft[(a&&a.title)||'_autre']||{};
  $('sN').value=d.n!=null?d.n:7;$('sNN').checked=!!d.nn;$('sF').value=d.f||'';$('sR').value=d.r||'';$('oT').value=d.oT||'';$('oA').value=d.oA||'';
  note();$('sP').textContent=msg();
}
function list(q){
  const t=todayPick(),nq=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const k=nq(q||'');
  const items=[...(t?[t]:[]),...Q.filter(a=>a!==t)].filter(a=>!k||nq(a.title+' '+a.artist).includes(k));
  $('plist').innerHTML=items.map(a=>`<button data-t="${esc(a.title)}" class="${a===t?'td':''}">${a.cover?`<img src="${esc(a.cover)}" alt="">`:'<i></i>'}<span><b>${esc(a.title)}</b><span>${esc(a.artist)}${a===t?' · tiré ce matin':''}</span></span></button>`).join('')+`<button data-o="1"><i></i><span><b>Autre album…</b><span>pas dans la pile</span></span></button>`;
  $('plist').querySelectorAll('button').forEach(b=>b.onclick=()=>setAlb(b.dataset.o?null:Q.find(a=>a.title===b.dataset.t)));
}
function note(){$('sNo').innerHTML=$('sNN').checked?'—':`${$('sN').value}<small>/10</small>`;$('sN').disabled=$('sNN').checked}
function open(){
  C.innerHTML=`<button class="x" id="sx" aria-label="Fermer">×</button>
<h3>Envoyer<br>à Claude.</h3><p class="sub">Ta fiche d'écoute, prête à coller dans notre conversation.</p>
<label class="fl">Album</label><button class="alb" id="alb" type="button"></button>
<div class="pick" id="pick"><input id="pq" type="text" placeholder="Chercher dans la pile" autocomplete="off"><div id="plist"></div></div>
<div class="other" id="other"><input id="oT" type="text" placeholder="Titre"><input id="oA" type="text" placeholder="Artiste"></div>
<label class="fl" for="sD">Écouté le</label><input id="sD" type="date" value="${dkey(new Date())}">
<label class="fl" for="sN">Ma note</label><div class="note"><output id="sNo"></output><input id="sN" type="range" min="0" max="10" step="1" value="7" aria-label="Note sur 10"></div>
<label class="nn"><input id="sNN" type="checkbox">Je ne note pas cet album</label>
<label class="fl" for="sF">Son préféré</label><input id="sF" type="text" placeholder="Le titre qui t'a marqué">
<label class="fl" for="sR">Mon avis</label><textarea id="sR" placeholder="Ce que t'en as pensé…"></textarea>
<details class="prev"><summary>Aperçu du message</summary><div id="sP"></div></details>
<div class="sact"><button class="go" id="sgo">Envoyer</button><button class="cp" id="scp">Copier</button></div>
<p class="hint2">« Envoyer » ouvre le partage de ton iPhone. Choisis Claude, ou colle le message ici dans notre conversation.</p>`;
  $('sx').onclick=close;$('alb').onclick=()=>{const p=$('pick');p.classList.toggle('on');if(p.classList.contains('on')){list('');$('pq').value='';$('pq').focus()}};
  $('pq').oninput=e=>list(e.target.value);
  ['sN','sNN','sF','sR','sD','oT','oA'].forEach(id=>$(id).addEventListener('input',()=>{note();save()}));$('sNN').addEventListener('change',()=>{note();save()});
  $('sgo').onclick=async()=>{const t=msg();if(navigator.share){try{await navigator.share({text:t});toast('Fiche envoyée','Elle arrive dans ton carnet dès que je la reçois.');return}catch(e){if(e&&e.name==='AbortError')return}}copy(t,true)};
  $('scp').onclick=()=>copy(msg());
  setAlb(todayPick()||Q[0]||null);
  S.classList.add('on');document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>requestAnimationFrame(()=>S.classList.add('show')));
}
function close(){S.classList.remove('show');document.documentElement.style.overflow=cur==='fil'?'hidden':'';setTimeout(()=>S.classList.remove('on'),280)}
async function copy(t,fb){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(_){}ta.remove()}
  toast(ok?'Message copié':'Copie impossible',ok?'Colle-le dans notre conversation Claude.':'Ouvre l\'aperçu et copie-le à la main.')}
let tt;function toast(a,b){const t=$('toast');t.innerHTML=`${esc(a)}<small>${esc(b)}</small>`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
$('sendbtn').onclick=open;
S.addEventListener('click',e=>{if(e.target===S)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.classList.contains('on'))close()});
})();
