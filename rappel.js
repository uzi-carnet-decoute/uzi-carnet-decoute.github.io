/* Bakus · les rappels : des notifications, chacune à son heure. Rien ne part sans l'accord de la personne.
   L'appareil dépose, dans son compte, une petite fiche : quels rappels, à quelle heure, et de quoi écrire la phrase (album tiré, série, sorties à surveiller…).
   Le robot du site (.github/scripts/rappels.mjs) la lit et envoie. data/push.json porte la clé publique : tant qu'elle n'existe pas, rien ne s'affiche ici. */
(()=>{
const U=UZI,{ls,esc,nq}=U,K='uziRappel',MS=864e5;
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
/* clé, nom, description, heure par défaut, dans le réglage conseillé ? pourquoi cette heure */
const R=[
 ['sortie','Vient de sortir','Le jour même, chez tes artistes.','08:00',1,'Le jour d\'une sortie, avant ton trajet'],
 ['retro','Retrouvailles','Un album adoré, un mois, six mois ou un an après.','10:30'],
 ['quiz','Le quiz du jour','Trois pochettes en pixels.','12:30'],
 ['mois','Le relevé du mois','Ton affiche et tes chiffres, le 1er.','18:00'],
 ['soir','L\'album du soir','Celui qui t\'attend, tiré ou non.','20:00',1,'Quand la soirée commence'],
 ['serie','Ta série','Seulement si elle est en danger.','22:00',1,'Si elle est en danger, il reste 2 heures']];
const DEF=Object.fromEntries(R.map(r=>[r[0],r[3]])),NB=()=>{const q=document.getElementById('exQz');return !!q&&!q.classList.contains('ferme')};
let cle='',D=null,vu='';
const lit=()=>{const s=ls.get(K,null);return s&&typeof s==='object'?{on:{},h:{},c:{},...s}:{on:{},h:{},c:{}}},garde=s=>ls.set(K,s),actifs=s=>R.filter(r=>s.on[r[0]]);
const peut=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const u8=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

/* ---------- la fiche ---------- */
const plus=(d,m)=>{const x=U.pd(d),j=x.getDate(),r=new Date(x.getFullYear(),x.getMonth()+m,1);r.setDate(Math.min(j,new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return r},cd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const c80=(t,n=90)=>String(t||'').slice(0,n);
function fiche(s){
  const {L,Q}=D,auj=U.dkey(),J=L.flatMap(U.jours),p=ls.get('qpick',null),b=ls.get('uziBulle',null),q=ls.get('uziQuiz',null)||{},o={v:1,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Paris',h:{},c:{}};
  actifs(s).forEach(r=>{o.h[r[0]]=s.h[r[0]]||r[3];o.c[r[0]]=s.c[r[0]]||0});
  o.f=J.filter(d=>d<=auj).sort().pop()||'';o.p=Q.length;
  if(o.h.serie)o.s=U.danger(J);
  if(p&&!L.some(a=>U.same(a,p)&&U.jours(a).includes(p.date))){const a=Q.find(a=>U.same(a,p))||L.find(a=>U.same(a,p));if(a)o.t={d:p.date,t:c80(a.title),a:c80(a.artist),m:+a.minutes||0}}
  if(b)o.b={d:b.day||auj,t:c80(b.title),m:+b.minutes||0,acc:+b.acc||0,go:b.run?+b.start||0:0};
  if(o.h.quiz)o.q={ok:NB()&&L.length>=3?1:0,d:q.j&&q.g?q.j:''};
  if(o.h.mois){o.m={};J.forEach(d=>{const k=d.slice(0,7);if(k>=cd(plus(auj,-2)).slice(0,7))o.m[k]=(o.m[k]||0)+1})}
  if(o.h.retro){const r=new Map();[[12,'Il y a un an'],[6,'Il y a six mois'],[1,'Il y a un mois'],[24,'Il y a deux ans'],[36,'Il y a trois ans']].forEach(([m,q])=>L.forEach(a=>{if(!(a.rating>=8)||(U.libre&&!U.libre(a.artist)))return;const d=cd(plus(a.date,m));if(d<auj||(U.pd(d)-U.pd(auj))/MS>200)return;const v=r.get(d);if(!v||a.rating>v.n)r.set(d,{q,t:c80(a.title),n:a.rating})}));o.r=Object.fromEntries([...r].sort((x,y)=>x[0]<y[0]?-1:1).slice(0,80))}
  return o}
/* les artistes à surveiller, par leur numéro Apple */
let suivis=null;
async function artistes(){if(suivis&&suivis.n===D.L.length+D.Q.length)return suivis.l;const M=new Map();[...D.L,...D.Q].forEach(a=>U.names(a.artist).forEach(n=>{if(U.libre&&!U.libre(n))return;const k=nq(n);(M.get(k)||M.set(k,{n,a:[]}).get(k)).a.push(a)}));
  const l=[...(await U.numeros([...M.values()].sort((p,q)=>q.a.length-p.a.length).slice(0,200),D.A)).keys()].slice(0,200);suivis={n:D.L.length+D.Q.length,l};return l}
/* envoi vers le compte, seulement si quelque chose a changé */
let cours=null;
async function depose(force){
  const s=lit();if(!D||!s.id||!s.sub||!actifs(s).length||!U.cloud||!U.cloud.on)return;
  const o=fiche(s);if(o.h.sortie)try{o.a=await artistes()}catch(e){o.a=suivis?suivis.l:[]}
  o.sub=s.sub;const t=JSON.stringify(o);if(!force&&t===vu)return;await U.cloud.rappel(s.id,t);vu=t}
const pousse=()=>{if(cours)return;cours=depose().catch(()=>{}).finally(()=>{cours=null})};

/* ---------- l'abonnement de l'appareil ---------- */
const nid=()=>'rappe'+[...crypto.getRandomValues(new Uint8Array(17))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
async function abonne(){
  const reg=await navigator.serviceWorker.ready;let a=await reg.pushManager.getSubscription();
  if(a&&a.options&&a.options.applicationServerKey&&b64(a.options.applicationServerKey)!==cle){await a.unsubscribe();a=null}
  if(!a)a=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(cle)});
  const j=a.toJSON();return{e:j.endpoint,p:j.keys.p256dh,a:j.keys.auth}}
async function demarre(on){
  const p=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;if(p!=='granted')throw Object.assign(new Error('NON'),{code:'NON'});
  const s=lit(),n=Date.now();if(on)R.forEach(r=>{if(on.includes(r[0])&&!s.on[r[0]]){s.on[r[0]]=1;s.c[r[0]]=n}});
  s.sub=await abonne();s.id=s.id||nid();s.vu=1;garde(s);await depose(true)}
async function coupe(){const s=lit(),id=s.id;vu='';delete s.sub;delete s.id;garde(s);
  if(id&&U.cloud&&U.cloud.on)await U.cloud.rappel(id,null).catch(()=>{});
  if(peut())try{const r=await navigator.serviceWorker.getRegistration(),a=r&&await r.pushManager.getSubscription();a&&await a.unsubscribe()}catch(e){}}
/* on quitte le compte ici : cet appareil ne doit plus rien recevoir */
U.finRappels=async()=>{if(lit().id){await coupe();ls.del(K)}};
const dit=e=>e&&e.code==='NON'?`Les notifications sont bloquées. ${IOS?'Ouvre Réglages sur ton iPhone, puis Notifications, puis Bakus.':'Autorise-les pour Bakus dans les réglages de ton téléphone ou de ton navigateur.'}`:e&&e.code==='NET'?'Pas de connexion. Réessaie dans un instant.':'Ça n\'a pas marché. Réessaie dans un instant.';

/* ---------- les écrans ---------- */
const ex=(t,h,p)=>`<div class="rpn" aria-hidden="true"><img src="logo-180.png?v=5" alt=""><div><b>${t}<small>${h}</small></b><p>${p}</p></div></div>`;
function manque(){
  /* sur iPhone, les notifications n'existent que pour l'appli posée sur l'écran d'accueil */
  if(!peut())return IOS?['Mets d\'abord<br>Bakus sur ton<br>écran d\'accueil.','Sur iPhone, les notifications ne marchent que depuis l\'icône. Ça prend dix secondes.','Voir comment faire',()=>U.guide(-1)]:['Pas possible<br>ici.','Ce navigateur ne sait pas recevoir de notifications. Essaie avec Bakus installé sur ton téléphone.','Installer Bakus',()=>U.guide(-1)];
  if(!U.cloud||!U.cloud.on)return['Il te faut<br>un compte.','Pour t\'écrire au bon moment, Bakus doit savoir où en est ton carnet. Le compte est gratuit.',U.cloud&&U.cloud.off?'Me reconnecter':'Créer mon compte',()=>U.cloud&&U.cloud.login(U.cloud.off?'in':'new')];
  return null}
U.rappels=()=>{const m=manque();
  if(m){const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">${m[0]}</h2><p>${m[1]}</p><button class="b1 w" type="button" data-g>${m[2]}</button></div>`,'paper');v.querySelector('[data-g]').onclick=()=>{v.close();m[3]()};return}
  const s=lit();s.sub&&Notification.permission==='granted'?reglages():accueil()};
function accueil(){
  const w=D.Q[0],C=R.filter(r=>r[4]);
  const v=U.sheet(`<div class="rp">${X}<h2>Bakus te fait<br>signe ?</h2><p>Chaque rappel arrive à son moment. Jamais de pub, et tu coupes quand tu veux.</p>
  ${w?ex('Ta bulle t\'attend','20:00',`${esc(c80(w.title,40))}, ${esc(c80(w.artist,40))}.${w.minutes?` ${w.minutes} minutes rien que pour toi.`:''}`):ex('Quel album ce soir ?','20:00','Tu n\'as pas encore tiré le tien.')}
  <div class="rpc">${C.map(r=>`<div><b>${r[3]}</b><span>${r[1]}<small>${r[5]}</small></span></div>`).join('')}</div>
  <button type="button" class="b1" data-ok>Activer ces trois-là</button><p class="err" role="alert"></p><button type="button" class="lk" data-moi>Choisir moi-même</button><button type="button" class="lk pt" data-x>Plus tard</button></div>`,'full rappels');
  const s=lit();s.vu=1;garde(s);const E=v.querySelector('.err'),b=v.querySelector('[data-ok]');
  b.onclick=async()=>{b.disabled=true;E.textContent='';try{await demarre(C.map(r=>r[0]));v.close();U.toast('C\'est activé','Tu peux tout changer dans les réglages.')}catch(e){E.textContent=dit(e);b.disabled=false}};
  v.querySelector('[data-moi]').onclick=()=>{v.close();reglages()}}
function reglages(){
  const v=U.sheet(`<div class="rp">${X}<h2>Notifications.</h2><div class="rpx"></div><p class="err" role="alert"></p><button type="button" class="lk" data-e>Voir à quoi ça ressemble</button></div>`,'full rappels'),B=v.querySelector('.rpx'),E=v.querySelector('.err');let file=Promise.resolve();
  const tr=()=>{const s=lit(),pret=s.sub&&Notification.permission==='granted';B.innerHTML=R.map(([k,t,d,h])=>{const on=!!pret&&!!s.on[k],m=s.h[k];
    return`<div class="rpo${on?'':' z'}"><b id="rp${k}">${t}</b><span>${d}</span><button type="button" role="switch" aria-checked="${on}" aria-labelledby="rp${k}" data-k="${k}"></button>
    <div class="rph"><button type="button" data-d="${k}" aria-pressed="${!m}" ${on?'':'disabled'}>Par défaut <em>${h}</em></button><label class="${m?'p':''}">${m?`Mon heure <em>${m}</em>`:'Autre heure'}<input type="time" data-h="${k}" value="${m||h}" aria-label="Heure de « ${t} »" ${on?'':'disabled'}></label></div></div>`}).join('')};
  tr();
  /* un changement après l'autre, dans l'ordre */
  const fait=f=>{file=file.then(f).then(()=>{E.textContent=''},e=>{E.textContent=dit(e)}).then(()=>{if(v.isConnected&&document.activeElement?.type!=='time')tr()})};
  B.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.k){const k=b.dataset.k,on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',on);b.closest('.rpo').classList.toggle('z',!on);
      fait(async()=>{if(on)return demarre([k]);const s=lit();delete s.on[k];garde(s);actifs(s).length?await depose(true):await coupe()})}
    if(b.dataset.d)fait(async()=>{const s=lit();delete s.h[b.dataset.d];s.c[b.dataset.d]=Date.now();garde(s);tr();await depose(true)})};
  let att;B.addEventListener('input',e=>{const k=e.target.dataset.h,x=e.target.value;if(!k||!/^\d\d:\d\d$/.test(x))return;const s=lit();if(x===DEF[k])delete s.h[k];else s.h[k]=x;s.c[k]=Date.now();garde(s);const l=e.target.parentNode;l.classList.toggle('p',x!==DEF[k]);l.firstChild.textContent='Mon heure ';let m=l.querySelector('em');if(!m){m=document.createElement('em');l.insertBefore(m,e.target)}m.textContent=x;l.previousElementSibling.setAttribute('aria-pressed',x===DEF[k]);clearTimeout(att);att=setTimeout(()=>fait(()=>depose(true)),900)});
  B.addEventListener('focusout',e=>{if(e.target.dataset.h)setTimeout(()=>{if(v.isConnected&&document.activeElement?.type!=='time')tr()},50)});
  v.querySelector('[data-e]').onclick=async()=>{try{const p=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;if(p!=='granted')throw{code:'NON'};const w=D.Q[0],r=await navigator.serviceWorker.ready;await r.showNotification('Ta bulle t\'attend',{body:w?`${w.title}, ${w.artist}.${w.minutes?` ${w.minutes} minutes rien que pour toi.`:''}`:'Ceci est un essai.',icon:'logo-192.png?v=5',tag:'essai',data:{va:'soir'}});E.textContent=''}catch(e){E.textContent=dit(e)}}}

/* ---------- on touche une notification : la bonne page ---------- */
function va(k){if(!k)return;while(U.open)break;
  const la=(t,id,b='start')=>{window.ICEtab(t);setTimeout(()=>{const e=document.getElementById(id);if(e&&!e.hidden)e.scrollIntoView({behavior:'smooth',block:b})},800)};
  if(k==='quiz')la('explore','exQz','center');else if(k==='mois')la('recap','recap');else if(k==='sortie')la('today','neuS');else if(k==='retro')la('today','memS');else{window.ICEtab('today');scrollTo({top:0,behavior:'smooth'})}}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.va)va(String(e.data.va))});
