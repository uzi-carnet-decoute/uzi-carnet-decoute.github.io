/* UZI · moi : la traversée, réglages, bienvenue, partage */
(()=>{
const U=UZI,{esc,img,ls,fr,pd}=U,$=id=>document.getElementById(id);
let L=[],Q=[],F={};
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const PAL=[10,25,50,100,150,200,300,400,500,750,1000,1500,2000];

function trav(){
  const n=L.length,T=n+Q.length;$('trN').textContent=n;
  $('trT').textContent=T?`album${n>1?'s':''} sur les ${T} de ta route`:'Ta route commence avec ton premier album.';
  const C=[...L].sort((a,b)=>String(a.date).localeCompare(String(b.date))),dots=Math.min(T,700);
  $('trD').innerHTML=C.slice(0,dots).map(a=>`<i title="${esc(a.title)}" style="background:${/^#[0-9a-f]{3,8}$/i.test(a.accent||'')?a.accent:'var(--red)'}"></i>`).join('')+'<u></u>'.repeat(Math.max(0,dots-Math.min(n,dots)));
  $('trD').setAttribute('aria-label',`${n} albums écoutés, ${Q.length} à écouter`);
  C.slice(0,dots).forEach((a,k)=>{if(!a.accent)U.palette(a).then(p=>{const e=$('trD').children[k];if(e)e.style.background=p.acc})});
  const o=[];
  if(n){const nx=PAL.find(p=>p>n),days=Math.max(1,Math.round((pd(U.dkey())-pd(C[0].date))/864e5)+1),r=n/days;
    if(nx)o.push(`<li><b>${nx-n}</b> ${nx-n>1?'albums':'album'} avant ton palier des ${nx}.</li>`);
    if(Q.length){const f=q=>{const d=new Date();d.setDate(d.getDate()+Math.ceil(Q.length/q));return d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})};
      o.push(`<li><b>Un par jour</b> et tu arrives au bout en ${f(1)}.</li>`);if(days>=7&&Math.abs(r-1)>.15)o.push(`<li><b>À ton rythme</b>, ce sera en ${f(r)}.</li>`)}
    /* tous ceux qu'on a entendus : les artistes des albums, et leurs invités son par son */
    const ar=U.croises(L);
    o.push(`<li><b>${ar}</b> artiste${ar>1?'s':''} rencontré${ar>1?'s':''} en ${n} album${n>1?'s':''}, feats compris.</li>`)}
  $('trL').innerHTML=o.join('');
}

