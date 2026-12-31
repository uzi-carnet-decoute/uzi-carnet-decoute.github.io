/* Bakus · les sauvegardes : une copie du carnet par jour, gardée sur l'appareil (IndexedDB), qu'on peut visiter.
   On garde les 14 derniers jours, puis la première de chaque mois pendant un an. Si une copie du jour contenait plus que la suivante, elle est mise de côté au lieu d'être remplacée.
   Remettre ne remplace jamais rien tout seul : on ajoute ce qui manque, fiche par fiche ou d'un coup */
(()=>{
const U=UZI,{ls,esc,img,fr,same}=U,NOM='uziSauve';if(!window.indexedDB)return;
let D=null;
const ouvre=()=>D||(D=new Promise((y,n)=>{const r=indexedDB.open(NOM,1);r.onupgradeneeded=()=>r.result.createObjectStore('c',{keyPath:'id'});r.onsuccess=()=>y(r.result);r.onerror=()=>{D=null;n(r.error)}}));
const tx=(m,f)=>ouvre().then(d=>new Promise((y,n)=>{const t=d.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>n(t.error)}));
const toutes=()=>tx('readonly',s=>s.getAll()).then(l=>l.sort((a,b)=>b.at-a.at));
const plein=v=>v!=null&&v!=='',PILE=['uziQueue','uziQAdd','uziQDel'];
/* ce qui a été écrit dans `a` et qui n'est plus dans `b` : albums, avis, notes, mots au dos */
function manque(a,b){
  const o=[];for(const x of a.L){const y=b.L.find(z=>same(z,x));if(!y){o.push({x,q:['album']});continue}const q=[];if(plein(x.note)&&!plein(y.note))q.push('avis');if(x.rating!=null&&y.rating==null)q.push('note');if(plein(x.fav_track)&&!plein(y.fav_track))q.push('son');if(q.length)o.push({x,y,q})}
  for(const m of a.dos||[])if(!(b.dos||[]).some(z=>same(z,m))){const e=o.find(z=>same(z.x,m)),x=a.L.find(z=>same(z,m));if(e)e.mot=m;else if(x)o.push({x,y:b.L.find(z=>same(z,m)),q:['mot'],mot:m})}
  return o}
let L=[],pret=false,file=Promise.resolve();
const photo=()=>({at:Date.now(),mode:U.mode,L:JSON.parse(JSON.stringify(L.map(({about,tracks,...a})=>a))),dos:ls.get('uziDos',null)||[],pile:Object.fromEntries(PILE.map(k=>[k,ls.get(k,null)]))});
const contenu=c=>JSON.stringify([c.L,c.dos,c.pile]);
async function garde(){
  if(!pret||U.mode==='visite')return;const n=photo();if(!n.L.length&&!n.dos.length)return;
  const j=U.dkey(),T=await toutes(),av=T.find(c=>c.id===j);
  if(av&&contenu(av)===contenu(n))return;
  await tx('readwrite',s=>{if(av&&manque(av,n).length)s.put({...av,id:j+'-'+av.at,cote:1});return s.put({...n,id:j})});
  /* le ménage */
  const l=await toutes(),jr=l.filter(c=>!c.cote),mois=new Set(),ok=new Set(jr.slice(0,14).map(c=>c.id));
  for(const c of[...jr].reverse()){const m=c.id.slice(0,7);if(!mois.has(m)){mois.add(m);if(Date.now()-c.at<366*864e5)ok.add(c.id)}}
  l.filter(c=>c.cote&&Date.now()-c.at<60*864e5).slice(0,20).forEach(c=>ok.add(c.id));
  const vieux=l.filter(c=>!ok.has(c.id));if(vieux.length)await tx('readwrite',s=>{vieux.forEach(c=>s.delete(c.id))});
}
const lance=()=>file=file.then(garde).catch(()=>{});
U.data.then(d=>{L=d.L;pret=true;setTimeout(lance,1800);if(navigator.storage&&navigator.storage.persist&&U.mode!=='visite')navigator.storage.persist().catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.hidden)lance()});

/* ---------- remettre ---------- */
function remets(M){
  const k=U.mode==='mien'?'uziAlbums':'icePending';
  for(const m of M){
    if(!m.y){const l=ls.get(k,null)||[];if(!l.some(z=>same(z,m.x))&&!ls.set(k,[...l,{...m.x,...(U.mode==='origine'?{pending:true}:{})}]))throw new Error('Plus de place dans ce navigateur.')}
    else{const p={};if(m.q.includes('avis'))p.note=m.x.note;if(m.q.includes('note'))p.rating=m.x.rating;if(m.q.includes('son'))p.fav_track=m.x.fav_track;if(Object.keys(p).length)U.db.edit(m.y,p)}
    if(m.mot){const l=ls.get('uziDos',null)||[];if(!l.some(z=>same(z,m.mot)))ls.set('uziDos',[...l,m.mot])}}
}
const pl=(n,m)=>`${n} ${m}${n>1&&!/s$/.test(m)?'s':''}`,quand=c=>{const d=new Date(c.at),j=c.id.slice(0,10);return(j===U.dkey()?'Aujourd\'hui':U.fdate(j,false).replace(/^./,x=>x.toUpperCase()))+` à ${d.getHours()} h ${String(d.getMinutes()).padStart(2,'0')}`};
const compte=c=>`${pl(c.L.length,'album')}, ${pl(c.L.filter(a=>plein(a.note)).length,'avis')}`;
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
async function liste(){
  await lance();const T=await toutes().catch(()=>[]),n=photo();
  const v=U.sheet(`<div class="nt0 cpv">${X}<h2 class="hh">Tes<br>sauvegardes.</h2><p>Bakus fait une copie de ton carnet chaque jour où tu l'ouvres. Touche une date pour la visiter : rien ne change tant que tu ne le demandes pas.</p>
  ${T.length?T.map((c,i)=>{const m=manque(c,n).length;return`<button type="button" class="cpl" data-i="${i}"><span><b>${quand(c)}</b><small>${compte(c)}${m?`. ${m>1?m+' fiches ont':'Une fiche a'} quelque chose que tu n'as plus`:''}</small></span></button>`}).join(''):'<p><b>La première copie arrive dans quelques secondes.</b></p>'}
  <p class="cpp">Elles sont sur cet appareil. ${U.cloud&&U.cloud.on?'Ton carnet d\'aujourd\'hui, lui, est aussi en ligne avec ton compte.':'Pour en garder une ailleurs, utilise « Exporter » dans les réglages.'}</p></div>`,'paper');
  v.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)visite(T[+b.dataset.i])})}
