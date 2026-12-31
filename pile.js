/* UZI · la pile qui se remplit : les 20 albums du départ et « Remplir ma pile ».
   Deux sources : data/selection.json (albums choisis et vérifiés, tous styles) et les artistes proches selon Deezer. */
(()=>{
const U=UZI,{ls,esc,nq,img,jsonp}=U,DZ='https://api.deezer.com/',Y=new Date().getFullYear();
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const OKI='<i class="ck2" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>';
const STY={rf:'Rap français',ru:'Rap US',rb:'R&B, soul',po:'Pop',ro:'Rock',al:'Indé',el:'Électro',ch:'Chanson',af:'Afro, reggae',la:'Latino',ja:'Jazz',me:'Metal, punk'};
const GEN={116:'ru',132:'po',152:'ro',113:'el',165:'rb',169:'rb',85:'al',106:'el',129:'ja',464:'me',144:'af',2:'af',197:'la',52:'ch',466:'al'};
const ERA=[['Avant 1980',0,1979],['Années 80',1980,1989],['Années 90',1990,1999],['Années 2000',2000,2009],['Années 2010',2010,2019],['Depuis 2020',2020,9999]];
const mix=x=>{x=[...x];for(let k=x.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[x[k],x[j]]=[x[j],x[k]]}return x};
const bare=t=>nq(String(t).replace(/\s*[([][^)\]]*[)\]]/g,''))||nq(t),K=a=>bare(a.title)+'|'+nq(U.names(a.artist)[0]);
const within=(p,ms,d)=>Promise.race([p.catch(()=>d),new Promise(r=>setTimeout(()=>r(d),ms))]);
let cat=null;const CAT=()=>cat||(cat=fetch('data/selection.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{cat=null;return[]}));

/* choix éditorial : UZI ne propose pas ces artistes de lui-même. Chacun peut toujours les chercher et les ajouter. */
const HORS=new Set(`Nekfeu|S-Crew|1995|L'Entourage|Doums|Lomepal|Doc Gynéco|Suprême NTM|NTM|JoeyStarr|Naps|Moha La Squale|Roméo Elvis|Patrick Bruel|Slimane|Jean-Luc Lahaye|Serge Gainsbourg|Noir Désir|Bertrand Cantat|Détroit|2Pac|Tupac|Makaveli|Dr. Dre|N.W.A|N.W.A.|Kanye West|Ye|KIDS SEE GHOSTS|50 Cent|G-Unit|Snoop Dogg|Nas|Public Enemy|Flavor Flav|Puff Daddy|P. Diddy|Diddy|R. Kelly|Chris Brown|Trey Songz|Tory Lanez|XXXTENTACION|6ix9ine|Kodak Black|Soulja Boy|Michael Jackson|James Brown|Ike Turner|Ike & Tina Turner|Smokey Robinson|David Ruffin|Marvin Gaye|Bill Withers|Al Green|Miles Davis|Stan Getz|The Beatles|John Lennon|Black Sabbath|Ozzy Osbourne|David Bowie|Led Zeppelin|The Rolling Stones|Guns N' Roses|Axl Rose|Aerosmith|Mötley Crüe|Tommy Lee|Red Hot Chili Peppers|Rammstein|Till Lindemann|Lindemann|Marilyn Manson|Arcade Fire|Win Butler|Ryan Adams|Nick Carter|Gary Glitter|Lostprophets|Chuck Berry|Phil Spector|Geordie Greep|Shlømo|CARV|Basswell|Odymel|Fantasm|Koffi Olomide`.split('|').map(nq)),libre=n=>!HORS.has(nq(n))&&!U.names(n).some(x=>HORS.has(nq(x)));UZI.libre=libre;

/* ---------- artistes proches ---------- */
const memo={},once=(k,f)=>memo[k]||(memo[k]=f().catch(e=>{delete memo[k];throw e}));
const dz=p=>once(p,()=>jsonp(DZ+p+(p.includes('?')?'&':'?')+'output=jsonp').then(d=>{if(d.error)throw new Error('deezer');return d}));
const who=n=>dz('search/artist?limit=25&q='+encodeURIComponent(n)).then(d=>(d.data||[]).filter(r=>nq(r.name)===nq(n)).sort((p,q)=>q.nb_fan-p.nb_fan)[0]);
const NOT=/\b(live|en concert|unplugged|best of|greatest|hits|instrumentals?|karaoke|remix(es|ed)?|anthology|anthologie|essentials?|collection|int[ée]grale|a cappella|soundtrack|bof|commentary|sped up|slowed|tour|acoustic|acoustique|coffret|compilation|version)\b/i;
const albums=(id,name)=>dz(`artist/${id}/albums?limit=100`).then(d=>{const m=new Map();(d.data||[]).filter(r=>r.record_type==='album'&&!NOT.test(r.title)&&String(r.release_date||'')<=U.dkey()).forEach(r=>{const k=bare(r.title),o=m.get(k);if(!o||r.title.length<o.title.length)m.set(k,r)});
  return[...m.values()].map(r=>({dz:r.id,title:r.title,artist:name,year:+String(r.release_date).slice(0,4)||'',cover:r.cover_xl||r.cover_big||'',fans:r.fans||0,g:r.genre_id,d:String(r.release_date||'')}))});
/* pas de compilation, de live ni de bande originale pour représenter quelqu'un ; « Deluxe » ou « Remastered » ne gênent pas */
const PASV=/\b(live|en concert|en vivo|ao vivo|unplugged|best of|greatest|hits|singles|instrumentals?|karaoke|remix(es|ed)?|anthology|anthologie|essentials?|essentiel|essenciel|collection|collections|r[eé]trospective|ultimate|centennial|int[ée]grale|a cappella|soundtrack|bof|commentary|sped up|slowed|tour|acoustic|acoustique|coffret|compilation|presents|favoritas|plus belles|chansons d'amour|me comprendre|ladies & gentlemen|singulier 81|u218|salsero original|las 30 grandes|caetanear)\b|\bgold$/i,sobre=t=>/\blive\b/i.test(t)?t:String(t).replace(/\s*[([][^)\]]*(deluxe|edition|[ée]dition|remaster|version|reissue)[^)\]]*[)\]]/ig,'');
/* une pochette par artiste, toujours la même : son album solo le plus aimé. À défaut un album commun, puis un EP ou un single */
const visage=(id,name)=>once('visage/'+id,async()=>{
  const non=await U.ecartes(name||''),l=((await dz(`artist/${id}/albums?limit=100`)).data||[]).filter(r=>r.cover_big&&!non.includes(nq(r.title))),f=t=>l.filter(t).sort((p,q)=>(q.fans||0)-(p.fans||0)||q.id-p.id);
  const A=[...f(r=>r.record_type==='album'&&!PASV.test(sobre(r.title))),...f(r=>r.record_type==='ep'),...f(r=>r.record_type==='single')],de=[];
  for(const r of A.slice(0,4)){const d=await dz('album/'+r.id).catch(()=>null);if(!d||!d.artist||d.artist.id!==id)continue;de.push(r);if((d.contributors||[]).length<2){de.unshift(r);break}}
  const r=de[0]||A[0];return r?{title:r.title,cover:r.cover_xl||r.cover_big}:null});
/* la même pochette pour un artiste du fil. On le retrouve par un album ou un son où il est vraiment, pas par son seul nom : gare aux homonymes */
const sq=s=>nq(String(s).replace(/\$/g,'s')).replace(/ /g,''),tete=a=>U.names(a)[0]||a,liste=p=>dz(p).then(d=>d.data||[]).catch(()=>[]);
async function deezerId(n){
  const k=sq(n.name),dans=async p=>{const d=await dz(p).catch(()=>null),z=d&&(d.contributors||[]).find(y=>sq(y.name)===k);return z&&z.id};
  for(const a of n.albums.slice(0,2)){const l=(await liste('search/album?limit=12&q='+encodeURIComponent(tete(a.artist)+' '+a.title.replace(/\s*[([].*$/,'')))).filter(r=>bare(r.title)===bare(a.title)),x=l.find(r=>sq(r.artist.name)===k);
    if(x)return x.artist.id;const y=l.find(r=>U.names(a.artist).concat(a.artist).some(m=>sq(m)===sq(r.artist.name))),i=y&&await dans('album/'+y.id);if(i)return i}
  for(const[t,a]of n.sons.slice(0,3)){const y=(await liste('search/track?limit=12&q='+encodeURIComponent(tete(a)+' '+t.replace(/\s*[([].*$/,'')))).find(r=>U.nu(r.title)===U.nu(t)&&U.names(a).concat(a).some(m=>sq(m)===sq(r.artist.name))),i=y&&(sq(y.artist.name)===k?y.artist.id:await dans('track/'+y.id));if(i)return i}
  return null}
U.visage=async n=>{const id=await deezerId(n);return id?visage(id,n.name):null};
/* la pochette d'un artiste, partout la même (le fil, tout ton carnet) : data/visages.json pour les plus courants ('' = pas sûr, on garde son album à soi) ;
   pour les autres on la cherche une fois, deux à la fois, puis l'appareil s'en souvient */
U.hexa=b=>Array.from(atob(b+'=='),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
const cleV=n=>n.toLowerCase().replace(/\s+/g,' ').trim(),VS=()=>U.ls.get('uziVis',{}),FILE=[];let actifs=0,VZ=null,vz;
const suivant=()=>{while(actifs<2&&FILE.length){const f=FILE.shift();actifs++;f().catch(()=>{}).then(()=>setTimeout(()=>{actifs--;suivant()},150))}};
U.faceCherche=n=>new Promise(ok=>{const s=VS()[n.cle];if(typeof s==='string')return ok(s);if(!navigator.onLine||(s&&Date.now()-s<6048e5))return ok('');
  FILE[n.vite?'unshift':'push'](async()=>{let m='';try{const a=await U.visage(n);m=(/cover\/([0-9a-f]{32})/.exec((a&&a.cover)||'')||[])[1]||'';const o=VS(),k=Object.keys(o);if(k.length>600)k.slice(0,150).forEach(x=>delete o[x]);/* rien trouvé : on n'insiste pas avant une semaine */
    o[n.cle]=m||Date.now();U.ls.set('uziVis',o)}finally{ok(m)}});suivant()});
U.faces=()=>vz||(vz=fetch('data/visages.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{VZ=d}).catch(()=>{vz=null}));
/* ce qu'on sait déjà : l'adresse de l'image, '' s'il faut garder la sienne, null s'il faut chercher */
U.faceLa=n=>{const k=cleV(n),u=m=>`https://cdn-images.dzcdn.net/images/cover/${m}/250x250-000000-80-0-0.jpg`;if(VZ&&k in VZ)return VZ[k]?u(U.hexa(VZ[k])):'';const s=VS()[k];return typeof s==='string'?s&&u(s):s&&Date.now()-s<6048e5?'':null};
U.face=(n,albums)=>U.faces().then(()=>{const l=U.faceLa(n);return l!=null?l:VZ?U.faceCherche({cle:cleV(n),name:n,vite:1,albums,sons:[]}).then(()=>U.faceLa(n)||''):''});
/* range les albums d'un artiste selon l'envie */
function sorted(l,kind){
  const f=[...l].sort((p,q)=>q.fans-p.fans);
  if(kind==='neuf')return[...l].filter(a=>a.year>=Y-2).sort((p,q)=>q.d.localeCompare(p.d));
  if(kind==='pepite')return f.length>3?[...mix(f.slice(2,Math.max(5,Math.ceil(f.length*.7))))]:f.slice(1).concat(f[0]||[]);
  if(kind==='connu')return f;
  return mix(f.slice(0,4));
}
/* own : les artistes choisis ; rend {mine,near,styles} */
async function around(list,kind,keep,nNear){
  const A=(await Promise.all(list.map(a=>a.id?a:who(a.name).catch(()=>null)))).filter(Boolean);
  const mine=(await Promise.all(A.map(a=>albums(a.id,a.name).catch(()=>[])))).map(l=>sorted(l.filter(keep),kind));
  const known=new Set(A.map(a=>nq(a.name)));
  let rel=(await Promise.all(A.map(a=>dz(`artist/${a.id}/related?limit=20`).then(d=>(d.data||[]).filter(r=>r.nb_album>1&&r.nb_fan>800&&libre(r.name)),()=>[])))).map(l=>{l=l.filter(r=>!known.has(nq(r.name)));if(kind==='pepite')l=[...l].sort((p,q)=>p.nb_fan-q.nb_fan).slice(0,Math.ceil(l.length*.6));else if(kind==='connu')l=[...l].sort((p,q)=>q.nb_fan-p.nb_fan).slice(0,Math.ceil(l.length*.6));return mix(l)});
  const pick=[],seen=new Set();for(let k=0;pick.length<nNear*1.7&&k<20;k++)for(const l of rel){const r=l[k];if(r&&!seen.has(nq(r.name))){seen.add(nq(r.name));pick.push(r)}}
  const near=(await Promise.all(pick.map(r=>albums(r.id,r.name).then(l=>sorted(l.filter(keep),kind)[0],()=>null)))).filter(Boolean);
  return{mine,near,styles:new Set(mine.flat().map(a=>GEN[a.g]).filter(Boolean))};
}
/* ce qu'on ne repropose pas : la pile, les écoutés, et ce qui a déjà été écarté */
async function free(){const d=U.mode==='visite'?{L:[],Q:[]}:await U.data,no=new Set([...d.L,...d.Q].map(K));ls.get('uziNon',[]).forEach(k=>no.add(k));return a=>!no.has(K(a))}
const spread=(l,n,max=1)=>{const c={},o=[],s=new Set();for(const a of l){if(o.length>=n)break;const k=nq(U.names(a.artist)[0]);if(s.has(K(a))||(c[k]||0)>=max)continue;c[k]=(c[k]||0)+1;s.add(K(a));o.push(a)}return o};
const byKind=(l,kind)=>kind==='connu'?l.filter(a=>!a.p):kind==='pepite'?l.filter(a=>a.p):kind==='neuf'?l.filter(a=>a.year>=Y-2):l;

/* les 20 du départ : surtout ses artistes et leurs voisins, plus trois surprises */
async function first(list,kind){
  const C=await CAT(),keep=await free(),n=20;
  const styOf=new Set(C.filter(a=>list.some(x=>nq(x.name)===nq(a.artist))).map(a=>a.s));
  const r=list.length?await within(around(list,kind,keep,kind==='pepite'?14:9),14000,null):null;
  if(r&&!styOf.size)r.styles.forEach(s=>styOf.add(s));
  const out=[];if(r){const per=kind==='pepite'?1:list.length>3?2:list.length>1?3:4;r.mine.forEach(l=>out.push(...l.slice(0,per)));out.push(...r.near.slice(0,17-out.length))}
  const pool=mix(C.filter(keep)),good=byKind(pool,kind),same=good.filter(a=>styOf.has(a.s)),far=good.filter(a=>!styOf.has(a.s));
  const sur=spread(far.filter((a,i,z)=>z.findIndex(b=>b.s===a.s)===i),list.length?3:12);
  // sans réseau ou sans assez de voisins, la sélection complète, dans les mêmes styles d'abord
  const body=spread([...out,...same,...(styOf.size?[]:good)],n-sur.length,4),all=spread([...body,...sur,...good,...pool],n,4);
  return{list:list.length?all:mix(all),solo:!!list.length&&!r};
}
/* une demande précise */
async function ask(o){
  const C=await CAT(),keep=await free(),inEra=a=>!o.era.length||o.era.some(k=>a.year>=ERA[k][1]&&a.year<=ERA[k][2]),ok=a=>keep(a)&&inEra(a),kind=o.kind;
  let pool=[];
  if(o.mine){const d=await U.data,top=d.L.filter(a=>a.rating>=7).sort((p,q)=>q.rating-p.rating).slice(0,10),src=top.length?top:d.L.length?d.L:d.Q;
    const N=[...new Set(mix(src).flatMap(a=>U.names(a.artist).slice(0,1)))].slice(0,4).map(name=>({name})),r=await within(around(N,kind,ok,o.n),14000,null);
    if(r)pool.push(...r.near,...r.mine.flatMap(l=>l.filter(a=>libre(a.artist)).slice(0,1)))}
  const sel=mix(byKind(C.filter(a=>ok(a)&&(o.sty.length?o.sty.includes(a.s):!o.mine)),kind));
  pool=o.mine&&o.sty.length?mix([...pool,...sel.slice(0,o.n)]):[...pool,...sel];
  let r=spread(pool,o.n);
  if(r.length<o.n&&o.sty.length){ // la sélection ne suffit pas : on va voir chez les voisins des artistes de ces styles
    const N=mix(C.filter(a=>o.sty.includes(a.s)&&inEra(a))).slice(0,4).map(a=>({name:a.artist})),x=N.length?await within(around(N,kind,ok,o.n),12000,null):null;if(x)r=spread([...r,...x.near,...x.mine.flat()],o.n)}
  /* Deezer ne répond pas : la sélection de Bakus plutôt que rien */
  if(!r.length&&o.mine){r=spread(mix(byKind(C.filter(ok),kind)),o.n);if(r.length)return{list:r,solo:true}}
  return{list:r.length<o.n?spread([...r,...pool],o.n,2):r};
}
/* durée, année, titres (Deezer), puis tous les liens Apple Music en une seule demande */
const done=new Map();
function complete(l){return Promise.all(l.filter(a=>a.dz&&!(a.minutes&&a.apple)).map(a=>{const k=a.dz;if(!done.has(k))done.set(k,dz('album/'+k).then(async c=>{a.upc=String(c.upc||'').replace(/^0+/,'');const t=await U.entier(c,dz),s=U.secondes(c,t);if(s&&!a.minutes)a.minutes=Math.round(s/60);const f=U.featsOf({tracklist:t.map(t=>t.title)});if(f.length)a.feats=f}).catch(()=>{}));return done.get(k)})).then(async()=>{
  const w=l.filter(a=>a.upc&&!a.apple);if(!w.length)return;const d=await jsonp('https://itunes.apple.com/lookup?country=fr&upc='+w.map(a=>a.upc).join(',')).catch(()=>null);
  if(d)w.forEach(a=>{const r=(d.results||[]).find(r=>r.collectionViewUrl&&bare(r.collectionName)===bare(a.title)&&(nq(r.artistName).includes(nq(a.artist))||nq(a.artist).includes(nq(r.artistName))));if(r){a.apple=r.collectionViewUrl.split('?')[0];a.artistId=r.artistId;if(!a.s)a.year=+String(r.releaseDate).slice(0,4)||a.year}})})}
const tidy=a=>{const o={title:a.title,artist:a.artist,year:a.year||'',cover:a.cover||'',apple:a.apple||'',minutes:a.minutes||0};if(a.artistId)o.artistId=a.artistId;if(a.dz&&!a.apple)o.dz=a.dz;if(a.feats)o.feats=a.feats;if(a.genre)o.genre=a.genre;return o};

/* ---------- écran de choix : on retire ce qu'on ne veut pas ---------- */
function propose(box,make,{title,save,back}){
  const q=s=>box.querySelector(s);let R=[],off=new Set(),me=0;
  box.innerHTML=`<div class="pq"><div class="pqh"><button class="lk" type="button" data-b>Retour</button></div><h2>${title}</h2><p class="pqs" aria-live="polite">Je fouille…</p><div class="pg wait">${'<span></span>'.repeat(9)}</div><button class="lk" type="button" data-r hidden>Propose-m'en d'autres</button></div><div class="abar" hidden><span aria-live="polite"></span><button type="button" class="b1" data-ok></button></div>`;
  const bar=()=>{const n=R.length-off.size;q('.abar span').textContent=`${n} album${n>1?'s':''}`;q('[data-ok]').textContent=n?'Garder':'Rien à garder';q('[data-ok]').disabled=!n};
  const load=async()=>{const k=++me;q('[data-r]').disabled=true;let r;try{r=await make()}catch(e){r={list:[]}}if(k!==me||!box.isConnected)return;R=r.list;off=new Set();
    const g=q('.pg');g.classList.remove('wait');q('[data-r]').hidden=q('[data-r]').disabled=false;
    q('.pqs').textContent=!R.length?'Rien trouvé avec ces choix. Élargis un peu, ou vérifie ta connexion.':'Touche ceux que tu ne veux pas.'+(r.solo?' Je n\'ai pas pu joindre tes artistes : voici ma sélection.':'');
    g.innerHTML=R.map((a,i)=>`<button type="button" class="pqt" data-i="${i}" aria-pressed="true" aria-label="${esc(a.title)}, ${esc(a.artist)}">${img(a,300)}<b>${esc(a.title)}</b><small>${esc(a.artist)}${a.year?`, ${a.year}`:''}</small></button>`).join('');
    q('.abar').hidden=!R.length;bar();complete(R)};
  box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.i!=null){const i=+b.dataset.i;off.has(i)?off.delete(i):off.add(i);b.setAttribute('aria-pressed',!off.has(i));return bar()}
    if(b.dataset.r!=null){box.closest('.ovc').scrollTop=0;refuse();q('.pqs').textContent='Je fouille…';q('.pg').classList.add('wait');return load()}
    if(b.dataset.b!=null){me++;return back()}
    if(b.dataset.ok!=null){b.disabled=true;b.textContent='Un instant…';refuse();const l=R.filter((_,i)=>!off.has(i));await within(complete(l),6000);const m=save(l.map(tidy));if(m){U.toast('Impossible d\'enregistrer',m);b.disabled=false;bar()}}};
  const refuse=()=>{if(off.size)ls.set('uziNon',[...new Set([...ls.get('uziNon',[]),...[...off].map(i=>K(R[i]))])].slice(-400))};
  load();
}

/* ---------- le départ : trois artistes, une envie ---------- */
const WALL={rf:4,ru:3,po:3,rb:2,ro:2,al:2,el:2,ch:2,la:1,af:1,me:1,ja:1};
UZI.pick20=save=>{
  const v=U.sheet('<div class="pqb"></div>','full welc'),box=v.querySelector('.pqb'),S=new Map();v.setAttribute('aria-label','Tes premiers albums');let wall=[],shown=new Set(),n=0,t;
  const top=()=>{v.firstChild.scrollTop=0};
  function artists(){
    top();box.innerHTML=`<div class="pq"><div class="pqh"><button class="lk" type="button" data-b>Retour</button><button class="lk" type="button" data-skip>Passer</button></div><h2>Touche 3 à 5<br>artistes que<br>tu aimes.</h2><input type="search" id="pqA" placeholder="Chercher un artiste" autocomplete="off" aria-label="Chercher un artiste"><div id="pqR"></div><div class="pg" id="pqW"></div><button class="lk" type="button" data-more>Voir d'autres artistes</button></div><div class="abar"><span aria-live="polite"></span><button type="button" class="b1" data-go>Continuer</button></div>`;
    const q=s=>box.querySelector(s);
    const bar=()=>{const n=S.size,b=q('[data-go]');q('.abar span').textContent=['Choisis tes artistes','Encore 2 pour bien te cerner','Encore 1 pour bien te cerner','Parfait, 3 artistes','4 artistes, encore mieux','5 artistes, au complet'][n];b.disabled=!n;b.classList.toggle('mou',n>0&&n<3)};
    const draw=()=>{const extra=[...S.values()].filter(a=>!wall.some(w=>nq(w.name)===nq(a.name)));q('#pqW').innerHTML=[...extra,...wall].map(a=>`<button type="button" class="pqt ar" data-n="${esc(a.name)}" aria-pressed="${S.has(nq(a.name))}">${a.al?img(a.al,300):img({title:a.name},300)}${OKI}<b>${esc(a.name)}</b></button>`).join('')};
    const more=async()=>{const C=await CAT(),by={};mix(C.filter(a=>!a.p&&!shown.has(nq(a.artist)))).forEach(a=>{const l=by[a.s]=by[a.s]||[];if(!l.some(x=>nq(x.artist)===nq(a.artist)))l.push(a)});
      const add=mix(Object.entries(WALL).flatMap(([s,k])=>(by[s]||[]).slice(0,k))).filter((a,i,z)=>z.findIndex(b=>nq(b.artist)===nq(a.artist))===i);add.forEach(a=>shown.add(nq(a.artist)));wall=[...wall,...add.map(a=>({name:a.artist,al:a}))];if(!box.contains(q('#pqW')||null))return;draw();if(!add.length)q('[data-more]').hidden=true};
    const toggle=a=>{const k=nq(a.name);S.has(k)?S.delete(k):S.size<5?S.set(k,a):U.toast('Cinq, c\'est déjà bien','Retires-en un pour changer.');
      /* la pochette touchée change d'état sur place : redessiner tout le mur ferait clignoter les images */
      const b=wall.some(w=>nq(w.name)===k)&&[...q('#pqW').children].find(x=>nq(x.dataset.n)===k);if(b)b.setAttribute('aria-pressed',S.has(k));else draw();bar()};
    q('#pqA').oninput=()=>{const s=q('#pqA').value.trim(),me=++n;clearTimeout(t);if(s.length<2){q('#pqR').innerHTML='';return}
      t=setTimeout(async()=>{let r=null;try{r=(await dz('search/artist?limit=12&q='+encodeURIComponent(s))).data||[]}catch(e){}if(me!==n||!q('#pqR'))return;
        if(!r){const C=await CAT(),k=nq(s);r=[...new Set(C.map(a=>a.artist))].filter(x=>nq(x).includes(k)).slice(0,6).map(name=>({name,al:C.find(a=>a.artist===name)}))}
        /* deux artistes du même nom restent tous les deux dans la liste, sauf les pages presque vides : c'est la pochette qui les départage */
        /* BU$HI répond aussi à « bushi » : d'abord les noms exacts, puis ceux qui contiennent la recherche, puis le reste */
        const lis=t=>nq(String(t).replace(/\$/g,'s').replace(/€/g,'e')),ks=lis(s),pres=t=>lis(t)===ks?2:lis(t).includes(ks)?1:0;
        const m=new Map();r.filter(x=>x.nb_album!==0).forEach(x=>m.set(nq(x.name),Math.max(m.get(nq(x.name))||0,x.nb_fan||0)));const l=r.filter(x=>x.nb_album!==0&&(!x.id||x.nb_fan===m.get(nq(x.name))||x.nb_fan>=300)).sort((a,b)=>pres(b.name)-pres(a.name)||(b.nb_fan||0)-(a.nb_fan||0)).slice(0,6);
        q('#pqR').innerHTML=l.map((x,i)=>`<button type="button" class="ln" data-k="${i}">${x.al?img(x.al,200):'<i class="att"></i>'}<span><b>${esc(x.name)}</b><small>${x.al?esc(x.al.title):''}</small></span><em>Ajouter</em></button>`).join('')||'<p class="pqs">Aucun artiste à ce nom.</p>';q('#pqR')._l=l;
        l.forEach((x,i)=>{if(x.id&&!x.al)visage(x.id,x.name).catch(()=>null).then(a=>{x.al=a;const b=me===n&&q(`#pqR [data-k="${i}"]`);if(!b)return;b.querySelector('.att').outerHTML=img(a||{title:x.name},150);if(a)b.querySelector('small').textContent=a.title})})},350)};
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
      if(d.n!=null){const k=nq(d.n);return toggle(S.get(k)||wall.find(w=>nq(w.name)===k))}
      if(d.k!=null){const x=q('#pqR')._l[+d.k];n++;q('#pqA').value='';q('#pqR').innerHTML='';
        const k=nq(x.name),w=wall.find(w=>nq(w.name)===k),o=S.get(k),a={name:x.name,id:x.id,al:x.al||(w||{}).al};if(w)w.al=a.al;
        if(o&&o.id!==x.id)S.delete(k);if(!S.has(k))toggle(a);draw();
        /* touché avant que sa pochette n'arrive : elle se pose dès qu'elle est là */
        if(!a.al&&x.id)visage(x.id,x.name).then(v=>{if(!v)return;a.al=v;if(w)w.al=v;if(q('#pqW'))draw()}).catch(()=>{});return}
      if(d.more!=null)return more();if(d.b!=null)return v.close();if(d.skip!=null)return end([],'mix',artists);if(d.go!=null&&S.size)return kind()};
    if(wall.length)draw();else more();bar();
  }
  function kind(){top();
    box.innerHTML=`<div class="pq mid"><div class="pqh"><button class="lk" type="button" data-b>Retour</button></div><h2>Plutôt quoi ?</h2>${[['connu','Les classiques','Ceux dont tout le monde parle.'],['neuf','Les nouveautés','Sortis ces deux dernières années.'],['pepite','Les pépites','Moins connus, à découvrir.'],['mix','Un peu de tout','Tu verras bien.']].map(([k,t,s])=>`<button type="button" class="pc2" data-kd="${k}"><b>${t}</b><small>${s}</small></button>`).join('')}</div>`;
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.b!=null)return artists();if(b.dataset.kd)end([...S.values()],b.dataset.kd,kind)};
  }
  function end(l,k,back){top();ls.set('uziDepart',l.map(a=>a.name));propose(box,()=>first(l,k),{title:'Tes premiers<br>albums.',save,back:()=>{box.onclick=null;back()}})}
  artists();
};

/* ---------- « Pour toi » : trois albums, chacun tiré d'un album bien noté. On part toujours d'un album précis chez Deezer, jamais d'un nom seul : pas d'homonyme ---------- */
U.trois=async(nb=3)=>{
  const d=await U.data,keep=await free(),R=d.L.filter(a=>+a.rating>=7),out=[],pris=new Set(),T=[...d.L,...d.Q];if(!R.length)return[];
  const la=a=>T.some(x=>bare(x.title)===bare(a.title)&&U.names(x.artist).some(n=>sq(n)===sq(a.artist))),deja=new Set(T.flatMap(a=>U.names(a.artist).map(sq)));
  const src=[...mix(R.filter(a=>a.rating>=9)),...mix(R.filter(a=>a.rating>=8&&a.rating<9)),...mix(R.filter(a=>a.rating<8))].slice(0,12);
  /* un album parmi les trois plus aimés de l'artiste, avec le nom de tous ceux qui le signent */
  const un=async(id,name)=>{if(pris.has(sq(name))||!libre(name))return null;const non=await U.ecartes(name),l=mix((await albums(id,name)).filter(a=>a.cover&&!PASV.test(sobre(a.title))&&!non.includes(nq(a.title))&&keep(a)&&!la(a)).sort((p,q)=>q.fans-p.fans).slice(0,3));
    for(const a of l){const c=await dz('album/'+a.dz).catch(()=>null);if(!c||(c.nb_tracks||9)<5||(c.duration||1200)<1200)continue;const N=(c.contributors||[]).map(x=>x.name).filter(Boolean);if(N.some(n=>!libre(n)||pris.has(sq(n))))continue;
      if(N.length>1&&N.length<4&&N.some(n=>sq(n)===sq(name)))a.artist=N.slice(0,-1).join(', ')+' & '+N[N.length-1];return a}return null};
  const voies={
    async meme(a,P){for(const p of mix(P)){const x=await un(p.id,p.name);if(x)return[x,P.length>1?`On y retrouve ${p.name}.`:`Un autre album de ${p.name}.`]}},
    async feat(a,P,z){const S=mix((d.F[a.title]||U.featsOf(a)).flatMap(([t,g])=>g.map(n=>[t,n]))).filter(([t,n])=>!pris.has(sq(n))&&libre(n)).slice(0,3);if(!S.length)return;const L=((await dz(`album/${z}/tracks?limit=200`)).data)||[];
      for(const[t,n]of S){const s=L.find(x=>U.nu(x.title)===U.nu(t)),c=s&&((await dz('track/'+s.id)).contributors||[]).find(c=>sq(c.name)===sq(n));if(!c)continue;const x=await un(c.id,c.name);if(x)return[x,`${c.name}, tu l'as entendu sur « ${t} ».`]}},
    async voisin(a,P){const p=P[0],l=mix(((await dz(`artist/${p.id}/related?limit=20`)).data||[]).filter(r=>r.nb_album>1&&r.nb_fan>800&&!deja.has(sq(r.name))).slice(0,9)).slice(0,3);
      for(const r of l){const x=await un(r.id,r.name);if(x)return[x,`${r.name}, dans le même univers que ${p.name}.`]}}};
  for(const a of src){if(out.length>=nb)break;
    try{const z=await U.chezDeezer(a);if(!z)continue;const c=await dz('album/'+z),N=U.names(a.artist).map(sq),P=(c.contributors||[c.artist]).filter(p=>p&&N.includes(sq(p.name)));if(!P.length)continue;
      const o=['meme','feat','voisin'],k=out.length%3;let r=null;for(const v of[...o.slice(k),...o.slice(0,k)]){r=await voies[v](a,P,z).catch(()=>null);if(r)break}
      if(!r)continue;U.names(r[0].artist).forEach(n=>pris.add(sq(n)));out.push({...r[0],de:{title:a.title,rating:+a.rating},pk:r[1]})}catch(e){}}
  await within(complete(out),8000);return out.map(a=>({...tidy(a),...(a.dz?{dz:a.dz}:{}),de:a.de,pk:a.pk}))};
/* « pas pour moi » : plus jamais proposé */
U.pasMoi=a=>ls.set('uziNon',[...new Set([...ls.get('uziNon',[]),K(a)])].slice(-400));
U.encoreLibre=async()=>{const k=await free();return a=>k(a)&&libre(a.artist)};

/* ---------- remplir ma pile, à la demande ---------- */
UZI.fill=async()=>{
  if(U.mode==='visite')return U.invite('Remplis<br>la tienne.','Dans ton carnet, tu dis ce que tu veux écouter et Bakus te propose 10 ou 20 albums.');
  const d=await U.data,has=d.L.length+d.Q.length>0,v=U.sheet('<div class="pqb"></div>','paper tall'),box=v.querySelector('.pqb'),o={mine:has,sty:[],era:[],kind:'mix',n:10};
  const ch=(g,l,on)=>`<div class="exm" role="group" data-g="${g}">${l.map(([k,t])=>`<button type="button" data-v="${k}" aria-pressed="${on(k)}">${t}</button>`).join('')}</div>`;
  function form(){v.firstChild.scrollTop=0;
    box.innerHTML=`<div class="pq">${X}<h2>Remplir<br>ma pile.</h2><h3>Quel style ?</h3>${ch('sty',[...(has?[['*','Dans mes goûts']]:[]),...Object.entries(STY).map(([k,t])=>[k,esc(t)])],k=>k==='*'?o.mine:o.sty.includes(k))}<h3>Quelle époque ?</h3>${ch('era',[['*','Peu importe'],...ERA.map((e,i)=>[i,e[0]])],k=>k==='*'?!o.era.length:o.era.includes(k))}<h3>Quelle envie ?</h3>${ch('kind',[['mix','Surprends-moi'],['connu','Des classiques'],['pepite','Des pépites']],k=>o.kind===k)}<h3>Combien ?</h3>${ch('n',[[10,'10 albums'],[20,'20 albums']],k=>o.n===k)}<button type="button" class="b1 w" data-go>Propose-moi des albums</button></div>`;
    const sync=()=>box.querySelectorAll('[data-g] button').forEach(b=>{const g=b.parentNode.dataset.g,k=b.dataset.v;b.setAttribute('aria-pressed',g==='sty'?(k==='*'?o.mine:o.sty.includes(k)):g==='era'?(k==='*'?!o.era.length:o.era.includes(+k)):String(o[g])===k)});
    box.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.x!=null)return;if(b.dataset.go!=null)return propose(box,()=>ask(o),{title:'Ça te dit ?',back:form,save:l=>{try{l.forEach(a=>U.db.queue(a))}catch(x){return x.message}U.reload(`${l.length} album${l.length>1?'s':''} dans ta pile`,'Tire le prochain quand tu veux.','explore')}});
      const g=b.parentNode.dataset.g,k=b.dataset.v;if(!g)return;
      if(g==='sty'){if(k==='*')o.mine=!o.mine;else{const s=o.sty;s.includes(k)?s.splice(s.indexOf(k),1):s.push(k);if(s.length===1&&s[0]===k)o.mine=false}}
      else if(g==='era'){if(k==='*')o.era=[];else{const i=o.era.indexOf(+k);i<0?o.era.push(+k):o.era.splice(i,1)}}else o[g]=g==='n'?+k:k;sync()};
  }
  form();
};
})();