const url=new URLSearchParams(location.search).get('va');if(url)history.replaceState(null,'',location.pathname);

/* la case des réglages */
U.rapBox=()=>cle&&U.mode!=='visite'?`<div class="bx"><h3>Notifications</h3><p>${lit().sub?`${actifs(lit()).length} activée${actifs(lit()).length>1?'s':''}, chacune à son heure.`:'Ton album du soir, ta série, les sorties : chacune à son heure.'}</p><button class="b3" type="button" id="rNo">${lit().sub?'Régler':'Choisir mes rappels'}</button></div>`:'';

U.data.then(d=>{D=d;if(url)setTimeout(()=>va(url),700);if(U.mode==='visite')return;
  fetch('data/push.json').then(r=>r.ok?r.json():null).then(async j=>{cle=j&&/^[\w-]{80,100}$/.test(j.k)?j.k:'';if(!cle)return;const s=lit();
    /* la fiche suit le carnet : dès qu'on quitte Bakus, et toutes les 20 secondes s'il y a du changement. Sans abonnement, pousse() ne fait rien */
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pousse()});addEventListener('pagehide',pousse);setInterval(()=>{if(!document.hidden)pousse()},20000);
    if(s.sub&&peut()){
      if(Notification.permission!=='granted')return;/* coupées dans le téléphone : on n'insiste pas */
      setTimeout(async()=>{try{const n=await abonne();if(n.e!==s.sub.e){const z=lit();z.sub=n;garde(z)}pousse()}catch(e){}},4000);
      return}
    /* proposé une seule fois, après la première écoute, quand rien d'autre n'est ouvert */
    if(!s.vu&&d.L.length&&!manque()&&Notification.permission==='default')setTimeout(()=>{if(!U.open&&(!U.tab||U.tab()==='today')&&!ls.get('uziBulle',null)&&scrollY<200)accueil()},5000)}).catch(()=>{})});
U.rappelTest={fiche:(d,s)=>{D=d;return fiche(s)}};
})();