/* ---------- réglages ---------- */
function setTitle(){const n=U.name();$('moT').textContent=U.mode==='mien'&&n?n+'.':U.mode==='visite'?'La trace.':'Ma trace.'}
U.croises=l=>{const vus=new Set();l.forEach(a=>{const f=[F[a.title],a.feats,U.featsOf(a)].flatMap(x=>(x||[]).flatMap(([,g])=>g||[]));[...U.names(a.artist),...f].forEach(x=>{const k=U.nq(x);if(k)vus.add(k)})});return vus.size};
function count(){const c=U.changes();return c.P.length+c.R.length+c.A.length+c.D.length}
UZI.settings=()=>{
  const m=U.mode,c=m==='origine'?count():0;
  const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">${m==='mien'?'Ton carnet':m==='visite'?'Tu visites<br>un carnet':'Ton carnet'}</h2>
  ${m==='mien'?`<label class="fl" for="rN">Son nom</label><input id="rN" type="text" maxlength="24" value="${esc(U.name())}" placeholder="Ton prénom, ton surnom">`:''}
  ${U.cloud&&m!=='visite'?'<div id="rS"></div>':''}${U.musReg()}${U.rapBox?U.rapBox():''}
  ${m==='origine'?`<div class="bx"><h3>${c?`${c} changement${c>1?'s':''} à envoyer à Claude`:'Tout est envoyé à Claude'}</h3><p>${c?U.cloud&&U.cloud.on?'Rien ne presse : tout est déjà sauvegardé. Envoie-les quand tu veux que les fiches soient complétées.':'Tes ajouts sont déjà dans ton carnet, sur cet appareil. Envoie-les pour que la fiche soit complétée et que tout soit sauvegardé en ligne.':'Tes prochains ajouts apparaîtront ici.'}</p>${c?'<button class="b1 w" id="rC">Envoyer à Claude</button>':''}</div>`:''}
  ${m==='visite'?`<p>Regarde, fouille, pique des idées. Pour noter tes albums, ouvre le tien.</p><button class="b1 w" id="rO">Ouvrir mon carnet</button>${U.cloud?'<button class="lk ink" id="rL">J\'ai déjà un compte</button>':''}`:`${U.sauve?'<div class="bx"><h3>Sauvegardes</h3><p id="rD">Bakus garde une copie de ton carnet chaque jour, sur cet appareil.</p><button class="b3" id="rH">Voir mes sauvegardes</button></div>':''}<div class="bx"><h3>${U.cloud?'Copie de secours':'Sauvegarde'}</h3><p>${U.cloud&&U.cloud.on?'Pour garder aussi un fichier chez toi.':m==='mien'?'Ton carnet vit dans ce navigateur. Exporte-le de temps en temps, et avant de changer de téléphone ou de supprimer l\'appli.':'Garde une copie de ce qui est sur cet appareil.'}</p><button class="b3" id="rE">Exporter</button><button class="b3" type="button" id="rIb">Importer</button><input id="rI" type="file" accept="application/json,.json" hidden></div>`}
  ${m==='mien'?`<div class="bx"><h3>Autres carnets</h3><button class="b3" id="rV">Visiter le premier carnet Bakus</button>${U.cloud&&U.cloud.on?'':'<button class="b3" id="rX">Effacer mon carnet</button>'}</div>`:''}
  <div class="bx"><h3>Comment ça marche</h3><button class="b3" id="rG">Tout ce que Bakus sait faire</button><button class="b3" id="rI2">Installer Bakus</button></div>
  <div class="bx"><h3>Tes données</h3><button class="b3" data-infos>Confidentialité et mentions légales</button></div>
  <div class="bx"><h3>Un souci, une idée ?</h3>${U.bSig('site','','','Signaler un problème')}</div>
  <p class="err" role="alert" id="rR"></p></div>`,'paper');
  const q=s=>v.querySelector(s),on=(s,f)=>{const e=q(s);if(e)e.onclick=f};
  on('#rNo',()=>{v.close();U.rappels()});
  if(q('#rS'))U.cloud.mount(q('#rS'),v);on('#rL',()=>{v.close();U.cloud.login('in')});
  const rn=q('#rN');if(rn)rn.oninput=()=>{ls.set('uziName',rn.value.trim());setTitle()};
  on('#rC',async()=>{const t=U.message();let ok=false;if(navigator.share){try{await navigator.share({text:t});ok=true}catch(e){if(e&&e.name==='AbortError')return}}if(!ok){ok=await U.copy(t);if(ok)U.toast('Message copié','Colle-le dans notre conversation.')}if(ok){U.markSent();v.close();badge()}else q('#rR').textContent='La copie est bloquée ici. Ouvre Bakus dans Safari et réessaie.'});
  on('#rO',()=>{v.close();U.start()});on('#rG',()=>{v.close();U.guide()});on('#rI2',()=>{v.close();U.guide(-1)});
  on('#rV',()=>{U.setMode('visite');U.reload('Bonne visite','Ton carnet à toi n\'a pas bougé.','today')});
  on('#rE',()=>save(v));on('#rH',()=>{v.close();U.sauve.liste()});if(q('#rD'))U.sauve.derniere().then(t=>{if(t)q('#rD').textContent+=` La dernière : ${t.replace(/^A/,'a')}.`});
  on('#rIb',()=>q('#rI').click());
  const fi=q('#rI');if(fi)fi.onchange=async()=>{try{const d=JSON.parse(await fi.files[0].text());if(d.app!=='uzi'||d.mode!==m||typeof d.data!=='object')throw 0;
      const ok=k=>KEYS[m].includes(k);for(const k of Object.keys(d.data))if(ok(k)&&k!=='uziName'&&!(Array.isArray(d.data[k])&&d.data[k].every(x=>x&&typeof x==='object'&&x.title)))throw 0;
      for(const k of KEYS[m])if(Array.isArray(d.data[k]))d.data[k]=d.data[k].map(x=>net(x,k));else if(d.data[k]!=null)d.data[k]=S(d.data[k],24);
      fi._d=d;q('#rR').textContent='';
      if(!fi.dataset.s){fi.dataset.s=1;const b=document.createElement('button');b.className='b1 w';b.textContent='Remplacer ce qui est ici par cette sauvegarde';b.onclick=()=>{const n=fi._d.data,av=KEYS[m].map(k=>[k,ls.get(k,null)]);U.vide();for(const k of KEYS[m]){if(/^uzi(Vids|Dos|Voix|Perso)$/.test(k)&&!(k in n))continue;if(n[k]==null){if(Array.isArray(ls.get(k,null)))ls.set(k,[]);else ls.del(k)}else if(!ls.set(k,n[k])){av.forEach(([k,x])=>x==null?ls.del(k):ls.set(k,x));q('#rR').textContent='Plus de place dans ce navigateur : rien n\'a été remplacé.';return}}U.reload('Carnet restauré','Tout est revenu.','today')};fi.parentNode.appendChild(b)}
    }catch(e){q('#rR').textContent='Ce fichier n\'est pas une sauvegarde de ce carnet.'}};
  let sure=0;on('#rX',async e=>{const w=U.cloud&&U.cloud.on;if(!sure){sure=1;e.target.textContent=w?ls.get('uziVoix',[]).length?'Oui, effacer ici, mes voix avec (le reste est en ligne)':'Oui, effacer ici (la copie en ligne reste)':'Oui, tout effacer pour de bon';return}if(w){const b=e.target;b.disabled=true;await U.cloud.sync();if(!U.cloud.fresh){q('#rR').textContent='Il reste des changements à sauvegarder. Réessaie avec du réseau.';b.disabled=false;return}}if(U.cloud&&!w&&U.cloud.sacsVide)await U.cloud.sacsVide().catch(()=>{});if(U.cloud)U.cloud.drop();if(U.voix)await U.voix.vide();if(U.sauve)await U.sauve.vide();for(const k of KEYS.mien)ls.del(k);U.vide();ls.del('uziNon');ls.del('uziRang');ls.del('uziCpt');ls.del('uziDepart');ls.del('uziBulle');ls.del('uziVu');ls.del('uziVidQ');ls.del('qpick');ls.del('uziMode');U.reload('Carnet effacé','',null)});
};
/* un fichier importé vient de l'extérieur : on ne garde que ce qu'on attend, dans la forme attendue */
const S=(x,n=300)=>typeof x==='string'||typeof x==='number'?String(x).slice(0,n):'',N=x=>x!==''&&x!=null&&Number.isFinite(+x)?+x:null,D=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:U.dkey(),url=x=>/^https:\/\//.test(x)||/^covers\/[\w./-]+$/.test(x)?S(x,600):'',nt=x=>{const n=N(x);return n==null?null:Math.max(0,Math.min(10,n))};
function net(x,k){if(k==='uziPerso')return{title:S(x.title),artist:S(x.artist),...(x.note?{note:S(x.note,8000)}:{}),...(nt(x.rating)!=null?{rating:nt(x.rating)}:{}),...(x.fav_track?{fav_track:S(x.fav_track)}:{}),...(x.date?{date:D(x.date)}:{}),...(N(x.at)?{at:N(x.at)}:{}),...(Array.isArray(x.recos)?{recos:x.recos.map(t=>S(t)).filter(Boolean).slice(0,3)}:{}),...(Array.isArray(x.re)?{re:x.re.filter(y=>y&&typeof y==='object').map(y=>({date:D(y.date),rating:nt(y.rating),note:S(y.note,8000),fav_track:S(y.fav_track)}))}:{})};if(k==='uziDos')return{title:S(x.title),artist:S(x.artist),mot:S(x.mot,220),d:D(x.d)};if(k==='uziVoix')return{title:S(x.title),artist:S(x.artist),date:D(x.date),id:S(x.id,20).replace(/\W/g,''),s:Math.max(1,Math.min(10,N(x.s)||1)),w:S(x.w,42).replace(/\D/g,'')};if(k==='uziVids')return{k:S(x.k,200),...(x.m?{m:S(x.m,40)}:{}),title:S(x.title),artist:S(x.artist),date:D(x.date),e:x.e===1?1:2,...(x.deb?{deb:D(x.deb)}:{}),...Object.fromEntries(['y','n','s','c','g'].filter(f=>x[f]).map(f=>[f,S(x[f],200)])),...Object.fromEntries(['iv','a','o','f'].filter(f=>N(x[f])).map(f=>[f,N(x[f])])),...Object.fromEntries(['i','u','kt'].filter(f=>url(x[f])).map(f=>[f,url(x[f])])),...(x.note?{note:S(x.note,2000)}:{})};const o={title:S(x.title),artist:S(x.artist)||'Artiste inconnu',year:N(x.year)||'',cover:url(x.cover),apple:url(x.apple),minutes:N(x.minutes)||0};
  for(const f of['released','label','duration','origin','genre','producers','accent'])if(x[f])o[f]=S(x[f]);for(const f of['artistId','dz','sentAt','at'])if(N(x[f]))o[f]=N(x[f]);for(const f of['pending','sent','fav','vif'])if(x[f])o[f]=true;
  if(x.about)o.about=S(x.about,3000);if(Array.isArray(x.tracklist))o.tracklist=x.tracklist.map(t=>S(t)).filter(Boolean).slice(0,200);
  if(Array.isArray(x.feats))o.feats=x.feats.filter(f=>Array.isArray(f)&&Array.isArray(f[1])).map(f=>[S(f[0]),f[1].map(g=>S(g)).filter(Boolean)]);
  const ec=y=>({date:D(y.date),rating:nt(y.rating),note:S(y.note,8000),fav_track:S(y.fav_track)});
  if(k==='uziAlbums'||k==='icePending'||k==='uziRe'){Object.assign(o,ec(x));if(Array.isArray(x.recos))o.recos=x.recos.map(t=>S(t)).filter(Boolean).slice(0,3);if(Array.isArray(x.re)&&x.re.length)o.re=x.re.filter(y=>y&&typeof y==='object').map(ec)}
  return o}
const KEYS={mien:['uziName','uziAlbums','uziQueue','uziVids','uziDos','uziVoix'],origine:['icePending','uziRe','uziQAdd','uziQDel','uziVids','uziDos','uziVoix','uziPerso']};
async function save(v){
  const m=U.mode,d={app:'uzi',v:1,mode:m,date:U.dkey(),data:{}};KEYS[m].forEach(k=>d.data[k]=ls.get(k,null));
  const t=JSON.stringify(d),f=new File([t],`uzi-${U.dkey()}.json`,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
  const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),9e3);
}
function badge(){const n=U.cloud&&U.cloud.ko?1:U.cloud&&U.cloud.on?0:U.cloud&&U.cloud.off?1:U.mode==='origine'?count():0;document.querySelectorAll('.gear').forEach(g=>{g.classList.toggle('dotd',n>0);g.setAttribute('aria-label',n?U.mode==='origine'&&!(U.cloud&&U.cloud.ko)?`Réglages, ${n} changement${n>1?'s':''} à envoyer`:'Réglages, la sauvegarde demande ton attention':'Réglages')})}
document.querySelectorAll('.gear').forEach(g=>g.onclick=()=>UZI.settings());

UZI.invite=(h,p)=>{const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">${h||"Celui-ci<br>n'est pas à toi."}</h2><p>${p||`Tu visites un carnet. Ouvre le tien pour noter tes albums et remplir ta pile. Ce carnet-ci reste comme il est.`}</p><button class="b1 w" id="iO">Ouvrir mon carnet</button></div>`,'paper');v.querySelector('#iO').onclick=()=>{v.close();U.start()}};

UZI.moiFresh=trav;
U.data.then(d=>{L=d.L;Q=d.Q;F=d.F||{};trav();setTitle();badge()});
addEventListener('uzicloud',badge);
})();
