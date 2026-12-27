/* UZI · les clips et les interviews d'un artiste
   1. Apple Music, tout seul, pour n'importe quel artiste : la liste vient de sa page à lui (U.videos), donc pas d'homonyme.
   2. data/clips.json, vérifié à la main sur les chaînes officielles : lu dans l'appli, et il complète ce qu'Apple n'a pas.
      { artiste : [{ y : numéro YouTube, t : titre, a : année, g : invités, c : chez qui (clip d'un autre où il est invité), o : 1 si YouTube refuse la lecture ailleurs que chez lui }] }
      Une interview : { iv : 1, y, t, a, s : le média } ou, sur TikTok, { iv : 1, k : l'adresse, t, a, s } */
(()=>{
const U=UZI,{esc,nq,ls}=U,E=encodeURIComponent;let T={};const VUS=new Map();
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
/* data/clips-auto.json : les nouveaux clips YouTube trouvés chaque lundi par .github/scripts/clips.py sur ces mêmes chaînes. La liste vérifiée à la main passe devant */
const J=f=>fetch(f).then(r=>r.ok?r.json():{}).catch(()=>({}));
U.clipsPrets=Promise.all([J('data/clips.json'),J('data/clips-auto.json')]).then(([d,a])=>{T=d||{};Object.entries(a||{}).forEach(([k,l])=>{const v=T[k]||(T[k]=[]);l.forEach(c=>{if(!v.some(x=>x.y===c.y||!x.iv&&nu(x.t)===nu(c.t)))v.push(c)})})}).catch(()=>{});
/* data/medias.json : toutes les vidéos de Konbini et Booska-P, refaite chaque lundi par .github/scripts/videos.py. Chargée à la première page qui en a besoin.
   On ne garde que celles dont l'artiste est le sujet. Dans le doute, rien : mieux vaut en rater une que montrer quelqu'un d'autre */
let ME=null,me;const medias=()=>me||(me=fetch('data/medias.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ME=d.map(x=>[...x,pli(x[1])])}).catch(()=>{me=null}));
const pli=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘´`]/g,"'").replace(/œ/g,'oe').replace(/Œ/g,'OE'),rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* les émissions qui citent dix noms, et les noms qui sont aussi des mots ou des prénoms */
const VRAC=/\bJDR\b|SHOP CA|ANNEE RAP|sorties d'albums|ventes?\b.*\brap\b|blind ?test|\bNouvelle Ecole\b|\bClassement\b|\bTop \d|^[^:|]*,[^:|]*(?:\.\.\.|…)/i,AUTRE=/^[^:|]*(?:,| et | x | & )[^:|]*:.*\b(?:reagi\w*|decod\w*|decort\w*|analys\w*|juge\w*|repond\w*|nous dit|(?:music|video) club)\b/i;
const FORME="[^\\p{L}\\p{N}]*(?:(?:l'|la |le |les |une? |the |notre |petite? )?(?:mega |auto-?|grande |double |love )?(?:interview|track[- ]?id|fast ?(?:&|and|et) ?curious|fast life|freestyle|wesh|dans la gova|video club|trou story|rewinder|small talk|classic \\d|numbers|bff|entretien exclusif|entretien|exclu)s?)(?: (?:reseaux|sandwich|bff|konbini|booska\\S*|posee?|la soiree|du rappeur|de la rappeuse|du chanteur|de la chanteuse|du groupe|premiere\\/derniere fois))*\\s*[:|\\]\\-–—]*\\s*(?:de |d'|avec |par |special )?";
const SUR=new Map();
function chezEux(n){
  const k=nq(n);if(!ME||!k||k.length<2||k==='zek'||U.libre&&!U.libre(n))return[];if(SUR.has(k))return SUR.get(k);
  const p=pli(n),N=rx(p),bas=p.toLowerCase(),seul=!/[\s\d-]/.test(n.trim()),bruts=[n.toLowerCase().replace(/’/g,"'"),bas],FIN="(?!\\s+(?:ou|or)\\s)(?=\\s*(?:$|[:|,\\-–—\\[\\](&\"«?!.]|\\p{Extended_Pictographic})|\\s+(?:[a-z\\d]|FAST|TRACK|INTERVIEW))";
  /* le nom tel quel, en capitales ou avec ses majuscules : « justice » en minuscules n'est pas le groupe */
  const F=[...new Set([p,p.toUpperCase(),bas.replace(/(^|[\s'-])[a-z]/g,m=>m.toUpperCase())])].map(rx).join('|'),
    debut=new RegExp(`^[^\\p{L}\\p{N}]*(?:${F})${FIN}`,'u'),apres=new RegExp(`^(?:${F})${FIN}`,'u'),forme=new RegExp('^'+FORME,'iu'),
    duo=new RegExp(`^[^\\p{L}\\p{N}]*(?:(?:\\p{Lu}|\\d)[\\p{L}\\p{N}.'$-]*\\s*(?:,|&|\\bet\\b|\\bx\\b|\\bX\\b|\\bvs\\b)?\\s*){1,7}(?<=(?:,|&|\\bet|\\bx|\\bX|\\bvs)\\s*)(?:${F})${FIN}`,'u');
  const dit=t=>{const m=forme.exec(t);return!!m&&(apres.test(t.slice(m[0].length))||duo.test(t.slice(m[0].length)))};
  let R=ME.filter(x=>{const t=x[5];return t.toLowerCase().includes(bas)&&!VRAC.test(t)&&bruts.slice(0,seul&&!x[3]?1:2).some(b=>x[1].toLowerCase().replace(/’/g,"'").includes(b))&&!AUTRE.test(t)&&(debut.test(t)||dit(t)||duo.test(t))});
  /* un nom d'un seul mot : il faut que ça parle de musique, sauf si c'est presque toujours le cas pour lui */
  if(seul){const m=R.filter(x=>x[4]&1);if(m.length<2||m.length<R.length*.6)R=m}
  R=R.map(x=>({iv:1,y:x[0],t:propre(x[1],N),a:x[2],s:x[3]?'Booska-P':'Konbini',...(x[4]&2?{o:1}:{})}));SUR.set(k,R);return R;
}
const propre=(t,N)=>{let s=t.replace(/ l (?=[A-Z])|│/g,' | ').replace(/\s+/g,' ').replace(/\s*(?:[|│]|\bl\b|-)\s*(?:l['’]?interview\s*(?:[|│l]\s*)?)?konbini(?: news)?\s*$/i,'').trim();const c=pli(s)===s||pli(s).length===s.length?pli(s).replace(new RegExp(`^${N}\\s*[:|\\-–—]\\s*`,'i'),''):null,r=c!=null&&c.length<s.length?s.slice(s.length-c.length):s;return r.length>5?r[0].toUpperCase()+r.slice(1):s};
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
  (T[nq(n)]||[]).forEach(c=>R.push({...c}));chezEux(n).forEach(c=>{if(!R.some(x=>x.y===c.y))R.push(c)});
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
/* les mêmes, quand le clip n'est que sur YouTube */
U.tubesNeufs=(N,frais)=>N.filter(n=>!U.libre||U.libre(n)).flatMap(n=>(T[nq(n)]||[]).filter(c=>c.y&&c.d&&!c.iv&&frais(c.d)).map(c=>{VUS.set(cle(c),{c,n});return{c,n,k:cle(c),im:vue(c)}}));
U.clipsNeufs=l=>l.map(({n,r})=>{const c=liste(n,[r]).find(x=>x.m===r.m);return c&&{c,n,k:cle(c),im:vue(c)}}).filter(Boolean);
/* ---------- regardé ou pas : e = 2 vu, 1 commencé ; note = ton avis. Gardé dans ton carnet (uziVids), et sauvegardé avec ton compte ---------- */
const OK2='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12.8l4.3 4.3L14.6 8M10.4 15.6l1.6 1.5L21.5 7.5"/></svg>';
const vids=()=>U.mode==='visite'?[]:ls.get('uziVids',[]),vuDe=c=>vids().find(x=>x.k===cle(c)||c.m&&x.m==c.m);
const coche=c=>{const v=vuDe(c);return v?v.e<2?'<em class="enc">En cours</em>':`<em class="vuc" role="img" aria-label="Regardé">${OK2}</em>`:''};
/* date = le jour où c'est regardé (ou commencé) ; deb = le jour du début, si on a fini un autre jour. Changer son avis ne change pas la date.
   Le reste (i image, u adresse…) sert à rouvrir la vidéo depuis le calendrier */
const marque=(d,p)=>{const l=ls.get('uziVids',[]),i=l.findIndex(x=>x.k===d.k||d.m&&x.m==d.m),z=l[i],o={...(z||{}),k:d.k,...(d.m?{m:d.m}:{}),...d.x,title:d.title,artist:d.artist,...p,date:z&&z.e===p.e?z.date:U.dkey()};
  if(z&&z.e<2&&p.e===2&&z.date!==o.date)o.deb=z.date;if(!o.note)delete o.note;
  if(!ls.set('uziVids',i<0?[...l,o]:l.map((x,j)=>j===i?o:x))){U.toast('Plus de place dans ce navigateur');return false}repeint(d);return true};
const oublie=d=>{ls.set('uziVids',ls.get('uziVids',[]).filter(x=>!(x.k===d.k||d.m&&x.m==d.m)));repeint(d)};
/* les cartes déjà à l'écran prennent leur coche tout de suite */
const repeint=d=>document.querySelectorAll('.clp[data-clip]').forEach(b=>{const w=VUS.get(b.dataset.clip);if(!w||!(cle(w.c)===d.k||d.m&&w.c.m==d.m))return;const cv=b.querySelector('.cv'),e=cv.querySelector('.vuc,.enc');if(e)e.remove();cv.insertAdjacentHTML('beforeend',coche(w.c))},U.recal&&U.recal());
const fiche=(c,n)=>({k:cle(c),...(c.m?{m:c.m}:{}),title:c.t,artist:c.c||n,sub:[c.iv?c.s||'':c.c||n,c.iv||c.c?n:'',c.a||''].filter(Boolean).join(', '),iv:c.iv?1:0,im:c.k?'':c.y?`https://i.ytimg.com/vi/${E(c.y)}/hqdefault.jpg`:c.i+'/480x480bb.jpg',u:dehors(c,n),ou:ou(c),x:{n,...Object.fromEntries(['y','iv','s','c','g','a','o','f'].filter(f=>c[f]).map(f=>[f,c[f]])),...(c.i?{i:c.i}:{}),...(c.u?{u:c.u}:{}),...(c.k?{kt:c.k}:{})}});
/* le calendrier : les vidéos d'un jour. Elles ne comptent jamais comme un album */
const rendre=x=>{let c=x.n?{...x,t:x.title,k:x.kt}:null;if(!c){const l=T[nq(x.artist)]||[];c=l.find(y=>cle(y)===x.k)||(ME||[]).filter(y=>y[0]===x.k).map(y=>({iv:1,y:y[0],t:x.title,a:y[2],s:y[3]?'Booska-P':'Konbini'}))[0]||(U.videosLa(x.artist)||[]).filter(r=>x.m&&r.m==x.m).map(r=>pomme(r,x.artist))[0]||null}if(!c)return null;delete c.title;delete c.artist;return{c,n:x.n||x.artist}};
U.vidsDu=j=>vids().filter(x=>x.date===j||x.deb===j).map(x=>({k:x.k,t:x.title,n:x.n||x.artist,iv:x.iv,s:x.s,etat:x.date===j?x.e<2?'en cours de visionnage':'regardé':'commencé',im:x.kt?'':x.i?x.i+'/300x300bb.jpg':/^[\w-]{11}$/.test(x.k)?`https://i.ytimg.com/vi/${E(x.k)}/hqdefault.jpg`:(i=>i?i+'/300x300bb.jpg':'')((rendre(x)||{c:{}}).c.i)}));
U.vidOuvre=k=>{const x=vids().find(y=>y.k===k),w=x&&rendre(x);if(w)ouvrir(w)};
/* on part voir la vidéo ailleurs : on s'en souvient, et on demande au retour */
const part=d=>{if(U.mode!=='visite')ls.set('uziVidQ',{...d,t:Date.now()})};
let demande=null;
function retour(){
  const d=ls.get('uziVidQ',null);if(!d||document.hidden||demande||Date.now()-d.t<4000)return;ls.del('uziVidQ');if(Date.now()-d.t>432e5||U.mode==='visite')return;
  document.querySelectorAll('.ov.clipo').forEach(o=>o.close&&o.close());demander(d)}
const tete=d=>`${X}${d.im?`<div class="yt vo"><img src="${esc(d.im)}" alt="" referrerpolicy="no-referrer" data-ko="1" onerror="this.remove()"></div>`:''}`;
function demander(d){
  const v=demande=U.sheet(`<div class="nt0 ecr rev">${tete(d)}<h2 class="hh">Alors,<br>tu as regardé ?</h2><p class="mup"><b>${esc(d.title)}</b><br>${esc(d.sub)}</p>
  <div class="acts"><button type="button" class="b1" data-r="2">Oui, en entier</button><button type="button" class="b3" data-r="1">En cours, je finirai plus tard</button><button type="button" class="b3" data-x>Pas encore regardé</button><a class="b3" href="${esc(d.u)}" target="_blank" rel="noopener" data-r="0">Aller voir maintenant</a></div></div>`,'paper');
  v.onclose=()=>{demande=null};
  v.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=+b.dataset.r;if(!r){part(d);return v.close()}
    if(!marque(d,{e:r}))return;if(r===1){U.toast('C\'est noté',`${d.iv?'Interview':'Clip'} en cours. À retrouver dans ton calendrier.`);return v.close()}
    v.onclose=null;v.close();avis(d)});
}
function avis(d){
  const a=(ls.get('uziVids',[]).find(x=>x.k===d.k)||{}).note||'';
  const v=demande=U.sheet(`<div class="nt0 ecr">${X}<h2 class="hh">T'en as<br>pensé quoi ?</h2><p class="mup"><b>${esc(d.title)}</b><br>${esc(d.sub)}</p><p class="none">Si t'as envie. Ton avis ne s'affiche que dans ton carnet.</p>
  <textarea id="viN" maxlength="2000" aria-label="Ton avis" placeholder="Ce que t'en retiens…">${esc(a)}</textarea><button type="button" class="b1 w" id="viO">Garder mon avis</button><button type="button" class="lk ink" data-x>${a?'Ne rien changer':'Sans avis'}</button></div>`,'paper');
  v.onclose=()=>{demande=null};v.querySelector('#viO').onclick=()=>{const t=v.querySelector('#viN').value.trim();if(marque(d,{e:2,note:t})){v.close();U.toast(t?'Avis gardé':'C\'est noté')}};
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(retour,350)});
addEventListener('pageshow',()=>setTimeout(retour,900));addEventListener('focus',()=>setTimeout(retour,350));
/* certaines ouvertures ne préviennent pas l'appli au retour : le premier toucher suffit */
addEventListener('pointerup',()=>setTimeout(retour,60),true);
const vue=c=>c.k?'':`<img class="vi" src="${c.y?`https://i.ytimg.com/vi/${E(c.y)}/hqdefault.jpg`:esc(c.i)+'/480x480bb.jpg'}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`;
/* l'image officielle du clip ; si elle ne charge pas, la pochette de l'album ou ses couleurs restent dessous */
const carte=(c,n,al)=>`<button type="button" class="clp" data-clip="${esc(cle(c))}"><span class="cv">${al?U.img(al,300,'loading="lazy"'):''}${vue(c)}<i>${PLAY}</i>${coche(c)}</span><b>${esc(c.t)}</b><small>${sous(c)}</small></button>`;
const bande=(h,l,n,al)=>{if(!l.length)return'';const k=l.length>14?12:l.length;
  return`<section class="clps">${h?`<h3>${h}</h3>`:''}<div class="crl">${l.slice(0,k).map(c=>carte(c,n,al&&al(c))).join('')}${l.length>k?`<button type="button" class="clp plus" data-reste="${esc(l.slice(k).map(cle).join(' '))}"><span class="cv"><b>Voir les ${l.length-k} autres</b></span></button>`:''}</div></section>`};
/* page artiste : on montre tout de suite ce qu'on sait, puis Apple complète */
U.clipsPage=(el,n,mine,id)=>{
  const dans=(c,l)=>(l||[]).some(t=>nu(t)===nu(c.t)),al=c=>c.c?null:mine.find(a=>dans(c,a.tracklist)||nu(a.title)===nu(c.t));
  const montre=v=>{const l=liste(n,v);el.innerHTML=bande('Ses clips',l.filter(c=>!c.iv),n,al)+bande('Ses interviews',l.filter(c=>c.iv),n)};
  let V=U.videosLa(n);
  montre(V);U.clipsPrets.then(()=>U.videos(n,mine,id)).then(v=>{V=v;if(el.isConnected)montre(V)}).catch(()=>{});medias().then(()=>{if(el.isConnected&&chezEux(n).length)montre(V)});
};
/* fiche album : les clips de ses titres, et les interviews de l'année de sa sortie. Pas encore écouté : repliés, l'album d'abord */
const VAGUE=/^(intro|outro|interlude|freestyle|skit)( \d+)?$/;
U.clipsAlbum=(el,a,titres,ecoute,tout,ART)=>{
  const N=U.names(a.artist),S=new Set(titres.map(nu)),bon=c=>S.has(nu(c.t))&&!c.c&&(!(c.a&&+a.year)||Math.abs(c.a-a.year)<=(VAGUE.test(nu(c.t))?1:3));
  const montre=V=>{const vus=new Set(),R=N.flatMap((n,i)=>liste(n,V[i]).map(c=>({c,n}))).filter(x=>!vus.has(cle(x.c))&&vus.add(cle(x.c)));
    const C=R.filter(x=>!x.c.iv&&bon(x.c)),I=R.filter(x=>x.c.iv&&+a.year&&x.c.a===+a.year),b=(h,l)=>l.length?`<section class="clps">${h?`<h3>${h}</h3>`:''}<div class="crl">${l.map(x=>carte(x.c,x.n,x.c.iv?null:a)).join('')}</div></section>`:'';
    const ouvert=(el.querySelector('details')||{}).open,p=(n,x)=>n>1?`${n} ${x}s`:`${n} ${x}`;
    el.innerHTML=ecoute?b('Ses clips',C)+b(N.length>1?'Leurs interviews':'Ses interviews',I):C.length+I.length?`<details class="clps"${ouvert?' open':''}><summary>Voir ${[C.length?p(C.length,'clip'):'',I.length?p(I.length,'interview'):''].filter(Boolean).join(' et ')}</summary>${b('',[...C,...I])}</details>`:''};
  let V=N.map(n=>U.videosLa(n));montre(V);medias().then(()=>{if(el.isConnected&&N.some(n=>chezEux(n).length))montre(V)});
  U.clipsPrets.then(()=>Promise.all(N.map((n,i)=>{const k=nq(n);return U.videos(n,tout.filter(x=>U.names(x.artist).some(y=>nq(y)===k)),(ART||{})[n]).catch(()=>V[i])}))).then(v=>{V=v;if(el.isConnected)montre(v)}).catch(()=>{});
};
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('[data-reste]');
  if(r){e.stopPropagation();r.outerHTML=r.dataset.reste.split(' ').map(k=>{const v=VUS.get(k);return v?carte(v.c,v.n):''}).join('');return}
  const b=e.target.closest&&e.target.closest('[data-clip]');if(!b)return;e.stopPropagation();
  const w=VUS.get(b.dataset.clip);if(w)ouvrir(w)},true);
function ouvrir({c,n}){
  const nom=[c.iv?c.s||'':c.c||n,c.iv?'Avec '+n:c.c?'Avec '+n+(c.g?', '+c.g:''):c.g?'Avec '+c.g:'',c.a||''].filter(Boolean).join(', ').replace(/, Avec /g,', avec '),t=`${X}<h2 class="hh">${esc(c.t)}</h2><p class="mup">${esc(nom)}</p>`;
  const sg=U.bSig('clip',`${c.t}, ${c.c||n}${c.a?', '+c.a:''}`,dehors(c,n)),d=fiche(c,n);
  const etat=()=>{if(U.mode==='visite')return'';const z=vuDe(c);return z?`<p class="vul">${z.e<2?`<em class="enc">En cours</em>depuis le ${U.fdate(z.date)}`:`<em class="vuc">${OK2}</em>Regardé le ${U.fdate(z.date)}`}</p>${z.note?`<blockquote class="vun">${esc(z.note)}</blockquote>`:''}<div class="acts"><button type="button" class="b3" data-v="${z.e<2?'2':'avis'}">${z.e<2?'J\'ai tout regardé':z.note?'Changer mon avis':'Donner mon avis'}</button><button type="button" class="b3" data-v="non">${z.e<2?'Retirer':'Enlever la coche'}</button></div>`:`<button type="button" class="lk ink" data-v="2">Déjà regardé</button>`};
  /* rien ne se lance au premier toucher : sinon ça coupe le son en cours */
  const v=U.sheet(ici(c)?`<div class="nt0 ecr">${t}
  <div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${E(c.y)}?playsinline=1&rel=0" title="${esc(c.t)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  <a class="b3" href="${dehors(c,n)}" target="_blank" rel="noopener" data-part>Ouvrir dans YouTube</a><div class="vuz">${etat()}</div>${sg}</div>`
  :`<div class="nt0 ecr">${t}${c.k?'':`<div class="yt vo">${vue(c)}</div>`}
  <p class="none">${ou(c)==='Apple Music'?'La lecture démarre dès l\'ouverture et coupe ce que tu écoutes.':`Ça s'ouvre dans ${ou(c)}.`}</p>
  <div class="acts"><a class="b1" href="${esc(dehors(c,n))}" target="_blank" rel="noopener" data-part>${ou(c)==='Apple Music'?'Lancer sur':'Ouvrir'} ${ou(c)}</a><button type="button" class="b3" data-x>Pas maintenant</button></div><div class="vuz">${etat()}</div>${sg}</div>`,'paper clipo');
  v.addEventListener('click',e=>{if(e.target.closest('[data-part]')){lu=0;part(d)}const z=e.target.closest('[data-v]');if(!z)return;lu=0;const q=z.dataset.v;
    if(q==='non'){oublie(d);v.querySelector('.vuz').innerHTML=etat();return}if(q==='2'&&!marque(d,{e:2}))return;v.close();avis(d)});
  /* regardée ici, dans le lecteur : on demande en refermant. On ne sait qu'une chose, c'est qu'il a été touché */
  let lu=0;const fr=v.querySelector('iframe');if(fr&&U.mode!=='visite'){const f=()=>setTimeout(()=>{if(document.activeElement===fr&&!lu)lu=Date.now()},0);addEventListener('blur',f);
    v.onclose=()=>{removeEventListener('blur',f);const z=vuDe(c);if(lu&&Date.now()-lu>15000&&!(z&&z.e===2)&&!ls.get('uziVidQ',null))setTimeout(()=>demander(d),280)}}
}
/* le calendrier s'est dessiné avant nous */
U.recal&&U.recal();
})();
