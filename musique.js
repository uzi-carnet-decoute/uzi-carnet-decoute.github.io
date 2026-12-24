/* UZI · l'appli de musique de chacun : Apple Music, Spotify ou Deezer. Demandée une fois, tous les boutons suivent. */
(()=>{
const U=UZI,{ls,esc,nq}=U,E=encodeURIComponent;
const NOM={apple:'Apple Music',spotify:'Spotify',deezer:'Deezer'};
const app=()=>{const x=ls.get('uziApp','');return NOM[x]?x:U.mode==='origine'?'apple':''};
U.chezApple=()=>app()==='apple';
/* « (version longue) » est un nom à nous : les autres applis ne le connaissent pas */
const mots=(t,n)=>E((String(t).replace(/\s*\(version longue\)$/i,'')+' '+n).replace(/[/\\?#%]+/g,' ').replace(/\s+/g,' ').trim());
const DZ=ls.get('uziDz',{}),cle=(t,n)=>nq(t)+'|'+nq(n);
/* Spotify : sa recherche n'est ouverte qu'aux entreprises. Les numéros d'album sont donc relevés et vérifiés à l'avance (data/spotify.json : « titre|premier artiste » : numéro).
   Le fichier n'est téléchargé que par ceux qui ont choisi Spotify. Album absent : on ouvre la recherche */
let SP=null,spQ=null;
const cleS=(t,n)=>nq(String(t).replace(/\s*\((version longue|(\d{4} )?remaster(ed)?( \d{4})?)\)$/i,''))+'|'+nq(U.names(n)[0]||n);
U.cleSpotify=cleS;
const spotify=f=>{if(!f&&app()!=='spotify')return;return spQ=spQ||fetch('data/spotify.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{SP=j;rafraichit()}).catch(()=>{spQ=null})};
/* d : ce que le bouton sait de l'album (t titre, n artiste, u lien Apple, z numéro Deezer) ou de l'artiste (n, u) */
/* le même album peut porter « - EP » ou « - Single » d'un magasin à l'autre, ou citer ses artistes dans un autre ordre */
const SUF=/\s*-\s*(ep|single)$/i;
const idS=(t,n)=>{if(!t||!SP)return;const T=[t,t.replace(SUF,''),SUF.test(t)?'':t+' - EP'].filter(Boolean);for(const a of [n,...U.names(n).slice(1)])for(const x of T){const i=SP[cleS(x,a)];if(i)return i}};
/* sur téléphone, l'appli Spotify cherche le dernier morceau de l'adresse : rien ne doit suivre la recherche */
function lien(d,x){
  const q=d.t?mots(d.t,d.n):mots(d.n,'');
  if(x==='spotify'){const i=idS(d.t,d.n);return i?'https://open.spotify.com/album/'+i:'https://open.spotify.com/search/'+q}
  if(x==='deezer'){const z=d.t&&(d.z||DZ[cle(d.t,d.n)]);return z?'https://www.deezer.com/album/'+z:'https://www.deezer.com/search/'+q}
  return d.u||'https://music.apple.com/fr/search?term='+q;
}
const texte=d=>{const x=app();return d.f||(x?(d.p||'')+NOM[x]:d.v||'Écouter')};
/* le bouton : c = classe, id, p = « Ouvrir  » devant le nom, v = texte tant que rien n'est choisi, f = texte fixe, i = icône */
const bouton=(d,o)=>{const k={...d,p:o.p,v:o.v,f:o.f};return`<a${o.c?` class="${o.c}"`:''}${o.id?` id="${o.id}"`:''} href="${esc(lien(d,app()))}" target="_blank" rel="noopener" data-mus="${esc(JSON.stringify(k))}">${o.i||''}<span>${esc(texte(k))}</span></a>`};
U.mus=(a,o={})=>{exact();spotify();return bouton({t:a.title,n:a.artist,u:a.apple||'',z:a.dz||0},o)};
U.musA=(n,id,o={})=>bouton({n,u:id?'https://music.apple.com/fr/artist/'+id:''},o);
const lit=e=>{try{return JSON.parse(e.dataset.mus)}catch(x){return null}};
function rafraichit(){document.querySelectorAll('[data-mus]').forEach(e=>{const d=lit(e);if(!d)return;e.href=lien(d,app());e.lastElementChild.textContent=texte(d)})}
/* l'album a trouvé son lien Apple après coup */
U.musMaj=(e,a)=>{const d=e&&lit(e);if(!d)return;d.u=a.apple||'';if(a.dz)d.z=a.dz;e.dataset.mus=JSON.stringify(d);e.href=lien(d,app())};

/* Deezer : on cherche la page exacte de l'album affiché, pour ne pas tomber sur une recherche */
let t;const vus=new Set();
function exact(){if(app()!=='deezer')return;clearTimeout(t);t=setTimeout(async()=>{
  const l=[...document.querySelectorAll('[data-mus]')].filter(e=>e.getClientRects().length).map(lit).filter(d=>d&&d.t&&!d.z&&!DZ[cle(d.t,d.n)]&&!vus.has(cle(d.t,d.n))).slice(0,3);
  for(const d of l){vus.add(cle(d.t,d.n));
    try{const n0=nq(d.n),ti=nq(d.t.replace(/\s*\(version longue\)$/i,'')),r=await U.jsonp(`https://api.deezer.com/search/album?limit=15&output=jsonp&q=${mots(d.t,U.names(d.n)[0])}`),m=(r.data||[]).find(x=>nq(x.title)===ti&&n0.includes(nq(x.artist.name)));
      if(m){DZ[cle(d.t,d.n)]=m.id;ls.set('uziDz',Object.fromEntries(Object.entries(DZ).slice(-400)));rafraichit()}}catch(e){}}
},250)}

const change=x=>{ls.set('uziApp',x);rafraichit();exact();spotify();dispatchEvent(new Event('uziapp'))};
/* premier bouton touché : on demande, et le choix ouvre l'album dans la foulée */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('[data-mus]');if(!a||app())return;
  const d=lit(a);if(!d)return;e.preventDefault();e.stopPropagation();
  const v=U.sheet(`<div class="nt0"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 class="hh">Tu écoutes<br>où ?</h2><p class="mup">Bakus ouvrira toujours tes albums dans cette appli. Tu peux changer dans les réglages.</p>${Object.keys(NOM).map(x=>`<a class="b1 w" data-app="${x}" href="${esc(lien(d,x))}" target="_blank" rel="noopener">${NOM[x]}</a>`).join('')}</div>`,'paper');
  spotify(1).then(()=>{const b=v.querySelector('[data-app=spotify]');if(b)b.href=lien(d,'spotify')});
  v.addEventListener('click',y=>{const b=y.target.closest('[data-app]');if(b){change(b.dataset.app);setTimeout(()=>v.close(),60)}});
},true);
/* réglages */
U.musReg=()=>`<div class="bx"><h3>Ton appli de musique</h3><p>Tes albums s'ouvriront dedans.</p><div class="mus" role="group" aria-label="Ton appli de musique">${Object.keys(NOM).map(x=>`<button type="button" data-musr="${x}" aria-pressed="${app()===x}">${NOM[x]}</button>`).join('')}</div></div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-musr]');if(!b)return;change(b.dataset.musr);b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
})();
