/* Bakus · le mot caché : au-dessus de chaque onglet, une phrase qu'on ne voit qu'en tirant la page vers le bas. Elle change à chaque fois */
(()=>{
const U=UZI,M={
  today:["y'a rien là-haut, écoute ton album","t'as le temps de tirer, t'as le temps d'écouter","toujours pas de skip ici","tire l'album, pas la page"],
  carnet:["tes disques sont en bas, promis","le prochain, c'est toi qui l'écris","rien au-dessus, mais ça va se remplir","t'en as oublié un ?"],
  explore:["creuse vers le bas, plutôt","t'as fouillé jusqu'ici, respect","y'a pas de bac là-haut","la pépite est plus bas"],
  recap:["plus haut, c'est ton ego","t'as bon goût, on te l'a déjà dit ?","ton empreinte est unique, toi aussi","curieux comme ça, t'iras loin"]};
const e=document.createElement('p');e.className='haut';e.setAttribute('aria-hidden','true');e.style.margin=0;document.body.prepend(e);
const n={};for(const k in M)n[k]=Math.random()*M[k].length|0;
const pose=()=>{const k=U.tab?U.tab():'today';if(M[k])e.textContent=M[k][n[k]%M[k].length]};pose();
const av=U.onTab;U.onTab=t=>{av&&av(t);pose()};
/* une fois la page revenue à sa place, on prépare la phrase suivante */
let vu=false;addEventListener('scroll',()=>{if(scrollY<-70)vu=true;else if(vu&&scrollY>=0){vu=false;const k=U.tab?U.tab():'today';if(M[k])n[k]++;setTimeout(pose,250)}},{passive:true});
})();