function visite(c){
  const n=photo(),M=manque(c,n),A=[...c.L].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const fini=t=>U.reload(t,'Le reste de ton carnet n\'a pas bougé.','carnet');
  const v=U.sheet(`<div class="nt0 cpv">${X}<h2 class="hh">${quand(c).replace(' à ','<br>à ')}.</h2><p>${compte(c)}. Tu regardes une copie.</p>${M.length?`<button type="button" class="b1 w" data-remet>Remettre ce qui manque (${pl(M.length,'fiche')})</button>`:''}<p class="err" role="alert"></p>
  ${A.map((a,i)=>{const m=M.find(z=>z.x===a),y=n.L.find(z=>same(z,a)),d=(c.dos||[]).find(z=>same(z,a)),ch=!m&&y&&plein(a.note)&&a.note!==y.note;return`<article class="cpa"><div class="cpt">${img(a,200)}<div><b>${esc(a.title)}</b><small>${esc(a.artist)}, ${U.fdate(a.date)}</small></div>${a.rating!=null?`<em>${fr(a.rating)}</em>`:''}</div>${plein(a.note)?`<blockquote>${esc(a.note)}</blockquote>`:''}${d?`<p class="cpd">Au dos : ${esc(d.mot)}</p>`:''}${m?`<button type="button" class="b3" data-r="${i}">${m.y?'Remettre sur la fiche':'Remettre dans mon carnet'}</button>`:ch?`<button type="button" class="b3" data-a="${i}">Reprendre cet avis</button>`:''}</article>`}).join('')}</div>`,'paper');
  v.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset;
    try{if(t.remet!=null){await lance();remets(M);return fini('Tout est remis')}
      if(t.r!=null){await lance();remets([M.find(z=>z.x===A[+t.r])]);return fini('C\'est remis')}
      /* un avis différent existe déjà : on le dit avant de le remplacer (il reste dans la copie du jour) */
      if(t.a!=null){const a=A[+t.a];if(!b.dataset.s){b.dataset.s=1;b.textContent='Oui, remplacer celui d\'aujourd\'hui';return}await lance();U.db.edit(n.L.find(z=>same(z,a)),{note:a.note});return fini('Avis repris')}}
    catch(x){v.querySelector('.err').textContent=x.message}})}
U.sauve={liste,garde:lance,vide:()=>tx('readwrite',s=>s.clear()).catch(()=>{}),derniere:()=>toutes().then(l=>l[0]?quand(l[0]):'').catch(()=>'')};
})();
