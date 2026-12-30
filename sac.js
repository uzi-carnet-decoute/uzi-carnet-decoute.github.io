/* Bakus · le sac : ce que l'appli et la page de l'ami ont en commun.
   Sans compte, tout ce que contient un sac est écrit dans son lien. Avec un compte, il est rangé en ligne sous un nom court (s…) et le lien tient en une ligne. */
window.SAC=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=(x,n)=>typeof x==='string'||typeof x==='number'?String(x).replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n):'',MAX=8;
/* sur le sticker, l'invité s'efface : « Maybach (feat. …) » devient « Maybach » */
const court=(t,n=22)=>{const s=String(t).replace(/\s*(?:[([]\s*(?:feat|ft|avec|with)\b[^)\]]*[)\]]|\s(?:feat|ft)\.?\s.+$)/i,'').replace(/\s+[-–—]\s*(?:ep|single)?\s*$/i,'').trim()||String(t);return s.length>n?s.slice(0,n-1).trim()+'…':s};
const sticker=(l,x='')=>{const T=l.slice(0,3).map(t=>court(t)),m=Math.max(4,...T.map(t=>t.length));return T.length?`<span class="stk ${x}" role="img" aria-label="Je te recommande : ${esc(T.join(', '))}"><img src="sac/sticker.webp?v=1" alt="" data-ko="1"><b aria-hidden="true" style="--f:${Math.min(9.4,74/(m*.64)).toFixed(2)}">${T.map(t=>`<span>${esc(t)}</span>`).join('')}</b></span>`:''};
/* pochettes : [html d'une image]. La première est devant, comme dans un vrai sac qu'on ouvre */
/* les six sacs : f = le fond qui va avec, t = le texte sur ce fond, m = le mot écrit dessus, p = son adresse (chacun a sa carte dans les messages) */
const COUL={P:{n:'Pourpre',r:'#9e1649',f:'#ffd84d',t:'#141414',m:'#ffd84d',p:'s'},O:{n:'Pêche',r:'#ffa474',f:'#5d2a24',t:'#f6f3ea',m:'#9e1649',p:'so'},N:{n:'Noir',r:'#1b1a1a',f:'#ffa474',t:'#141414',m:'#ffd84d',p:'sn'},J:{n:'Jaune',r:'#ffd84d',f:'#9e1649',t:'#f6f3ea',m:'#9e1649',p:'sj'},C:{n:'Crème',r:'#fbf7ec',f:'#1d3a3a',t:'#f6f3ea',m:'#9e1649',p:'sc'},K:{n:'Kraft',r:'#c89a66',f:'#f6f3ea',t:'#141414',m:'#9e1649',p:'sk'}},cou=c=>Object.hasOwn(COUL,c)?c:'P';
const face=(n,c)=>`sac/${n}${c==='P'?'':'-'+c.toLowerCase()}.webp?v=1`;
const PL=[['33.5%',-40,4],['2.5%',-36.5,-5],['28%',-55.5,7],['7.5%',-54,-6]];
const sac=(o,P)=>{const n=o.nom||'',t=n?'pour '+n:'pour toi',mo=o.mot||'',L=o.l||[],R=L.slice(0,L.length>4?3:4),K=cou(o.c),Z=P.length===1?[['18%',-48,-3]]:PL;
  return`<div class="sacv" style="--mc:${COUL[K].m}"><img class="dos" src="${face('dos',K)}" alt="" data-ko="1"><div class="sacc">${P.slice(0,4).map((h,i)=>[h,i]).reverse().map(([h,i])=>`<button type="button" data-p="${i}" aria-label="${esc(L[i]?L[i].t+', '+L[i].a:'')}" style="--x:${Z[i][0]};--y:${Z[i][1]};--r:${Z[i][2]}deg">${h}</button>`).join('')}</div><img src="${face('devant',K)}" alt="" data-ko="1">
  <p class="sacm${mo?' mo':''}" style="--m:${mo?Math.max(3.7,Math.min(7.4,46/Math.sqrt(Math.max(12,mo.length)*1.15))).toFixed(2):5}"><span>${mo?esc(mo):'Des sons choisis<br>pour quelqu\'un.'}</span></p>
  <div class="sact"><img src="sac/ticket.webp?v=1" alt="" data-ko="1"><i></i><div><p style="--n:${Math.min(4.4,24.6/(t.length*.62)).toFixed(2)}">${esc(t)}</p>${R.map(a=>`<span><b>${esc(court(a.t,10).toUpperCase())}</b><b>x${a.s.length}</b></span>`).join('')}${L.length>4?`<span><b>+ ${L.length-3} ALBUMS</b></span>`:''}</div></div></div>`};
