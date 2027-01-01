/* UZI · sauvegarde en ligne (Firebase, sans bibliothèque).
   La clé est publique par nature : ce sont les règles de la base qui protègent chaque carnet.
   carnets/{uid} = {rev,n,s} ; si le carnet est long, la suite est dans carnets/{uid}/p/1, 2… */
(()=>{
const C=window.UZI_CLOUD||{key:'AIzaSyD62gWHr4oJ_yliDhiANEEWkg7jfh7YDfA',project:'uzi-carnet'},U=UZI,{ls,esc,nq}=U,CUT=280000;
/* ---------- arrivée d'un nouveau : on essaie d'abord, le compte vient après la première note ---------- */
UZI.start=()=>{
  if(ls.get('uziAlbums',null)){U.setMode('mien');return U.reload('Te revoilà','Ton carnet est là où tu l\'as laissé.','today')}
  const seul=U.cloud&&!U.cloud.on;
  const v=U.sheet(`<div class="wel gate"><p class="uzi">Bakus</p><h2 class="hh">Un album par jour.<br>Ta bulle.<br>Une trace.</h2><p>Bakus choisit ton album du jour et garde ce qu'il t'a fait. La musique, elle, s'ouvre dans ton appli : Apple Music, Spotify, Deezer ou YouTube Music.</p>${seul?'':U.cloud?'<p><b>Ton compte est prêt.</b></p>':''}${ls.get('uziSacIn',null)?'<p><b>Les albums du sac iront dans ta pile.</b></p>':''}
  <label class="fl" for="wN">Ton nom</label><input id="wN" type="text" maxlength="24" autocomplete="nickname" placeholder="Prénom ou surnom">
  <button class="b1 w" id="w1">Choisir mes premiers albums</button><button class="b2 w" id="w0">Commencer avec une pile vide</button>${seul?'<button class="lk ink" id="wC">J\'ai déjà un compte</button>':''}<button class="lk ink" id="wV">Visiter d'abord</button>
  <p class="none">Gratuit, sans pub${seul?', et sans compte pour essayer':''}.</p><button class="lk ink" type="button" data-infos>Confidentialité et mentions légales</button></div>`,'full welc');
  const q=s=>v.querySelector(s),go=p=>{if(!ls.set('uziAlbums',[])||!ls.set('uziQueue',p)){U.toast('Impossible d\'enregistrer ici','Quitte la navigation privée et réessaie.');return 'Quitte la navigation privée et réessaie.'}
    ls.set('uziName',q('#wN').value.trim());ls.del('qpick');U.setMode('mien');U.hit&&U.hit('carnet-ouvert');U.reload('Bienvenue','Tire ton premier album.','today')};
  q('#w1').onclick=()=>U.pick20(go);q('#w0').onclick=()=>go([]);q('#wV').onclick=()=>{U.setMode('visite');document.documentElement.classList.remove('seuil');v.close();setTimeout(()=>U.bulleAmp&&U.bulleAmp(),700)};
  if(q('#wC'))q('#wC').onclick=()=>{v.close();U.cloud.login('in',true)};
};
if(!C.key||!/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)){U.cloud=null;if(U.welcome)U.start();return}
const LISTS=['icePending','uziRe','uziQAdd','uziQDel','uziAlbums','uziQueue','uziVids','uziDos','uziVoix','uziPerso'],ONE=['uziName','qpick','uziWall','uziApp','uziLien','uziRang','uziTrajet','uziQuiz','uziSacs'],KEYS=[...LISTS,...ONE];
const set0=ls.set,del0=ls.del,DB=`projects/${C.project}/databases/(default)/documents`,FS='https://firestore.googleapis.com/v1/',ID='https://identitytoolkit.googleapis.com/v1/accounts:';
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
let me=ls.get('uziCloud',null),state=me?(me.off?'off':'wait'):'none',busy=null,again=false,timer,t0=Date.now(),last=0;
const keep=()=>me?set0('uziCloud',me):del0('uziCloud');
const tell=s=>{state=s;dispatchEvent(new Event('uzicloud'))};

/* ---------- réseau ---------- */
async function call(url,o={}){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);let r,j={};
  try{r=await fetch(url,{...o,signal:c.signal})}catch(e){throw Object.assign(new Error('NET'),{code:'NET'})}finally{clearTimeout(t)}
  try{j=await r.json()}catch(e){}
  if(!r.ok){const e=j.error||{};throw Object.assign(new Error(e.message||'HTTP'),{code:String(e.message||'').split(/[ :]/)[0],http:r.status,st:e.status||''})}
  return j;
}
/* mot de passe oublié : le mail part de contact@bakus.app par un petit script. En panne, ou trop lent ? Celui de Firebase prend le relais */
const OUBLI='https://script.google.com/macros/s/AKfycbwz_UJoeAUry_55xxghqJgu1r7xIlA3N-Eih5GTUZ39jlycByftbSQyc0gyiH4FcmB1/exec';
const oubli=async email=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
  try{const r=await fetch(OUBLI,{method:'POST',body:JSON.stringify({email}),signal:c.signal,credentials:'omit'});if((await r.json()).ok===true)return}catch(e){}finally{clearTimeout(t)}
  return auth('sendOobCode',{requestType:'PASSWORD_RESET',email})};
