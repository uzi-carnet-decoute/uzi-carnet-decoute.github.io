/* Bakus · au dos de la pochette : un mot rien que pour soi, écrit derrière un album écouté.
   uziDos = [{title,artist,mot,d}]. Jamais dans un sac, ni dans le carnet partagé */
(()=>{
const U=UZI,{ls,esc}=U,K='uziDos',MAX=220;
let L=[];U.data.then(d=>{L=d.L});
const tous=()=>ls.get(K,null)||[],de=a=>tous().find(x=>U.same(x,a));
function ecrit(a,t){t=t.trim().slice(0,MAX);const o=de(a);if((o?o.mot:'')===t)return true;const l=tous().filter(x=>!U.same(x,a));if(t)l.push({title:a.title,artist:a.artist,mot:t,d:o?o.d:U.dkey()});return ls.set(K,l)}
const jour=d=>String(d).split('-').reverse().join('.');
/* des barres tirées du titre : chaque dos a les siennes */
const barres=t=>{let h=0,o='';for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;for(let i=0;i<26;i++){h=(h*1103515245+12345)>>>0;o+=`<i style="width:${1+(h>>>16)%3}px;margin-right:${1+(h>>>20)%3}px"></i>`}return o};
/* c : la pochette de la fiche (.acv), avec son image dedans */
U.dos={de,oublie(a){const l=tous();if(l.some(x=>U.same(x,a)))ls.set(K,l.filter(x=>!U.same(x,a)))},
monte(c,a){
  const im=c.querySelector('img'),n=c.querySelector('.nt'),o=de(a);if(!im)return;
  const t=document.createElement('div');t.className='tn';t.innerHTML=`<div class="fa"></div><div class="do" aria-hidden="true"><textarea maxlength="${MAX}" tabindex="-1" aria-label="Ton mot au dos de la pochette" placeholder="Où t'étais, avec qui…">${esc(o?o.mot:'')}</textarea><div class="dob"><span>${barres(a.title+a.artist)}</span><em><span class="dosg">${DOIGT.encre(L,a)}</span>${jour(o?o.d:U.dkey())}</em></div></div>`;
  c.insertBefore(t,c.firstChild);t.firstChild.appendChild(im);c.classList.add('tnv');
  const b=document.createElement('button');b.type='button';b.className='tnb';c.appendChild(b);
  const T=t.querySelector('textarea'),D=t.querySelector('.do');let r=0,cote=0,tm;
  const taille=()=>{let z=34;T.style.fontSize=z+'px';while(z>18&&T.scrollHeight>T.clientHeight+1){z--;T.style.fontSize=z+'px'}},
  dire=()=>{D.classList.toggle('ecrit',!!T.value.trim());b.textContent=cote?'Revoir la pochette':T.value.trim()?'Lire au dos':'Écrire au dos'},
  va=(k,s=1)=>{const av=cote;cote=k;if(av!==k)r+=180*s;t.classList.remove('tire');t.style.transform=`rotateY(${r}deg)`;D.setAttribute('aria-hidden',!cote);T.tabIndex=cote?0:-1;c.classList.toggle('dos',!!cote);dire();if(cote)requestAnimationFrame(taille);else{T.blur();garde()}};
  function garde(){clearTimeout(tm);if(!ecrit(a,T.value))U.toast('Plus de place ici','Ton mot n\'a pas pu être gardé.')}
  T.addEventListener('input',()=>{taille();D.classList.toggle('ecrit',!!T.value.trim());clearTimeout(tm);tm=setTimeout(garde,500)});T.addEventListener('blur',garde);
  b.onclick=()=>va(cote?0:1);dire();
  /* le doigt fait tourner la pochette ; de haut en bas, la page défile comme d'habitude */
  let x0=0,y0=0,dx=0,etat=0;
  c.addEventListener('pointerdown',e=>{if(e.target===b||(cote&&document.activeElement===T))return;x0=e.clientX;y0=e.clientY;dx=0;etat=1});
  c.addEventListener('pointermove',e=>{if(!etat)return;dx=e.clientX-x0;if(etat===1){if(Math.abs(dx)<10&&Math.abs(e.clientY-y0)<10)return;if(Math.abs(e.clientY-y0)>Math.abs(dx)){etat=0;return}etat=2;t.classList.add('tire');try{c.setPointerCapture(e.pointerId)}catch(x){}}
    t.style.transform=`rotateY(${r+Math.max(-180,Math.min(180,dx/c.clientWidth*200))}deg)`});
  const lache=()=>{if(etat===2){if(Math.abs(dx)>c.clientWidth*.22)va(cote?0:1,dx<0?-1:1);else va(cote)}etat=0};
  c.addEventListener('pointerup',lache);c.addEventListener('pointercancel',lache);
  /* un petit mouvement quand un mot attend derrière */
  if(o&&!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>{if(!cote&&!etat){t.style.transform='rotateY(-24deg)';setTimeout(()=>{if(!cote&&!etat)t.style.transform='rotateY(0deg)'},330)}},650);
}};
})();
