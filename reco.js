/* Bakus · recommander : trois sons collés sur la pochette, et le sac d'albums qu'on prépare pour quelqu'un */
(()=>{
const U=UZI,{ls,esc,img}=U,X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
let L=[];U.data.then(d=>{L=d.L});
const sons=a=>a.recos&&a.recos.length?a.recos:a.fav_track?[a.fav_track]:[];
/* sur une pochette du carnet : le sticker n'est là que si on l'a collé */
U.colle=(a,x)=>a.recos&&a.recos.length?SAC.sticker(a.recos,x):'';
const plur=(n,s)=>`${n} ${s}${n>1?'s':''}`;

/* ---------- le sticker ---------- */
U.reco=(a,suite)=>{
  if(U.mode==='visite')return U.invite('Recommande<br>les tiens.','Dans ton carnet, tu choisis trois sons par album et tu les envoies à tes potes.');
  let T=sons(a).slice(0,3),tr=null,ok=0;
  const v=U.sheet(`<div class="rec">${X}<h2>Trois sons,<br>pas plus.</h2><p class="rei">Ceux que tu ferais écouter en premier.</p><div class="po">${img(a,1000)}<span class="ret"></span></div><div class="rel" aria-live="polite"></div><div class="reb"></div></div>`,'full recf');
  const q=s=>v.querySelector(s),st=x=>q('.ret').innerHTML=SAC.sticker(T,x);
  U.palette(a).then(p=>{v.style.setProperty('--h1',p.vdom||p.dom);v.style.setProperty('--h2',p.vacc||p.acc)});
  const li=()=>{const y=q('.rel').scrollTop;q('.rel').innerHTML=!tr?'<p class="none">Je cherche les titres…</p>':tr.length?`<ol>${tr.map((t,k)=>{const i=T.indexOf(t);return`<li><button type="button" data-k="${k}" aria-pressed="${i>=0}"><i>${k+1}</i><span>${esc(t)}</span></button></li>`}).join('')}</ol>`:[0,1,2].map(k=>`<input type="text" data-t="${k}" maxlength="120" autocomplete="off" value="${esc(T[k]||'')}" placeholder="${['Un premier son','Un deuxième','Un troisième'][k]}" aria-label="Son ${k+1}">`).join('');q('.rel').scrollTop=y;bas()};
  const bas=()=>{q('.reb').innerHTML=ok?`<button class="b1 j" type="button" data-l="un">L'envoyer à un pote</button><button class="b3" type="button" data-l="sac">Le mettre dans ${sacPlein()?'le':'un'} sac</button>`:`<button class="b1" type="button" data-l="colle"${T.length?'':' disabled'}>${suite?'C\'est bon':'Coller le sticker'}</button>`};
  st();li();
  U.titles(a).then(t=>{tr=t;T=T.map(x=>t.find(y=>y===x)||t.find(y=>U.nu(y)===U.nu(x))||x);if(v.isConnected){st();li()}}).catch(()=>{tr=[];if(v.isConnected)li()});
  v.addEventListener('input',e=>{if(e.target.dataset.t==null)return;T=[...v.querySelectorAll('[data-t]')].map(i=>i.value.trim()).filter(Boolean);st();bas()});
  v.addEventListener('click',e=>{const b=e.target.closest('[data-k],[data-l]');if(!b)return;
    if(b.dataset.k!=null){const t=tr[+b.dataset.k];if(T.includes(t))T=T.filter(x=>x!==t);else if(T.length<3)T.push(t);else return U.toast('Trois sons, pas plus','Touche un son choisi pour l\'enlever.');st('pose');return li()}
    const l=b.dataset.l;
    if(l==='colle'){const p={recos:[...T],fav_track:a.fav_track||T[0]};try{if(U.db.local(a))U.db.edit(a,p)}catch(x){return U.toast('Pas enregistré',x.message)}Object.assign(a,p);const m=L.find(x=>U.same(x,a));if(m&&m!==a)Object.assign(m,p);U.homeOld=true;
      if(suite){v.close();return suite()}ok=1;v.classList.add('ok');q('h2').innerHTML='Collé.';q('.rei').textContent='Il reste sur la pochette, dans ton carnet.';q('.rel').innerHTML=`<p class="ren"><b>${esc(a.title)}</b>${esc(a.artist)}${a.year?', '+esc(a.year):''}</p>`;st('pose');v.firstChild.scrollTop=0;return bas()}
    if(l==='un'){v.close();return U.sac(a,1)}
    if(l==='sac'){v.close();return U.sac(a)}});
};

/* ---------- le sac ---------- */
const lu=()=>{const s=ls.get('uziSac',null);return s&&Array.isArray(s.l)?s:{nom:'',mot:'',l:[]}},sacPlein=()=>lu().l.length>0;
const voit=x=>L.find(a=>U.same(a,{title:x.t,artist:x.a}));
const enLigne=()=>!!(U.cloud&&U.cloud.sac);
/* plus = un album à y mettre ; seul = un sac neuf, rien que pour lui (celui en cours n'est pas touché) */
/* de retour après être parti (appli rouverte, ou dix minutes sans y toucher), ou sac déjà envoyé : on demande avant de reprendre l'ancien */
let vu=0;
function reprendre(S,plus){
  const n=S.l.length,p=(S.nom||'').trim(),P=S.l.map(voit),o={c:S.c,nom:p,mot:(S.mot||'').trim(),l:S.l.map((x,i)=>({t:P[i].title,a:P[i].artist,s:sons(P[i])}))};
  const v=U.sheet(`<div class="nt0 repr">${X}<h2 class="hh">${S.envoi?'Ton dernier sac<br>est parti.':'T\'as un sac<br>en cours.'}</h2><p class="rei">${p?'Pour '+esc(p)+', ':''}${plur(n,'album')}${S.envoi?', envoyé le '+U.fdate(S.envoi,false):''}.</p><div class="sav" aria-hidden="true">${SAC.sac(o,P.map(a=>img(a,400)))}</div>
  <button class="b1 w" type="button" data-r="oui">${S.envoi?'Repartir de celui-là':'Continuer ce sac'}</button><button class="b1 w rnv" type="button" data-r="non">En faire un nouveau</button><p class="none">${S.envoi?'Celui que tu as envoyé s\'ouvrira toujours.':'Un nouveau sac remplace celui-ci.'}</p></div>`,'paper reprv');
  v.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;if(b.dataset.r==='non')ls.del('uziSac');v.close();U.sac(plus,0,1)})}