const auth=(m,b)=>call(ID+m+'?key='+C.key,{method:'POST',headers:{'Content-Type':'application/json',...(m==='sendOobCode'?{'X-Firebase-Locale':'fr'}:{})},body:JSON.stringify(b)});
async function token(){
  if(me.id&&me.exp>Date.now()+60000)return me.id;
  try{const u=me.uid,j=await call('https://securetoken.googleapis.com/v1/token?key='+C.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(me.ref)});
    if(!me||me.uid!==u)throw Object.assign(new Error('OUT'),{code:'OUT'});
    me.id=j.id_token;me.ref=j.refresh_token;me.exp=Date.now()+j.expires_in*1000;keep();return me.id}
  catch(e){if(/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(e.code)&&me){me.off=true;me.id='';keep();e.code='OFF'}throw e}
}
const fsGet=async p=>{try{return await call(FS+DB+'/'+p,{headers:{Authorization:'Bearer '+await token()},cache:'no-store'})}catch(e){if(e.http===404)return null;throw e}};
const commit=async w=>{const body=JSON.stringify({writes:w});return call(FS+DB+':commit',{method:'POST',keepalive:body.length<50000,headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'},body})};
const path=()=>'carnets/'+me.uid;
/* le numéro de la dernière version vue en ligne, lié à la copie locale (uziBase). S'ils correspondent encore, inutile de tout retélécharger */
const marque=(rev,ok)=>{if(ok&&rev&&me)set0('uziRev',{u:me.uid,r:rev,h:U.hash(JSON.stringify(ls.get('uziBase',null)))});else del0('uziRev')};
const connue=()=>{const v=ls.get('uziRev',null),b=ls.get('uziBase',null);return v&&b&&me&&v.u===me.uid&&v.h===U.hash(JSON.stringify(b))?{r:v.r,b}:null};
async function pull(){
  const c=connue();
  if(c){let h;try{h=await fsGet(path()+'?mask.fieldPaths=rev&mask.fieldPaths=n')}catch(e){if(e.http!==400)throw e;h={}}/* refusé : on lit tout, comme avant */
    if(!h)return{d:null,at:null,n:0};
    if(h.fields&&h.fields.rev&&h.fields.n&&h.fields.rev.stringValue===c.r)return{d:c.b,at:h.updateTime,n:+h.fields.n.integerValue,rev:c.r}}
  for(let k=0;k<3;k++){
    const h=await fsGet(path());if(!h)return{d:null,at:null,n:0};
    const f=h.fields,n=+f.n.integerValue,rev=f.rev.stringValue;let s=f.s.stringValue||'';
    const P=await Promise.all(Array.from({length:n},(_,i)=>fsGet(path()+'/p/'+(i+1))));
    if(P.every(p=>p&&p.fields.rev.stringValue===rev)){P.forEach(p=>s+=p.fields.s.stringValue);return{d:JSON.parse(s),at:h.updateTime,n,rev}}
  }
  throw new Error('LECTURE');
}
async function push(d,r){
  const s=JSON.stringify(d),part=[],rev=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  for(let i=0;i<s.length||!i;){let e=Math.min(s.length,i+CUT);const c=s.charCodeAt(e-1);if(e<s.length&&c>=0xD800&&c<0xDC00)e--;part.push(s.slice(i,e));i=e}
  const nm=x=>DB+'/'+path()+x,n=part.length-1;
  await commit([{update:{name:nm(''),fields:{rev:{stringValue:rev},n:{integerValue:String(n)},s:{stringValue:part[0]}}},currentDocument:r.at?{updateTime:r.at}:{exists:false}},
    ...part.slice(1).map((x,i)=>({update:{name:nm('/p/'+(i+1)),fields:{rev:{stringValue:rev},s:{stringValue:x}}}})),
    ...Array.from({length:Math.max(0,r.n-n)},(_,i)=>({delete:nm('/p/'+(n+1+i))}))]);
  return rev;
}

/* ---------- fusion à trois : dernière version commune, ici, en ligne ---------- */
const canon=v=>Array.isArray(v)?'['+v.map(canon)+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(v[k]))+'}':JSON.stringify(v===undefined?null:v);
const eq=(a,b)=>canon(a)===canon(b);
const kid=(k,x)=>k==='uziVids'?String(x.k):k==='uziVoix'?String(x.id):nq(x.title)+'|'+nq(x.artist)+(k==='uziRe'?'|'+x.date:'');
const mapOf=(k,l)=>new Map((l||[]).map(x=>[kid(k,x),x]));
function mergeItem(b,l,r){
  if(!r)return b&&eq(l,b)?null:l||null;       // retiré en ligne, sauf si modifié ici
  if(!l)return b&&eq(r,b)?null:r;             // retiré ici, sauf si modifié ailleurs
  const o={...r};for(const f of new Set([...Object.keys(l),...Object.keys(b||{})]))if(f!=='re'&&!eq(l[f],(b||{})[f])){if(l[f]===undefined)delete o[f];else o[f]=l[f]}
  /* les réécoutes : on garde celles des deux côtés, sauf celles retirées d'un côté */
  if(l.re||r.re){const B=((b&&b.re)||[]).map(canon),A=(l.re||[]).map(canon),Z=(r.re||[]).map(canon),s=new Set(),re=[...(r.re||[]),...(l.re||[])].filter(x=>{const c=canon(x);if(s.has(c)||(B.includes(c)&&!(A.includes(c)&&Z.includes(c))))return false;s.add(c);return true}).sort((p,q)=>String(p.date).localeCompare(String(q.date)));if(re.length)o.re=re;else delete o.re}
  return o;
}
function merge(B,L,R){
  const M={};
  for(const k of LISTS){
    if(L[k]==null&&R[k]==null){M[k]=null;continue}
    const b=mapOf(k,B[k]),l=mapOf(k,L[k]),r=mapOf(k,R[k]),o=[];
    for(const i of new Set([...r.keys(),...l.keys()])){const x=mergeItem(b.get(i),l.get(i),r.get(i));if(x)o.push(x)}
    M[k]=o;
  }
  for(const k of ONE)M[k]=L[k]==null||eq(L[k],B[k])?(R[k]==null?L[k]:R[k]):L[k];
  if(L.qpick&&R.qpick&&L.qpick.date!==R.qpick.date)M.qpick=L.qpick.date>R.qpick.date?L.qpick:R.qpick;
  return M;
}
const local=()=>{const o={};KEYS.forEach(k=>o[k]=ls.get(k,null));return o};
const setOf=d=>canon(KEYS.map(k=>Array.isArray(d[k])?d[k].map(canon).sort():d[k]==null?(LISTS.includes(k)?[]:null):d[k]));

async function round(){
  let changed=false;const uid=me.uid;
  for(let k=0;k<4;k++){
    const r=await pull();if(!me||me.uid!==uid)return false;
    const R=r.d||{},L=local(),B0=ls.get('uziBase',null);
    /* plus de copie en ligne alors qu'il y en avait une : le compte existe-t-il encore ? S'il a disparu, on s'arrête là et l'appareil garde tout */
    if(!r.d&&B0){me.exp=0;await token();if(!me||me.uid!==uid)return false}
    /* une copie absente en ligne, ou une liste illisible ici, ne veut pas dire « tout a été retiré » */
    const B=r.d?{...(B0||{})}:{};LISTS.forEach(q=>{if(L[q]==null)B[q]=null});/* une copie faite par une ancienne version ne connaît pas les vidéos vues : ce n'est pas un effacement */for(const q of['uziVids','uziDos','uziVoix','uziPerso'])if(R[q]==null)B[q]=null;const M=merge(B,L,R);
    if(setOf(M)!==setOf(L)){for(const q of KEYS)if(!eq(M[q],L[q])&&M[q]!=null&&!set0(q,M[q])&&!(U.vide(),set0(q,M[q]))){for(const z of KEYS)L[z]==null?del0(z):set0(z,L[z]);throw Object.assign(new Error('PLEIN'),{code:'PLEIN'})}changed=true}
    marque(r.rev,set0('uziBase',R));
    M.mode=R.mode||(U.mode==='visite'?null:U.mode);
    if(r.d&&setOf(M)===setOf(R)&&(M.mode||null)===(R.mode||null))return changed;
    if(!r.d&&!M.mode)return changed;
    try{const rev=await push(M,r);if(me&&me.uid===uid)marque(rev,set0('uziBase',M));return changed}
    catch(e){if(/ABORTED|ALREADY_EXISTS|FAILED_PRECONDITION/.test(e.st)||e.http===409)continue;throw e}
  }
  throw new Error('OCCUPE');
}
function sync(){
  if(!me||me.off)return Promise.resolve(false);
  if(busy){again=true;return busy}
  clearTimeout(timer);tell('wait');
  return busy=round().then(c=>{last=Date.now();if(me){me.at=last;keep();tell('ok');lienMaj().catch(()=>{})}return c},e=>{tell(!me?'none':e.code==='OFF'?'off':e.code==='PLEIN'?'full':e.code==='NET'?'net':'err');return false})
    .finally(()=>{busy=null;if(again){again=false;soon()}});
}
/* ---------- le lien de partage : une copie à part, faite seulement si la personne l'a demandé ----------
   uziLien = {id, avis, nom}. id vide : coupé. La pile n'y est jamais, les avis écrits seulement si la case est cochée */
const PT=DB+'/partages/';
async function lienMaj(force){
  const l=ls.get('uziLien',null);if(!me||me.off||!l||!l.id)return;
  const s=JSON.stringify(U.pourLien((await U.data).L,l)),h=l.id+U.hash(s);if(!force&&ls.get('uziLienH','')===h)return;
  await commit([{update:{name:PT+l.id,fields:{uid:{stringValue:me.uid},s:{stringValue:s},at:{timestampValue:new Date().toISOString()}}}}]);set0('uziLienH',h)}
const lien={
  get(){const l=ls.get('uziLien',null);return l&&l.id?l:null},
  async mets(o){const av=ls.get('uziLien',null)||{},l={id:av.id||[...crypto.getRandomValues(new Uint8Array(22))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join(''),avis:!!o.avis,nom:String(o.nom||'').trim().slice(0,24)};
    ls.set('uziLien',l);try{await lienMaj(true)}catch(e){if(!av.id)ls.set('uziLien',{...l,id:''});else ls.set('uziLien',av);throw e}return l},
  async coupe(){const l=lien.get();if(!l)return;await commit([{delete:PT+l.id}]);ls.set('uziLien',{...l,id:''});del0('uziLienH')}};
/* tout ce qui appartient à la personne quitte l'appareil */
function vider(){KEYS.forEach(del0);if(U.sauve)U.sauve.vide();['uziLienH','uziBase','uziRev','uziLast','uziBulle','uziMode','uziVu','uziNon','uziNeuf','uziCpt','uziDepart','uziVidQ','uziPod','uziPT','uziNeufs'].forEach(del0);
  try{Object.keys(localStorage).filter(k=>k.startsWith('uziDraft:')).forEach(k=>localStorage.removeItem(k))}catch(e){}}
const sale=()=>!eq(local(),pickB())&&setOf(local())!==setOf(pickB());
const soon=()=>{if(me&&!me.off){clearTimeout(timer);timer=setTimeout(auto,900)}};
/* une nouveauté vient d'un autre appareil : on recharge si ça ne dérange pas */
async function auto(){
  const s=Date.now();if(!await sync())return;
  let g=0;try{g=+sessionStorage.getItem('uziSy')||0}catch(e){}
  const f=document.activeElement,typing=f&&/INPUT|TEXTAREA/.test(f.tagName);
  if(!U.open&&!typing&&!ls.get('uziBulle',null)&&scrollY<200&&Date.now()-s<9000&&Date.now()-g>15000){try{sessionStorage.setItem('uziSy',Date.now())}catch(e){}U.reload('Carnet à jour','Retrouvé depuis ton autre appareil.',null)}
  else U.toast('Du nouveau sur ton autre appareil','Ça apparaîtra à la prochaine ouverture.');
}
ls.set=(k,v)=>{const r=set0(k,v);if(KEYS.includes(k))soon();return r};
ls.del=k=>{del0(k);if(KEYS.includes(k))soon()};
document.addEventListener('visibilitychange',()=>{if(!me)return;if(document.hidden){if(!eq(local(),pickB()))sync()}else if(Date.now()-last>30000)auto()});
const pickB=()=>{const b=ls.get('uziBase',null)||{},o={};KEYS.forEach(k=>o[k]=b[k]==null?null:b[k]);return o};
addEventListener('online',()=>me&&auto());

/* ---------- compte ---------- */
const SAY={EMAIL_EXISTS:'Un compte existe déjà avec cette adresse. Touche « J\'ai déjà un compte ».',INVALID_LOGIN_CREDENTIALS:'Adresse ou mot de passe incorrect.',INVALID_PASSWORD:'Adresse ou mot de passe incorrect.',EMAIL_NOT_FOUND:'Adresse ou mot de passe incorrect.',INVALID_EMAIL:'Cette adresse n\'a pas l\'air juste.',MISSING_EMAIL:'Écris ton adresse mail.',MISSING_PASSWORD:'Écris ton mot de passe.',WEAK_PASSWORD:'Mot de passe trop court : 8 caractères minimum.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Mot de passe trop simple.',TOO_MANY_ATTEMPTS_TRY_LATER:'Trop d\'essais. Attends quelques minutes.',USER_DISABLED:'Ce compte est bloqué.',NET:'Pas de connexion. Réessaie dans un instant.'};
const say=e=>SAY[e.code]||'Ça n\'a pas marché. Réessaie dans un instant.';
async function enter(kind,email,password){
  const j=await auth(kind==='new'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true}),was=ls.get('uziLast',null);
  if(was&&was!==j.localId){vider();U.setMode('visite')}
  if(was!==j.localId){del0('uziBase');del0('uziRev')}
  me={uid:j.localId,email:j.email,id:j.idToken,ref:j.refreshToken,exp:Date.now()+j.expiresIn*1000};keep();set0('uziLast',me.uid);
  if(busy)await busy;await sync();
  if(state!=='ok')throw Object.assign(new Error(state),{code:state==='net'?'NET':'SYNC'});
  const b=ls.get('uziBase',null)||{};if(b.mode)U.setMode(b.mode);return b.mode||null;
}
function login(first,gate){
  const v=U.sheet(`<form class="${gate?'wel gate':'nt0'}" novalidate>${gate?'<p class="uzi">Bakus</p>':X}<h2 class="hh">${first==='in'?'Retrouve<br>ton carnet.':gate?'Un album par jour.<br>Ta bulle.<br>Une trace.':'Ne perds<br>plus rien.'}</h2><p>Un compte gratuit, et ton carnet te suit sur tous tes appareils.</p>
  <label class="fl" for="cE">Ton adresse mail</label><input id="cE" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(me?me.email:'')}">
  <label class="fl" for="cP">Mot de passe</label><input id="cP" type="password" autocomplete="${first==='in'?'current-password':'new-password'}" ${first==='in'?'':'placeholder="8 caractères minimum"'}>
  ${first==='in'?'':'<label class="ck"><input id="cA" type="checkbox"><span>J\'ai 15 ans ou plus, ou l\'accord d\'un parent.</span></label>'}<p class="err" role="alert" id="cR"></p>
  <button class="b1 w" type="submit" data-k="${first==='in'?'in':'new'}">${first==='in'?'Me connecter':'Créer mon compte'}</button>
  <button class="lk ink" type="button" id="cS">${first==='in'?'Je n\'ai pas de compte':'J\'ai déjà un compte'}</button>${first==='in'?'<button class="lk ink" type="button" id="cF">Mot de passe oublié</button>':''}${gate?'<button class="lk ink" type="button" id="cV">Visiter d\'abord</button>':''}
  <p class="none">Ton adresse et ton carnet sont gardés chez Google (Firebase). Seuls toi et la personne qui gère Bakus pouvez y accéder.</p><button class="lk ink" type="button" data-infos>Confidentialité et mentions légales</button></form>`,gate?'full welc':'paper');
  const q=s=>v.querySelector(s),R=q('#cR'),go=q('[type=submit]');
  q('#cS').onclick=()=>{v.close();if(gate&&first==='in')return U.start();login(first==='in'?'new':'in',gate)};
  const V=q('#cV');if(V)V.onclick=()=>{U.setMode('visite');document.documentElement.classList.remove('seuil');v.close();setTimeout(()=>U.bulleAmp&&U.bulleAmp(),700)};
  const F=q('#cF');if(F)F.onclick=async()=>{const e=q('#cE').value.trim();if(!e){R.textContent=SAY.MISSING_EMAIL;return}F.disabled=true;R.textContent='Un instant.';try{await oubli(e);R.textContent='Si ce compte existe, un mail vient de partir. Regarde aussi les indésirables.'}catch(x){R.textContent=x.code==='EMAIL_NOT_FOUND'?'Si ce compte existe, un mail vient de partir. Regarde aussi les indésirables.':say(x)}F.disabled=false};
  q('form').onsubmit=async e=>{e.preventDefault();const m=q('#cE').value.trim(),p=q('#cP').value,k=go.dataset.k;R.textContent='';
    if(!m||!p){R.textContent=m?SAY.MISSING_PASSWORD:SAY.MISSING_EMAIL;return}if(k==='new'&&p.length<8){R.textContent=SAY.WEAK_PASSWORD;return}if(k==='new'&&!q('#cA').checked){R.textContent='Coche la case sur ton âge pour continuer.';return}
    if(me&&m.toLowerCase()!==String(me.email).toLowerCase()&&sale()&&!go.dataset.sur){go.dataset.sur=1;R.textContent=`Le carnet de ${me.email} a des changements pas encore sauvegardés sur cet appareil. Reconnecte-toi d'abord avec cette adresse, ou touche encore pour les effacer d'ici.`;return}
    const t=go.textContent;go.disabled=true;go.textContent='Un instant…';
    try{const md=await enter(k,m,p);if(k==='new'&&U.hit)U.hit('compte-cree');v.close();if(!md)return U.start();U.reload(k==='new'?'Ton carnet est à l\'abri':'Te revoilà',k==='new'?'Il se sauvegarde tout seul.':'Tout est revenu.','today')}
    catch(x){R.textContent=me&&x.code==='SYNC'?'Tu es connecté, mais ton carnet n\'a pas pu se sauvegarder. Réessaie dans un instant.':say(x);go.disabled=false;go.textContent=t}};
}
/* se déconnecter : tout part en ligne d'abord, puis le carnet quitte l'appareil. S'il reste le moindre changement non sauvegardé, on ne retire rien */
async function leave(){
  if(busy)await busy;if(!me.off){await sync();if(busy)await busy;if(state!=='ok')throw new Error('SYNC')}
  if(sale())throw new Error('RESTE');
  if(U.finRappels)await U.finRappels().catch(()=>{});
  me=null;clearTimeout(timer);keep();vider();
  U.reload('À bientôt','Ton carnet t\'attend dans ton compte.','today');
}
/* déconnecté depuis un autre onglet : celui-ci ne doit rien réécrire */
addEventListener('storage',e=>{if(e.key==='uziCloud'&&!e.newValue&&me){me=null;clearTimeout(timer);location.reload()}});
function wipe(){
  const v=U.sheet(`<form class="nt0" novalidate>${X}<h2 class="hh">Supprimer<br>ton compte</h2><p>Ton compte et la copie en ligne seront effacés pour de bon. Ce qui est sur cet appareil y reste.</p><input type="email" autocomplete="username" value="${esc(me.email)}" readonly hidden><label class="fl" for="dP">Ton mot de passe, pour confirmer</label><input id="dP" type="password" autocomplete="current-password"><p class="err" role="alert"></p><button class="b1 w" type="submit">Supprimer pour de bon</button></form>`,'paper');
  v.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=v.querySelector('[type=submit]'),R=v.querySelector('.err');b.disabled=true;R.textContent='';
    try{if(busy)await busy;const j=await auth('signInWithPassword',{email:me.email,password:v.querySelector('#dP').value,returnSecureToken:true});Object.assign(me,{id:j.idToken,ref:j.refreshToken,exp:Date.now()+j.expiresIn*1000});
      if(U.finRappels)await U.finRappels().catch(()=>{});const h=await fsGet(path());const pl=lien.get();if(pl)await commit([{delete:PT+pl.id}]);await sacsVide();if(h)await commit([{delete:DB+'/'+path()},...Array.from({length:+h.fields.n.integerValue},(_,i)=>({delete:DB+'/'+path()+'/p/'+(i+1)}))]);
      await auth('delete',{idToken:me.id});me=null;keep();del0('uziBase');del0('uziLast');del0('uziLien');del0('uziLienH');U.reload('Compte supprimé','Ton carnet reste sur cet appareil.',null)}
    catch(x){R.textContent=say(x);b.disabled=false}};
}
const ago=()=>{const m=Math.round((Date.now()-(me.at||0))/6e4);return m<2?'à l\'instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:'le '+new Date(me.at).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})};
function box(){
  if(!me)return `<div class="bx"><h3>Sauvegarde automatique</h3><p>Crée un compte gratuit : ton carnet est à l'abri et te suit sur tous tes appareils.</p><button class="b1" data-c="new">Créer mon compte</button> <button class="b3" data-c="in">Me connecter</button></div>`;
  const T={ok:['Tout est sauvegardé',`Dernière sauvegarde ${ago()}.`],wait:['Sauvegarde en cours…','Ça prend quelques secondes.'],net:['En attente de connexion','Tes changements partiront dès que tu auras du réseau.'],off:['Reconnecte-toi','Ta session a expiré. Tes changements restent sur cet appareil en attendant.'],full:['Plus de place ici','Le stockage de ce navigateur est plein.'],err:['La sauvegarde n\'est pas passée','Tes changements restent sur cet appareil. On réessaie à la prochaine ouverture.']}[state]||['',''];
  return `<div class="bx"><h3>${T[0]}</h3><p>${T[1]}<br>Compte : ${esc(me.email)}</p>${state==='off'?'<button class="b1" data-c="in">Me reconnecter</button> ':state==='ok'||state==='wait'?'':'<button class="b3" data-c="sync">Réessayer</button>'}<button class="b3" data-c="out">Me déconnecter</button><button class="b3" data-c="wipe">Supprimer mon compte</button></div>`;
}
/* branche le bloc dans les réglages et le tient à jour */
function mount(el,v){
  const d=()=>{if(!el.isConnected)return removeEventListener('uzicloud',d);el.innerHTML=box()};el.innerHTML=box();addEventListener('uzicloud',d);
  el.onclick=async e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;
    if(c==='new'||c==='in'){v.close();login(c)}if(c==='sync')sync();if(c==='wipe'){v.close();wipe()}
    if(c==='out'){if(!b.dataset.s){b.dataset.s=1;b.textContent=ls.get('uziBulle',null)?'Oui, et arrêter ma bulle en cours':'Oui, me déconnecter d\'ici';return}b.disabled=true;try{await leave()}catch(x){U.toast('Pas encore',me&&me.off?'Reconnecte-toi d\'abord : il reste des changements à sauvegarder.':'Il reste des changements à sauvegarder. Réessaie avec du réseau.');b.disabled=false}}};
}
/* la fiche des rappels de cet appareil : même forme qu'un lien, sous un nom impossible à deviner */
const rappel=(id,s)=>commit([s==null?{delete:PT+id}:{update:{name:PT+id,fields:{uid:{stringValue:me.uid},s:{stringValue:s},at:{timestampValue:new Date().toISOString()}}}}]);
/* sans compte : un passe anonyme, créé seulement quand on envoie un sac. Il ne sert qu'à ranger (et effacer) ses propres sacs */
async function anon(){
  let a=ls.get('uziAno',null);if(a&&a.id&&a.exp>Date.now()+60000)return a;
  if(a&&a.ref)try{const j=await call('https://securetoken.googleapis.com/v1/token?key='+C.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.ref)});a={uid:a.uid,id:j.id_token,ref:j.refresh_token,exp:Date.now()+j.expires_in*1000};set0('uziAno',a);return a}catch(e){if(e.code==='NET')throw e}
  const j=await auth('signUp',{returnSecureToken:true});a={uid:j.localId,id:j.idToken,ref:j.refreshToken,exp:Date.now()+j.expiresIn*1000};set0('uziAno',a);return a}
