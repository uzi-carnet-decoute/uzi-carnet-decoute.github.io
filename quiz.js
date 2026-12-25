/* Bakus · le quiz : trois albums écoutés, pochette en gros pixels. Artiste, nom, année, un son : on remplit ce qu'on veut.
   Un quiz par jour. Les albums ratés reviennent vite, les réussis plus tard, et un album déjà réussi en entier rapporte moins.
   S'ouvre à 20 albums (paliers.js). Dans le carnet d'origine il est ouvert tout de suite, le temps de l'essayer. */
(()=>{
const U=UZI,{ls,esc,nq,names,hash}=U,K='uziQuiz',N=3,PX=[11,18,30];
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const NIV=[['Curieux',0],['Oreille fine',50],['Fouilleur',150],['Digger',400],['Disquaire',900],['Encyclopédie',2000]];
const C=[['a','Artiste',1],['t','Nom de l\'album',2],['y','Année',2],['s','Un son dessus',3]],MAX=8;
const plur=(n,s)=>`${n} ${s}${n>1?'s':''}`,niv=p=>{let i=0;NIV.forEach((x,k)=>{if(p>=x[1])i=k});return i};
const cle=a=>nq(a.title)+'|'+nq(a.artist),etat=()=>{const s=ls.get(K,null);return s&&typeof s==='object'?{p:0,s:{},...s}:{p:0,s:{}}};
let D=null;const TT=new Map();
/* ---------- comparer sans chipoter ----------
   ne comptent pas : majuscules, accents, espaces, ponctuation, « & » ou « et », $ pour s, œ pour oe, l'article du début, ce qui est entre parenthèses, « feat. »
   fautes de frappe admises (une lettre en trop, en moins, changée, ou deux lettres inversées) : aucune jusqu'à 3 lettres, 1 de 4 à 7, 2 de 8 à 13, 3 au-delà. Les chiffres, eux, doivent être justes */
const ecart=(a,b)=>{if(Math.abs(a.length-b.length)>3)return 9;const d=[[...Array(b.length+1).keys()]];for(let i=1;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++){let v=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,d[i-2][j-2]+1);d[i][j]=v}}return d[a.length][b.length]};
const ROM={ii:2,iii:3,iv:4,vi:6,vii:7,viii:8},propre=s=>nq(String(s||'').replace(/\$/g,'s').replace(/œ/gi,'oe').replace(/æ/gi,'ae').replace(/[&+]/g,' et ')).split(' ').map(m=>ROM[m]||m).join(' ');
const chif=s=>(propre(s).match(/\d+/g)||[]).map(Number).join(),sansArt=s=>s.replace(/^(le|la|les|l|un|une|des|the|a) (?=\S)/,'');
const proche=(a,b)=>{if(!a||!b)return false;if(a===b)return true;const n=Math.max(a.length,b.length),t=n<4?0:n<8?1:n<14?2:3;return (n>4||a[0]===b[0])&&ecart(a,b)<=t};
const pareil=(x,y)=>{const a=propre(x),b=propre(y);if(!a||!b||chif(x)!==chif(y))return false;const c=t=>t.replace(/ /g,'');return proche(c(a),c(b))||proche(c(sansArt(a)),c(sansArt(b)))};
const nu=s=>String(s).replace(/\s*[([][^)\]]*[)\]]/g,' ').replace(/\s(feat|ft)\b\.?\s.*$/i,'').trim()||String(s),sansVol=s=>nu(s).replace(/[\s,:.-]*\b(vol(ume)?|tome|part|pt)\b\.?\s*\w+\s*$/i,'').trim();
/* un album en plusieurs morceaux (« Titre : sous-titre ») : l'un des deux suffit. « Vol. 2 » peut manquer, mais pas être faux */
const bonTitre=(x,t)=>[t,nu(t),sansVol(t),...nu(t).split(/\s*:\s*|\s+-\s+/).filter(p=>propre(p).replace(/\W/g,'').length>4)].some(v=>v&&pareil(x,v));
const bonArtiste=(x,a)=>pareil(x,a)||names(a).some(n=>pareil(x,n)||x.split(/\s+et\s+|\s*[&,+/]\s*/i).some(y=>y&&pareil(y,n)));
const leSon=(x,T)=>T.find(t=>pareil(x,t))||T.find(t=>pareil(nu(x),nu(t)))||null;
/* le point est donné, mais la bonne écriture est rappelée */
const ecrit=(x,v)=>propre(x).replace(/ /g,'')===propre(v).replace(/ /g,'')?'':`, tu as écrit « ${x.trim()} »`;
U.quizTest={pareil,bonTitre,bonArtiste,leSon};
const bonTitreNet=(x,t)=>[t,nu(t),sansVol(t),...nu(t).split(/\s*:\s*|\s+-\s+/)].some(v=>v&&!ecrit(x,v));
/* « Damso » n'est pas une faute de frappe de « Jamso » : si c'est le nom exact d'un autre du carnet, c'est une autre réponse */
const net=s=>propre(s).replace(/ /g,''),autre=(x,bons,tous)=>{const k=net(x);return !bons.some(b=>net(b)===k)&&tous.some(t=>net(t)===k)};
const juste=(k,x,a)=>{const l=D?[...D.L,...(D.Q||[])]:[];return k==='a'?bonArtiste(x,a.artist)&&!autre(x,[a.artist,...names(a.artist)],l.flatMap(b=>names(b.artist))):bonTitre(x,a.title)&&!autre(x,[a.title,nu(a.title),sansVol(a.title)],l.map(b=>b.title))};
U.quizTest.juste=(k,x,a,d)=>{D=D||d;return juste(k,x,a)};
/* ---------- les trois du jour ---------- */
function choisis(L,s,j){
  const jour=d=>Math.round(U.pd(d)/864e5),auj=jour(j);
  const l=L.filter(a=>a.cover&&a.title&&a.artist).map(a=>{const e=s.s[cle(a)],h=(hash(j+cle(a))%1000)/1000;
    /* r : part de réussite la dernière fois ; f : nombre de fois réussi en entier */
    const att=e?(e.r>=1?14*Math.min(3,e.f||1):e.r>=.5?6:2):0,v=e?(auj-jour(e.d)-att)/Math.max(2,att)+h*.3:.5+h;return{a,v}});
  const o=[],pris=new Set();l.sort((p,q)=>q.v-p.v);
  /* trois artistes différents quand c'est possible */
  for(const tour of[0,1])for(const x of l){if(o.length===N)break;const k=nq(x.a.artist);if(o.includes(x.a)||(!tour&&pris.has(k)))continue;o.push(x.a);pris.add(k)}
  return o}
