/* Bakus · partager son carnet : une image au format story, avec les préférés, les artistes et les chiffres. Rien n'est mis en ligne, et les avis écrits n'y sont jamais.
   Et, avec un compte, un lien vers une page à part (voir.html) que la personne ouvre et coupe quand elle veut. */
(()=>{
const U=UZI,{esc,fr,pd}=U,W=1080,H=1920,M=72,RED='#c8102e',CR='#f6f3ea',NO='#141313';
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const F=(s,w='900')=>`${w} ${s}px Archivo, Arial, sans-serif`;
const charge=s=>new Promise((ok,ko)=>{const i=new Image();i.dataset.ko=1;if(/^https?:/.test(s))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=ko;i.src=s});
/* une pochette qui traîne est remplacée par sa version typographique : l'image ne doit jamais rester bloquée */
const poch=(a,s)=>Promise.race([a.cover?charge(U.thumb(a.cover,s)):Promise.reject(),new Promise((_,k)=>setTimeout(k,9000))]).catch(()=>charge(U.gen(a)));
const minutes=a=>{if(a.minutes)return+a.minutes;const p=String(a.duration||'').split(':').map(Number);return p.length>1&&p.every(Number.isFinite)?Math.round(p.reduce((s,x)=>s*60+x,0)/60):0};
const PER={m:['Ce mois',n=>`${U.MO[n.getMonth()]} ${n.getFullYear()}`],y:['Cette année',n=>`${n.getFullYear()}`],a:['Tout',()=>'']};
const dedans=(L,p)=>{const n=new Date();return L.filter(a=>{const d=pd(a.date);return p==='a'||(d.getFullYear()===n.getFullYear()&&(p==='y'||d.getMonth()===n.getMonth()))})};
/* ce que le carnet a de plus parlant */
U.resume=L=>{
  const R=L.filter(a=>a.rating!=null),rec=(p,q)=>String(q.date).localeCompare(String(p.date)),c=new Map();
  L.forEach(a=>U.names(a.artist).forEach(n=>{const k=U.nq(n),e=c.get(k)||[n,0,0];e[1]++;e[2]+=+a.rating||0;c.set(k,e)}));
  return{n:L.length,min:L.reduce((s,a)=>s+minutes(a),0),moy:R.length?R.reduce((s,a)=>s+ +a.rating,0)/R.length:null,note:R.length>0,
    top:(R.length?[...R].sort((p,q)=>q.rating-p.rating||!!q.fav-!!p.fav||rec(p,q)):[...L].sort(rec)).slice(0,5),art:[...c.values()].sort((p,q)=>q[1]-p[1]||q[2]-p[2]).map(e=>e[0]).slice(0,6)}};
async function dessine(L,per){
  const S=U.resume(L),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),f=document.fonts;
  const [I]=await Promise.all([Promise.all(S.top.map(a=>poch(a,600))),f&&f.load('400 165px Bakus','Bakus').catch(()=>{}),f&&f.load('900 80px Archivo').catch(()=>{}),f&&f.load('700 40px Archivo').catch(()=>{})]);
  const coupe=(t,mw)=>{t=String(t);if(x.measureText(t).width<=mw)return t;while(t&&x.measureText(t+'…').width>mw)t=t.slice(0,-1);return t.trim()+'…'};
  const T=(t,X0,Y,s,w='900',mw=W,al='left',op=1)=>{x.font=F(s,w);x.textAlign=al;x.globalAlpha=op;x.fillText(coupe(t,mw),X0,Y);x.globalAlpha=1;x.textAlign='left'};
  x.fillStyle=RED;x.fillRect(0,0,W,H);x.fillStyle=CR;x.textBaseline='alphabetic';
  /* en-tête */
  x.font='400 165px Bakus, Archivo, Arial';x.fillText('Bakus',M-4,190);
  const nom=U.mode==='mien'?U.name():'',quand=PER[per][1](new Date());
  const tit=nom?`Carnet ${/^[aeiouyàâéèêëîïôûh]/i.test(nom)?'d\'':'de '}${nom}`:'Mon carnet';let zt=42;x.font=F(zt);while(x.measureText(tit).width>500&&zt>26)x.font=F(--zt);T(tit,W-M,quand?148:180,zt,'900',500,'right');if(quand)T(quand[0].toUpperCase()+quand.slice(1),W-M,196,38,'600',500,'right',.85);
  /* le grand chiffre */
  let s=372,lw;do{s-=12;x.font=F(s);try{x.letterSpacing=`${-s*.06}px`}catch(e){}lw=x.measureText(S.n).width}while(lw>W-2*M-390&&s>150);x.fillText(S.n,M-14,520);try{x.letterSpacing='0px'}catch(e){}
  const lx=M+lw+34,l=[S.n>1?'albums':'album',S.n>1?'écoutés':'écouté'];l.forEach((t,i)=>T(t,lx,340+i*62,60,'900',W-M-lx));
  const inf=[S.min>=120?`${Math.round(S.min/60)} h de musique`:S.min?`${S.min} min de musique`:'',S.moy!=null?`${fr(Math.round(S.moy*10)/10)}/10 en moyenne`:''].filter(Boolean);inf.forEach((t,i)=>T(t,lx,472+i*46-(inf.length>1?0:-20),36,'600',W-M-lx,'left',.9));
  /* les pochettes */
  const n=S.top.length,g=14,w0=W-2*M;let y=596;
  T(S.note?(n>1?'Mes préférés':'Mon préféré'):n>1?'Mes derniers albums':'Mon dernier album',M,y+34,46);y+=66;
  const put=(i,X0,Y,z)=>{x.drawImage(I[i],X0,Y,z,z);const a=S.top[i];if(a.rating==null)return;const r=z>400?54:z>280?42:34,t=fr(a.rating);x.fillStyle=CR;x.beginPath();x.arc(X0+z-r-12,Y+z-r-12,r,0,7);x.fill();x.fillStyle=NO;x.font=F(r*(t.length>2?.78:1.02));x.textAlign='center';x.fillText(t,X0+z-r-12,Y+z-12-r+r*(t.length>2?.28:.37));x.textAlign='left';x.fillStyle=CR};
  let hp;if(n>4){const B=(w0-g)/2,q=(B-g)/2;hp=B;put(0,M,y,B);for(let i=1;i<5;i++)put(i,M+B+g+((i-1)%2)*(q+g),y+(i>2?q+g:0),q)}
  else{hp=n===1?600:(w0-g*(n-1))/n;for(let i=0;i<n;i++)put(i,M+i*(hp+g),y,hp)}
  y+=hp+30;
  /* leurs noms */
  S.top.forEach((a,i)=>{const Y=y+i*78;x.globalAlpha=.35;x.fillRect(M,Y,w0,2);x.globalAlpha=1;T(String(i+1),M,Y+53,40);x.font=F(38);const t=coupe(a.title,560);x.fillText(t,M+58,Y+53);const tw=x.measureText(t).width;T(a.artist,M+58+tw+18,Y+53,32,'600',w0-58-tw-18,'left',.85)});
  y+=n*78+64;
  /* les artistes */
  if(S.art.length>1){T(S.art.length>2?'Mes artistes':'Mes deux artistes',M,y,46);y+=20;const z=52;let li='',o=[];x.font=F(z,'900');for(const a of S.art.slice(0,6)){const t=li?li+', '+a:a;if(x.measureText(t).width>w0&&li){o.push(li+',');li=a}else li=t}o.push(li);
    const mx=Math.max(1,Math.floor((1800-y)/60));if(o.length>mx){o.length=mx;o[mx-1]=o[mx-1].replace(/,$/,'')}o.forEach((t,i)=>T(t,M,y+50+i*60,z,'700',w0,'left',.92))}
  T('uzi-carnet-decoute.github.io',M,1868,32,'600',w0,'left',.8);
  return c}
/* ce que contient la page partagée. Rien d'autre ne sort du carnet */
U.pourLien=(L,o)=>{
  const f=(a,avis)=>({t:a.title,a:a.artist,...(a.year?{y:+a.year||a.year}:{}),...(a.cover?{c:a.cover}:{}),...(a.apple?{u:a.apple}:{}),d:a.date,...(a.rating!=null?{r:+a.rating}:{}),...(a.fav_track?{f:a.fav_track}:{}),...(minutes(a)?{m:minutes(a)}:{}),...((a.re||[]).length?{x:a.re.length+1}:{}),...(avis&&a.note?{n:a.note}:{})});
  const l=[...L].sort((p,q)=>String(q.date).localeCompare(String(p.date))),S=U.resume(L),fait=k=>({v:1,nom:o.nom||'',art:S.art,top:S.top.map(a=>l.indexOf(a)),l:l.map((a,i)=>f(a,o.avis&&i<k))});
  /* une page en ligne ne peut pas dépasser 1 Mo : au-delà, les avis les plus anciens n'y sont pas */
  let k=l.length,d=fait(k);while(k&&new TextEncoder().encode(JSON.stringify(d)).length>9e5){k=Math.floor(k*.7);d=fait(k)}return d};
const ADR=id=>location.origin+location.pathname.replace(/[^/]*$/,'')+'voir.html#'+id;
/* le lien n'est montré à tout le monde qu'une fois la base prête à le recevoir */
const OUVERT=false;U.lienOuvert=OUVERT||U.mode==='origine';
function bloc(el,v){
  const C=U.cloud;if(!C||!U.lienOuvert){el.hidden=true;return}
  let sur=0,err='';
  const d=()=>{const l=C.lien.get();
    el.innerHTML=`<h3>Un lien vers ton carnet</h3>${!C.on?`<p>Une page à toi, que tes amis ouvrent sans rien installer. Il faut un compte gratuit, pour qu'elle reste à jour toute seule.</p><button class="b3" type="button" data-l="compte">${C.off?'Me reconnecter':'Créer mon compte'}</button>`
    :`<p>${l?'Ton lien est actif. La page se met à jour quand tu notes un album.':'Une page que tes amis ouvrent sans compte et sans rien installer. Ils voient tes albums et tes notes, sans pouvoir y toucher. Ta pile reste cachée.'}</p>
    <label class="fl" for="lN">Le nom affiché</label><input id="lN" type="text" maxlength="24" value="${esc(l?l.nom:U.name())}" placeholder="Ton prénom, ton surnom, ou rien">
    <label class="ck"><input id="lA" type="checkbox"${l&&l.avis?' checked':''}><span>Montrer aussi mes avis écrits</span></label>
    ${l?`<button class="b1 w" type="button" data-l="envoie">Envoyer mon lien</button><div class="acts"><a class="b3" href="${esc(ADR(l.id))}" target="_blank" rel="noopener">Voir la page</a><button class="b3" type="button" data-l="copie">Copier</button><button class="b3" type="button" data-l="coupe">${sur?'Oui, couper le lien':'Couper le lien'}</button></div>`:'<button class="b1 w" type="button" data-l="cree">Créer mon lien</button>'}`}<p class="err" role="alert">${esc(err)}</p>`};
  const opt=()=>({nom:el.querySelector('#lN').value,avis:el.querySelector('#lA').checked});
  const fais=async(f,b)=>{if(b)b.disabled=true;err='';try{await f();sur=0;d();return 1}catch(e){err=e&&e.code==='NET'?'Pas de connexion. Réessaie dans un instant.':'Ça n\'a pas marché. Réessaie dans un instant.';d()}};
  el.onchange=e=>{if(!C.on||!C.lien.get())return;if(e.target.id==='lA'||e.target.id==='lN'){const o=opt();fais(()=>C.lien.mets(o)).then(k=>k&&U.toast('C\'est à jour',o.avis?'Tes avis écrits sont visibles sur ta page.':'Tes avis écrits restent cachés.'))}};
  el.onclick=async e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l,l=C.lien&&C.lien.get();
    if(k==='compte'){v.close();C.login(C.off?'in':'new')}
    if(k==='cree'){const o=opt();fais(()=>C.lien.mets(o),b)}
    if(k==='copie'){const ok=await U.copy(ADR(l.id));U.toast(ok?'Lien copié':'La copie est bloquée ici',ok?'Colle-le où tu veux.':'')}
    if(k==='envoie'){if(navigator.share){try{await navigator.share({title:'Mon carnet Bakus',url:ADR(l.id)})}catch(x){}}else if(await U.copy(ADR(l.id)))U.toast('Lien copié','Colle-le où tu veux.')}
    if(k==='coupe'){if(!sur){sur=1;d();return}if(await fais(()=>C.lien.coupe(),b))U.toast('Lien coupé','La page n\'existe plus.')}};
  d()}
U.carnet=async()=>{
  const L=(await U.data).L;if(!L.length)return U.toast('Ton carnet est vide','Écoute un premier album, puis reviens.');
  const P=Object.keys(PER).filter(p=>p==='a'||(dedans(L,p).length&&dedans(L,p).length<L.length));
  const v=U.sheet(`<div class="nt0 shr car">${X}<h2 class="hh">Partager<br>mon carnet</h2>${P.length>1?`<div class="mus" role="group" aria-label="Période">${P.map(p=>`<button type="button" data-per="${p}" aria-pressed="${p==='a'}">${PER[p][0]}</button>`).join('')}</div>`:''}<div class="cari" aria-live="polite"></div><button class="b1 w" id="sG" hidden>Partager l'image</button><p class="none">Tes avis écrits et ta pile n'apparaissent pas sur l'image. Tu peux aussi rester appuyé sur l'image pour l'enregistrer.</p><div class="bx lienb"></div></div>`,'paper');bloc(v.querySelector('.lienb'),v);
  const z=v.querySelector('.cari'),b=v.querySelector('#sG');let me=0;
  const va=async per=>{const m=++me;b.hidden=true;z.innerHTML='<p class="none">Je prépare ton image…</p>';let url,blob;
    try{const c=await dessine(dedans(L,per),per);if(m!==me)return;url=c.toDataURL('image/jpeg',.92);blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92))}catch(e){if(m===me)z.innerHTML='<p class="none">L\'image n\'a pas pu se créer. Réessaie avec du réseau.</p>';return}
    if(m!==me)return;z.innerHTML=`<img src="${url}" alt="Image à partager : le résumé de ton carnet">`;
    const f=new File([blob],'mon-carnet-bakus.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){b.hidden=false;b.onclick=()=>navigator.share({files:[f]}).catch(()=>{})}};
  v.addEventListener('click',e=>{const t=e.target.closest('[data-per]');if(!t)return;v.querySelectorAll('[data-per]').forEach(q=>q.setAttribute('aria-pressed',q===t));va(t.dataset.per)});
  va('a')};
/* le bouton, sous les chiffres de l'onglet Moi */
U.data.then(d=>{const u=document.getElementById('trL');if(!u||U.mode==='visite'||!d.L.length)return;const b=document.createElement('button');b.type='button';b.className='b1 w';b.id='trS';b.textContent='Partager mon carnet';b.onclick=U.carnet;u.after(b)});
})();