const pose=async(w,a)=>call(FS+DB+':commit',{method:'POST',headers:{Authorization:'Bearer '+(a?a.id:await token()),'Content-Type':'application/json'},body:JSON.stringify({writes:w})});
/* un sac envoyé, rangé en ligne sous un nom court : le lien tient en une ligne. Même sac, même lien */
async function sac(code,nom){
  const l=ls.get('uziSacs',[])||[],h=U.hash(code),d=l.find(x=>x.h===h);if(d)return d.id;const a=me&&!me.off?null:await anon();
  const nu=n=>'s'+[...crypto.getRandomValues(new Uint8Array(n))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join(''),met=id=>pose([{update:{name:PT+id,fields:{uid:{stringValue:a?a.uid:me.uid},s:{stringValue:code},at:{timestampValue:new Date().toISOString()}}}}],a);let id=nu(13);
  try{await met(id)}catch(e){if(e.http!==403&&e.http!==400)throw e;id=nu(21);await met(id)}
  ls.set('uziSacs',[...l,{id,h,nom:String(nom||'').slice(0,20),d:U.dkey(),...(a?{o:1}:{})}].slice(-60));return id}
/* efface les sacs envoyés. Ceux d'un passe anonyme s'effacent avec lui */
async function sacsVide(){
  const l=ls.get('uziSacs',[])||[],f=x=>({delete:PT+x.id}),A=l.filter(x=>x.o),B=l.filter(x=>!x.o);
  if(B.length&&me&&!me.off)await pose(B.map(f));if(A.length&&ls.get('uziAno',null))await anon().then(a=>pose(A.map(f),a)).catch(()=>{});del0('uziSacs');del0('uziAno')}
U.cloud={lien,rappel,sac,sacsVide,get fresh(){return state==='ok'},mount,login,sync,drop(){me=null;clearTimeout(timer);keep();del0('uziBase');del0('uziLast')},get on(){return !!me&&!me.off},get off(){return !!(me&&me.off)},get ko(){return !!me&&/^(err|full|off)$/.test(state)},_merge:merge};
if(me&&!me.off)U.data.then(auto);
/* le déménagement vers bakus.app, sur l'ancienne adresse seulement. DEM : 1, c'est pour bientôt ; 2, c'est fait ; 0, rien.
   Sans compte, on en crée un d'abord (le carnet ne suit pas tout seul) ; avec un compte, on passe à la nouvelle adresse */
const DEM=/github\.io$/.test(location.hostname)?(window.UZI_DEM??2):0,ND='https://bakus.app/';
if(DEM===2&&!me&&U.mode==='visite'&&!ls.get('uziAlbums',null)){location.replace(ND);return}
let D0=null;
U.demenage=()=>{const n=((D0||{}).L||[]).length,off=me&&me.off,ok=me&&!off,suit=n>1?`tes ${n} albums te suivront`:'ton carnet te suivra',qd=U.dkey()==='2026-12-28'?'Cet après-midi ou demain':'Très bientôt';
  const fin=ok?'<button class="b1 w" type="button" data-x>C\'est noté</button>':`<button class="b1 w" type="button" data-go>${off?'Me reconnecter':'Créer mon compte'}</button><button class="lk ink" type="button" data-x>Plus tard</button>`,cree=off?'Reconnecte-toi':'Crée ton compte, c\'est gratuit';
  const v=U.sheet(`<div class="nt0 dem">${X}`+(DEM===1?`<h2 class="hh">Bakus<br>déménage.</h2><p>${qd}, Bakus passe sur <b>bakus.app</b>. Le lien ne marche pas encore : un message ici te préviendra.</p><p>${ok?`Tu as déjà un compte, donc rien à faire : ${suit}.`:`D'ici là : ${cree.replace(/^./,c=>c.toLowerCase())}, et ${suit}. Ne supprime pas l'icône de Bakus avant.`}</p>${fin}`
    :ok?`<h2 class="hh">Bakus a<br>déménagé.</h2><p>Il est maintenant sur <b>bakus.app</b>, et ton carnet aussi.</p><ol class="dmo"><li>Ouvre <b>bakus.app</b> dans ${/Android/.test(navigator.userAgent)?'Chrome':'Safari'} et touche « J'ai déjà un compte ».</li><li>Ajoute-le à ton écran d'accueil et réactive tes rappels.</li><li>Tu vois tous tes albums ? Supprime l'ancienne icône.</li></ol><a class="b1 w" href="${ND}" target="_blank" rel="noopener">Ouvrir bakus.app</a><button class="lk ink" type="button" data-x>Plus tard</button>`
    :`<h2 class="hh">Bakus<br>déménage.</h2><p>La nouvelle adresse, c'est <b>bakus.app</b>. ${off?'Reconnecte-toi d\'abord':'Crée d\'abord ton compte, c\'est gratuit'} : ${suit}.</p><p>Ensuite, on te montre comment passer sur la nouvelle adresse. Ne supprime pas l'icône de Bakus avant.</p>${fin}`)+'</div>','paper');
  const g=v.querySelector('[data-go]');if(g)g.onclick=()=>{v.close();login(off?'in':'new')}};
/* une fois par jour au plus ; avec un compte, l'annonce « bientôt » ne passe qu'une fois */
if(DEM&&U.mode!=='visite')U.data.then(d=>{D0=d;const ok=me&&!me.off,k=DEM+'b'+(ok?'c':'')+(ok&&DEM===1?'':U.dkey());if(ls.get('uziDem','')===k)return;
  setTimeout(()=>{if(U.open||(U.tab&&U.tab()!=='today')||ls.get('uziBulle',null))return;ls.set('uziDem',k);U.demenage()},1500)});
/* compte tout juste créé ou retrouvé sur l'ancienne adresse : on montre la suite, une fois l'écran libre et le carnet sauvegardé */
if(DEM===2&&!(me&&!me.off)){const vu=()=>{if(!U.cloud.on||state!=='ok')return;removeEventListener('uzicloud',vu);let n=0;const t=setInterval(()=>{if(++n>40)return clearInterval(t);if(U.open||ls.get('uziBulle',null))return;clearInterval(t);ls.set('uziDem',DEM+'bc'+U.dkey());U.demenage()},1500)};addEventListener('uzicloud',vu)}
/* pas encore de compte : on le propose après la première note, puis de loin en loin. Jamais deux fois au même palier */
U.data.then(({L})=>{if(DEM||me||U.mode!=='mien')return;const p=[1,5,15,40,100].filter(x=>x<=L.length).pop()||0;if(p<=ls.get('uziCpt',0))return;
  setTimeout(()=>{if(U.open||me||(U.tab&&U.tab()!=='today')||ls.get('uziBulle',null))return;ls.set('uziCpt',p);
    const v=U.sheet(`<div class="nt0">${X}<h2 class="hh">Garde ça<br>pour de bon.</h2><p>Avec un compte gratuit, ${L.length>1?`tes ${L.length} albums sont vraiment sauvegardés`:'ton premier album est vraiment sauvegardé'}. Tu retrouves ton carnet sur tous tes appareils, même si tu changes de téléphone.</p><button class="b1 w" type="button" data-go>Créer mon compte</button><button class="lk ink" type="button" data-x>Plus tard</button></div>`,'paper');
    v.querySelector('[data-go]').onclick=()=>{v.close();login('new')}},2600)});
/* tant qu'il n'y a pas de compte, une ligne le propose sur l'accueil et dans Moi */
U.data.then(({L})=>{
  const poseB=()=>{document.querySelectorAll('.perd').forEach(x=>x.remove());if(U.mode==='visite')return;const off=!!(me&&me.off),n=L.length;const ici=DEM===2&&me&&!off;if(!off&&!ici&&(me||U.mode!=='mien'||!n&&!DEM))return;
    [['timeS','beforebegin',''],['trL','afterend',' dedans']].forEach(([id,ou,c])=>{const el=document.getElementById(id);if(!el)return;const b=document.createElement('section');b.className='perd'+c;
      b.innerHTML=`<div><b>${off?'Reconnecte-toi pour sauvegarder tes albums.':ici?'Bakus est maintenant sur bakus.app.':DEM?'Bakus déménage. Crée ton compte pour garder ton carnet.':n>1?`Sauvegarde tes ${n} albums pour de bon.`:'Sauvegarde ton album pour de bon.'}</b><button type="button" class="b1" data-pc>${off?'Me reconnecter':ici?'Y aller':'Créer un compte'}</button></div>`;
      b.querySelector('[data-pc]').onclick=()=>ici?U.demenage():login(off?'in':'new');el.insertAdjacentElement(ou,b)})};
  poseB();addEventListener('uzicloud',poseB)});
if(U.welcome){if(me&&!U.cloud.on)login('in',true);else U.start()}
})();