/* ---------- le lien ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode(...u.subarray(i,i+4096));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const deb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const flux=async(u,f)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
/* une pochette du magasin se retrouve avec le numéro de l'album : on ne l'écrit pas, le lien reste court */
const num=u=>(/\/(\d{6,})(?:\?|$)/.exec(u||'')||[])[1]||0;
async function ecrit(o){
  const d=[1,o.nom||'',o.de||'',o.mot||'',o.l.slice(0,MAX).map(a=>{const id=+num(a.u),c=a.c||'';return[a.t,a.a,+a.y||0,id,id&&/mzstatic\.com/.test(c)?'':c.replace(/^https:\/\//,'~'),a.s,a.m||'',+a.min||0]}),cou(o.c)];
  const u=new TextEncoder().encode(JSON.stringify(d));
  try{return'z'+b64(await flux(u,new CompressionStream('deflate-raw')))}catch(e){return'j'+b64(u)}
}
/* rien de ce qui vient du lien n'est cru sur parole : on ne garde que ce qu'on attend */
async function lit(h){
  const k=String(h||'')[0],c=String(h||'').slice(1);if(!/^[zj]$/.test(k)||!/^[\w-]{8,12000}$/.test(c))throw new Error('lien');
  let u=deb(c);if(k==='z'){if(!window.DecompressionStream)throw new Error('vieux');u=await flux(u,new DecompressionStream('deflate-raw'))}
  if(u.length>60000)throw new Error('lien');const d=JSON.parse(new TextDecoder().decode(u));if(!Array.isArray(d)||d[0]!==1||!Array.isArray(d[4]))throw new Error('lien');
  const l=d[4].slice(0,MAX).filter(Array.isArray).map(a=>{const id=/^\d{6,12}$/.test(a[3])?String(a[3]):'',c=S(a[4],400).replace(/^~/,'https://');
    return{t:S(a[0],200),a:S(a[1],200),y:+a[2]>1900&&+a[2]<2200?+a[2]:'',u:id?'https://music.apple.com/fr/album/'+id:'',c:/^https:\/\/[\w-]+\.(mzstatic\.com|dzcdn\.net)\/[^"'<>\s]+$/.test(c)||/^covers\/[\w/-]+\.\w+$/.test(c)?c:'',s:(Array.isArray(a[5])?a[5]:[]).map(x=>S(x,160)).filter(Boolean).slice(0,3),m:S(a[6],200),min:+a[7]>0&&+a[7]<2000?Math.round(+a[7]):0}}).filter(a=>a.t);
  if(!l.length)throw new Error('lien');return{nom:S(d[1],20),de:S(d[2],24),mot:S(d[3],90),c:cou(d[5]),l}
}
/* un lien, court ou long */
async function ouvre(h){
  if(!/^s[a-z0-9]{11,39}$/.test(h))return lit(h);
  const C=window.UZI_CLOUD||{key:'AIzaSyD62gWHr4oJ_yliDhiANEEWkg7jfh7YDfA',project:'uzi-carnet'};let r;
  try{r=await fetch(`https://firestore.googleapis.com/v1/projects/${C.project}/databases/(default)/documents/partages/${h}?key=${C.key}`)}catch(e){throw new Error('net')}
  if(r.status===404||r.status===403)throw new Error('parti');if(!r.ok)throw new Error('net');return lit((await r.json()).fields.s.stringValue)}
const lien=(h,c)=>/(^|\.)bakus\.app$/.test(location.hostname)?`https://bakus.app/${COUL[cou(c)].p}#`+h:location.origin+location.pathname.replace(/[^/]*$/,'')+'sac.html#'+h;
/* les pochettes et le lien exact de chaque son, demandés une seule fois à Apple */
async function complete(d,jsonp){
  const I=d.l.map(a=>num(a.u)).filter(Boolean);if(!I.length)return d;
  const r=await jsonp(`https://itunes.apple.com/lookup?entity=song&limit=200&country=fr&id=${I.join(',')}`),R=(r&&r.results)||[],nq=t=>court(t,300).toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu,'');
  d.l.forEach(a=>{const id=num(a.u),c=R.find(x=>String(x.collectionId)===String(id)&&x.artworkUrl100);if(!c)return;if(!a.c)a.c=c.artworkUrl100;
    a.x=a.s.map(s=>{const t=R.find(x=>x.wrapperType==='track'&&String(x.collectionId)===String(id)&&nq(x.trackName||'')===nq(s));return t&&/^https:\/\/music\.apple\.com\//.test(t.trackViewUrl||'')?t.trackViewUrl:''})});
  return d}
return{MAX,COUL,cou,face,esc,court,sticker,sac,ecrit,lit,ouvre,lien,complete,num};
})();
