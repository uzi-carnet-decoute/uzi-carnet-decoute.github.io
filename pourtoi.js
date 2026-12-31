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
  const v=U.sheet(`<div class="pt0">${X}<div class="ptc"></div></div>`,'full ptv'),z=v.querySelector('.ptc'),q=s=>z.querySelector(s);v.setAttribute('aria-label','Pour toi');const re=()=>{mesure();suit()};addEventListener('resize',re);v.onclose=()=>{vu=null;removeEventListener('resize',re);bande()};document.fonts&&document.fonts.ready.then(()=>v.isConnected&&re());
  /* les textes de chaque album sont tous posés d'avance, l'un sur l'autre, dans une place qui ne change jamais : ils suivent le doigt, rien ne saute */
  const titre=a=>{const t=a.de.title,L=Math.max(9,[...t].length+3);return`<div class="pti"><h2 style="--n:${Math.min(43,Math.max(27,43*19/Math.max(L,19))).toFixed(1)}px">T'as mis ${esc(fr(a.de.rating))}<br>à ${esc(t)}.</h2><p>${esc(a.pk).replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»')}</p></div>`};
  const info=a=>`<div class="pti"><b>${esc(a.title)}</b><p>${esc(a.artist)}${a.year?`, ${esc(a.year)}`:''}${a.minutes?`, ${a.minutes} min`:''}</p></div>`;
  let pas=1,rf=0,T1=[],T2=[];
  const suit=()=>{rf=0;const r=q('.ptd');if(!r||!l.length)return;const p=Math.max(0,Math.min(l.length-1,r.scrollLeft/pas));
    [T1,T2].forEach((T,z)=>T.forEach((e,k)=>{const d=k-p,o=Math.max(0,1-Math.abs(d)*2.1);e.style.opacity=o.toFixed(3);e.style.transform=`translate3d(${(d*(z?46:78)).toFixed(1)}px,0,0)`;e.style.visibility=o?'':'hidden'}));
    const k=Math.round(p);if(k!==i){i=k;compte()}};
  const compte=()=>{const e=q('.ptn');if(e)e.textContent=l.length>1?`${i+1} sur ${l.length}. Glisse pour voir ${i<l.length-1?'le suivant':'le précédent'}.`:'Le dernier du jour.'};
  const mesure=()=>{const d=q('.ptd');if(!d||!l.length)return;pas=l.length>1?d.children[1].offsetLeft-d.children[0].offsetLeft:1;[['.pth',T1],['.ptt',T2]].forEach(([s,T])=>{q(s).style.height=Math.max(...T.map(e=>e.offsetHeight))+'px'})};
  const dessine=()=>{
    if(!l.length){const at=go;z.innerHTML=`<div class="ptf"><h2>${at?'Je cherche…':n0?'C\'est tout.':'Trois autres ?'}</h2><p>${at?'Je pars de tes albums préférés, ça prend quelques secondes.':ko?'Je n\'ai rien trouvé cette fois. Vérifie ta connexion et réessaie.':gardes?`${gardes} album${gardes>1?'s':''} dans ta pile.`:n0?'Rien gardé, pas grave.':'D\'après tes meilleures notes.'}</p>${at?'':'<button type="button" class="b1 w" data-re>Trois autres albums</button>'}</div>`;return}
    i=0;z.innerHTML=`<div class="pth">${l.map(titre).join('')}</div><div class="ptd">${l.map(a=>`<div data-k>${img(a,600)}</div>`).join('')}</div><div class="ptb"><div class="ptt">${l.map(info).join('')}</div><div class="ptk"><button type="button" class="b1" data-ok>Dans ma pile</button><button type="button" class="b3" data-no>Pas pour moi</button></div><small class="ptn" aria-live="polite"></small></div>`;
    T1=[...q('.pth').children];T2=[...q('.ptt').children];mesure();suit();compte();
    q('.ptd').addEventListener('scroll',()=>{if(!rf)rf=requestAnimationFrame(suit)},{passive:true})};
  /* l'album choisi s'en va, les autres glissent à sa place */
  const suite=x=>{const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,d=q('.ptd'),e=d.children[i],k=i,fini=()=>{
      l.splice(k,1);ls.set(K,{d:jour(),l});bloque=0;if(!l.length)return dessine();
      const p0=pas,der=k===l.length;e.remove();T1.splice(k,1)[0].remove();T2.splice(k,1)[0].remove();i=Math.min(k,l.length-1);d.style.scrollSnapType='none';d.scrollLeft=i*p0;
      if(!calme)[...d.children].forEach((c,n)=>{if(der?n<=i:n>=k)c.animate([{transform:`translate3d(${der?-p0:p0}px,0,0)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.25,1)'})});
      suit();compte();if(!calme)[T1[i],T2[i]].forEach(t=>t.animate([{opacity:0},{opacity:1}],{duration:260}));requestAnimationFrame(()=>{d.style.scrollSnapType=''})};
    if(calme||!e.animate)return fini();[T1[i],T2[i]].forEach(t=>t.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}));
    e.animate([{transform:'none',opacity:1},{transform:x==='oui'?'translate3d(0,-70px,0) scale(.68)':'translate3d(0,90px,0) rotate(8deg)',opacity:0}],{duration:250,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).finished.then(fini,fini)};
  let bloque=0;
  z.addEventListener('click',e=>{const s=e.target.closest('[data-k]');if(s){const n=[...s.parentNode.children].indexOf(s);if(n!==i)s.parentNode.scrollTo({left:n*pas,behavior:'smooth'});return}
    if(e.target.closest('[data-re]')){ko=false;cherche();n0=0;gardes=0;return dessine()}
    const b=e.target.closest('[data-ok],[data-no]');if(!b||bloque)return;bloque=1;const a=l[i];
    if(b.dataset.ok!=null){const{de,pk,...x}=a;gardes++;suite('oui');U.pile(x)}else{U.pasMoi(a);suite('non')}});
  vu=()=>{const c=frais();if(!l.length&&c){l=[...c.l];n0=l.length;i=0}dessine()};
  if(!l.length&&!n0&&!frais())cherche();dessine()}
U.pourtoi=bande;
})();
