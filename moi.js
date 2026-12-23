/* UZI · moi : la traversée, réglages, bienvenue, partage */
(()=>{
const U=UZI,{esc,img,ls,fr,pd}=U,$=id=>document.getElementById(id);
let L=[],Q=[];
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
    const ar=new Set(L.flatMap(a=>U.names(a.artist).map(U.nq))).size,dc=new Set(L.map(a=>Math.floor(a.year/10)).filter(Boolean)).size;
    o.push(`<li><b>${ar}</b> artiste${ar>1?'s':''} croisé${ar>1?'s':''}${dc>1?`, sur ${dc} décennies`:''}.</li>`)}
  $('trL').innerHTML=o.join('');
}

/* ---------- réglages ---------- */
function setTitle(){const n=U.name();$('moT').textContent=U.mode==='mien'&&n?n+'.':U.mode==='visite'?'La trace.':'Ma trace.'}
function count(){const c=U.changes();return c.P.length+c.R.length+c.A.length+c.D.length}
UZI.settings=()=>{
  const m=U.mode,c=m==='origine'?count():0;
  const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">${m==='mien'?'Ton carnet':m==='visite'?'Tu visites<br>un carnet':'Ton carnet'}</h2>
  ${m==='mien'?`<label class="fl" for="rN">Son nom</label><input id="rN" type="text" maxlength="24" value="${esc(U.name())}" placeholder="Ton prénom, ton blaze">`:''}
  ${U.cloud&&m!=='visite'?'<div id="rS"></div>':''}${U.musReg()}
  ${m==='origine'?`<div class="bx"><h3>${c?`${c} changement${c>1?'s':''} à envoyer à Claude`:'Tout est envoyé à Claude'}</h3><p>${c?U.cloud&&U.cloud.on?'Rien ne presse : tout est déjà sauvegardé. Envoie-les quand tu veux que les fiches soient complétées.':'Tes ajouts sont déjà dans ton carnet, sur cet appareil. Envoie-les pour que la fiche soit complétée et que tout soit sauvegardé en ligne.':'Tes prochains ajouts apparaîtront ici.'}</p>${c?'<button class="b1 w" id="rC">Envoyer à Claude</button>':''}</div>`:''}
  ${m==='visite'?`<p>Regarde, fouille, pique des idées. Pour noter tes albums, ouvre le tien.</p><button class="b1 w" id="rO">Ouvrir mon carnet</button>${U.cloud?'<button class="lk ink" id="rL">J\'ai déjà un compte</button>':''}`:`<div class="bx"><h3>${U.cloud?'Copie de secours':'Sauvegarde'}</h3><p>${U.cloud&&U.cloud.on?'Pour garder aussi un fichier chez toi.':m==='mien'?'Ton carnet vit dans ce navigateur. Exporte-le de temps en temps, et avant de changer de téléphone ou de supprimer l\'appli.':'Garde une copie de ce qui est sur cet appareil.'}</p><button class="b3" id="rE">Exporter</button><button class="b3" type="button" id="rIb">Importer</button><input id="rI" type="file" accept="application/json,.json" hidden></div>`}
  ${m==='mien'?`<div class="bx"><h3>Autres carnets</h3><button class="b3" id="rV">Visiter le premier carnet UZI</button>${U.cloud&&U.cloud.on?'':'<button class="b3" id="rX">Effacer mon carnet</button>'}</div>`:''}
  <div class="bx"><h3>Comment ça marche</h3><button class="b3" id="rG">Revoir le guide</button><button class="b3" id="rI2">Installer UZI</button></div>
  <div class="bx"><h3>Tes données</h3><button class="b3" data-infos>Confidentialité et mentions légales</button></div>
  <div class="bx"><h3>Un souci, une idée ?</h3><button class="b3" data-sig="site">Signaler un problème</button></div>
  <p class="err" role="alert" id="rR"></p></div>`,'paper');
  const q=s=>v.querySelector(s),on=(s,f)=>{const e=q(s);if(e)e.onclick=f};
  if(q('#rS'))U.cloud.mount(q('#rS'),v);on('#rL',()=>{v.close();U.cloud.login('in')});
  const rn=q('#rN');if(rn)rn.oninput=()=>{ls.set('uziName',rn.value.trim());setTitle()};
  on('#rC',async()=>{const t=U.message();let ok=false;if(navigator.share){try{await navigator.share({text:t});ok=true}catch(e){if(e&&e.name==='AbortError')return}}if(!ok){ok=await U.copy(t);if(ok)U.toast('Message copié','Colle-le dans notre conversation.')}if(ok){U.markSent();v.close();badge()}else q('#rR').textContent='La copie est bloquée ici. Ouvre UZI dans Safari et réessaie.'});
  on('#rO',()=>{v.close();U.start()});on('#rG',()=>{v.close();U.guide()});on('#rI2',()=>{v.close();U.guide(-1)});
  on('#rV',()=>{U.setMode('visite');U.reload('Bonne visite','Ton carnet à toi n\'a pas bougé.','today')});
  on('#rE',()=>save(v));
  on('#rIb',()=>q('#rI').click());
  const fi=q('#rI');if(fi)fi.onchange=async()=>{try{const d=JSON.parse(await fi.files[0].text());if(d.app!=='uzi'||d.mode!==m||typeof d.data!=='object')throw 0;
      const ok=k=>KEYS[m].includes(k);for(const k of Object.keys(d.data))if(ok(k)&&k!=='uziName'&&!(Array.isArray(d.data[k])&&d.data[k].every(x=>x&&typeof x==='object'&&x.title)))throw 0;
      for(const k of KEYS[m])if(Array.isArray(d.data[k]))d.data[k]=d.data[k].map(x=>net(x,k));else if(d.data[k]!=null)d.data[k]=S(d.data[k],24);
      fi._d=d;q('#rR').textContent='';
      if(!fi.dataset.s){fi.dataset.s=1;const b=document.createElement('button');b.className='b1 w';b.textContent='Remplacer ce qui est ici par cette sauvegarde';b.onclick=()=>{const n=fi._d.data,av=KEYS[m].map(k=>[k,ls.get(k,null)]);U.vide();for(const k of KEYS[m]){if(n[k]==null){if(Array.isArray(ls.get(k,null)))ls.set(k,[]);else ls.del(k)}else if(!ls.set(k,n[k])){av.forEach(([k,x])=>x==null?ls.del(k):ls.set(k,x));q('#rR').textContent='Plus de place dans ce navigateur : rien n\'a été remplacé.';return}}U.reload('Carnet restauré','Tout est revenu.','today')};fi.parentNode.appendChild(b)}
    }catch(e){q('#rR').textContent='Ce fichier n\'est pas une sauvegarde de ce carnet.'}};
  let sure=0;on('#rX',async e=>{const w=U.cloud&&U.cloud.on;if(!sure){sure=1;e.target.textContent=w?'Oui, effacer ici (la copie en ligne reste)':'Oui, tout effacer pour de bon';return}if(w){const b=e.target;b.disabled=true;await U.cloud.sync();if(!U.cloud.fresh){q('#rR').textContent='Il reste des changements à sauvegarder. Réessaie avec du réseau.';b.disabled=false;return}}if(U.cloud)U.cloud.drop();for(const k of KEYS.mien)ls.del(k);U.vide();ls.del('uziNon');ls.del('uziBulle');ls.del('uziVu');ls.del('qpick');ls.del('uziMode');U.reload('Carnet effacé','',null)});
};
/* un fichier importé vient de l'extérieur : on ne garde que ce qu'on attend, dans la forme attendue */
const S=(x,n=300)=>typeof x==='string'||typeof x==='number'?String(x).slice(0,n):'',N=x=>x!==''&&x!=null&&Number.isFinite(+x)?+x:null,D=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:U.dkey(),url=x=>/^https:\/\//.test(x)||/^covers\/[\w./-]+$/.test(x)?S(x,600):'',nt=x=>{const n=N(x);return n==null?null:Math.max(0,Math.min(10,n))};
function net(x,k){const o={title:S(x.title),artist:S(x.artist)||'Artiste inconnu',year:N(x.year)||'',cover:url(x.cover),apple:url(x.apple),minutes:N(x.minutes)||0};
  for(const f of['released','label','duration','origin','genre','producers','accent'])if(x[f])o[f]=S(x[f]);for(const f of['artistId','dz','sentAt'])if(N(x[f]))o[f]=N(x[f]);for(const f of['pending','sent','fav','vif'])if(x[f])o[f]=true;
  if(x.about)o.about=S(x.about,3000);if(Array.isArray(x.tracklist))o.tracklist=x.tracklist.map(t=>S(t)).filter(Boolean).slice(0,200);
  if(Array.isArray(x.feats))o.feats=x.feats.filter(f=>Array.isArray(f)&&Array.isArray(f[1])).map(f=>[S(f[0]),f[1].map(g=>S(g)).filter(Boolean)]);
  const ec=y=>({date:D(y.date),rating:nt(y.rating),note:S(y.note,8000),fav_track:S(y.fav_track)});
  if(k==='uziAlbums'||k==='icePending'||k==='uziRe'){Object.assign(o,ec(x));if(Array.isArray(x.re)&&x.re.length)o.re=x.re.filter(y=>y&&typeof y==='object').map(ec)}
  return o}
const KEYS={mien:['uziName','uziAlbums','uziQueue'],origine:['icePending','uziRe','uziQAdd','uziQDel']};
async function save(v){
  const m=U.mode,d={app:'uzi',v:1,mode:m,date:U.dkey(),data:{}};KEYS[m].forEach(k=>d.data[k]=ls.get(k,null));
  const t=JSON.stringify(d),f=new File([t],`uzi-${U.dkey()}.json`,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
  const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),9e3);
}
function badge(){const n=U.cloud&&U.cloud.ko?1:U.cloud&&U.cloud.on?0:U.cloud&&U.cloud.off?1:U.mode==='origine'?count():0;document.querySelectorAll('.gear').forEach(g=>{g.classList.toggle('dotd',n>0);g.setAttribute('aria-label',n?U.mode==='origine'&&!(U.cloud&&U.cloud.ko)?`Réglages, ${n} changement${n>1?'s':''} à envoyer`:'Réglages, la sauvegarde demande ton attention':'Réglages')})}
document.querySelectorAll('.gear').forEach(g=>g.onclick=()=>UZI.settings());

/* ---------- arrivée d'un nouveau ---------- */
UZI.start=()=>{
  if(ls.get('uziAlbums',null)){U.setMode('mien');return U.reload('Te revoilà','Ton carnet est là où tu l\'as laissé.','today')}
  if(U.cloud&&!U.cloud.on)return U.cloud.login('new',true);
  const v=U.sheet(`<div class="wel"><p class="uzi">UZI</p><h2>Un album par jour.<br>Ta bulle.<br>Une trace.</h2><p>Tu tires un album, tu l'écoutes en entier, tu gardes ce qu'il t'a fait. ${U.cloud?'Ton compte est prêt. Choisis comment commencer.':'Pas de compte : ton carnet reste sur ton téléphone.'}</p>
  <label class="fl" for="wN">Ton nom</label><input id="wN" type="text" maxlength="24" autocomplete="nickname" placeholder="Prénom ou blaze">
  <button class="b1 w" id="w1">Choisir mes 20 premiers albums</button><button class="b2 w" id="w0">Commencer avec une pile vide</button><button class="lk" id="wV">Visiter d'abord</button></div>`,'full welc');
  const q=s=>v.querySelector(s),go=p=>{if(!ls.set('uziAlbums',[])||!ls.set('uziQueue',p)){U.toast('Impossible d\'enregistrer ici','Quitte la navigation privée et réessaie.');return 'Quitte la navigation privée et réessaie.'}
    ls.set('uziName',q('#wN').value.trim());ls.del('qpick');U.setMode('mien');U.hit&&U.hit('carnet-ouvert');U.reload('Bienvenue','Tire ton premier album.','today')};
  q('#w1').onclick=()=>U.pick20(go);q('#w0').onclick=()=>go([]);q('#wV').onclick=()=>{U.setMode('visite');document.documentElement.classList.remove('seuil');v.close()};
};
UZI.invite=(h,p)=>{const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">${h||"Celui-ci<br>n'est pas à toi."}</h2><p>${p||`Tu visites un carnet. Ouvre le tien pour noter tes albums et remplir ta pile. Ce carnet-ci reste comme il est.`}</p><button class="b1 w" id="iO">Ouvrir mon carnet</button></div>`,'paper');v.querySelector('#iO').onclick=()=>{v.close();U.start()}};

/* ---------- partager : une image au format story ---------- */
const loadI=s=>new Promise((ok,ko)=>{const i=new Image();i.dataset.ko=1;if(/^https?:/.test(s))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=ko;i.src=s});
UZI.share=async a=>{
  const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const [p,im]=await Promise.all([U.palette(a),loadI(U.thumb(a.cover,1000)).catch(()=>loadI(U.gen(a))),document.fonts&&document.fonts.load('900 80px Archivo').catch(()=>{}),document.fonts&&document.fonts.load('400 50px "Shadows Into Light Two"').catch(()=>{})]);
  x.fillStyle=p.dom;x.fillRect(0,0,W,H);const g=x.createRadialGradient(W/2,640,80,W/2,640,1150);g.addColorStop(0,p.acc);g.addColorStop(1,p.dom);x.globalAlpha=.55;x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1;
  const F=(s,w='900')=>`${w} ${s}px Archivo, Arial, sans-serif`,ink='#f6f3ea';x.fillStyle=ink;x.textBaseline='alphabetic';
  x.font=F(84);try{x.fontStretch='ultra-expanded'}catch(e){}x.fillText('UZI',90,190);try{x.fontStretch='normal'}catch(e){}x.textAlign='right';x.font=F(38,'700');x.fillText(U.fdate(a.date),W-90,186);x.textAlign='left';
  x.save();x.shadowColor='#0008';x.shadowBlur=70;x.shadowOffsetY=36;x.drawImage(im,90,240,900,900);x.restore();
  const wrap=(t,f,mw,mx)=>{x.font=f;const o=[];let l='';for(const w of String(t).split(/\s+/)){const n=(l+' '+w).trim();if(x.measureText(n).width>mw&&l){o.push(l);l=w}else l=n}o.push(l);if(o.length>mx){o.length=mx;o[mx-1]=o[mx-1].replace(/.{2}$/,'')+'…'}return o};
  let s=86,T;do{T=wrap(a.title.toUpperCase(),F(s),a.rating!=null?660:900,9);s-=6}while((T.length>3||T.some(l=>x.measureText(l).width>(a.rating!=null?660:900)))&&s>42);s+=6;x.font=F(s);let y=1165+s;T.forEach(l=>{x.fillText(l,90,y);y+=s*.98});
  x.font=F(46,'600');x.globalAlpha=.85;wrap(a.artist,x.font,660,1).forEach(l=>{x.fillText(l,90,y+4)});x.globalAlpha=1;y+=76;
  if(a.rating!=null){x.beginPath();x.arc(850,1190,150,0,7);x.fillStyle=ink;x.fill();x.fillStyle='#121212';x.textAlign='center';x.font=F(150);x.fillText(fr(a.rating),850,1242);x.textAlign='left';x.fillStyle=ink}
  if(a.note){const N=wrap(a.note,'400 48px "Shadows Into Light Two", cursive',900,Math.max(1,Math.min(5,Math.floor((1740-y)/56))));N.forEach(l=>{x.fillText(l,90,y+20);y+=56})}
  if(a.fav_track){x.font=F(36,'700');x.fillText(wrap('Préféré : '+a.fav_track,x.font,900,1)[0],90,1810)}
  let url,blob;try{url=c.toDataURL('image/jpeg',.92);blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92))}catch(e){return U.toast('L\'image n\'a pas pu se créer','La pochette refuse la copie.')}
  const f=new File([blob],'uzi.jpg',{type:'image/jpeg'}),can=navigator.canShare&&navigator.canShare({files:[f]});
  const v=U.sheet(`<div class="nt0 shr">${X}<img src="${url}" alt="Image à partager : ${esc(a.title)}, ${esc(a.artist)}">${can?'<button class="b1 w" id="sG">Partager</button>':''}<p class="none">Tu peux aussi rester appuyé sur l'image pour l'enregistrer.</p></div>`,'paper');
  if(can)v.querySelector('#sG').onclick=()=>navigator.share({files:[f]}).catch(()=>{});
};

UZI.moiFresh=trav;
U.data.then(d=>{L=d.L;Q=d.Q;trav();setTitle();badge()});
addEventListener('uzicloud',badge);
if(U.welcome&&(!U.cloud||U.cloud.on))UZI.start(); // sinon cloud.js a déjà ouvert l'écran de connexion
})();
