/* UZI · les clips et les interviews d'un artiste
   1. Apple Music, tout seul, pour n'importe quel artiste : la liste vient de sa page à lui (U.videos), donc pas d'homonyme.
   2. data/clips.json, vérifié à la main sur les chaînes officielles : lu dans l'appli, et il complète ce qu'Apple n'a pas.
      { artiste : [{ y : numéro YouTube, t : titre, a : année, g : invités, c : chez qui (clip d'un autre où il est invité), o : 1 si YouTube refuse la lecture ailleurs que chez lui }] }
      Une interview : { iv : 1, y, t, a, s : le média } ou, sur TikTok, { iv : 1, k : l'adresse, t, a, s } */
(()=>{
const U=UZI,{esc,nq,ls}=U,E=encodeURIComponent;let T={};const VUS=new Map();
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
U.clipsPrets=fetch('data/clips.json').then(r=>r.ok?r.json():{}).then(d=>{T=d||{}}).catch(()=>{});
/* le titre sans ses invités, pour retrouver le même son ailleurs */
const FT=/\s*[([](?:feat|ft|avec|with)\.?\s([^)\]]*)[)\]]/i;
const nu=t=>nq(String(t||'').replace(FT,'').replace(/\s*[([](?:clip|official|officiel|video|vidéo)[^)\]]*[)\]]/i,''));
const et=l=>l.length>1?l.slice(0,-1).join(', ')+' et '+l[l.length-1]:l[0]||'';
const INT=/interview|explication de texte/i;
/* une vidéo Apple devient une carte */
function pomme(r,n){
  const N=U.names(r.n),k=nq(n),ft=(FT.exec(r.t)||[])[1],a=+r.d.slice(0,4)||'';
  if(INT.test(r.t))return{m:r.m,t:r.t.replace(/^.*?,\s*l['’]interview par /i,'Interview par '),a,d:r.d,i:r.i,u:r.u,iv:1};
  const moi=r.s||N.some(x=>nq(x)===k),g=[...(moi?N:[]),...(ft?U.names(ft):[])].filter((x,i,z)=>nq(x)!==k&&z.findIndex(y=>nq(y)===nq(x))===i);
  return{m:r.m,t:r.t.replace(FT,''),a,d:r.d,i:r.i,u:r.u,g:et(g),c:moi?'':r.n,f:r.f};
}
/* « chez Untel » d'un côté, « avec Untel » de l'autre : le même clip */
const chez=(p,q)=>{const g=nq(q.g);return U.names(p.c).some(n=>g.includes(nq(n)))};
/* Apple + YouTube, sans doublon. Le même clip des deux côtés : on garde YouTube (il se lit ici) avec la date d'Apple */
function liste(n,v){
  const A=(v||[]).slice().sort((p,q)=>q.e-p.e).map(r=>pomme(r,n)).filter(c=>!c.c||!U.libre||U.libre(U.names(c.c)[0])),R=[];
  (T[nq(n)]||[]).forEach(c=>R.push({...c}));
  A.forEach(c=>{const s=R.find(x=>!x.iv===!c.iv&&(c.iv?x.m===c.m||x.t===c.t&&x.a===c.a:nu(x.t)===nu(c.t)&&(!x.c===!c.c||!x.c||chez(x,c))));
    if(!s)R.push(c);else if(!s.m){s.m=c.m;s.a=s.a||c.a;s.d=c.d;if(!s.c)s.g=s.g||c.g}});
  R.forEach(c=>VUS.set(cle(c),{c,n}));
  const o=c=>c.d||(c.a?c.a+'-06':'0');return R.sort((p,q)=>o(q)<o(p)?-1:o(q)>o(p)?1:0);
}
const cle=c=>c.y||(c.k?'k'+c.k.split('/').pop():'m'+c.m);
const ici=c=>c.y&&!c.o;
const ou=c=>c.k?'TikTok':c.y||!chezApple(c)?'YouTube':'Apple Music';
const chezApple=c=>c.iv||ls.get('uziApp',U.mode==='origine'?'apple':'')==='apple';
const dehors=(c,n)=>c.k?c.k:c.y?'https://www.youtube.com/watch?v='+E(c.y):chezApple(c)?c.u:'https://www.youtube.com/results?search_query='+E(`${c.c||n} ${c.t} clip officiel`);
const sous=c=>[c.s||'',c.c?'Chez '+c.c:'',c.g?'Avec '+c.g:'',c.f?'Film':'',c.a||''].filter(Boolean).join(', ').replace(/, Avec /g,', avec ')+(ici(c)?'':'<br>Sur '+ou(c));
/* pour « Vient de sortir » : une vidéo Apple toute neuve, avec la version YouTube si on l'a */
U.clipsNeufs=l=>l.map(({n,r})=>{const c=liste(n,[r]).find(x=>x.m===r.m);return c&&{c,n,k:cle(c),im:vue(c)}}).filter(Boolean);
const vue=c=>c.k?'':`<img class="vi" src="${c.y?`https://i.ytimg.com/vi/${E(c.y)}/hqdefault.jpg`:esc(c.i)+'/480x480bb.jpg'}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`;
/* l'image officielle du clip ; si elle ne charge pas, la pochette de l'album ou ses couleurs restent dessous */
const carte=(c,n,al)=>`<button type="button" class="clp" data-clip="${esc(cle(c))}"><span class="cv">${al?U.img(al,300,'loading="lazy"'):''}${vue(c)}<i>${PLAY}</i></span><b>${esc(c.t)}</b><small>${sous(c)}</small></button>`;
const bande=(h,l,n,al)=>{if(!l.length)return'';const k=l.length>14?12:l.length;
  return`<section class="clps">${h?`<h3>${h}</h3>`:''}<div class="crl">${l.slice(0,k).map(c=>carte(c,n,al&&al(c))).join('')}${l.length>k?`<button type="button" class="clp plus" data-reste="${esc(l.slice(k).map(cle).join(' '))}"><span class="cv"><b>Voir les ${l.length-k} autres</b></span></button>`:''}</div></section>`};
/* pour tous les artistes : chercher chez Konbini et Booska-P (pas pour le rock, le jazz, l'électro…), sur leurs chaînes officielles seulement. Rien pour un artiste écarté ni pour ZEK (trop d'homonymes) */
const RAP=['','rf','ru','rb','af','po','ch'];
const cherche=(n,st)=>nq(n)==='zek'||U.libre&&!U.libre(n)?'':`<p class="chz">Chercher ${esc(n)} chez</p><div class="acts chb">${[['Konbini','konbini'],...(RAP.includes(st)?[['Booska-P','Booskap91']]:[])].map(([m,k])=>`<a class="b3" href="https://www.youtube.com/@${k}/search?query=${E(n)}" target="_blank" rel="noopener" aria-label="Chercher ${esc(n)} chez ${m} sur YouTube">${m}</a>`).join('')}</div>`;
/* page artiste : on montre tout de suite ce qu'on sait, puis Apple complète */
U.clipsPage=(el,n,mine,id)=>{
  const dans=(c,l)=>(l||[]).some(t=>nu(t)===nu(c.t)),al=c=>c.c?null:mine.find(a=>dans(c,a.tracklist)||nu(a.title)===nu(c.t));
  const montre=v=>{const l=liste(n,v);el.innerHTML=bande('Ses clips',l.filter(c=>!c.iv),n,al)+(I=>{const q=st==null?'':cherche(n,st);return I||q?(I||'<section class="clps"><h3>Ses interviews</h3></section>')+q:''})(bande('Ses interviews',l.filter(c=>c.iv),n))};
  let st=null,V=U.videosLa(n);(U.styleDe?U.styleDe(n):Promise.resolve('')).then(x=>{st=x;if(el.isConnected)montre(V)});
  montre(V);U.clipsPrets.then(()=>U.videos(n,mine,id)).then(v=>{V=v;if(el.isConnected)montre(v)}).catch(()=>{});
};
/* fiche album : les clips de ses titres, et les interviews de l'année de sa sortie. Pas encore écouté : repliés, l'album d'abord */
const VAGUE=/^(intro|outro|interlude|freestyle|skit)( \d+)?$/;
U.clipsAlbum=(el,a,titres,ecoute,tout,ART)=>{
  const N=U.names(a.artist),S=new Set(titres.map(nu)),bon=c=>S.has(nu(c.t))&&!c.c&&(!(c.a&&+a.year)||Math.abs(c.a-a.year)<=(VAGUE.test(nu(c.t))?1:3));
  const montre=V=>{const vus=new Set(),R=N.flatMap((n,i)=>liste(n,V[i]).map(c=>({c,n}))).filter(x=>!vus.has(cle(x.c))&&vus.add(cle(x.c)));
    const C=R.filter(x=>!x.c.iv&&bon(x.c)),I=R.filter(x=>x.c.iv&&+a.year&&x.c.a===+a.year),b=(h,l)=>l.length?`<section class="clps">${h?`<h3>${h}</h3>`:''}<div class="crl">${l.map(x=>carte(x.c,x.n,x.c.iv?null:a)).join('')}</div></section>`:'';
    const ouvert=(el.querySelector('details')||{}).open,p=(n,x)=>n>1?`${n} ${x}s`:`${n} ${x}`;
    el.innerHTML=ecoute?b('Ses clips',C)+b(N.length>1?'Leurs interviews':'Ses interviews',I):C.length+I.length?`<details class="clps"${ouvert?' open':''}><summary>Voir ${[C.length?p(C.length,'clip'):'',I.length?p(I.length,'interview'):''].filter(Boolean).join(' et ')}</summary>${b('',[...C,...I])}</details>`:''};
  const V=N.map(n=>U.videosLa(n));montre(V);
  U.clipsPrets.then(()=>Promise.all(N.map((n,i)=>{const k=nq(n);return U.videos(n,tout.filter(x=>U.names(x.artist).some(y=>nq(y)===k)),(ART||{})[n]).catch(()=>V[i])}))).then(v=>{if(el.isConnected)montre(v)}).catch(()=>{});
};
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('[data-reste]');
  if(r){e.stopPropagation();r.outerHTML=r.dataset.reste.split(' ').map(k=>{const v=VUS.get(k);return v?carte(v.c,v.n):''}).join('');return}
  const b=e.target.closest&&e.target.closest('[data-clip]');if(!b)return;e.stopPropagation();
  const w=VUS.get(b.dataset.clip);if(!w)return;const{c,n}=w;
  const nom=[c.iv?c.s||'':c.c||n,c.iv?'Avec '+n:c.c?'Avec '+n+(c.g?', '+c.g:''):c.g?'Avec '+c.g:'',c.a||''].filter(Boolean).join(', ').replace(/, Avec /g,', avec '),t=`${X}<h2 class="hh">${esc(c.t)}</h2><p class="mup">${esc(nom)}</p>`;
  const sg=U.bSig('clip',`${c.t}, ${c.c||n}${c.a?', '+c.a:''}`,dehors(c,n));
  /* rien ne se lance au premier toucher : sinon ça coupe le son en cours */
  U.sheet(ici(c)?`<div class="nt0 ecr">${t}
  <div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${E(c.y)}?playsinline=1&rel=0" title="${esc(c.t)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  <a class="b3" href="${dehors(c,n)}" target="_blank" rel="noopener">Ouvrir dans YouTube</a>${sg}</div>`
  :`<div class="nt0 ecr">${t}${c.k?'':`<div class="yt vo">${vue(c)}</div>`}
  <p class="none">${ou(c)==='Apple Music'?'La lecture démarre dès l\'ouverture et coupe ce que tu écoutes.':`Ça s'ouvre dans ${ou(c)}.`}</p>
  <div class="acts"><a class="b1" href="${esc(dehors(c,n))}" target="_blank" rel="noopener">${ou(c)==='Apple Music'?'Lancer sur':'Ouvrir'} ${ou(c)}</a><button type="button" class="b3" data-x>Pas maintenant</button></div>${sg}</div>`,'paper');
},true);
})();