U.quizTest.choisis=choisis;
const trouve=q=>D.L.find(a=>U.same(a,{title:q.t,artist:q.a}));
function actuel(){const s=etat(),j=U.dkey();
  if(s.j!==j||!Array.isArray(s.q)||s.q.length<1||s.q.some(q=>!trouve(q))){const o=choisis(D.L,s,j);if(o.length<N)return null;s.j=j;s.q=o.map(a=>({t:a.title,a:a.artist,h:0,r:{}}));s.i=0;delete s.g;ls.set(K,s)}
  return s}
/* ---------- la pochette en pixels ---------- */
const charge=a=>new Promise((ok,ko)=>{const i=new Image();i.dataset.ko=1;i.onload=()=>ok(i);i.onerror=ko;i.src=U.thumb(a.cover,300)});
const IM=new Map(),image=a=>{const k=cle(a);if(!IM.has(k)){const p=charge(a);p.catch(()=>IM.delete(k));IM.set(k,p)}return IM.get(k)};
async function pixels(cv,a,n){const g=cv.getContext('2d');cv.dataset.k=cle(a)+n;let im;try{im=await image(a)}catch(e){if(cv.dataset.k===cle(a)+n){g.fillStyle='#ffffff22';g.clearRect(0,0,cv.width,cv.height);g.fillRect(0,0,cv.width,cv.height)}return}
  if(cv.dataset.k!==cle(a)+n)return;let z=240,s=im;const w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h);
  /* réduite par étapes, pour que chaque carré soit la vraie moyenne de sa zone */
  const pas=(src,t,sx=0,sy=0,sw=0)=>{const c=document.createElement('canvas');c.width=c.height=t;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';sw?x.drawImage(src,sx,sy,sw,sw,0,0,t,t):x.drawImage(src,0,0,t,t);return c};
  s=pas(im,n*8,(w-m)/2,(h-m)/2,m);s=pas(s,n*4);s=pas(s,n*2);s=pas(s,n);g.imageSmoothingEnabled=false;g.drawImage(s,0,0,cv.width,cv.height)}
/* ---------- corriger ---------- */
function corrige(q,a,T,f){const r=q.r,o={a:0,t:0,y:0,s:0};
  if(r.a&&juste('a',r.a,a))o.a=1;if(r.t&&juste('t',r.t,a))o.t=2;
  const y=parseInt(r.y,10),vy=+a.year;if(y&&vy){const e=Math.abs((y<100?(y>40?1900:2000)+y:y)-vy);o.y=e?e===1?1:0:2}
  const son=r.s&&T?leSon(r.s,T):null;if(son)o.s=3;const e={a:o.a&&!names(a.artist).some(n=>names(r.a).some(y=>!ecrit(y,n)))?ecrit(r.a,a.artist):'',t:o.t&&!bonTitreNet(r.t,a.title)?ecrit(r.t,a.title):'',s:son?nu(son)+ecrit(nu(r.s),nu(son)):''};
  /* pas de titres connus : la case ne compte pas ; pareil pour une année inconnue */
  const max=MAX-(T&&T.length?0:3)-(vy?0:2),brut=o.a+o.t+o.y+o.s,div=f?f>1?4:2:1;
  return{o,e,brut,max,div,pts:Math.ceil(Math.max(0,brut-q.h)/div)}}
