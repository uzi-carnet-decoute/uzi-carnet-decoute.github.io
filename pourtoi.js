/* Bakus · « Pour toi » : la bande jaune de Fouille. Trois albums par jour, un à la fois, avec la raison en gros */
(()=>{
const U=UZI,{ls,esc,img,fr}=U,$=i=>document.getElementById(i),K='uziPT';
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
let go=null,ko=false,vu=null;
const lit=()=>{const c=ls.get(K,null);return c&&Array.isArray(c.l)?c:null},jour=()=>U.dkey(),frais=()=>{const c=lit();return c&&c.d===jour()?c:null};
const cherche=()=>go||(go=U.trois().then(async l=>{if(!l.length)throw 0;ls.set(K,{d:jour(),l});ko=false}).catch(()=>{ko=true}).finally(()=>{go=null;bande();if(vu)vu()}));
/* la bande : rien tant qu'aucun album n'a 7 ou plus */
async function bande(){
  const b=$('exPT');if(!b)return;const d=await U.data;if(U.mode==='visite'||!d.L.some(a=>+a.rating>=7)){b.hidden=true;return}
  let c=frais();if(c&&c.l.length){const k=await U.encoreLibre(),l=c.l.filter(k);if(l.length!==c.l.length)ls.set(K,c={...c,l})}
  if(!c&&!go&&!ko&&navigator.onLine)cherche();
  const l=c?c.l:[],vide=!l.length;b.hidden=vide&&!c&&!go;
  b.innerHTML=`<span><b>Pour toi.</b><small>${l.length?'D\'après tes notes':go?'Je cherche…':'Envie de trois autres albums ?'}</small></span>${l.slice(0,3).map((a,i)=>`<i class="p${i}">${img(a,200)}</i>`).reverse().join('')}`;
  b.onclick=()=>ouvre()}
function ouvre(){
  let c=frais()||{d:jour(),l:[]},l=[...c.l],i=0,gardes=0,n0=l.length;
  const v=U.sheet(`<div class="pt0">${X}<div class="ptc"></div></div>`,'full ptv'),z=v.querySelector('.ptc'),q=s=>z.querySelector(s);v.setAttribute('aria-label','Pour toi');v.onclose=()=>{vu=null;bande()};
  const texte=()=>{const a=l[i];if(!a)return;const t=a.de.title,L=Math.max(9,[...t].length+3);
    q('.pth').innerHTML=`<h2 style="--n:${Math.min(43,Math.max(27,43*22/Math.max(L,22))).toFixed(1)}px">T'as mis ${esc(fr(a.de.rating))}<br>à ${esc(t)}.</h2><p>${esc(a.pk)}</p>`;
    q('.ptb').innerHTML=`<b>${esc(a.title)}</b><p>${esc(a.artist)}${a.year?`, ${esc(a.year)}`:''}${a.minutes?`, ${a.minutes} min`:''}</p><div><button type="button" class="b1" data-ok>Dans ma pile</button><button type="button" class="b3" data-no>Pas pour moi</button></div>${l.length>1?`<small>${i+1} sur ${l.length}. Glisse pour voir ${i<l.length-1?'le suivant':'le précédent'}.</small>`:''}`};
  const dessine=()=>{
    if(!l.length){const at=go;z.innerHTML=`<div class="ptf"><h2>${at?'Je cherche…':n0?'C\'est tout.':'Trois autres ?'}</h2><p>${at?'Je pars de tes albums préférés, ça prend quelques secondes.':ko?'Je n\'ai rien trouvé cette fois. Vérifie ta connexion et réessaie.':gardes?`${gardes} album${gardes>1?'s':''} dans ta pile.`:n0?'Rien gardé, pas grave.':'D\'après tes meilleures notes.'}</p>${at?'':'<button type="button" class="b1 w" data-re>Trois autres albums</button>'}</div>`;return}
    i=Math.min(i,l.length-1);z.innerHTML=`<div class="pth" aria-live="polite"></div><div class="ptd">${l.map((a,k)=>`<div data-k="${k}">${img(a,600)}</div>`).join('')}</div><div class="ptb"></div>`;texte();
    const r=q('.ptd');r.scrollLeft=r.children[i].offsetLeft-r.children[0].offsetLeft;
    r.addEventListener('scroll',()=>{const p=l.length>1?r.children[1].offsetLeft-r.children[0].offsetLeft:1,k=r.scrollLeft>r.scrollWidth-r.clientWidth-4?l.length-1:Math.max(0,Math.min(l.length-1,Math.round(r.scrollLeft/p)));if(k!==i){i=k;texte()}},{passive:true})};
  const suite=x=>{const e=q(`[data-k="${i}"]`);e.classList.add(x);setTimeout(()=>{l.splice(i,1);ls.set(K,{d:jour(),l});bloque=0;dessine()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:260)};
  let bloque=0;
  z.addEventListener('click',e=>{const s=e.target.closest('[data-k]');if(s&&+s.dataset.k!==i)return s.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
    if(e.target.closest('[data-re]')){ko=false;cherche();n0=0;gardes=0;return dessine()}
    const b=e.target.closest('[data-ok],[data-no]');if(!b||bloque)return;bloque=1;const a=l[i];
    if(b.dataset.ok!=null){const{de,pk,...x}=a;gardes++;suite('oui');U.pile(x)}else{U.pasMoi(a);suite('non')}});
  vu=()=>{const c=frais();if(!l.length&&c){l=[...c.l];n0=l.length;i=0}dessine()};
  if(!l.length&&!n0&&!frais())cherche();dessine()}
U.pourtoi=bande;
})();
