/* UZI · confidentialité, mentions légales et compteur de visites */
(()=>{
const U=UZI,{ls}=U;
const MAIL='';           // adresse de contact : à remplir, elle remplace alors la page publique ci-dessous
const COMPTE='';         // code GoatCounter (le « xxx » de xxx.goatcounter.com). Vide : rien n'est compté
const PAGE='https://github.com/uzi-carnet-decoute/uzi-carnet-decoute.github.io/issues',MAJ='23 décembre 2026';

/* ---------- compteur : anonyme, sans cookie, et chacun peut le couper ---------- */
const refus=()=>ls.get('uziNonCompte',0)===1||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
/* n : une page, ou le nom d'un évènement si e vaut 1. Jamais de titre d'album, de nom ni d'adresse mail */
function hit(n,e){
  if(!COMPTE||!/github\.io$/.test(location.hostname)||refus())return;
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
const joindre=MAIL?`<a href="mailto:${MAIL}">${MAIL}</a>`:`<a href="${PAGE}" target="_blank" rel="noopener">la page de contact d'UZI</a>. Elle est publique : n'y écris ni ton adresse mail ni rien de personnel`;
const B=(h,...p)=>`<div class="bx"><h3>${h}</h3>${p.map(x=>`<p>${x}</p>`).join('')}</div>`;
U.infos=()=>{
  const v=U.sheet(`<div class="nt0 leg">${X}<h2 class="hh">Tes données,<br>en clair</h2>
  <p>Pas de pub, pas de revente, pas de cookie publicitaire. Voici ce qu'UZI garde, et pourquoi.</p>
  ${B('Sans compte','Ton carnet reste dans ce navigateur, sur cet appareil. Personne d\'autre ne le voit. Si tu effaces les données du navigateur, il disparaît.')}
  ${B('Avec un compte','UZI garde ton adresse mail, ton mot de passe sous une forme protégée que personne ne peut lire, et ton carnet : ton nom ou ton blaze, tes albums, tes notes, tes avis et ta pile.','Ça sert à une seule chose : sauvegarder ton carnet et te le rendre sur tes autres appareils. Le tout est gardé chez Google (service Firebase), qui peut le traiter hors d\'Europe, notamment aux États-Unis.','Seuls toi et la personne qui gère UZI pouvez y accéder. Tout est gardé tant que ton compte existe.')}
  ${B('Les services qu\'UZI appelle','Pour trouver les albums, les pochettes et les titres, l\'appli interroge Apple et Deezer. Ses polices d\'écriture viennent de Google, et le site est hébergé par GitHub.','Comme pour tout site, ces services voient ton adresse IP. Apple et Deezer reçoivent aussi le nom de l\'artiste ou de l\'album cherché. Tes notes et tes avis ne leur sont jamais envoyés.','Quand tu lances un album, c\'est l\'appli de musique que tu as choisie qui s\'ouvre, avec ses propres règles.','Les clips sont lus par YouTube, en mode confidentialité renforcée. Leurs images viennent aussi de YouTube, qui reçoit donc l\'adresse internet de ton appareil quand elles s\'affichent.')}
  ${COMPTE?`<div class="bx"><h3>Le compteur de visites</h3><p>UZI compte ses visites avec GoatCounter, sans cookie : le nombre de visites, le site d'où tu viens, le pays, la langue, le navigateur, le type d'appareil et la taille d'écran. Il compte aussi les carnets et les comptes créés, sans savoir par qui.</p><p>Ton adresse IP n'est pas enregistrée : elle reste au plus 8 heures en mémoire, pour ne pas te compter deux fois. Les chiffres sont gardés en Finlande et en Allemagne.</p><button class="b3" type="button" id="inC"></button></div>`:B('Le compteur de visites','Pour l\'instant, UZI ne compte pas ses visites.')}
  ${B('Tes droits','Tu peux voir, corriger, récupérer ou effacer tes données quand tu veux, et t\'opposer à leur utilisation. Dans les réglages : « Exporter » pour les récupérer, « Supprimer mon compte » pour effacer le compte et la copie en ligne.',`Une question, une demande ? Écris sur ${joindre}.`,'Si la réponse ne te va pas, tu peux saisir la <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener">CNIL</a>.')}
  ${B('Ton âge','Pour créer un compte, il faut avoir 15 ans ou plus, ou l\'accord d\'un parent.')}
  <h2 class="hh l2">Mentions légales</h2>
  ${B('Qui fait UZI','UZI · Carnet d\'écoute est un projet personnel, gratuit et non professionnel. Comme la loi le permet (article 1-1 de la loi du 21 juin 2004), la personne qui l\'édite a choisi de rester anonyme.',`Contact : ${joindre}.`)}
  ${B('Hébergeur','GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.')}
  ${B('Pochettes et marques','Les pochettes, les titres et les noms d\'artistes appartiennent à leurs propriétaires. UZI n\'héberge aucune musique ni aucune vidéo, et n\'est lié ni à Apple, ni à Spotify, ni à Deezer, ni à YouTube, ni aux artistes.','Un contenu te pose problème ? Écris-nous, on regarde et on le retire si besoin.')}
  <p class="none">Mis à jour le ${MAJ}.</p></div>`,'paper legv');
  const b=v.querySelector('#inC');if(b){const d=()=>{b.textContent=ls.get('uziNonCompte',0)===1?'Me compter à nouveau':'Ne pas me compter'};d();b.onclick=()=>{ls.get('uziNonCompte',0)===1?ls.del('uziNonCompte'):ls.set('uziNonCompte',1);d()}}
  return v;
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-infos]');if(b){e.preventDefault();U.infos()}});
/* lien direct : uzi-carnet-decoute.github.io/#infos */
const lien=()=>{if(location.hash==='#infos'){history.replaceState(null,'',location.pathname+location.search);U.infos()}};
addEventListener('hashchange',lien);lien();
})();