/* ---------- la fenêtre ---------- */
const pastille=s=>`<span class="qp">${NIV[niv(s.p)][0]}, ${plur(s.p,'pt')}</span>`;
function joue(){
  const s=actuel();if(!s)return;const A=s.q.map(trouve);A.forEach(a=>{image(a).catch(()=>{});titres(a)});
  const v=U.sheet('<div class="qz"></div>','full quiz'),B=v.querySelector('.qz');let i=Math.min(N-1,s.i||0),sur=0;
  const garde=()=>{s.i=i;ls.set(K,s)};
  const q=()=>{const x=s.q[i],dern=i===N-1;
    B.innerHTML=`${X}<div class="qh"><h2>Le quiz.</h2>${pastille(s)}</div><div class="qn"><b>Album ${i+1} sur ${N}</b><span aria-hidden="true">${s.q.map((_,k)=>`<i${k<=i?' class="on"':''}></i>`).join('')}</span></div>
    <div class="qc"><canvas width="560" height="560" role="img" aria-label="Pochette en gros pixels"></canvas><button type="button" class="qi" data-h ${x.h>=PX.length-1?'disabled':''}>${x.h>=PX.length-1?'Plus d\'indice':'Un indice, -1 pt'}</button></div>
    <form class="qf" autocomplete="off">${C.map(([k,t,p],n)=>`<label><span>${t} <small>${p} pt${p>1?'s':''}</small></span><input data-k="${k}" name="q${k}" value="${esc(x.r[k]||'')}" ${k==='y'?'inputmode="numeric" maxlength="4"':'type="text" maxlength="90" autocapitalize="sentences"'} placeholder=" " autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${n<3?'next':'done'}"></label>`).join('')}<button hidden></button></form>
    <div class="qb">${i?'<button type="button" class="b3" data-p>Précédent</button>':''}<button type="button" class="b1" data-n>${dern?'Voir mes points':'Album suivant'}</button></div>
    <p class="qa">${i?'Tu peux laisser vide, ou revenir sur l\'album d\'avant.':'Remplis ce que tu sais. Une case vide ou fausse ne te coûte rien.'}</p>`;
    pixels(B.querySelector('canvas'),A[i],PX[x.h])};
  const va=n=>{i=n;sur=0;garde();q();v.firstChild.scrollTop=0};
  const suite=()=>{if(i<N-1)return va(i+1);const vide=s.q.reduce((t,x)=>t+C.filter(([k])=>!(x.r[k]||'').trim()).length,0),b=B.querySelector('[data-n]');
    if(vide&&!sur){sur=1;b.textContent='Oui, voir mes points';B.querySelector('.qa').textContent=`Il reste ${plur(vide,'case')} vide${vide>1?'s':''}. Tu peux encore revenir en arrière.`;return}
    b.disabled=true;b.textContent='Je corrige…';fin()};
  B.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;s.q[i].r[k]=e.target.value;garde()});
  B.addEventListener('submit',e=>{e.preventDefault()});
  B.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.dataset.k)return;e.preventDefault();const l=[...B.querySelectorAll('input')],n=l.indexOf(e.target);n<3?l[n+1].focus():e.target.blur()});
  /* au clavier, la pochette rétrécit pour rester visible au-dessus des cases */
  let tf;B.addEventListener('focusin',e=>{if(e.target.dataset.k){clearTimeout(tf);B.classList.add('tape')}});B.addEventListener('focusout',()=>{tf=setTimeout(()=>B.classList.remove('tape'),120)});
  B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.h!=null){const x=s.q[i];if(x.h<PX.length-1){x.h++;garde();pixels(B.querySelector('canvas'),A[i],PX[x.h]);if(x.h>=PX.length-1){b.disabled=true;b.textContent='Plus d\'indice'}}}
    if(d.n!=null)suite();if(d.p!=null)va(i-1);if(d.al!=null){U.album(A[+d.al])}if(d.x2!=null)v.close()});
  async function fin(){
    const T=await Promise.all(A.map(a=>Promise.race([titres(a),new Promise(r=>setTimeout(()=>r(null),8000))]))),j=s.j,av=s.p;
    s.g=s.q.map((x,k)=>{const c=cle(A[k]),e=s.s[c]||{f:0},r=corrige(x,A[k],T[k],e.f);const t=r.max?r.brut/r.max:0;s.s[c]={d:j,r:t,f:(e.f||0)+(t>=1&&!x.h?1:0)};
      return{...r,ex:!r.o.s&&T[k]&&T[k].length?nu(T[k][hash(j+c)%T[k].length]):''}});
    s.av=av;s.p=av+s.g.reduce((t,r)=>t+r.pts,0);ls.set(K,s);res();U.quiz()}
  function res(){const G=s.g,tot=G.reduce((t,r)=>t+r.pts,0),n=niv(s.p),mo=n>niv(s.av||0),sv=NIV[n+1],bas=NIV[n][1];v.classList.add('fin');
    const lig=(ok,mi,t,x)=>`<li class="${ok?mi?'mi':'ok':'no'}" aria-label="${t} : ${esc(x)}, ${ok?mi?'presque':'juste':'pas trouvé'}"><span>${t}</span> ${esc(x)}</li>`;
    B.innerHTML=`${X}<div class="qh"><h2>${plur(tot,'point')}.</h2></div><p class="qa0">Sur ${G.reduce((t,r)=>t+Math.ceil(r.max/r.div),0)} possibles aujourd'hui.</p>
    <div class="qr">${G.map((r,k)=>{const a=A[k],x=s.q[k].r;return`<button type="button" data-al="${k}" aria-label="Voir ${esc(a.title)}">${U.img(a,300)}<b class="qs">+${r.pts}</b></button><div><b>${esc(a.title)}</b><ul>${lig(r.o.a,0,'Artiste',a.artist+((r.e||{}).a||''))}${lig(r.o.t,0,'Album',a.title+((r.e||{}).t||''))}${a.year?lig(r.o.y,r.o.y===1,'Année',r.o.y===1?`${a.year}, à un an près`:a.year):''}${r.max===MAX||r.o.s||r.ex?lig(r.o.s,0,'Son',r.o.s?(r.e||{}).s||x.s:r.ex?'par exemple '+r.ex:''):''}</ul>${s.q[k].h||r.div>1?`<small>${[s.q[k].h?plur(s.q[k].h,'indice')+` : -${s.q[k].h}`:'',r.div>1?`déjà réussi, points divisés par ${r.div}`:''].filter(Boolean).join(', ')}</small>`:''}</div>`}).join('')}</div>
    <div class="ql"><small>${mo?'Nouveau niveau':'Ton niveau'}</small><b>${NIV[n][0]}</b><em>${s.p}<small>point${s.p>1?'s':''}</small></em><div class="qg"><i style="width:${sv?Math.max(4,(s.p-bas)/(sv[1]-bas)*100):100}%"></i></div><p>${sv?`Encore ${plur(sv[1]-s.p,'point')} pour passer <b>${sv[0]}</b>.`:'Tu es tout en haut.'}</p><div class="qv">${NIV.map(([t,p],k)=>`<span class="${k===n?'on':k<n?'ok':''}">${t} ${p}</span>`).join('')}</div></div>
    <button type="button" class="b1 w" data-x2>Terminé</button><p class="qa">Trois autres albums demain. Ceux que tu as ratés reviennent plus vite.</p>`;v.firstChild.scrollTop=0}
  s.g?res():q()}
const titres=a=>{const k=cle(a);if(!TT.has(k)){const p=Promise.resolve(a.tracklist&&a.tracklist.length?a.tracklist:U.titles(a)).then(t=>t&&t.length?t:null).catch(()=>{TT.delete(k);return null});TT.set(k,p)}return TT.get(k)};
/* ---------- la carte dans Fouille ---------- */
U.quiz=()=>U.data.then(d=>{D=d;const S=document.getElementById('exQz');if(!S||S.classList.contains('ferme'))return;let s=null;if(U.mode!=='visite')try{s=actuel()}catch(e){}
  S.hidden=!s;if(!s)return;S.dataset.j=U.dkey();const tot=s.g?s.g.reduce((t,r)=>t+r.pts,0):0,deb=!s.g&&s.q.some(q=>q.h||Object.values(q.r).some(Boolean));
  S.innerHTML=`<div class="qk">${s.q.map(()=>'<canvas width="160" height="160" aria-hidden="true"></canvas>').join('')}</div><div class="qt"><h2>Le quiz.</h2>${pastille(s)}</div><p>${s.g?`${plur(tot,'point')} aujourd'hui. Trois autres albums demain.`:'Trois albums que tu as écoutés, en gros pixels. Tu te souviens desquels ?'}</p><button type="button" class="b1" data-j>${s.g?'Revoir mes réponses':deb?'Reprendre':'Jouer'}</button>`;
  S.querySelectorAll('canvas').forEach((c,k)=>pixels(c,trouve(s.q[k]),s.g?30:PX[0]));S.querySelector('[data-j]').onclick=joue});
})();
