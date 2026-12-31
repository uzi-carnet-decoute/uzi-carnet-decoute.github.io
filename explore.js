/* UZI · explorer : artistes, albums ; fiche album et page artiste */
(()=>{
const U=UZI,{esc,img,nq}=U,$=id=>document.getElementById(id);
let L=[],Q=[],F={},ART={},all=[],arts=[];
const X=s=>`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const plur=(n,s,p)=>`${n} ${n>1?(p||s+'s'):s}`;
const heard=a=>L.includes(a);

/* ajouts à la pile : tout de suite dans le carnet, le détail (durée, invités, lien) arrive derrière */
const PM=on=>`<svg viewBox="0 0 24 24" aria-hidden="true">${on?'<path d="M5 12.5l4.5 4.5L19 7.5"/>':'<path d="M12 5v14M5 12h14"/>'}</svg>`;
const KA=a=>nq(a.title)+'|'+nq(a.artist);
function adder(){
  const got=new Map();
  const sw=new Map();
  return{got,
    /* la version longue prend la place de la courte */
    swap(a,old){this.add(a);if(!got.has(KA(a)))return;U.db.unqueue(old);outQ(old);sw.set(KA(a),old);const p=U.pick();if(p&&p.title===old.title)U.setPick(a)},
    add(a){if(got.has(KA(a)))return;try{U.db.queue(a)}catch(e){U.toast('Impossible d\'ajouter',e.message);return}got.set(KA(a),a);Q.push(a);U.jobs=(U.jobs||0)+1;
      U.details(a).then(async d=>{if(d.abs&&!a.dz)d.dz=await U.chezDeezer(a).catch(()=>0);if(!got.has(KA(a)))return;const f=U.featsOf(d),p={minutes:d.minutes||0,genre:d.genre||a.genre,year:a.year||d.year||'',feats:f,...(d.apple?{apple:d.apple}:d.abs?{apple:'',abs:d.abs,dz:a.dz||d.dz||0}:{}),...(d.artistId?{artistId:d.artistId}:{}),...(!a.cover&&d.cover?{cover:d.cover}:{})};U.db.patch(a,p);Object.assign(a,p);EC=null;if(f.length&&!F[a.title])F[a.title]=f;if(d.artistId&&!ART[a.artist])ART[a.artist]=d.artistId;U.homeOld=true}).catch(()=>{}).finally(()=>U.jobs--)},
    del(a){U.db.unqueue(a);got.delete(KA(a));outQ(a);const old=sw.get(KA(a));if(old){sw.delete(KA(a));U.db.back(old);Q.push(old);const p=U.pick();if(p&&p.title===a.title)U.setPick(old)}},
    /* à la fermeture : rien ne se recharge, la liste se met à jour sur place */
    done(){if(!got.size)return;soft();const n=got.size-sw.size;U.toast(n?plur(n,'album ajouté','albums ajoutés'):plur(sw.size,'version longue dans ta pile','versions longues dans ta pile'),n&&sw.size?`Et ${plur(sw.size,'version longue','versions longues')}.`:'Ta pile est à jour.')}};
}
/* un album ajouté depuis l'accueil */
U.pile=a=>{const s=adder();s.add(a);s.done()};
/* tout un sac : ce qui est déjà écouté ou dans la pile n'y va pas deux fois */
U.piles=l=>{const s=adder(),N=l.filter(a=>![...L,...Q].some(x=>U.same(x,a)||U.twin(x,a)));N.forEach(a=>s.add(a));s.done();return N.length};
const outQ=a=>{for(let i=Q.length-1;i>=0;i--)if(Q[i]===a||U.same(Q[i],a))Q.splice(i,1)};
/* le carnet a changé : on remet tout à jour sans bouger de place */
function soft(){
  index();prevoir(1500);U.etagere&&U.etagere();U.homeOld=U.filOld=true;if(U.tab()==='today')U.homeFresh();U.moiFresh&&U.moiFresh();
  if(!built)return;const y=scrollY,n=shown;U.pourtoi&&U.pourtoi();U.bac&&U.bac();U.trajet&&U.trajet();U.quiz&&U.quiz();draw();while(view==='albums'&&shown<n&&!$('exP').hidden)draw(true);if(U.tab()==='explore')scrollTo(0,y);
}

U.soft=soft;
/* ---------- fiche album ---------- */
/* o.add : ajouter depuis la page artiste, sans la quitter */
UZI.album=(a,o={})=>{
  const l=L.find(x=>U.same(x,a)),q=Q.find(x=>U.same(x,a)),m=l||q||a,vis=U.mode==='visite',loc=l&&U.db.local(l);
  const v=U.sheet(`<div class="nt0 alb">${X()}<div class="acv">${img(m,1000)}${l&&l.rating!=null?`<span class="nt">${U.fr(l.rating)}</span>`:''}</div><h2 class="hh">${esc(m.title)}</h2>
  <p class="ar">${U.names(m.artist).map(n=>`<button class="lk ink" data-a="${esc(n)}">${esc(n)}</button>`).join(' ')}</p><p class="inf">${[m.year,m.minutes?m.minutes+' min':'',m.genre].filter(Boolean).map(esc).join(', ')}${l?`<br>Écouté le ${U.fdate(l.date)}${(l.re||[]).map(r=>`<br>Réécouté le ${U.fdate(r.date)}${r.rating!=null?`, ${U.fr(r.rating)}/10`:''}`).join('')}`:q?'<br>Dans ta pile':''}</p>
  ${l&&l.note?`<blockquote>${esc(l.note)}</blockquote>`:l&&!vis&&!(U.voix&&U.voix.de(l).length)?'<button type="button" class="lk ink ava" data-d="avis">Écrire mon avis</button>':''}${l?'<div class="vxs0"></div>':''}${l&&l.fav_track?`<p class="ft">Préféré : ${esc(l.fav_track)}</p>`:''}
  <div class="acts">${vis?'<button class="b1" data-d="bulle">Essayer la bulle</button>':l?`<button class="b1" data-d="again">Je l'ai réécouté</button>${U.reco?'<button class="b3" data-d="reco">Recommander</button>':''}<button class="b3" data-d="share">Partager</button>${loc?(U.reste(l)?'<button class="b3" data-d="edit">Modifier</button>':'')+'<button class="b3" data-d="del">Supprimer</button>':''}`:`<button class="b1" data-d="today">L'écouter aujourd'hui</button><button class="b3" data-d="note">Le noter</button>${q?'<button class="b3" data-d="out">Sortir de la pile</button>':'<button class="b3" data-d="in">Mettre dans la pile</button>'}`}
  ${U.mus(m,{c:'b3'})}</div><div class="ail" aria-live="polite"></div><p class="ec" aria-live="polite"></p><p class="err" role="alert"></p><div id="alC"></div><section class="tls" id="alT"></section>${loc&&!U.reste(l)?'<button type="button" class="lk ink cor" data-d="edit">Corriger la date ou mes trois sons</button>':''}${U.bSig('album',m.title+', '+m.artist,m.apple||'')}</div>`,'paper');
  if(l&&!vis){U.voix&&U.voix.pose(v.querySelector('.vxs0'),l);U.dos&&U.dos.monte(v.querySelector('.acv'),l)}
  let TT=null;const T=v.querySelector('#alT'),ec=()=>U.ecartDit(v.querySelector('.ec'),m,TT).catch(()=>{}),lt=t=>{TT=t;ec();const pf=l&&l.fav_track?U.invites({tracklist:t,fav_track:l.fav_track}).fav_track:'',fe=v.querySelector('.ft');if(pf&&fe)fe.textContent='Préféré : '+pf;U.clipsAlbum(v.querySelector('#alC'),m,t,!!l,L.concat(Q),ART);T.innerHTML=`<h3>${t.length} titre${t.length>1?'s':''}</h3><ol>${t.map(x=>`<li${pf&&U.nq(x)===U.nq(pf)?' class="on"':''}>${esc(x)}</li>`).join('')}</ol>`},
    ft=()=>{T.innerHTML='<h3>Titres</h3><p class="none">Je cherche les titres…</p>';U.titles(m).then(lt).catch(()=>{T.innerHTML='<h3>Titres</h3><p class="none">Les titres n\'ont pas pu se charger.</p><button class="b3" type="button">Réessayer</button>';T.querySelector('button').onclick=ft})};
  m.tracklist&&m.tracklist.length?lt(m.tracklist):ft();
  const ail=()=>U.ailleurs(v.querySelector('.ail'),m,v.querySelector('.acts [data-mus]'));
  ail();U.lienSur(m).then(ok=>{if(!ok||!v.isConnected)return;U.musMaj(v.querySelector('.acts [data-mus]'),m);ail();if(TT)ec()}).catch(()=>{});
  U.palette(m).then(p=>{v.style.setProperty('--h1',p.dom);v.style.setProperty('--h2',p.acc)});
  let sure=0;v.addEventListener('click',e=>{const A=e.target.closest('[data-a]');if(A){v.close();return U.artist(A.dataset.a)}const b=e.target.closest('[data-d]');if(!b)return;const d=b.dataset.d;
    try{
      if(d==='again'||d==='note'){v.close();U.note(m)}
      if(d==='bulle'){v.close();U.bulle(m)}
      if(d==='edit'){v.close();U.note(l,{edit:true})}
      if(d==='avis'){const h=document.createElement('div');h.className='avi';h.innerHTML='<textarea aria-label="Mon avis" placeholder="Avec tes mots."></textarea><button type="button" class="b1 w">Garder mon avis</button>';b.replaceWith(h);const T=h.firstChild;T.focus();h.lastChild.onclick=()=>{const t=T.value.trim();if(!t)return T.focus();try{U.db.edit(l,{note:t})}catch(x){return v.querySelector('.err').textContent=x.message}l.note=t;const q=document.createElement('blockquote');q.textContent=t;h.replaceWith(q);U.homeOld=true;U.toast('Avis gardé',m.title)};return}
      if(d==='share'){v.close();U.share(l)}
      if(d==='reco'){v.close();U.reco(l)}
      if(d==='today'){if(!q){const S=adder();o.swap?S.swap(m,o.swap):S.add(m);if(!S.got.size)return;soft()}document.querySelectorAll('.ov').forEach(x=>x.close&&x.close());U.today(m)}
      if(d==='in'){v.close();if(o.add)return o.add();const S=adder();S.add(m);S.done()}
      if(d==='out'||d==='del'){if(!sure){sure=1;b.textContent=d==='del'?'Oui, supprimer ma fiche':'Oui, le sortir';return}if(d==='del'){U.db.remove(l);U.voix&&U.voix.oublie(l);U.dos&&U.dos.oublie(l);return U.reload(m.title,'Fiche supprimée.',null)}U.db.unqueue(q);outQ(q);v.close();soft();U.toast(m.title,'Sorti de ta pile.');const p=document.querySelector('.ov.artp.show');p&&p.redo&&p.redo()}
    }catch(x){v.querySelector('.err').textContent=x.message}});
};

/* ses sons déjà présents chez les autres : un feat sur un album du carnet n'est pas un projet qui manque */
/* invités et numéros rangés une fois par nom : avec un gros carnet, tout relire pour chaque artiste figeait l'appli */
let EC=null,AI=null,AK=null;
const range=()=>{EC=new Map();AI=new Map();AK=new Map(arts.map(x=>[nq(x.n),x]));all.forEach(a=>(F[a.title]||[]).forEach(([t,g])=>new Set(g.map(nq)).forEach(k=>{const l=EC.get(k);l?l.push(t):EC.set(k,[t])})));Object.entries(ART).forEach(([n,id])=>{const k=nq(n);if(!AI.has(k))AI.set(k,id)})};
const echo=n=>{if(!EC)range();const k=nq(n);return{sons:EC.get(k)||[],all,id:ART[n]||AI.get(k)}};
U.echo=echo;

/* ---------- « !! » : cet artiste a des projets à ajouter. Ça pulse tant qu'on n'a pas ouvert sa page ---------- */
const vk=a=>U.core(a.title)+(a.up?'+':''),vus=()=>U.live.get('uziVu',{}),find=n=>{if(!AK)range();return AK.get(nq(n))};
function seen(n,d){const V=vus();V[nq(n)]=[...new Set([...(V[nq(n)]||[]),...d.map(vk)])];U.live.set('uziVu',V);mark(n)}
function mark(n,bt){const x=find(n);if(!x||(U.libre&&!U.libre(x.n)))return;let d=U.known(x.n,x.a,echo(x.n));if(!d){d=U.sortis(x.n,x.a);d.sure=true}
  (bt?[bt]:[...document.querySelectorAll('#exL .ln[data-a]')].filter(b=>b.dataset.a===x.n)).forEach(b=>{const e=b.querySelector('.ex'),on=!!(d&&d.sure&&d.length),v=vus()[nq(x.n)]||[];e.hidden=!on;
    /* il ne reste que des projets que son appli n'a pas : un simple point, qui n'appelle pas */
    const la=on?d.filter(a=>!U.pasLa(a)):[],peu=on&&!la.length;e.classList.toggle('peu',peu);e.textContent=peu?'':'!!';e.setAttribute('aria-label',peu?'Il reste des projets, mais pas sur ton appli de musique':'Des projets à ajouter');
    e.classList.toggle('new',la.some(a=>!v.includes(vk(a))))})}
addEventListener('uziapp',()=>U.excl());
/* d'abord les artistes à l'écran, puis d'avance ceux qu'on ne connaît pas encore : les « !! » sont là avant qu'on ouvre la page */
let wait=[],busyA=false,ko=0;const tried=new Set();
const eye='IntersectionObserver'in window?new IntersectionObserver(es=>{es.forEach(e=>{const n=e.target.dataset.a;if(e.isIntersecting){if(!wait.includes(n)&&!tried.has(n))wait.unshift(n)}else wait=wait.filter(x=>x!==n)});next()},{rootMargin:'120px'}):null;
async function next(){if(busyA||ko>2||!navigator.onLine)return;const n=wait.shift()||avance.shift();if(!n)return;const x=find(n);if(!x||tried.has(n)||(U.libre&&!U.libre(n)))return next();
  busyA=true;tried.add(n);const neuf=!U.known(n,x.a,echo(n));try{await U.missing(n,x.a,{...echo(n),lo:true});ko=0;mark(n)}catch(e){ko++;tried.delete(n)}
  /* Apple limite le nombre de questions par minute : on souffle entre deux artistes */
  if(neuf)await new Promise(r=>setTimeout(r,2500));busyA=false;next()}
U.excl=()=>document.querySelectorAll('#exL .ln[data-a]').forEach(b=>mark(b.dataset.a,b));
const watch=()=>{if(!eye)return;eye.disconnect();wait=[];document.querySelectorAll('#exL .ln[data-a]').forEach(b=>{mark(b.dataset.a,b);eye.observe(b)})};

/* la pochette d'un artiste : son album le plus aimé, comme dans le fil. Pas encore connue : la sienne d'abord, puis on la pose quand il passe à l'écran */
const mien=x=>x.a.find(heard)||x.a[0],face=x=>{const u=U.faceLa&&U.faceLa(x.n);return u?`<img src="${u}" alt="" loading="lazy" data-ko="1" onerror="this.onerror=null;this.src=this.dataset.s" data-s="${esc(mien(x).cover?U.thumb(mien(x).cover,200):U.gen(mien(x)))}">`:img(mien(x),200,`loading="lazy"${u===''?'':' data-face'}`)};
const pose=i=>{const b=i.closest('[data-a]'),x=b&&find(b.dataset.a);i.removeAttribute('data-face');if(x)U.face(x.n,x.a).then(u=>{if(!u||!i.isConnected)return;const t=new Image();t.onload=()=>{i.dataset.ko=1;i.src=u};t.src=u}).catch(()=>{})};
const eyeF='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){eyeF.unobserve(e.target);pose(e.target)}}),{rootMargin:'200px'}):null;
const poseFaces=()=>{if(!eyeF)return;eyeF.disconnect();document.querySelectorAll('#exL img[data-face]').forEach(i=>eyeF.observe(i))};

let avance=[],tA;
const prevoir=ms=>{clearTimeout(tA);tA=setTimeout(()=>{const c=navigator.connection;if(U.mode==='visite'||(c&&c.saveData))return;
  avance=[];for(const x of [...arts].sort((p,q)=>q.a.length-p.a.length)){if(avance.length>=30)break;if(!tried.has(x.n)&&(!U.libre||U.libre(x.n))&&!U.known(x.n,x.a,echo(x.n)))avance.push(x.n)}next()},ms)};

/* ---------- page artiste ---------- */
UZI.artist=(n,y0=0)=>{
  const k=nq(n),A0=all,mine=all.filter(a=>U.names(a.artist).some(x=>nq(x)===k)).sort((a,b)=>(b.year||0)-(a.year||0)),ok=mine.filter(heard),R=ok.filter(a=>a.rating!=null);
  const con={};const add=(x,t)=>{if(nq(x)===k)return;const c=nq(x);(con[c]=con[c]||{n:x,t:[]}).t.push(t)};
  all.forEach(a=>{const an=U.names(a.artist),main=an.some(x=>nq(x)===k);if(main)an.forEach(x=>add(x,a.title));(F[a.title]||[]).forEach(([t,g])=>{if(main)g.forEach(x=>add(x,t));else if(g.some(x=>nq(x)===k)){an.forEach(x=>add(x,t))}})});
  const C=Object.values(con).sort((a,b)=>b.t.length-a.t.length||a.n.localeCompare(b.n,'fr')),lead=ok[0]||mine[0];
  const id=ART[n]||(Object.entries(ART).find(([x])=>nq(x)===k)||[])[1];
  const minutes=ok.reduce((s,a)=>s+(+a.minutes||0),0),yrs={};mine.forEach(a=>(yrs[a.year||'Sans date']=yrs[a.year||'Sans date']||[]).push(a));
  const left=mine.filter(a=>!heard(a)),best=[...R].sort((a,b)=>b.rating-a.rating)[0],long=Math.max(...n.split(/\s+/).map(x=>x.length));
  const v=U.sheet(`<div class="art">${X()}<header><div class="fan">${mine.slice(0,5).reverse().map((a,i,z)=>`<i style="--k:${i-(z.length-1)/2}" class="${heard(a)?'':'no'}">${img(a,600)}</i>`).join('')}</div><h2 style="--l:${Math.max(5,long)}">${esc(n)}</h2><p>${mine.length?`${ok.length} sur ${mine.length} écouté${ok.length>1?'s':''}`:'Croisé en invité'}</p>${mine.length?`<div class="gau"><i style="width:${ok.length/mine.length*100}%"></i></div>`:''}</header>
  <div class="body">${ok.length?`<div class="fig"><div><b>${R.length?U.fr((R.reduce((s,a)=>s+a.rating,0)/R.length).toFixed(1).replace('.0','')):'—'}</b>ta moyenne</div><div><b>${minutes}</b>minutes avec</div><div><b>${C.length}</b>artiste${C.length>1?'s':''} lié${C.length>1?'s':''}</div></div>`:''}
  ${best&&best.note?`<blockquote>${esc(best.note)}<cite>${esc(best.title)}, ${U.fr(best.rating)}/10</cite></blockquote>`:''}
  ${mine.length?`<h3>Au fil des années</h3><div class="yl">${Object.keys(yrs).sort((a,b)=>b-a).map(y=>`<div class="yr"><b>${y}</b><div>${yrs[y].map(a=>`<button data-t="${all.indexOf(a)}" class="${heard(a)?'':'no'}">${img(a,300,'loading="lazy"')}<span>${esc(a.title)}</span><small>${heard(a)?(a.rating!=null?U.fr(a.rating)+'/10':'écouté'):'à écouter'}</small></button>`).join('')}</div></div>`).join('')}</div>`:''}
  <div id="aCl"></div>
  <section class="mq" id="aMq"></section>
  ${C.length?`<h3>Sur la même route</h3><div class="tr cx">${C.slice(0,30).map(c=>`<button data-a="${esc(c.n)}">${esc(c.n)}${c.t.length>1?` <b>${c.t.length}</b>`:''}</button>`).join('')}</div>`:''}
  <div class="acts">${left.length&&U.mode!=='visite'?`<button class="b1" id="aGo">${left.length>1?'Tirer un de ses albums':'Écouter son album'}</button>`:''}${U.musA(n,id,{c:'b3'})}</div>${U.bSig('artiste',n)}</div></div>`,'full artp');
  if(lead)U.palette(lead).then(p=>{v.style.setProperty('--h1',p.dom);v.style.setProperty('--h2',p.acc)});
  /* ses albums et EP qui ne sont ni écoutés ni dans la pile */
  const S=adder(),M=v.querySelector('#aMq'),head='<h3>Pas encore dans ton carnet</h3>';let D=[],open=false;
  /* la courte est dans la pile : on la remplace. Déjà écoutée : on ajoute la longue à côté, la fiche ne bouge pas */
  const short=a=>a.up?mine.find(b=>b.title===a.up&&!heard(b)):null;
  const tog=a=>{if(S.got.has(KA(a)))return S.del(a);const b=short(a);b?S.swap(a,b):S.add(a)};
  /* album en commun : avec qui */
  const ens=a=>{const l=U.names(a.artist);return l.some(x=>nq(x)===k)?l.filter(x=>nq(x)!==k).join(' et '):''};
  const line=(a,x)=>{const on=S.got.has(KA(a)),b=short(a),sub=a.up?`${plur(a.plus,'son')} en plus${a.mp?`, + ${a.mp} min`:''}`:[a.year,a.n?a.n+' titres':a.ep?'EP':''].filter(Boolean).join(', ')+(a.plus?`<br>${a.vu?`Dont ${plur(a.plus,'son')} que tu n'as pas`:`Dont ${plur(a.plus,'son')} absent${a.plus>1?'s':''} des autres projets`}`:'')+(ens(a)?'<br>Avec '+esc(ens(a)):'')+(U.pasLa(a)?'<br>'+U.pasLa(a):'');
    return `<div class="ln add"><button type="button" class="mc" data-o="${x}" aria-label="Voir ${esc(a.title)}">${img(a,200,'loading="lazy"')}</button><span><b>${esc(a.title)}</b><small>${sub}</small></span>${b?`<button type="button" class="rpl" data-p="${x}" aria-pressed="${on}">${on?'Remplacé':'Remplacer'}</button>`:`<button type="button" class="pl" data-p="${x}" aria-pressed="${on}" aria-label="${on?'Retirer':'Ajouter'} ${esc(a.title)}">${PM(on)}</button>`}</div>`};
  const rows=()=>{const u=D.filter(a=>a.up).length,R=D.slice(u),l=open||R.length<11?R:R.slice(0,8),vis=U.mode==='visite';
    M.innerHTML=(u?`<h3>Versions plus longues</h3><p class="none">${vis?'Dans ton propre carnet, tu peux prendre la version longue.':D.slice(0,u).some(short)?'Touche Remplacer : la version longue prend la place de l\'autre dans ta pile.':'Elles ont des sons que ta version n\'a pas.'}</p>${D.slice(0,u).map(line).join('')}`:'')
    +(R.length?head+`<p class="none">${vis?'Dans ton propre carnet, un + les met dans ta pile.':'Touche + pour les mettre dans ta pile.'}</p>${l.map((a,x)=>line(a,x+u)).join('')}${R.length>l.length?`<button type="button" class="lk ink" data-all>Voir les ${R.length-l.length} autres</button>`:''}`:u?'':head+`<p class="none">${U.refus(n).size?'Rien dont je sois sûr. D\'autres artistes portent le même nom, alors je préfère ne pas mélanger.':mine.length?'Rien d\'autre à ajouter. Tu as déjà tous ses projets.':'Aucun projet trouvé à ce nom.'}</p>`)};
  const look=()=>{const o=U.known(n,mine,echo(n));
    if(o){D=o;seen(n,o);rows();if(!o.vieux)return;
      /* la réponse date : elle reste affichée, et ne change que si rien n'a été touché entre-temps */
      return U.missing(n,mine,echo(n)).then(d=>{if(S.got.size||!v.isConnected||JSON.stringify(d)===JSON.stringify(D))return;D=d;seen(n,d);rows()}).catch(()=>{})}
    M.innerHTML=head+'<p class="none">Je cherche ses autres projets…</p>';U.missing(n,mine,{...echo(n),tick:(a,b)=>{const p=b>8&&M.querySelector('.none');if(p)p.textContent=`Je vérifie ses projets, son par son… ${a} sur ${b}`}}).then(d=>{D=d;seen(n,d);rows()}).catch(()=>{M.innerHTML=head+'<p class="none">Je n\'arrive pas à vérifier ses projets pour l\'instant.</p><button type="button" class="b3" data-re>Réessayer</button>'})};
  look();U.clipsPage(v.querySelector('#aCl'),n,mine,id);
  v.addEventListener('click',e=>{const t=e.target.closest('button[data-t]'),A=e.target.closest('[data-a]'),b=e.target.closest('#aMq button');
    if(b){const d=b.dataset;if(d.re!=null)look();if(d.all!=null){open=true;rows()}if(d.o!=null){const a=D[+d.o];U.album(a,{swap:short(a),add:()=>{if(!S.got.has(KA(a)))tog(a);rows()}})}
      if(d.p!=null){if(U.mode==='visite')return U.invite();const a=D[+d.p];tog(a);rows();const f=M.querySelector(`[data-p="${d.p}"]`);f&&f.focus({preventScroll:true})}return}
    if(t)U.album(A0[+t.dataset.t]);if(A){const to=A.dataset.a;v.close();U.artist(to)}
    if(e.target.id==='aGo'){v.close();const a=left[Math.random()*left.length|0];U.today(a)}});
  v.onclose=()=>S.done();v.redo=()=>{const y=v.firstChild.scrollTop;v.close();U.artist(n,y)};if(y0)v.firstChild.scrollTop=y0;
};

/* ---------- ajouter des albums ---------- */
UZI.add=(q0='')=>{
  if(U.mode==='visite')return U.invite();
  const S=adder(),{got}=S,K=KA;let R=[],n=0,t,who='',cut=0,busy=false,seul=false,plusieurs=false;
  const v=U.sheet(`<div class="nt0">${X()}<h2 class="hh">Remplis<br>ta pile.</h2><input id="aQ" type="search" placeholder="Artiste, titre ou lien" autocomplete="off" aria-label="Chercher un artiste ou un album à ajouter" value="${esc(q0)}"><div id="aL"></div></div><div class="abar" id="aB" hidden><span id="aN" aria-live="polite"></span><button type="button" class="b1" id="aOk">Terminé</button></div>`,'paper tall');
  const q=s=>v.querySelector(s);
  const stat=a=>got.has(K(a))?'on':L.some(x=>U.same(x,a)||U.twin(x,a))?'lu':Q.some(x=>U.same(x,a)||U.twin(x,a))?'la':'';
  const row=(a,i)=>{const s=stat(a);return `<div class="ln add">${img(a,200,'loading="lazy"')}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}${a.year?', '+esc(a.year):''}</small></span>${s==='lu'?'<em>Écouté</em>':s==='la'?'<em>Dans ta pile</em>':`<button type="button" class="pl" data-k="${i}" aria-pressed="${s==='on'}" aria-label="${s==='on'?'Retirer':'Ajouter'} ${esc(a.title)}">${PM(s==='on')}</button>`}</div>`};
  const draw=m=>{const left=R.slice(0,cut||0).filter(a=>!stat(a)).length;q('#aL').innerHTML=(who?`<div class="who"><b>${esc(who)}</b>${left>1&&seul?`<button type="button" class="lk ink" data-all>Tout ajouter (${left})</button>`:''}</div>${plusieurs?'<p class="none">Plusieurs artistes portent ce nom : regarde bien la pochette avant d\'ajouter.</p>':''}`:'')+R.map((a,i)=>(cut&&i===cut?'<div class="who"><b>Autres résultats</b></div>':'')+row(a,i)).join('')+(m||'')+(q('#aQ').value.trim()&&!busy?'<button type="button" class="lk ink" data-m>Je ne le trouve pas, je l\'écris à la main</button>':'')};
  const bar=()=>{q('#aB').hidden=!got.size;q('#aN').textContent=plur(got.size,'album ajouté','albums ajoutés')};
  const add=a=>{if(!stat(a))S.add(a)};
  /* rien de tapé : le mode d'emploi, et le raccourci par les artistes déjà là */
  const top=arts.filter(x=>!U.libre||U.libre(x.n)).sort((p,q)=>q.a.length-p.a.length).slice(0,6);
  const tip=()=>`<p class="none tip">Cherche un artiste pour voir tous ses projets, puis touche les + que tu veux.</p>${top.length?`<div class="cpl"><h3>Encore plus rapide</h3><p>Ouvre la page d'un artiste de ton carnet : ses albums et EP qui te manquent sont en bas, avec un + pour les ajouter.</p><div class="tr">${top.map(x=>`<button type="button" data-a="${esc(x.n)}">${esc(x.n)}</button>`).join('')}</div><button type="button" class="b3" data-ar>Voir tous mes artistes</button></div>`:''}`;
  const run=()=>{const s=q('#aQ').value.trim(),me=++n;clearTimeout(t);who='';cut=0;seul=plusieurs=false;if(s.length<2){R=[];busy=false;q('#aL').innerHTML=tip();return}
    busy=true;R=[];draw('<p class="none">Recherche…</p>');
    t=setTimeout(async()=>{try{
        /* le lien d'un sac, collé ici : ses albums, prêts à ajouter */
        const sa=/\/s(?:ac|[onjck])?(?:\.html)?#([\w-]+)/.exec(s);if(sa&&window.SAC){const D=await SAC.ouvre(sa[1]).catch(()=>{const e=new Error('');e.code='LIEN';throw e});await SAC.complete(D,U.jsonp).catch(()=>{});if(me!==n)return;busy=false;who=D.de?'Le sac de '+D.de:'Ton sac';seul=true;R=D.l.map(a=>({title:a.t,artist:a.a,year:a.y,cover:a.c,apple:a.u,minutes:a.min}));cut=R.length;return draw()}
        const dp=/^https?:/.test(s)?Promise.resolve([]):U.disco(s).catch(()=>[]);let r=[],ko=null;try{r=await U.search(s)}catch(x){ko=x}if(me!==n)return;
        /* Apple a répondu : on montre tout de suite, sans attendre la page complète de l'artiste */
        if(r.length){R=r;cut=0;draw('<p class="none">Je cherche encore…</p>')}
        let d=await Promise.race([dp,new Promise(k=>setTimeout(()=>k(null),2500))]);if(me!==n||(got.size&&r.length&&R===r))return got.size&&me===n?(busy=false,draw()):undefined;
        const show=d=>{busy=false;const nom=d&&d.length?d.nom||d[0].artist:'';if(d&&d.length){const X=U.refus(nom);r=r.filter(a=>!X.has(a.dz));d=d.filter(a=>!X.has(a.dz))}if(d&&d.length>1){who=nom;const cn=find(who);seul=!!(cn&&U.known(cn.n,cn.a,echo(cn.n)));if(!seul)U.homonymes(who).then(h=>{if(me!==n)return;seul=h.length<2;plusieurs=!seul;draw()}).catch(()=>{});const D=d.sort((p,q)=>(q.year||0)-(p.year||0));R=[...D,...r.filter(a=>!D.some(x=>U.same(x,a)))];cut=D.length}else{R=r;cut=0}draw(R.length?'':'<p class="none">Aucun album à ce nom.</p>')};
        if(ko&&!(d&&d.length))throw ko;show(d);
        if(d===null||(!d.length&&r.some(a=>nq(a.artist)===nq(s)))){d=d===null?await dp:[];if(!d.length)d=await U.disco(s,r).catch(()=>[]);if(me===n&&d.length>1&&!got.size)show(d)}
      }catch(e){if(me!==n)return;busy=false;draw(`<p class="none">${e&&e.code==='LIEN'?'Ce lien n\'est pas lisible ici. Écris plutôt le titre ou l\'artiste.':/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)?'La recherche ne répond pas. Vérifie ta connexion, ou écris l\'album à la main.':'Le panneau à côté du chat ne peut pas chercher en ligne. <a href="https://bakus.app/" target="_blank" rel="noopener">Ouvre Bakus sur le site</a>, ou écris l\'album à la main.'}</p>`)}},420)};
  q('#aQ').oninput=run;
  q('#aL').onclick=e=>{const b=e.target.closest('button');if(!b||b.closest('form'))return;
    if(b.dataset.a!=null){v.close();U.artist(b.dataset.a);return}
    if(b.dataset.ar!=null){v.close();ICEtab('explore');myArtists();return}
    if(b.dataset.k!=null){const a=R[+b.dataset.k],k=K(a);got.has(k)?S.del(a):add(a);const y=q('#aL').parentNode.parentNode.scrollTop;draw();bar();q('#aL').parentNode.parentNode.scrollTop=y;const f=q(`[data-k="${b.dataset.k}"]`);f&&f.focus({preventScroll:true});return}
    if(b.dataset.all!=null){R.slice(0,cut).forEach(add);draw();bar();return}
    if(b.dataset.m!=null){n++;clearTimeout(t);q('#aL').innerHTML=`<form class="man"><label class="fl" for="mT">Titre</label><input id="mT" type="text" required value="${esc(q('#aQ').value.trim())}"><label class="fl" for="mA">Artiste</label><input id="mA" type="text" required><button class="b1 w">Ajouter</button></form>`;q('form').onsubmit=ev=>{ev.preventDefault();const T=q('#mT').value.trim(),A=q('#mA').value.trim();if(!T||!A)return;add({title:T,artist:A});R=[{title:T,artist:A}];who='';cut=0;draw();bar()}}};
  q('#aOk').onclick=()=>v.close();
  v.onclose=()=>S.done();
  run();setTimeout(()=>q('#aQ').focus(),320);
};

const myArtists=()=>ready.then(()=>{build();view='artistes';dec=null;$('exQ').value='';draw();setTimeout(()=>$('exM').scrollIntoView({behavior:'smooth',block:'start'}),280)});

/* ---------- vue ---------- */
let dec=null,shown=0,sort='az',view='albums',built=false;
const dOf=a=>a.year?Math.floor(a.year/10)*10:null;
/* la lettre où se range un nom ; tout ce qui n'en a pas (chiffres, autres alphabets) va dans # */
const lettre=s=>{const c=nq(s).replace(/^œ/,'o').replace(/^æ/,'a').replace(/^ø/,'o')[0]||'';return/[a-z]/.test(c)?c.toUpperCase():'#'};
const byA=(p,q)=>{const x=lettre(p.artist),y=lettre(q.artist);return x===y?byN(p,q):x<y?-1:1},byN=(p,q)=>nq(p.artist).localeCompare(nq(q.artist),'fr')||(q.year||0)-(p.year||0);
function list(){const k=nq($('exQ').value);let r=all.filter(a=>(dec==null||dOf(a)===dec)&&(!k||nq(a.title+' '+a.artist).includes(k)));
  if(sort==='az')r.sort(byA);if(sort==='new')r.sort((p,q)=>(q.year||0)-(p.year||0)||byA(p,q));if(sort==='old')r.sort((p,q)=>(p.year||9999)-(q.year||9999)||byA(p,q));if(sort==='court')r.sort((p,q)=>(p.minutes||999)-(q.minutes||999));return r}
/* choisir une décennie : un petit choix à côté du tri */
const decades=()=>{const m={};all.forEach(a=>{const d=dOf(a);if(d)m[d]=(m[d]||0)+1});const k=Object.keys(m).map(Number).sort((a,b)=>b-a);return k.length<2?'':`<select id="exD" aria-label="Choisir une décennie"><option value="">Toutes les années</option>${k.map(d=>`<option value="${d}"${dec===d?' selected':''}>Années ${d} (${m[d]})</option>`).join('')}</select>`};
const miss=()=>{const v=$('exQ').value.trim();if(!v)return `<div class="miss"><p>${dec!=null?'Aucun album de ces années-là.':'Ton carnet est vide. Ajoute un premier album juste au-dessus.'}</p></div>`;return `<div class="miss"><p><b>${esc(v)}</b> n'est pas enregistré.</p>${v&&U.mode!=='visite'?'<button type="button" class="b3" data-miss>Le chercher pour l\'ajouter</button>':''}</div>`};
/* ---------- l'alphabet, sur le côté : on glisse le doigt dessus pour filer à une lettre ---------- */
const ABC='#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
let AZ=null,der='',onL='';
const tete=l=>`<h3 class="let" data-l="${l}">${l==='#'?'0-9':l}</h3>`;
/* L : les noms, dans l'ordre. L'alphabet ne sert que sur une longue liste rangée par artiste */
function alphabet(noms){
  const m=new Map();noms.forEach(n=>{const l=lettre(n);if(!m.has(l))m.set(l,new Map());const k=m.get(l);k.set(n,(k.get(n)||0)+1)});
  AZ=noms.length>=40&&m.size>=5?m:null;const z=$('exAz');z.parentNode.classList.toggle('avecaz',!!AZ);
  if(AZ)z.innerHTML=ABC.map(l=>`<span data-l="${l}" class="${m.has(l)?'':'n'}">${l}</span>`).join('');onL='';suis()}
/* trois artistes de cette lettre, ceux qui ont le plus d'albums ici, et combien il en reste */
function fiche(l,y){
  const b=$('exFi'),N=[...AZ.get(l)].map(([n,k])=>[n,view==='artistes'?(arts.find(x=>x.n===n)||{a:[]}).a.length:k]).sort((p,q)=>q[1]-p[1]),r=N.length-3;
  b.innerHTML=`<i>${l==='#'?'0-9':l}</i><div>${N.slice(0,3).map(x=>x[0]).sort((p,q)=>nq(p).localeCompare(nq(q),'fr')).map(n=>`<b>${esc(n)}</b>`).join('')}${r>0?`<small>et ${r} autre${r>1?'s':''}</small>`:''}</div>`;
  b.hidden=false;const h=b.offsetHeight;b.style.top=Math.max(70,Math.min(innerHeight-h-90,y-h/2))+'px'}
const marque=l=>{if(l===onL)return;onL=l;const z=$('exAz');z.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));const s=l&&z.querySelector(`[data-l="${l}"]`);if(s)s.classList.add('on');z.setAttribute('aria-valuetext',l||'');z.setAttribute('aria-valuenow',Math.max(0,ABC.indexOf(l)))};
const titre=l=>$('exL').querySelector(`.let[data-l="${l}"]`);
function file(l){while(view==='albums'&&!titre(l)&&!$('exP').hidden)draw(true);const t=titre(l);if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(t).scrollMarginTop||0),behavior:'instant'});marque(l)}
/* la colonne n'est là que lorsqu'on est dans la liste, et suit la lettre en cours */
let doigt=false,att=0;
function suis(){att=0;const z=$('exAz'),q=$('exL').getBoundingClientRect(),v=!!AZ&&q.height>0&&q.top<innerHeight*.6&&q.bottom>innerHeight*.45;z.classList.toggle('vu',v);if(!v||doigt)return;let c='';for(const t of $('exL').querySelectorAll('.let')){if(t.getBoundingClientRect().top>innerHeight*.3)break;c=t.dataset.l}marque(c)}
addEventListener('scroll',()=>{if(!att&&AZ)att=requestAnimationFrame(suis)},{passive:true});addEventListener('resize',suis);
function brancheAz(){
  const z=$('exAz');let t=0,vue='';
  const vise=e=>{const q=z.getBoundingClientRect(),i=Math.max(0,Math.min(ABC.length-1,Math.floor((e.clientY-q.top)/q.height*ABC.length)));
    /* une lettre vide : la plus proche qui a quelqu'un */
    let l='';for(let d=0;d<ABC.length&&!l;d++)for(const j of[i+d,i-d])if(ABC[j]&&AZ.has(ABC[j])){l=ABC[j];break}
    if(l){if(l!==vue){vue=l;file(l)}fiche(l,e.clientY)}};
  z.onpointerdown=e=>{if(!AZ||e.button)return;e.preventDefault();doigt=true;vue='';clearTimeout(t);try{z.setPointerCapture(e.pointerId)}catch(x){}vise(e)};
  z.onpointermove=e=>{if(doigt)vise(e)};
  z.onpointerup=z.onpointercancel=()=>{if(!doigt)return;doigt=false;t=setTimeout(()=>{$('exFi').hidden=true},900)};
  z.onkeydown=e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d||!AZ)return;e.preventDefault();let i=ABC.indexOf(onL);do i+=d;while(ABC[i]&&!AZ.has(ABC[i]));if(ABC[i])file(ABC[i])}}
function draw(more){
  const k=nq($('exQ').value);
  $('exM').innerHTML=[['albums','Albums'],['artistes','Artistes']].map(([v,t])=>`<button data-v="${v}" aria-pressed="${view===v}">${t}</button>`).join('')+decades()+(view==='albums'?`<select id="exS" aria-label="Trier">${[['az','Par artiste'],['new','Récents d\'abord'],['old','Anciens d\'abord'],['court','Les plus courts']].map(([v,t])=>`<option value="${v}"${sort===v?' selected':''}>${t}</option>`).join('')}</select>`:'');
  if(view==='artistes'){const r=arts.filter(x=>(!k||nq(x.n).includes(k))&&(dec==null||x.a.some(a=>dOf(a)===dec)));$('exC').textContent=plur(r.length,'artiste');
    $('exL').className='al';alphabet(r.map(x=>x.n));der='';$('exL').innerHTML=r.map(x=>`${AZ&&lettre(x.n)!==der?tete(der=lettre(x.n)):''}<button class="ln" data-a="${esc(x.n)}">${face(x)}<span><b>${esc(x.n)}</b><small>${x.ok} sur ${plur(x.a.length,'album')}</small></span><span class="rt"><i class="ex" role="img" aria-label="Des projets à ajouter" hidden>!!</i><em class="mg"><i style="width:${x.ok/x.a.length*100}%"></i></em></span></button>`).join('')||miss();$('exP').hidden=true;watch();poseFaces();suis();return}
  const r=list();if(!more){shown=0;der='';alphabet(sort==='az'?r.map(a=>U.names(a.artist)[0]||a.artist):[])}const part=r.slice(shown,shown+60);shown+=part.length;$('exC').textContent=k?`${plur(r.length,'album')} dans ton carnet, dont ${r.filter(heard).length} écouté${r.filter(heard).length>1?'s':''}`:plur(r.length,'album');
  $('exL').className='gr';const h=part.map(a=>`${AZ&&lettre(a.artist)!==der?tete(der=lettre(a.artist)):''}<button data-t="${all.indexOf(a)}" title="${esc(a.title)}" class="${heard(a)?'ok':''}">${img(a,300,'loading="lazy"')}${heard(a)&&a.rating!=null?`<span class="nt">${U.fr(a.rating)}</span>`:''}<b>${esc(a.title)}</b><small>${esc(a.artist)}</small></button>`).join('');
  if(more)$('exL').insertAdjacentHTML('beforeend',h);else $('exL').innerHTML=h||miss();
  $('exP').hidden=shown>=r.length;suis();
}
function door(){
  const S=$('exFil');if(S.classList.contains('ferme'))return;if(!all.some(a=>(F[a.title]||[]).length||U.names(a.artist).length>1)){S.hidden=true;return}
  S.innerHTML='<span class="fdt"><b>Le fil.</b><small id="fdN">Qui a fait un son avec qui ?</small></span><canvas id="fdC" aria-hidden="true"></canvas><span class="b1">Dérouler le fil</span>';S.onclick=()=>ICEtab('fil');
  U.load('fil.js').then(()=>ICEfil.preview($('fdC'))).then(r=>{if(r)$('fdN').textContent=`${r.n} artistes, ${r.e} connexions. Qui a fait un son avec qui ?`}).catch(()=>{});
}
function build(){
  if(built)return;built=true;brancheAz();U.pourtoi&&U.pourtoi();U.bac&&U.bac();U.trajet&&U.trajet();U.quiz&&U.quiz();draw();while(view==='albums'&&shown<back0&&!$('exP').hidden)draw(true);
  door();
  $('exQ').oninput=()=>draw();$('exP').onclick=()=>draw(true);$('exAdd').onclick=()=>U.add();$('exFill').onclick=()=>U.fill();$('exQ').onfocus=()=>setTimeout(()=>$('exQ').scrollIntoView({behavior:'smooth',block:'start'}),250);
  $('exM').onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;draw()};
  $('exM').onchange=e=>{if(e.target.id==='exD')dec=e.target.value?+e.target.value:null;else sort=e.target.value;draw()};
  $('exL').onclick=e=>{if(e.target.closest('[data-miss]'))return U.add($('exQ').value.trim());const t=e.target.closest('button[data-t]'),a=e.target.closest('[data-a]');if(t)U.album(all[+t.dataset.t]);if(a)U.artist(a.dataset.a)};
}
function index(){EC=AK=null;const s=new Set();all=[...L,...Q].filter(a=>{const k=KA(a);if(s.has(k))return false;s.add(k);return true});
  const m=new Map();all.forEach(a=>U.names(a.artist).forEach(n=>{const k=nq(n);if(!m.has(k))m.set(k,{n,a:[],ok:0});const x=m.get(k);x.a.push(a);if(heard(a))x.ok++}));arts=[...m.values()].sort((p,q)=>nq(p.n).localeCompare(nq(q.n),'fr')||p.n.localeCompare(q.n,'fr'))}
/* L et Q sont les mêmes listes que dans les autres pages : un ajout se voit partout */
const ready=U.data.then(d=>{L=d.L;Q=d.Q;F=d.F;ART=d.A;index();setTimeout(()=>U.faces&&U.faces(),1200);U.graine().then(()=>{if(built)watch();prevoir(2500)})});
/* où on en est dans la liste, pour y revenir après un rechargement */
UZI.exState=s=>{if(!s)return{view,dec,sort,q:$('exQ').value,shown};view=s.view;dec=s.dec;sort=s.sort;$('exQ').value=s.q||'';back0=s.shown||0};
let back0=0;
UZI.onTab=t=>{if(t==='explore')ready.then(()=>{if(built&&$('exT').dataset.j!==U.dkey()){U.bac&&U.bac();U.trajet&&U.trajet();U.quiz&&U.quiz()}build()})};
})();
