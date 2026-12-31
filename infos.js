/* UZI · confidentialité, mentions légales, compteur de visites et « Signaler » */
(()=>{
const U=UZI,{ls}=U;
const MAIL='contact@bakus.app'; // adresse de contact. Vide : la page publique ci-dessous prend le relais
const COMPTE='uzi-carnet';         // code GoatCounter (le « xxx » de xxx.goatcounter.com). Vide : rien n'est compté
const PAGE='https://github.com/uzi-carnet-decoute/uzi-carnet-decoute.github.io/issues',MAJ='31 décembre 2026';

/* ---------- compteur : anonyme, sans cookie, et chacun peut le couper ---------- */
/* ni les robots, ni les vérifications, ni une visite ouverte avec ?essai (jusqu'à la fermeture de l'onglet) */
const essai=(()=>{let e=/[?&]essai\b/.test(location.search);try{if(e)sessionStorage.setItem('uziEssai',1);else e=!!sessionStorage.getItem('uziEssai')}catch(x){}return e||navigator.webdriver===true||/claude|headless|\bbot|bot\/|crawler|spider|facebookexternalhit/i.test(navigator.userAgent)})();
const refus=()=>essai||ls.get('uziNonCompte',0)===1||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
/* n : une page, ou le nom d'un évènement si e vaut 1. Jamais de titre d'album, de nom ni d'adresse mail */
function hit(n,e){
  if(!COMPTE||!/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)||refus())return;
  const p=new URLSearchParams({p:n,rnd:Math.random().toString(36).slice(2,9)});if(e)p.set('e','true');
  else{
    try{const r=document.referrer&&new URL(document.referrer);if(r&&r.host!==location.host)p.set('r',r.origin)}catch(x){}
    const de=(new URLSearchParams(location.search).get('de')||'').replace(/[^\w-]/g,'').slice(0,30);if(de)p.set('q','utm_source='+de);
  }
  try{fetch(`https://${COMPTE}.goatcounter.com/count?${p}`,{mode:'no-cors',credentials:'omit',keepalive:true}).catch(()=>{})}catch(x){}
}
U.hit=n=>hit(n,1);
let vu=0;try{vu=sessionStorage.getItem('uziVisite');sessionStorage.setItem('uziVisite',1)}catch(e){}
if(!vu)hit(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true?'/appli':'/site');

/* ---------- la page ---------- */
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const joindre=MAIL?`<a href="mailto:${MAIL}">${MAIL}</a>`:`<a href="${PAGE}" target="_blank" rel="noopener">la page de contact de Bakus</a>. Elle est publique : n'y écris ni ton adresse mail ni rien de personnel`;
const B=(h,...p)=>`<div class="bx"><h3>${h}</h3>${p.map(x=>`<p>${x}</p>`).join('')}</div>`;
U.infos=()=>{
  const v=U.sheet(`<div class="nt0 leg">${X}<h2 class="hh">Tes données,<br>en clair</h2>
  <p>Pas de pub, pas de revente, pas de cookie publicitaire. Voici ce que Bakus garde, et pourquoi.</p>
  ${B('Sans compte','Ton carnet reste dans ce navigateur, sur cet appareil. Personne d\'autre ne le voit. Il disparaît si tu effaces les données du navigateur, et certains navigateurs les effacent d\'eux-mêmes quand tu ne viens plus.')}
  ${B('Les sauvegardes','Bakus garde sur ton appareil une copie de ton carnet par jour, pendant 14 jours, puis une par mois pendant un an. Elles ne sont pas mises en ligne. Elles sont effacées si tu te déconnectes ou si tu effaces ton carnet.')}
  ${B('Si tu laisses un avis vocal','Ta voix est enregistrée seulement après avoir touché le bouton, dix secondes au plus, et elle reste sur ton appareil. Elle n\'est ni mise en ligne, ni partagée, ni dans la copie de secours : elle ne te suit pas si tu changes de téléphone. Elle est effacée si tu la refais, si tu supprimes l\'album ou si tu effaces ton carnet. Avec un compte, Bakus garde en ligne sa durée et sa date, pas le son.')}
  ${B('Avec un compte','Bakus garde ton adresse mail, ton mot de passe sous une forme protégée que personne ne peut lire, et ton carnet : ton nom ou ton surnom, tes albums, tes notes, tes avis, ta pile, les mots écrits au dos des pochettes et les vidéos que tu as regardées.','Ça sert à une seule chose : sauvegarder ton carnet et te le rendre sur tes autres appareils. Le tout est gardé chez Google (service Firebase), qui peut le traiter hors d\'Europe, notamment aux États-Unis.','Seuls toi et la personne qui gère Bakus pouvez y accéder. Tout est gardé tant que ton compte existe.')}
  ${B('Si tu envoies un sac','Le sac est mis en ligne sous un lien court et impossible à deviner : les albums, les sons, les petits mots et les prénoms que tu as écrits. Toute personne qui a ce lien peut l\'ouvrir. Il est effacé si tu supprimes ton compte ou, sans compte, si tu effaces ton carnet dans les réglages.','Sans compte, Bakus crée un passe anonyme sur ton appareil au moment de l\'envoi, sans nom ni mail : il sert seulement à ranger et à effacer tes sacs. Si la mise en ligne échoue, le contenu est écrit dans le lien lui-même. Si la personne qui l\'ouvre touche un son, son appli de musique s\'ouvre.')}
  ${U.lienOuvert?B('Si tu crées un lien vers ton carnet','Bakus met en ligne une page à part, visible par toute personne qui a le lien : le nom que tu choisis, tes albums, tes notes, tes titres préférés et tes dates d\'écoute. Tes avis écrits n\'y sont que si tu le demandes. Ta pile, tes vidéos, tes avis vocaux, les mots au dos des pochettes et ton adresse mail n\'y sont jamais.','Rien n\'est partagé tant que tu n\'as pas créé ce lien. Tu peux le couper quand tu veux, et la page est effacée. Elle l\'est aussi si tu supprimes ton compte.'):''}
  ${B('Si tu actives les notifications','Bakus garde en plus l\'adresse d\'envoi que ton téléphone lui donne, les rappels et les heures que tu as choisis, et de quoi écrire la phrase : l\'album que tu as tiré, ta série, tes derniers mois et les artistes à surveiller.','Les notifications passent par Apple, Google, Mozilla ou Microsoft selon ton appareil, et leur contenu est chiffré. Si tu les coupes ou si tu te déconnectes, tout ça est effacé.')}
  ${B('Les services que Bakus appelle','Pour trouver les albums, les pochettes et les titres, l\'appli interroge Apple et Deezer. Ses polices d\'écriture viennent de Google, et le site est hébergé par GitHub. Si tu oublies ton mot de passe, ton adresse mail passe par Google et OVHcloud pour t\'envoyer le lien.','Comme pour tout site, ces services voient ton adresse IP. Apple et Deezer reçoivent aussi le nom de l\'artiste ou de l\'album cherché. Tes notes et tes avis ne leur sont jamais envoyés.','Quand tu lances un album, c\'est l\'appli de musique que tu as choisie qui s\'ouvre, avec ses propres règles.','Les clips sont lus par YouTube, en mode confidentialité renforcée. Leurs images viennent aussi de YouTube, qui reçoit donc l\'adresse internet de ton appareil quand elles s\'affichent.')}
  ${COMPTE?`<div class="bx"><h3>Le compteur de visites</h3><p>Bakus compte ses visites avec GoatCounter, sans cookie : le nombre de visites, le site d'où tu viens, le pays, la langue, le navigateur, le type d'appareil et la taille d'écran. Il compte aussi les carnets et les comptes créés, sans savoir par qui.</p><p>Ton adresse IP n'est pas enregistrée : elle reste au plus 8 heures en mémoire, pour ne pas te compter deux fois. Les chiffres sont gardés en Finlande et en Allemagne.</p><button class="b3" type="button" id="inC"></button></div>`:B('Le compteur de visites','Pour l\'instant, Bakus ne compte pas ses visites.')}
  ${B('Tes droits','Tu peux voir, corriger, récupérer ou effacer tes données quand tu veux, et t\'opposer à leur utilisation. Dans les réglages : « Exporter » pour les récupérer, « Supprimer mon compte » pour effacer le compte et la copie en ligne.',`Une question, une demande ? Écris sur ${joindre}.`,'Si la réponse ne te va pas, tu peux saisir la <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener">CNIL</a>.')}
  ${B('Ton âge','Pour créer un compte, il faut avoir 15 ans ou plus, ou l\'accord d\'un parent.')}
  <h2 class="hh l2">Mentions légales</h2>
  ${B('Qui fait Bakus','Bakus · Carnet d\'écoute est un projet personnel, gratuit et non professionnel. Comme la loi le permet (article 1-1 de la loi du 21 juin 2004), la personne qui l\'édite a choisi de rester anonyme.',`Contact : ${joindre}.`)}
  ${B('Hébergeur','GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.')}
  ${B('Droits','© 2026 Bakus · Carnet d\'écoute. Tous droits réservés sur les textes, le design et le code du site : pas de copie ni de réutilisation sans accord.')}
  ${B('Pochettes et marques','Les pochettes, les titres et les noms d\'artistes appartiennent à leurs propriétaires. Bakus n\'héberge aucune musique ni aucune vidéo, et n\'est lié ni à Apple, ni à Spotify, ni à Deezer, ni à YouTube, ni aux artistes.','Un contenu te pose problème ? Écris-nous, on regarde et on le retire si besoin.')}
  <p class="none">Mis à jour le ${MAJ}.</p></div>`,'paper legv');
  const b=v.querySelector('#inC');if(b){const d=()=>{b.textContent=ls.get('uziNonCompte',0)===1?'Me compter à nouveau':'Ne pas me compter'};d();b.onclick=()=>{ls.get('uziNonCompte',0)===1?ls.del('uziNonCompte'):ls.set('uziNonCompte',1);d()}}
  return v;
};
/* ---------- signaler une erreur ----------
   Un bouton [data-sig] dit de quoi on parle : data-sig = clip, artiste, album ou site ; data-de = le nom affiché ; data-ref = le lien ou le numéro pour s'y retrouver.
   Premier carnet : le message part à Claude. Les autres : par mail si MAIL est rempli, sinon par la page de contact (publique) ou en le copiant */
const RAISONS={
  clip:['Ce n\'est pas le bon artiste','La vidéo ne marche pas','Le titre ou la date est faux','Autre chose'],
  artiste:['Un album n\'est pas de lui','Il manque un album','Un clip ou une interview n\'a rien à faire là','Autre chose'],
  album:['Une info est fausse','Mauvaise pochette ou mauvais lien','Les titres ne sont pas les bons','Autre chose'],
  site:['Quelque chose ne marche pas','C\'est mal affiché','Une idée','Autre chose']};
U.bSig=(quoi,de='',ref='',nom='Signaler une erreur')=>`<button type="button" class="sig" data-sig="${quoi}" data-de="${U.esc(de)}" data-ref="${U.esc(ref)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4.5h11.5l-2.6 4.2 2.6 4.3H6"/></svg>${nom}</button>`;
U.signale=(quoi,de,ref)=>{
  const moi=U.mode==='origine',L=RAISONS[quoi]||RAISONS.site;
  const v=U.sheet(`<div class="nt0 sgn">${X}<h2 class="hh">${quoi==='site'?'Dis-nous tout':'Qu\'est-ce qui<br>cloche ?'}</h2>${de?`<p class="mup">${U.esc(de)}</p>`:''}
  <div class="sgr" role="group" aria-label="Le problème">${L.map(x=>`<button type="button" class="b3" aria-pressed="false">${x}</button>`).join('')}</div>
  <label class="fl" for="sgT">Un détail ? (si tu veux)</label><p class="none sgd" id="sgD">Ça nous aide à améliorer l'appli pour tout le monde.</p><textarea id="sgT" maxlength="600" aria-describedby="sgD"></textarea>
  ${moi||MAIL?'':'<p class="none">« Envoyer » ouvre la page de contact de Bakus. Elle est publique et demande un compte GitHub : n\'y mets rien de personnel. Sinon, copie le message et donne-le à la personne qui t\'a montré Bakus.</p>'}
  <button type="button" class="b1 w" id="sgE">${moi?'Envoyer à Claude':'Envoyer'}</button>${moi?'':'<button type="button" class="b3 w" id="sgC">Copier le message</button>'}<p class="err" role="alert"></p></div>`,'paper');
  const q=s=>v.querySelector(s),B=[...v.querySelectorAll('.sgr button')];let r='';
  B.forEach(b=>b.onclick=()=>{r=b.textContent;B.forEach(x=>x.setAttribute('aria-pressed',x===b));q('.err').textContent=''});
  /* jamais de nom, d'adresse ni de note : seulement ce qu'on signale et le type de téléphone */
  const appareil=()=>/iPhone|iPad/.test(navigator.userAgent)?'iPhone ou iPad':/Android/.test(navigator.userAgent)?'Android':'Ordinateur';
  const quoiR=()=>r&&r!=='Autre chose'?r:'Autre chose à signaler',idee=()=>r==='Une idée';
  /* à Claude : court. Par mail : du texte seul (un lien mailto ne permet ni couleur ni image), donc aéré, le problème tout en haut */
  const texte=()=>{const d=q('#sgT').value.trim();
    if(moi)return[`Bakus, à corriger : ${r||'Autre chose'}`,de&&`Sur : ${de}`,ref&&`Repère : ${ref}`,d,quoi==='site'?`Appareil : ${appareil()}`:''].filter(Boolean).join('\n');
    return[`${idee()?'💡':'🚨'}  ${quoiR().toUpperCase()}`,de&&`${{clip:'🎬',artiste:'🎤',album:'💿'}[quoi]||'📍'}  ${de}`,d&&`💬  « ${d} »`,ref&&`🔗  Pour vérifier :\n${ref}`,quoi==='site'?`📱  ${appareil()}`:'',`━━━━━━━━━━\nEnvoyé depuis Bakus. Tu peux ajouter une capture d'écran avant d'envoyer.`].filter(Boolean).join('\n\n')};
  const objet=()=>{const x=quoiR(),m=x[0].toLowerCase()+x.slice(1);return`${idee()?'💡':'🚨'} ${de?`${de.length>60?de.slice(0,59)+'…':de} : ${m}`:`Bakus : ${m}`}`};
  const pret=()=>{if(r||q('#sgT').value.trim())return true;q('.err').textContent='Choisis ce qui cloche, ou écris-le.';return false};
  const copie=async()=>{const ok=await U.copy(texte());if(ok){v.close();U.toast('Message copié',moi?'Colle-le dans notre conversation.':'Tu peux le coller où tu veux.')}else q('.err').textContent='La copie est bloquée ici.'};
  q('#sgE').onclick=async()=>{if(!pret())return;const t=texte(),E=encodeURIComponent,titre=objet();
    if(moi){if(navigator.share){try{await navigator.share({text:t});v.close();U.toast('Merci','C\'est parti.');return}catch(e){if(e&&e.name==='AbortError')return}}return copie()}
    if(MAIL)location.href=`mailto:${MAIL}?subject=${E(titre)}&body=${E(t.replace(/\n/g,'\r\n'))}`;else window.open(`${PAGE}/new?title=${E(titre)}&body=${E(t)}`,'_blank','noopener');
    v.close()};
  const c=q('#sgC');if(c)c.onclick=()=>{if(pret())copie()};
  return v;
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sig]');if(b){e.preventDefault();e.stopPropagation();U.signale(b.dataset.sig,b.dataset.de,b.dataset.ref)}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-infos]');if(b){e.preventDefault();U.infos()}});
/* lien direct : bakus.app/#infos */
const lien=()=>{if(location.hash==='#infos'){history.replaceState(null,'',location.pathname+location.search);U.infos()}};
addEventListener('hashchange',lien);lien();
})();