U.sac=async(plus,seul,ok)=>{
  if(U.mode==='visite')return U.invite('Prépare<br>le tien.','Dans ton carnet, tu mets des albums dans un sac et tu l\'envoies à un pote.');
  L=(await U.data).L;if(!L.length)return U.toast('Ton carnet est vide','Écoute un premier album, puis reviens.');
  const S=seul?{nom:'',mot:'',l:[]}:lu();S.l=S.l.filter(voit);if(!seul&&!ok&&S.l.length&&(S.envoi||Date.now()-vu>6e5))return reprendre(S,plus);if(!seul)vu=Date.now();let de=ls.get('uziSacDe',null)??U.name(),parti=0,pret='';
  const garde=()=>{delete S.envoi;vu=Date.now();if(!seul)ls.set('uziSac',S)},met=a=>{if(S.l.some(x=>U.same(voit(x),a)))return;if(S.l.length>=SAC.MAX)return U.toast('Le sac est plein',`${SAC.MAX} albums, c'est déjà bien.`);S.l.unshift({t:a.title,a:a.artist,m:''});garde()};
  if(plus)met(plus);
  const v=U.sheet(`<div class="sap">${X}<div class="svit"><h2 id="saT"></h2><p class="rei" id="saI"></p><div class="sav"></div></div><div class="sac6" role="group" aria-label="Couleur du sac">${Object.entries(SAC.COUL).map(([k,c])=>`<button type="button" data-c="${k}" aria-label="${c.n}" style="--r:${c.r}"></button>`).join('')}</div>
  <label class="fl" for="saN">Pour qui ?</label><input id="saN" type="text" maxlength="20" autocomplete="off" enterkeyhint="done" placeholder="Son prénom" value="${esc(S.nom)}">
  <label class="fl" for="saM">Un mot sur le sac</label><textarea id="saM" maxlength="90" rows="2" placeholder="Si tu veux. Il s'écrit dessus, au marqueur.">${esc(S.mot)}</textarea>
  <h3>Dans le sac</h3><div class="sal"></div><button class="b1 sa1" type="button" data-l="plus">Ajouter un album</button>
  <label class="fl" for="saD">De la part de</label><input id="saD" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Ton prénom, si tu veux" value="${esc(de)}">
  <p class="sai">Ton sac s'ouvre sans compte et sans rien installer. Seules les personnes qui ont le lien peuvent le voir.</p></div>
  <div class="sab"><button class="b1" type="button" data-l="envoie">Envoyer le sac</button><div class="sar"><button class="sad" type="button" data-l="bas"></button><button class="lk ink" type="button" data-l="voir">Voir comme ton pote</button></div></div>`,'full sacf');
  const q=s=>v.querySelector(s);
  const paquet=()=>({c:S.c,nom:S.nom.trim(),de:de.trim(),mot:S.mot.trim(),l:S.l.map(x=>{const a=voit(x);return{t:a.title,a:a.artist,y:a.year,u:a.apple,c:a.cover,s:sons(a),m:(x.m||'').trim(),min:a.minutes}})});
  let n=0;const lien=()=>{n++;pret=''};
  const tete=()=>{const p=S.nom.trim(),k=S.l.reduce((s,x)=>s+sons(voit(x)).length,0);q('#saT').innerHTML=`Le sac<br>${p?'pour '+esc(p):'pour qui ?'}`;q('#saI').textContent=S.l.length?`${plur(S.l.length,'album')}, ${plur(k,'son')} recommandé${k>1?'s':''}. Touche une pochette pour la sortir.`:'Il est vide pour l\'instant.'};
  const teint=()=>{const k=SAC.cou(S.c),c=SAC.COUL[k];v.style.setProperty('--sb',c.f);v.style.setProperty('--st',c.t);v.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===k))};
  /* les autres couleurs arrivent derrière, pour changer sans attendre */
  setTimeout(()=>Object.keys(SAC.COUL).forEach(k=>['devant','dos'].forEach(n=>{new Image().src=SAC.face(n,k)})),900);
  const dess=()=>{tete();teint();const P=S.l.map(voit);q('.sav').innerHTML=SAC.sac(paquet(),P.map(a=>img(a,400)));
    q('.sal').innerHTML=S.l.map((x,i)=>{const a=P[i],t=sons(a);return`<button class="ln" type="button" data-p="${i}">${img(a,200)}<span><b>${esc(a.title)}</b><small>${t.length?esc(t.map(y=>SAC.court(y)).join(', ')):'<strong>Choisis tes trois sons</strong>'}</small>${x.m?`<small class="sah">${esc(x.m)}</small>`:''}</span><em>${x.m?'':'+ un mot'}</em></button>`}).join('');
    const z=!S.l.length,b=q('.sab .b1');b.dataset.l=z?'plus':'envoie';b.textContent=z?'Mettre un premier album':'Envoyer le sac';q('[data-l=voir]').hidden=z;q('.sad').textContent=z?'Descends pour écrire son prénom et ton mot':'Descends pour le prénom, le mot et les albums';lien()};
  /* l'indication s'efface dès qu'on a compris */
  const pg=v.firstChild,vub=()=>v.classList.toggle('vub',pg.scrollTop>40||pg.scrollHeight-pg.clientHeight<60);pg.addEventListener('scroll',vub,{passive:true});setTimeout(vub,400);
  dess();
  v.addEventListener('input',e=>{const i=e.target.id;if(i==='saN')S.nom=e.target.value;else if(i==='saM')S.mot=e.target.value.replace(/\n/g,' ');else if(i==='saD'){de=e.target.value;ls.set('uziSacDe',de.trim())}else return;garde();tete();const w=q('.sacv');if(w){const t=document.createElement('div');t.innerHTML=SAC.sac(paquet(),[]);w.querySelector('.sacm').replaceWith(t.querySelector('.sacm'));w.querySelector('.sact').replaceWith(t.querySelector('.sact'))}lien()});
  v.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
  v.addEventListener('click',async e=>{const b=e.target.closest('[data-p],[data-l],[data-c]');if(!b)return;
    if(b.dataset.c){S.c=b.dataset.c;garde();return dess()}
    if(b.dataset.p!=null)return sorti(+b.dataset.p);const l=b.dataset.l;
    if(l==='bas'){const h=q('.svit').offsetHeight;return pg.scrollTo({top:h-30,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
    if(l==='plus')return choisit(S,met,dess);
    const vide=S.l.findIndex(x=>!sons(voit(x)).length);if(vide>=0&&/^(voir|envoie)$/.test(l)){U.toast('Il manque des sons',voit(S.l[vide]).title+' : choisis-en un, deux ou trois.');return U.reco(voit(S.l[vide]),dess)}
    if(l==='voir'){const h=await SAC.ecrit(paquet());return U.sheet(`<div class="pge"><iframe src="sac.html#${h}" title="Ce que ton pote va voir"></iframe>${X}</div>`,'full pgev')}
    if(l==='envoie'){
      /* le lien part seul : Messages et WhatsApp en font une belle carte, et l'adresse disparaît derrière */
      if(!pret){const t=b.textContent;b.disabled=true;b.textContent='Je ferme le sac…';const me=n,code=await SAC.ecrit(paquet());let u=SAC.lien(code,S.c);
        if(enLigne())try{u=SAC.lien(await Promise.race([U.cloud.sac(code,S.nom.trim()),new Promise((_,k)=>setTimeout(()=>k(new Error('lent')),6000))]),S.c)}catch(x){}
        b.disabled=false;b.textContent=t;if(me!==n)return;pret=u}
      let ok=0;
      if(navigator.share){try{await navigator.share({url:pret});ok=1}catch(x){if(x&&x.name==='AbortError')return;if(x&&x.name==='NotAllowedError'){b.textContent='C\'est prêt, envoie';return}}}
      if(!ok&&await U.copy(pret)){ok=1;U.toast('Lien copié','Colle-le où tu veux.')}
      b.textContent='Envoyer le sac';
      if(ok&&!seul){S.envoi=U.dkey();ls.set('uziSac',S)}
      if(ok&&!parti){parti=1;U.hit&&U.hit('sac-envoye');if(!seul){const z=document.createElement('button');z.type='button';z.className='lk ink';z.textContent='Vider et refaire un sac';z.onclick=()=>{ls.del('uziSac');v.close();U.sac()};q('.sar').append(z)}}}});
  /* une pochette sortie du sac : ses trois sons, et le petit mot rien que pour elle */
  function sorti(i){const x=S.l[i],a=voit(x);
    const w=U.sheet(`<div class="nt0 sorti">${X}<div class="po">${img(a,1000)}<span class="ret">${SAC.sticker(sons(a),'pose')}</span></div><h2 class="hh">${esc(a.title)}</h2><p class="ar0">${esc(a.artist)}</p><button class="b1 w sob" type="button" data-s="sons"></button>
    <label class="fl" for="soM">Ton petit mot sur cet album</label><textarea id="soM" maxlength="160" placeholder="Si tu veux.">${esc(x.m)}</textarea><div class="tr">${['Il m\'a fait penser à toi.','Je sais que tu vas kiffer.','Mets-le le soir.','Écoute-le en entier.'].map(t=>`<button type="button" data-i="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <button class="b1 w" type="button" data-x>C'est bon</button><button class="lk ink soo" type="button" data-s="out">Sortir du sac</button></div>`,'paper');
    U.palette(a).then(p=>{w.style.setProperty('--h1',p.dom);w.style.setProperty('--h2',p.acc)});const m=w.querySelector('#soM'),bou=()=>w.querySelector('.sob').textContent=sons(a).length<3?'Ajouter ou modifier les sons':'Modifier les sons';bou();
    const note=()=>{x.m=m.value.replace(/\n/g,' ');garde()};m.oninput=note;w.onclose=dess;
    w.addEventListener('click',e=>{const t=e.target.closest('[data-i]'),s=e.target.closest('[data-s]');if(t){const p=m.value.trim();if(!p.includes(t.dataset.i))m.value=(p?p+' ':'')+t.dataset.i;note()}
      if(s&&s.dataset.s==='out'){S.l.splice(i,1);garde();w.close()}if(s&&s.dataset.s==='sons')U.reco(a,()=>{w.querySelector('.ret').innerHTML=SAC.sticker(sons(a),'pose');bou()})})}
};
/* choisir dans son carnet ce qu'on met dans le sac */
function choisit(S,met,fini){
  const dans=a=>S.l.some(x=>U.same(voit(x),a)),T=[...L].sort((p,q)=>String(q.date).localeCompare(String(p.date)));
  const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">Tu lui mets<br>quoi ?</h2><input id="chQ" type="search" placeholder="Titre ou artiste" autocomplete="off" aria-label="Chercher dans ton carnet"><div id="chL"></div></div><div class="abar"><span id="chN" aria-live="polite"></span><button type="button" class="b1" data-x>Terminé</button></div>`,'paper tall'),q=s=>v.querySelector(s);
  const d=()=>{const s=U.nq(q('#chQ').value),R=T.filter(a=>!s||U.nq(a.title+' '+a.artist).includes(s)).slice(0,60);q('#chL').innerHTML=R.map(a=>{const on=dans(a);return`<div class="ln add">${img(a,200,'loading="lazy"')}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}${a.rating!=null?', '+U.fr(a.rating)+'/10':''}</small></span><button type="button" class="pl" data-k="${T.indexOf(a)}" aria-pressed="${on}" aria-label="${on?'Retirer':'Mettre'} ${esc(a.title)}"><svg viewBox="0 0 24 24" aria-hidden="true">${on?'<path d="M5 12.5l4.5 4.5L19 7.5"/>':'<path d="M12 5v14M5 12h14"/>'}</svg></button></div>`}).join('')||'<p class="none">Rien à ce nom dans ton carnet.</p>';q('#chN').textContent=S.l.length?plur(S.l.length,'album')+' dans le sac':'Le sac est vide'};
  q('#chQ').oninput=d;d();
  q('#chL').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const a=T[+b.dataset.k],c=v.firstChild,y=c.scrollTop;if(dans(a))S.l=S.l.filter(x=>!U.same(voit(x),a));else met(a);d();c.scrollTop=y};
  v.onclose=fini;
}

/* ---------- l'entrée dans l'onglet Moi, et les albums d'un sac reçu ---------- */
U.data.then(()=>{
  if(U.mode==='visite')return;
  const u=document.querySelector('.qrb')||document.getElementById('trL');
  if(u){const b=document.createElement('button');b.type='button';b.className='qrb sacq';b.innerHTML='<img src="sac/petit.webp?v=1" width="84" height="104" alt=""><span><b>Fais un sac à un pote.</b>Des albums de ton carnet, avec tes trois sons collés dessus.</span>';b.onclick=()=>U.sac();u.after(b)}
  const r=ls.get('uziSacIn',null);if(!r||!Array.isArray(r.l))return;ls.del('uziSacIn');
  setTimeout(()=>{const n=U.piles(r.l.filter(a=>a&&a.title&&a.artist).slice(0,SAC.MAX));if(!n)U.toast('Déjà chez toi','Tu avais tous les albums de ce sac.')},600);
});
})();
