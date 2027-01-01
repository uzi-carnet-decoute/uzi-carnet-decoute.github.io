/* Bakus : le robot des rappels. Toutes les dix minutes environ, il lit les fiches des appareils qui ont activé les notifications et envoie celles qui sont dues.
   Secret FIREBASE_CLE : la clé du compte de service Firebase (le fichier JSON entier). Elle n'est jamais écrite ni affichée, pas plus que les fiches : ce journal est public.
   La clé d'envoi (VAPID) est calculée à partir de ce secret ; sa moitié publique va dans data/push.json, lue par le site. */
import crypto from 'node:crypto';
import fs from 'node:fs';
/* RET : au-delà, trop tard pour prévenir. Le robot est réveillé de l'extérieur toutes les dix minutes ; si ce réveil manque, GitHub ne passe que toutes les quelques heures : là, on reste plus longtemps (FILS) pour attraper les rappels de l'heure qui vient */
const RET=150,FIL=11,FILS=50,PREF='rappe',HOTES=/^(?:web\.push\.apple\.com|[\w-]+\.push\.apple\.com|fcm\.googleapis\.com|[\w.-]+\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/;
const b64=b=>Buffer.from(b).toString('base64url'),dodo=ms=>new Promise(k=>setTimeout(k,ms)),txt=(x,n=90)=>String(x??'').replace(/[\u0000-\u001f]/g,' ').slice(0,n);

/* ---------- ce qui est dû, et la phrase ---------- */
export function ici(t,tz){let p;try{p=new Intl.DateTimeFormat('en-CA',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(t)}catch(e){return ici(t,'Europe/Paris')}
  const g=k=>p.find(x=>x.type===k).value;return{d:`${g('year')}-${g('month')}-${g('day')}`,m:+g('hour')*60+ +g('minute')}}
const plur=(n,s)=>`${n} ${s}${n>1?'s':''}`,note=n=>String(n).replace('.',',');
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
export function phrase(k,o,d,t,sorties){
  const libre=o.f!==d;
  if(k==='soir'){if(!libre)return null;const b=o.b;
    if(b&&b.t&&b.d===d){const e=(+b.acc||0)+(b.go?t-b.go:0),r=Math.round((+b.m||0)-e/6e4);return b.m&&r<=0?['Alors, ce disque ?',`Tu as fini ${txt(b.t)} ? Note-le tant que c'est frais.`]:['Tu étais en plein dedans',b.m?`${txt(b.t)} : il te reste ${plur(r,'minute')}. Tu y retournes ?`:`${txt(b.t)} t'attend toujours. Tu y retournes ?`]}
    if(o.t&&o.t.d===d)return['Ta bulle t\'attend',`${txt(o.t.t)}, ${txt(o.t.a)}.${o.t.m?` ${o.t.m} minutes rien que pour toi.`:''}`];
    return o.p>0?['Quel album ce soir ?',`Tu n'as pas encore tiré le tien. ${o.p>1?`${o.p} disques attendent`:'Un disque attend'} dans ta pile.`]:['Ta pile est vide','Ajoute deux ou trois albums, et ce soir Bakus choisit pour toi.']}
  if(k==='serie'){const s=o.s;if(!libre||!s||s.d!==d||!(s.n>1))return null;return['Ta série est en danger',`${s.n} jours d'affilée. Un album avant minuit, et elle continue.`]}
  if(k==='quiz')return o.q&&o.q.ok&&o.q.d!==d?['Trois pochettes, zéro indice','Ton quiz du jour est prêt. Tu les reconnais toutes ?']:null;
  if(k==='retro'){const r=o.r&&o.r[d];return r?[txt(r.q,30),`${txt(r.t)}. Tu lui avais mis ${note(r.n)}. Toujours pareil ?`]:null}
  if(k==='mois'){if(d.slice(8)!=='01')return null;const[y,m]=d.split('-').map(Number),pm=m===1?12:m-1,q=`${m===1?y-1:y}-${String(pm).padStart(2,'0')}`,n=(o.m||{})[q]||0;return n?[`Ton mois ${/^[ao]/.test(MOIS[pm-1])?'d\'':'de '}${MOIS[pm-1]} est prêt`,`${plur(n,'écoute')}. Ton affiche et tes chiffres t'attendent.`]:null}
  if(k==='sortie'){const S=new Set(o.a||[]),l=(sorties||[]).filter(x=>x.d===d&&S.has(x.i));if(!l.length)return null;
    if(l.length===1)return[`${txt(l[0].a)} vient de sortir un ${l[0].ep?'EP':'album'}`,`${txt(l[0].t)}. Tu l'écoutes aujourd'hui ?`];
    return[`${l.length} sorties chez tes artistes`,l.slice(0,3).map(x=>`${txt(x.t,40)} (${txt(x.a,30)})`).join(', ')+(l.length>3?` et ${plur(l.length-3,'autre')}.`:'.')]}
  return null}
/* dans combien de minutes ? 0 ou moins : c'est dû. On rattrape un retard du robot, jamais une heure passée avant d'avoir été choisie, ni un rappel du soir après minuit */
export function attente(k,o,t,envoye){const h=(o.h||{})[k];if(!/^\d\d:\d\d$/.test(h||''))return null;const n=ici(t,o.tz),v=+h.slice(0,2)*60+ +h.slice(3),e=v-n.m;
  if(envoye===n.d+' '+h||e<-RET)return null;if(e<=0&&t+e*6e4<((o.c||{})[k]||0)-6e4)return null;return{e,d:n.d,h}}

/* ---------- Firestore ---------- */
let SA,jeton='',fin=0;
async function acces(){if(jeton&&Date.now()<fin)return jeton;const n=Math.floor(Date.now()/1000),p=b64(JSON.stringify({alg:'RS256',typ:'JWT'}))+'.'+b64(JSON.stringify({iss:SA.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:n,exp:n+3600}));
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion='+p+'.'+b64(crypto.sign('RSA-SHA256',Buffer.from(p),SA.private_key))});
  if(!r.ok)throw new Error('Google refuse la clé ('+r.status+')');const j=await r.json();jeton=j.access_token;fin=Date.now()+(j.expires_in-120)*1000;return jeton}
const base=()=>`projects/${SA.project_id}/databases/(default)/documents`;
async function fs0(chemin,o={}){const r=await fetch('https://firestore.googleapis.com/v1/'+chemin,{...o,headers:{Authorization:'Bearer '+await acces(),'Content-Type':'application/json'}});if(r.status===404)return null;if(!r.ok)throw new Error('Firestore répond '+r.status);return r.json()}
const lire=async p=>{const d=await fs0(base()+'/'+p);try{return d?JSON.parse(d.fields.s.stringValue):null}catch(e){return null}};
const ecrire=(p,o)=>fs0(base()+'/'+p,{method:'PATCH',body:JSON.stringify({fields:{s:{stringValue:JSON.stringify(o)}}})});
/* un gros objet, coupé en morceaux (un document tient 1 Mo). Tout part d'un coup : jamais une moitié d'ancien et une moitié de neuf */
const BOUT=300000;
async function lireGros(p){const d=await fs0(base()+'/'+p);if(!d)return null;const n=+((d.fields.n||{}).integerValue||0);let s=d.fields.s.stringValue;
  for(let i=1;i<=n;i++){const x=await fs0(base()+'/'+p+'-'+i);if(!x)return null;s+=x.fields.s.stringValue}try{return JSON.parse(s)}catch(e){return null}}
async function ecrireGros(p,o){const s=JSON.stringify(o).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')),P=[];for(let i=0;i<s.length||!i;i+=BOUT)P.push(s.slice(i,i+BOUT));
  const w=(nom,f)=>({update:{name:base()+'/'+nom,fields:f}});
  await fs0(base()+':commit',{method:'POST',body:JSON.stringify({writes:[w(p,{s:{stringValue:P[0]},n:{integerValue:String(P.length-1)}}),...P.slice(1).map((x,i)=>w(p+'-'+(i+1),{s:{stringValue:x}}))]})})}
const cherche=async where=>((await fs0(base()+':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:{from:[{collectionId:'partages'}],select:{fields:[{fieldPath:'s'}]},where}})}))||[])
  .filter(x=>x.document).map(x=>{const id=x.document.name.split('/').pop();if(!id.startsWith(PREF))return null;try{return[id,JSON.parse(x.document.fields.s.stringValue)]}catch(e){return null}}).filter(x=>x&&bonne(x[1]));
/* toutes les fiches : une lecture par appareil, donc une fois par jour seulement */
const toutes=()=>{const f=(op,x)=>({fieldFilter:{field:{fieldPath:'__name__'},op,value:{referenceValue:base()+'/partages/'+x}}});return cherche({compositeFilter:{op:'AND',filters:[f('GREATER_THAN_OR_EQUAL',PREF),f('LESS_THAN',PREF+'~')]}})};
/* seulement celles déposées depuis la dernière visite */
const neuves=t=>cherche({fieldFilter:{field:{fieldPath:'at'},op:'GREATER_THAN',value:{timestampValue:new Date(t).toISOString()}}});
const bonne=o=>{try{return !!o&&o.v===1&&!!o.sub&&HOTES.test(new URL(o.sub.e).hostname)&&new URL(o.sub.e).protocol==='https:'}catch(e){return false}};

/* ---------- les sorties du jour, demandées une fois par jour à Apple ---------- */
async function sortiesDuJour(F){
  const j=ici(Date.now(),'Europe/Paris');let c=await lire('prive/sorties')||{};const ids=[...new Set(F.filter(([,o])=>(o.h||{}).sortie).flatMap(([,o])=>(Array.isArray(o.a)?o.a:[]).filter(Number.isInteger).slice(0,200)).concat(c.j===ici(Date.now(),'Europe/Paris').d&&Array.isArray(c.f)?c.f:[]))].slice(0,4000);
  const deja=c.j===j.d?new Set(c.ids||[]):new Set(),reste=ids.filter(i=>!deja.has(i));if(!ids.length||!reste.length||(j.m<300&&c.j!==j.d))return c.l||[];
  const l=c.j===j.d?c.l||[]:[],ok=new Set(deja);
  for(let i=0;i<reste.length;i+=25){const lot=reste.slice(i,i+25);
    try{const r=await fetch(`https://itunes.apple.com/lookup?country=fr&entity=album&limit=5&sort=recent&id=${lot.join(',')}`,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw 0;
      for(const x of(await r.json()).results||[]){if(x.wrapperType!=='collection'||String(x.releaseDate).slice(0,10)!==j.d||/ - Single$/i.test(x.collectionName)||x.trackCount<3)continue;
        const t=x.collectionName.replace(/ - EP$/,'');if(!l.some(y=>y.i===x.artistId&&y.t.toLowerCase()===t.toLowerCase()))l.push({i:x.artistId,d:j.d,t:txt(t),a:txt(x.artistName),ep:/ - EP$/.test(x.collectionName)||x.trackCount<7?1:0})}
      lot.forEach(k=>ok.add(k))}catch(e){console.log('Apple ne répond pas pour un lot, on réessaiera.');break}
    await dodo(3200)}
  await ecrire('prive/sorties',{j:j.d,ids:[...ok],l,f:ids.filter(i=>!ok.has(i))});return l}

/* ---------- le travail ---------- */
async function main(){
  const brut=(process.env.FIREBASE_CLE||'').trim();if(!brut){console.log('Pas encore de clé : rien à faire.');return}
  try{SA=JSON.parse(brut);if(!SA.private_key||!SA.client_email||!SA.project_id)throw 0}catch(e){console.log('::warning::Le secret FIREBASE_CLE n\'est pas le fichier attendu : il faut coller tout le contenu du fichier JSON.');return}
  const ec=crypto.createECDH('prime256v1'),priv=Buffer.from(crypto.hkdfSync('sha256',SA.private_key,'bakus','vapid-1',32));ec.setPrivateKey(priv);const pub=b64(ec.getPublicKey());
  await acces();
  let av='';try{av=JSON.parse(fs.readFileSync('data/push.json','utf8')).k}catch(e){}
  if(av!==pub){fs.writeFileSync('data/push.json',JSON.stringify({k:pub})+'\n');console.log('Clé publique écrite.')}
  const wp=(await import('web-push')).default;wp.setVapidDetails('https://bakus.app/',pub,b64(priv));
  /* le sommaire : pour chaque appareil, ses heures, rien d'autre. On relit tout une fois par jour, puis seulement ce qui a bougé ; la fiche entière n'est lue qu'au moment d'écrire */
  const t0=Date.now(),auj=ici(t0,'Europe/Paris');let X=await lireGros('prive/sommaire'),F;
  const plein=!X||!X.f||!X.t||(X.j!==auj.d&&auj.m>=300);
  if(plein){F=await toutes();X={j:auj.m>=300?auj.d:(X&&X.j)||'',f:{}}}
  else{try{F=await neuves(X.t-15*6e4)}catch(e){console.log('Recherche par date refusée, on relit tout.');F=await toutes();X.f={}}}
  for(const[id,o]of F)X.f[id]={tz:o.tz,h:o.h||{},c:o.c||{}};X.t=t0;
  const ids=Object.keys(X.f);console.log(`${ids.length} appareil(s) inscrit(s), ${F.length} fiche(s) lue(s).`);
  await ecrireGros('prive/sommaire',X);
  if(!ids.length)return;
  let S=[];try{S=await sortiesDuJour(F)}catch(e){console.log('Sorties indisponibles.')}
  const V=await lireGros('prive/envois')||{},der=await lire('prive/robot')||{},fil=Date.now()-(der.t||0)>30*6e4?FILS:FIL;await ecrire('prive/robot',{t:Date.now()});let n=0,rate=0;for(const k in V)if(!X.f[k])delete V[k];
  /* la fiche est relue juste avant : album écouté, heure déplacée, rappels coupés entre-temps */
  const envoi=async(id,k)=>{const o=await lire('partages/'+id);if(!o){delete X.f[id];delete V[id];return}if(!bonne(o))return;
    const a=attente(k,o,Date.now(),(V[id]||{})[k]);if(!a||a.e>0)return;const m=phrase(k,o,a.d,Date.now(),S);(V[id]=V[id]||{})[k]=a.d+' '+a.h;if(!m)return;
    try{await wp.sendNotification({endpoint:o.sub.e,keys:{p256dh:o.sub.p,auth:o.sub.a}},JSON.stringify({k,t:m[0],b:m[1]}),{TTL:k==='serie'?5400:14400,urgency:'high',timeout:15000});n++}
    catch(e){if(e.statusCode===404||e.statusCode===410){await fs0(base()+'/partages/'+id,{method:'DELETE'}).catch(()=>{});delete V[id];delete X.f[id]}else{rate++;if(V[id])delete V[id][k];/* la prochaine visite réessaie */console.log('Envoi refusé : '+(e.statusCode||'réseau'))}}};
  /* vingt à la fois ; un appareil en panne n'arrête pas les autres */
  const vague=async l=>{let i=0;await Promise.all(Array.from({length:Math.min(20,l.length)},async()=>{while(i<l.length){const[id,k]=l[i++];try{await envoi(id,k)}catch(e){rate++;console.log('Fiche illisible, on réessaiera.')}}}));if(l.length)await ecrireGros('prive/envois',V)};
  /* ce qui est dû, puis ce qui le sera d'ici la prochaine visite : on attend la bonne minute */
  const du=[],suite=new Map();for(const id of ids)for(const k of Object.keys(X.f[id].h)){const a=attente(k,X.f[id],Date.now(),(V[id]||{})[k]);if(!a)continue;if(a.e<=0)du.push([id,k]);else if(a.e<=fil){const t=(Math.floor(Date.now()/6e4)+a.e)*6e4;(suite.get(t)||suite.set(t,[]).get(t)).push([id,k])}}
  await vague(du);
  for(const[t,l]of[...suite].sort((x,y)=>x[0]-y[0])){const w=t-Date.now()+1500;if(w>0)await dodo(w);await vague(l)}
  await ecrire('prive/robot',{t:Date.now()});console.log(`${n} envoi(s), ${rate} refus.`)}
if(process.argv[1]&&process.argv[1].endsWith('rappels.mjs'))main().catch(e=>{console.log('::warning::Arrêt : '+String(e.message||e).slice(0,120))});
