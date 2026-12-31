/* UZI · les surprises : le mur, le relevé, le fil et le quiz arrivent à 3, 5, 10 et 20 albums notés, pour ne pas noyer un nouveau.
   Seulement dans un carnet perso. Le compte se fait sur les albums du carnet : un carnet retrouvé ou importé a tout, tout de suite */
(()=>{
const U=UZI,$=id=>document.getElementById(id);
const P=[
 {n:3,id:'wall',t:'Le mur.',p:'Tes pochettes, collées sur un mur. Plus ta note est haute, plus la pochette est grande.',v(){ICEtab('carnet');setTimeout(()=>$('wall').scrollIntoView({behavior:'smooth'}),700)}},
 {n:5,id:'recap',t:'Le relevé.',p:'Ton mois pressé en disque, ton affiche de festival et ton classement en duels, rien qu\'avec tes albums.',v(){ICEtab('recap');setTimeout(()=>$('recap').scrollIntoView({behavior:'smooth'}),350)}},
 {n:10,id:'exFil',t:'Le fil.',p:'Qui a fait un son avec qui ? Tous tes artistes, reliés les uns aux autres.',v(){ICEtab('fil')}},
 {n:20,id:'exQz',t:'Le quiz.',p:'Chaque jour, trois albums que tu as écoutés, en gros pixels. Retrouve l\'artiste, le nom, l\'année et un son.',v(){ICEtab('explore');setTimeout(()=>$('exQz').scrollIntoView({behavior:'smooth',block:'center'}),700)}}];
const reste=n=>`${n} album${n>1?'s':''}`;
/* la phrase de l'accueil */
U.surprise=n=>{if(U.mode!=='mien')return'';const s=P.find(x=>x.n>n);return!s?'':n?`Encore ${reste(s.n-n)} avant ta prochaine fonctionnalité.`:'De nouvelles fonctionnalités se débloquent à 3, 5, 10 et 20 albums notés.'};
/* appelé quand un nouvel album entre au carnet : la surprise s'annonce après le rechargement */
U.palier=n=>{if(U.mode==='mien'&&P.some(x=>x.n===n))try{sessionStorage.setItem('uziPal',n)}catch(e){}};
U.data.then(({L})=>{
  if(U.mode!=='mien')return;const n=L.length;
  P.forEach(x=>{if(n>=x.n)return;const e=$(x.id),d=document.createElement('div');e.classList.add('ferme');if(x.id==='recap')$('clst').classList.add('ferme');d.className='wrap verrou';
    d.innerHTML=`<b>Nouvelle fonctionnalité à ${x.n} albums</b><span>${n?`Encore ${reste(x.n-n)} à noter.`:'Note ton premier album pour commencer.'}</span>`;e.before(d)});
  let q=0;try{q=+sessionStorage.getItem('uziPal')||0;sessionStorage.removeItem('uziPal')}catch(e){}
  const x=P.find(x=>x.n===q&&n>=x.n);if(!x)return;
  setTimeout(()=>{if(U.open)return;const v=U.sheet(`<div class="nt0"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="palk">${x.n} albums notés, nouvelle fonctionnalité débloquée</p><h2 class="hh">${x.t}</h2><p>${x.p}</p><button class="b1 w" type="button" data-go>Voir</button></div>`,'paper');
    v.querySelector('[data-go]').onclick=()=>{v.close();x.v()}},1300);
});
})();
