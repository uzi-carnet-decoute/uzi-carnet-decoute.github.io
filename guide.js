/* UZI · l'ampoule : des cartes pour comprendre l'appli et l'installer */
(()=>{
const U=UZI,{ls}=U,ua=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1),AND=/Android/.test(ua),APP=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const I={share:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-3.8L16 7M7 11H5.5v9.5h13V11H17"/></svg>',dots:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>'};
const C=[
 ['Un album<br>par jour.','Pas de playlist, pas de zapping. Tu écoutes un album en entier et tu gardes une trace de ce qu\'il t\'a fait.',1],
 ['Tire<br>ton album.','Touche « Tirer un album » : ça défile, ça s\'arrête, et Bakus a choisi pour toi dans ta pile. C\'est ton album du jour.',2],
 ['Remplis<br>ta pile.','Dans Fouille, touche « Ajouter des albums », cherche un artiste, puis touche les + que tu veux. Pas d\'idée ? « Remplir ma pile pour moi » t\'en propose 10 ou 20 selon tes envies.',3],
 ['Complète<br>tes artistes.','Dans Fouille, touche « Artistes » et ouvre une page. En bas, tu trouves ses albums et EP qui ne sont pas encore dans ton carnet, avec un + pour chacun. « !! » à côté d\'un nom ? Il reste des projets, ou une version plus longue.',4],
 ['Ne rate<br>rien.','Sur Aujourd\'hui, « Vient de sortir » te montre les nouveaux albums et clips de tes artistes. Leurs clips et interviews sont aussi sur leur page. Rien ne se lance tant que tu n\'as pas dit oui.',8],
 ['Entre dans<br>ta bulle.','Touche « Entrer dans ma bulle », puis lance l\'album dans ton appli de musique. Le cercle avance avec toi, et tu notes tes impressions à chaud.',5],
 ['Note ce que<br>ça t\'a fait.','Une note, ton son préféré, quelques mots. Un album écouté ailleurs ? Le bouton rouge « Noter » est toujours là.',6],
 ['Garde<br>ta trace.','Calendrier et archives se remplissent au fur et à mesure, et de nouvelles fonctionnalités se débloquent à 3, 5, 10 et 20 albums notés. Un jour raté par semaine ne casse pas ta série.',7]];
/* les nouveautés : titre, texte, image, et à combien d'albums ça s'ouvre dans un carnet perso. VN monte à chaque nouvelle fournée : l'ampoule se rallume */
const VN=5,NV=[
 ['Retiens<br>bakus.app.','C\'est la nouvelle adresse de Bakus. Tu viens de l\'ancienne ? Connecte-toi avec le même compte, ajoute Bakus à ton écran d\'accueil et réactive tes rappels. Tu peux ensuite supprimer l\'ancienne icône.',24],
 ['Envoie<br>ton carnet.','Dans Moi, touche « Partager mon carnet ». Tes amis voient tes albums et tes notes, sans compte et sans rien installer. En dessous, un QR code leur ouvre Bakus.',23,1],
 ['Tire selon<br>ton temps.','Dans « J\'ai … minutes », tire la fermeture jusqu\'au temps que tu as. Les albums de ta pile qui tiennent dedans s\'affichent en direct.',21],
 ['Découvre<br>ton podium.','Quand ton top 3 change, il se referme. Va dans Moi, tire la fermeture, et le numéro 1 apparaît en dernier.',22,3],
 ['Fouille dans<br>le bac.','Une vingtaine de disques de ta pile, rangés par envie. Glisse pour feuilleter, puis touche « Je sors celui-là » : c\'est ton album du jour.',9],
 ['Suis<br>le trajet.','Trois albums reliés par un artiste qu\'ils ont en commun. Il change chaque jour. Il te plaît ? Garde-le jusqu\'au bout.',10],
 ['Joue<br>au quiz.','Trois pochettes que tu as déjà écoutées, en gros pixels. Retrouve l\'artiste, le nom, l\'année et un son. Un indice coûte un point.',11,20],
 ['Retourne<br>ton badge.','Chaque écoute a sa fiche sous plastique, en bas d\'Aujourd\'hui. Touche-la : au dos, il y a ta note, ton avis et tous les titres.',12],
 ['Parcours<br>ton étagère.','Dans Carnet, tous tes albums sont rangés comme des vinyles. Une étiquette avec la date ? Tu l\'as écouté. Touche-le pour sortir sa fiche.',13],
 ['Tapisse<br>ton mur.','Tes pochettes, collées sur un mur de briques. Plus ta note est haute, plus la pochette est grande. Trois styles à essayer.',16,3],
 ['File à<br>la bonne lettre.','Dans « Tout ton carnet », glisse ton doigt sur l\'alphabet à droite. Ça marche pour les albums et pour les artistes.',14],
 ['Fais ton<br>classement.','Deux albums à égalité ? Tranche en duel. Juste au-dessus, dans Moi : ton relevé du mois et ton affiche de festival.',19,5],
 ['Tire<br>le fil.','Qui a fait un son avec qui ? Tes artistes reliés les uns aux autres. Touche une photo pour suivre ses connexions.',15,10],
 ['Partage<br>ton écoute.','Cinq styles d\'image à envoyer ou à mettre en story. Touche « Partager » sous un badge.',18]];
const vus=()=>ls.get('uziGuideN',0)>=VN;
/* N : la carte « installer » ; E : la dernière */
const N=C.length,E=N+1;
const steps=k=>k==='ios'?[`Ouvre cette page dans <b>Safari</b>.`,`Touche <b>Partager</b> ${I.share} en bas de l'écran. Tu ne le vois pas ? Il est derrière les trois points.`,`Descends et touche <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.`]:[`Ouvre cette page dans <b>Chrome</b>.`,`Touche les <b>trois points</b> ${I.dots} en haut à droite.`,`Touche <b>Ajouter à l'écran d'accueil</b> ou <b>Installer l'application</b>, puis confirme.`];
UZI.guide=(at=0,quoi)=>{if(at<0)at=N;
  /* déjà lu ? l'ampoule ouvre directement ce qui est nouveau */
  let neuf=quoi?quoi==='neuf':!at&&!!ls.get('uziGuide',0)&&!vus();
  ls.set('uziGuide',1);if(neuf)ls.set('uziGuideN',VN);bulbs();let k=AND?'and':'ios',i=0,E=0;const nb=U.mode==='mien'?ls.get('uziAlbums',[]).length:1e9;
  const BASE=()=>`${C.map(([h,p,n])=>`<section class="gc"><img src="guide/${n}.webp?v=1798462000" alt="" ${n>2?'loading="lazy"':''} width="585" height="720"><h2>${h}</h2><p>${p}</p></section>`).join('')}<section class="gc in"><h2>Mets Bakus sur<br>ton téléphone.</h2><p>${APP?'C\'est déjà fait ici. Pour un autre téléphone :':'Une icône sur ton écran d\'accueil, et Bakus s\'ouvre en plein écran comme une appli.'}</p><div class="gs" role="group" aria-label="Ton téléphone"><button type="button" data-k="ios">iPhone</button><button type="button" data-k="and">Android</button></div><ol id="gO"></ol><button type="button" class="b1" id="gI" hidden>Installer Bakus</button>${U.mode==='mien'&&U.cloud&&!U.cloud.on?'<p class="gn"><b>Crée ton compte avant.</b> Sans lui, l\'icône peut s\'ouvrir sur un carnet vide. <button class="lk" type="button" id="gC">Créer mon compte</button></p>':''}<p class="gn">À la première ouverture depuis l'icône, reconnecte-toi avec « J'ai déjà un compte » si on te le demande.</p></section><section class="gc in why"><p class="uzi" aria-hidden="true">Bakus</p><h2>Pourquoi<br>Bakus ?</h2><p>Bacchus, dieu du vin et de l'ivresse. Pour Nietzsche (philosophe), cette ivresse-là, c'était la musique.</p><p>Ici, on se sert un album par jour.</p></section>`;
  const NEUF=()=>[NV[0],...(U.rapBox&&U.rapBox()?[['Laisse Bakus<br>te faire signe.','Ton album du soir, ta série, les sorties du jour : chaque rappel arrive au bon moment. Tu choisis lesquels, et l\'heure, dans les réglages.',20]]:[]),...NV.slice(1)].map(([h,p,n,m])=>`<section class="gc"><img src="guide/${n}.webp?v=1798462000" alt="" loading="lazy" width="585" height="720"><h2>${h}</h2><p>${p}${m&&nb<m?` <b>S'ouvre à ${m} albums notés.</b>`:''}</p></section>`).join('');
  const v=U.sheet(`<div class="gd"><div class="gh"><div class="gsw" role="group" aria-label="Que veux-tu voir ?"><button type="button" data-q="base">Le guide</button><button type="button" data-q="neuf">Nouveautés</button></div><button class="lk" type="button" data-x>Fermer</button></div><div class="gt" tabindex="0"></div><div class="gf"><div class="gp" aria-hidden="true"></div><button type="button" class="b1" id="gN">Suivant</button></div></div>`,'full guide');
  const q=s=>v.querySelector(s),T=q('.gt');let P=[],S=[];
  const os=()=>{if(neuf)return;q('#gO').innerHTML=steps(k).map(x=>`<li><span>${x}</span></li>`).join('');q('.gs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));q('#gI').hidden=!(ask&&k==='and')};
  const set=n=>{i=n;P.forEach((p,x)=>p.classList.toggle('on',x===n));q('#gN').textContent=n<E?'Suivant':!neuf&&!vus()?'Voir les nouveautés':'C\'est parti';S.forEach((s,x)=>{s.inert=x!==n})};
  const go=(n,b)=>T.scrollTo({left:n*T.clientWidth,behavior:b||(matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth')});
  T.onscroll=()=>{const n=Math.max(0,Math.min(E,Math.round(T.scrollLeft/T.clientWidth)));if(n!==i)set(n)};
  T.onkeydown=e=>{if(e.key==='ArrowRight')go(Math.min(E,i+1));if(e.key==='ArrowLeft')go(Math.max(0,i-1))};
  q('#gN').onclick=()=>i<E?go(i+1):!neuf&&!vus()?monte(true):v.close();
  T.onclick=e=>{const b=e.target.closest('[data-k]');if(b){k=b.dataset.k;os()}};
  const brancher=()=>{q('#gI').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice.catch(()=>{});ask=null;os()};
  if(q('#gC'))q('#gC').onclick=()=>{v.close();U.cloud.login('new')}};
  function monte(n,a=0){neuf=n;if(n){ls.set('uziGuideN',VN);bulbs()}T.innerHTML=n?NEUF():BASE();S=[...T.children];E=S.length-1;T.setAttribute('aria-label',`${n?'Les nouveautés':'Le guide'}, ${E+1} cartes`);q('.gp').innerHTML='<i></i>'.repeat(E+1);P=[...q('.gp').children];
    q('.gsw').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.q==='neuf')===n));if(!n){brancher();os()}T.scrollLeft=0;set(a);if(a)requestAnimationFrame(()=>go(a,'auto'))}
  q('.gsw').onclick=e=>{const b=e.target.closest('[data-q]');if(b&&(b.dataset.q==='neuf')!==neuf)monte(b.dataset.q==='neuf')};
  monte(neuf,at);
};
/* tant que le guide n'a pas été ouvert, une bulle montre l'ampoule. La croix la range pour de bon ; l'ampoule, elle, continue de briller */
function bulbs(){const n=!ls.get('uziGuide',0)||!vus();document.querySelectorAll('.bulb').forEach(b=>b.classList.toggle('new',n));if(!n||rangee())document.querySelectorAll('.ampb').forEach(x=>x.remove())}
const rangee=()=>ls.get('uziGuide',0)?ls.get('uziAmpN',0)>=VN:ls.get('uziAmp',0);
function bulle(){
  if((ls.get('uziGuide',0)&&vus())||rangee()||document.querySelector('.ampb')||document.documentElement.classList.contains('seuil'))return;
  const b=[...document.querySelectorAll('.bulb')].find(x=>x.offsetParent);if(!b)return;const d=document.createElement('div');d.className='ampb';
  d.innerHTML='<button type="button" class="abt">'+(ls.get('uziGuide',0)?'<b>Du nouveau !</b>Bakus est maintenant sur bakus.app. Touche l\'ampoule pour tout voir.':'<b>Nouveau ici ?</b>Touche l\'ampoule pour découvrir tout ce que Bakus sait faire.')+'</button><button type="button" class="abx" aria-label="Fermer la bulle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  const p=b.parentNode;p.classList.add('avecb');p.appendChild(d);d.style.setProperty('--px',Math.round(b.getBoundingClientRect().left+b.offsetWidth/2-p.getBoundingClientRect().left-d.offsetLeft)+'px');
  d.querySelector('.abt').onclick=()=>UZI.guide();d.querySelector('.abx').onclick=()=>{if(ls.get('uziGuide',0))ls.set('uziAmpN',VN);else ls.set('uziAmp',1);bulbs()}}
document.querySelectorAll('.bulb').forEach(b=>b.onclick=()=>UZI.guide());bulbs();
/* une fois l'écran d'ouverture parti ; et juste après « Visiter d'abord » */
U.data.then(()=>setTimeout(bulle,1500));U.bulleAmp=bulle;
})();
