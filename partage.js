/* Bakus · partager un album (cinq images au choix) ou son carnet : une image au format story, avec les préférés, les artistes et les chiffres. Rien n'est mis en ligne, et les avis écrits n'y sont jamais.
   Et, avec un compte, un lien vers une page à part (voir.html) que la personne ouvre et coupe quand elle veut. */
(()=>{
const U=UZI,{esc,fr,pd}=U,W=1080,H=1920,M=72,RED='#9e1649',CR='#f6f3ea',NO='#141313';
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
    top:(R.length?U.rang(R):[...L].sort(rec)).slice(0,5),art:[...c.values()].sort((p,q)=>q[1]-p[1]||q[2]-p[2]).map(e=>e[0]).slice(0,6)}};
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
/* ---------- partager un album : cinq images au choix. Le post entier a les coins arrondis (transparents), la pochette reste carrée ---------- */
/* le contour : la courbe part plus tôt et s'adoucit, comme les icônes d'iPhone */
const contour=(x,w=W,h=H,r=138)=>{const k=r*.36;x.beginPath();x.moveTo(r,0);x.lineTo(w-r,0);x.bezierCurveTo(w-k,0,w,k,w,r);x.lineTo(w,h-r);x.bezierCurveTo(w,h-k,w-k,h,w-r,h);x.lineTo(r,h);x.bezierCurveTo(k,h,0,h-k,0,h-r);x.lineTo(0,r);x.bezierCurveTo(0,k,k,0,r,0);x.closePath()};
U.contour=contour;
U.coins=x=>{x.save();x.globalAlpha=1;x.shadowColor='transparent';x.globalCompositeOperation='destination-in';contour(x);x.fillStyle='#000';x.fill();x.restore()};
/* la couleur la plus vive de la pochette ; une pochette grise prend celle de Bakus */
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const a=Math.max(r,g,b),i=Math.min(r,g,b),d=a-i,l=(a+i)/2;if(!d)return[0,0,l];return[(a===r?(g-b)/d+6:a===g?(b-r)/d+2:(r-g)/d+4)%6*60,d/(1-Math.abs(2*l-1)),l]};
const clair=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12,v=l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(0)+.7152*f(8)+.0722*f(4)};
function vive(im){
  let B=null;try{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');g.drawImage(im,0,0,48,48);const d=g.getImageData(0,0,48,48).data,z=Array.from({length:18},()=>[0,0,0,0,0]);
    for(let i=0;i<d.length;i+=4){const [h,s,l]=hsl(d[i],d[i+1],d[i+2]),c0=s*(1-Math.abs(2*l-1));if(c0<.22)continue;const b=z[Math.floor((h+10)%360/20)],w=c0*c0;b[0]+=w;b[1]+=(((h+10)%360)-10)*w;b[2]+=s*w;b[3]+=l*w;b[4]++}
    B=z.filter(b=>b[4]>46).sort((p,q)=>q[0]-p[0])[0]}catch(e){}
  const [h,s,l]=B?[(B[1]/B[0]+360)%360,Math.min(.96,B[2]/B[0]+(B[2]/B[0]>.5?.16:0)),Math.max(.46,Math.min(.64,B[3]/B[0]+.06))]:[337,.75,.35];let f=l;while(clair(h,s,f)>.2)f-=.02;
  const t=(x,q=1)=>`hsl(${h.toFixed(0)},${(s*q*100).toFixed(0)}%,${(x*100).toFixed(0)}%)`,o=clair(h,s,l);return{c:t(l),ink:o>.2?NO:CR,f:o>.4?NO:t(f,.86),d1:t(.33,.5),d2:t(.13,.6)}}
const STY=[['carte','Carte'],['pochette','Pochette'],['note','Note'],['avis','Avis'],['vinyle','Vinyle']];
async function matiere(a){const f=document.fonts,l=(q,t)=>f?f.load(q,t).catch(()=>{}):0;
  const [p,im]=await Promise.all([U.palette(a),poch(a,1000),l('400 150px Bakus','Bakus'),l('900 80px Archivo'),l('600 40px Archivo'),l('400 50px "Shadows Into Light Two"')]);return{p,im,v:vive(im)}}
function album(a,sty,m,k=1){
  const {p,im,v}=m,c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const x=c.getContext('2d');x.scale(k,k);x.imageSmoothingQuality='high';x.textBaseline='alphabetic';
  const HA=s=>`400 ${s}px "Shadows Into Light Two", cursive`,note=(a.note||'').trim(),R=a.rating!=null?fr(a.rating):'',fav=a.fav_track||'';
  const larg=(t,f)=>{x.font=f;return x.measureText(t).width},coupe=(t,f,mw)=>{x.font=f;t=String(t);if(x.measureText(t).width<=mw)return t;while(t&&x.measureText(t+'…').width>mw)t=t.slice(0,-1);return t.trim()+'…'};
  const lignes=(t,f,mw)=>{x.font=f;const o=[];let l='';for(const w of String(t).split(/\s+/)){const n=l?l+' '+w:w;if(l&&x.measureText(n).width>mw){o.push(l);l=w}else l=n}if(l)o.push(l);return o};
  /* le plus grand texte qui tient dans la place donnée ; s'il est trop long même en petit, il est coupé */
  const tient=(t,F0,mw,mh,max,min,il,ml=99)=>{let s=max,L;for(;;s-=4){L=lignes(t,F0(s),mw);if(s<=min||(L.length<=ml&&L.length*s*il<=mh&&L.every(l=>x.measureText(l).width<=mw)))break}
    const n=Math.max(1,Math.min(ml,Math.floor(mh/(s*il))));if(L.length>n){L.length=n;L[n-1]=L[n-1]+' …'}return{s,L:L.map(l=>coupe(l,F0(s),mw)),h:L.length*s*il}};
  const T=(t,X0,Y,f,col,al='left',op=1)=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.globalAlpha=op;x.fillText(t,X0,Y);x.globalAlpha=1;x.textAlign='left'};
  const ecrit=(o,F0,X0,Y,il,col)=>o.L.forEach((l,i)=>T(l,X0,Y+o.s*.8+i*o.s*il,F0(o.s),col));
  /* une note serrée, lettre par lettre : l'espacement des lettres n'existe pas partout. al : 0 gauche, 1 droite, .5 centre */
  const SER=.055,nw=s=>{x.font=F(s);return[...R].reduce((q,l)=>q+x.measureText(l).width-s*SER,s*SER)},chif=(X0,Y,s,col,al=0)=>{let q=X0-nw(s)*al;x.font=F(s);x.fillStyle=col;for(const l of R){x.fillText(l,q,Y);q+=x.measureText(l).width-s*SER}};
  const ombre=(b,y,o)=>{x.shadowColor=`rgba(0,0,0,${o})`;x.shadowBlur=b*k;x.shadowOffsetY=y*k},sans=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0};
  const cov=(X0,Y,z,o=.55)=>{if(o)ombre(70,34,o);x.drawImage(im,X0,Y,z,z);sans()};
  const tete=(X0,Y,cl,ci)=>{T('Bakus',X0,Y,'400 150px Bakus, Archivo, Arial',cl);T(U.fdate(a.date),W-X0,Y-2,F(38,'600'),ci,'right')};
  const pref=(X0,Y,mw,col,mot='Mon préféré')=>{if(!fav)return;const f=F(38,'600'),w=larg(mot,f)+20;T(mot,X0,Y,f,col,'left',.65);T(coupe(fav,F(38,'800'),mw-w),X0+w,Y,F(38,'800'),col)};
  const nom=(X0,Y,mw,mh,max,col,op)=>{const o=tient(a.title.toUpperCase(),F,mw,mh,max,34,.98,3);ecrit(o,F,X0,Y,.98,col);const y=Y+o.h+44;let s=46;while(s>34&&larg(a.artist,F(s,'600'))>mw)s-=2;T(coupe(a.artist,F(s,'600'),mw),X0+2,y+4,F(s,'600'),col,'left',op);return y+4};
  const mot=(X0,Y,mw,bas,max,col)=>{if(!note||bas-Y<60)return;const o=tient(note,HA,mw,bas-Y,max,40,1.2);ecrit(o,HA,X0,Y,1.2,col)};
  if(sty==='carte'){
    x.fillStyle=CR;x.fillRect(0,0,W,H);tete(74,196,RED,NO);cov(0,252,1080,0);
    if(R){const jaune=v.f===NO;x.fillStyle=jaune?v.c:v.f;x.beginPath();x.arc(888,1332,120,0,7);x.fill();let s=124;while(nw(s)>190)s-=4;chif(888,1332+s*.35,s,jaune?NO:CR,.5)}
    const y=nom(76,1384,R?660:928,note?170:260,108,NO,.65);mot(76,y+48,928,fav?1748:1830,64,NO);pref(78,1806,924,NO)}
  if(sty==='pochette'){
    /* flou sans filtre (absent sur iPhone) : la pochette réduite à presque rien, puis regonflée par étapes */
    let q=document.createElement('canvas');q.width=9;q.height=16;let g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,-3.5,0,16,16);
    for(let n=2;n<=32;n*=2){const d=document.createElement('canvas');d.width=9*n;d.height=16*n;g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,0,0,d.width,d.height);q=d}
    x.fillStyle=p.dom;x.fillRect(0,0,W,H);x.drawImage(q,-110,-190,W+220,H+380);x.fillStyle='rgba(10,8,8,.42)';x.fillRect(0,0,W,H);g=x.createLinearGradient(0,800,0,H);g.addColorStop(0,'rgba(10,8,8,0)');g.addColorStop(1,'rgba(10,8,8,.6)');x.fillStyle=g;x.fillRect(0,0,W,H);
    tete(86,236,CR,CR);cov(90,330,900);if(R)chif(992,1424,190,CR,1);
    const y=nom(90,1284,R?860-nw(190):900,note?170:260,96,CR,.82);mot(90,y+52,900,fav?1656:1800,62,CR);
    if(fav){const f=F(36,'600'),w0=larg('Mon préféré',f)+18,t=coupe(fav,F(36,'800'),900-88-w0),w=w0+larg(t,F(36,'800'))+88,h=100,Y=1690;x.fillStyle='rgba(255,255,255,.17)';x.beginPath();x.arc(90+h/2,Y+h/2,h/2,Math.PI/2,Math.PI*1.5);x.arc(90+w-h/2,Y+h/2,h/2,-Math.PI/2,Math.PI/2);x.closePath();x.fill();T('Mon préféré',134,Y+63,f,CR,'left',.78);T(t,134+w0,Y+63,F(36,'800'),CR)}}
  if(sty==='note'){
    x.fillStyle=v.c;x.fillRect(0,0,W,H);tete(78,222,v.ink,v.ink);let s=860;while(nw(s)>950)s-=10;chif(W/2-s*.01,350+s*.7,s,v.ink,.5);
    x.save();x.translate(W/2,1170);x.rotate(-.07);cov(-370,-370,740,.5);x.restore();
    const o=fav?lignes(fav,F(38,'800'),320):[],L=o.length>2?[o[0],coupe(o.slice(1).join(' '),F(38,'800'),320)]:o.map(l=>coupe(l,F(38,'800'),320));
    nom(80,1594,fav?580:920,170,104,v.ink,1);if(fav){T('Mon préféré',1000,1690,F(38,'600'),v.ink,'right');L.forEach((l,i)=>T(l,1000,1740+i*48,F(38,'800'),v.ink,'right'))}}
  if(sty==='avis'){
    x.fillStyle='#efeee9';x.fillRect(0,0,W,H);tete(78,222,RED,NO);const o=tient(note,HA,912,740,150,44,1.14);ecrit(o,HA,84,420+Math.max(0,(740-o.h)*.35),1.14,NO);
    cov(84,1240,460,.28);const y=nom(592,1240,410,180,84,NO,.7);if(R){let s=230;while(s>90&&(s*.7>1604-y-34||nw(s)>410))s-=6;chif(584,1604,s,v.f)}pref(594,1692,410,NO,'Préféré')}
  if(sty==='vinyle'){
    const g=x.createRadialGradient(430,620,60,430,620,1400);g.addColorStop(0,v.d1);g.addColorStop(1,v.d2);x.fillStyle=g;x.fillRect(0,0,W,H);tete(78,222,CR,CR);
    const cx=750,cy=776,r=420,rond=(q,f)=>{x.fillStyle=f;x.beginPath();x.arc(cx,cy,q,0,7);x.fill()};ombre(70,30,.5);rond(r,'#161414');sans();x.lineWidth=2;for(let q=r-10;q>182;q-=9){x.strokeStyle=q%4<2?'#2c2828':'#242020';x.beginPath();x.arc(cx,cy,q,0,7);x.stroke()}
    /* deux reflets, en éventail */
    for(const t of[-.72,2.42])for(let i=0;i<9;i++){x.fillStyle='rgba(255,255,255,.022)';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r-6,t-.05-i*.035,t+.05+i*.035);x.closePath();x.fill()}
    rond(172,v.c);rond(13,'#161414');cov(80,330,640);if(R)chif(1002,1390,196,CR,1);
    const y=nom(80,1254,R?870-nw(196):920,note?180:270,100,CR,.82);mot(80,y+52,920,fav?1700:1800,64,CR);pref(82,1760,916,CR)}
  U.coins(x);return c}
UZI.share=async a=>{
  const S=STY.filter(([s])=>s==='note'?a.rating!=null:s==='avis'?(a.note||'').trim():true);
  const v=U.sheet(`<div class="nt0 shr alb5">${X}<div class="cari" aria-live="polite"><p class="none">Je prépare ton image…</p></div><div class="sty" role="group" aria-label="Style de l'image">${S.map(([s,t],i)=>`<button type="button" data-sty="${s}" aria-pressed="${!i}"><span></span>${t}</button>`).join('')}</div><button class="b1 w" id="sG" hidden>Partager</button><p class="none">Tu peux aussi rester appuyé sur l'image pour l'enregistrer.</p></div>`,'paper');
  const z=v.querySelector('.cari'),b=v.querySelector('#sG'),G=new Map();let m,me=0;
  const va=async s=>{const i=++me;v.querySelectorAll('[data-sty]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.sty===s));let g=G.get(s);b.disabled=true;
    if(!g){try{const c=album(a,s,m),url=c.toDataURL('image/png'),blob=await new Promise(r=>c.toBlob(r,'image/png'));c.width=0;g={url,f:new File([blob],'bakus.png',{type:'image/png'})};G.set(s,g)}catch(e){if(i===me)z.innerHTML='<p class="none">L\'image n\'a pas pu se créer. Réessaie avec du réseau.</p>';return}}
    if(i!==me)return;let im=z.querySelector('img');if(!im){z.innerHTML='<img>';im=z.firstChild}im.src=g.url;im.alt=`Image à partager : ${a.title}, ${a.artist}`;b.disabled=false;
    if(navigator.canShare&&navigator.canShare({files:[g.f]})){b.hidden=false;b.onclick=()=>navigator.share({files:[g.f]}).catch(()=>{})}};
  v.addEventListener('click',e=>{const t=e.target.closest('[data-sty]');if(t&&m)va(t.dataset.sty)});
  try{m=await matiere(a)}catch(e){z.innerHTML='<p class="none">L\'image n\'a pas pu se créer. Réessaie avec du réseau.</p>';return}
  await va(S[0][0]);
  /* les miniatures, une par une, pour ne pas figer l'écran */
  for(const [s] of S){await new Promise(r=>setTimeout(r,30));if(!v.isConnected)return;try{v.querySelector(`[data-sty="${s}"] span`).replaceWith(album(a,s,m,.18))}catch(e){}}
};
/* ce que contient la page partagée. Rien d'autre ne sort du carnet */
U.pourLien=(L,o)=>{
  const f=(a,avis)=>({t:a.title,a:a.artist,...(a.year?{y:+a.year||a.year}:{}),...(a.cover?{c:a.cover}:{}),...(a.apple?{u:a.apple}:{}),d:a.date,...(a.rating!=null?{r:+a.rating}:{}),...(a.fav_track?{f:a.fav_track}:{}),...(minutes(a)?{m:minutes(a)}:{}),...((a.re||[]).length?{x:a.re.length+1}:{}),...(avis&&a.note?{n:a.note}:{})});
  const l=[...L].sort((p,q)=>String(q.date).localeCompare(String(p.date))),S=U.resume(L),fait=k=>({v:1,nom:o.nom||'',art:S.art,top:S.top.map(a=>l.indexOf(a)),l:l.map((a,i)=>f(a,o.avis&&i<k))});
  /* une page en ligne ne peut pas dépasser 1 Mo : au-delà, les avis les plus anciens n'y sont pas */
  let k=l.length,d=fait(k);while(k&&new TextEncoder().encode(JSON.stringify(d)).length>9e5){k=Math.floor(k*.7);d=fait(k)}return d};
const ADR=id=>location.origin+location.pathname.replace(/[^/]*$/,'')+'voir.html#'+id;
/* ouvert à tout le monde le 25 décembre 2026, une fois la règle posée dans Firebase */
const OUVERT=true;U.lienOuvert=OUVERT||U.mode==='origine';
function bloc(el,v){
  const C=U.cloud;if(!C||!U.lienOuvert){el.hidden=true;return}
  let sur=0,err='';
  const d=()=>{const l=C.lien.get();
    el.innerHTML=`<h3>Ou envoie un lien</h3>${!C.on?`<p>Une page à toi, que tes amis ouvrent sans rien installer. Il faut un compte gratuit, pour qu'elle reste à jour toute seule.</p><button class="b3" type="button" data-l="compte">${C.off?'Me reconnecter':'Créer mon compte'}</button>`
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
  const v=U.sheet(`<div class="nt0 shr car${P.length>1?' per':''}">${X}<h2 class="hh">Partager<br>mon carnet</h2>${P.length>1?`<div class="mus" role="group" aria-label="Période">${P.map(p=>`<button type="button" data-per="${p}" aria-pressed="${p==='a'}">${PER[p][0]}</button>`).join('')}</div>`:''}<div class="cari" aria-live="polite"></div><button class="b1 w" id="sG" hidden>Partager l'image</button><div class="bx lienb"></div><p class="none">Tes avis écrits et ta pile n'apparaissent pas sur l'image. Tu peux aussi rester appuyé dessus pour l'enregistrer.</p></div>`,'paper');bloc(v.querySelector('.lienb'),v);
  const z=v.querySelector('.cari'),b=v.querySelector('#sG');let me=0;
  const va=async per=>{const m=++me;b.hidden=true;z.innerHTML='<p class="none">Je prépare ton image…</p>';let url,blob;
    try{const c=await dessine(dedans(L,per),per);if(m!==me)return;U.coins(c.getContext('2d'));url=c.toDataURL('image/png');blob=await new Promise(r=>c.toBlob(r,'image/png'))}catch(e){if(m===me)z.innerHTML='<p class="none">L\'image n\'a pas pu se créer. Réessaie avec du réseau.</p>';return}
    if(m!==me)return;z.innerHTML=`<img src="${url}" alt="Image à partager : le résumé de ton carnet">`;
    const f=new File([blob],'mon-carnet-bakus.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){b.hidden=false;b.onclick=()=>navigator.share({files:[f]}).catch(()=>{})}};
  v.addEventListener('click',e=>{const t=e.target.closest('[data-per]');if(!t)return;v.querySelectorAll('[data-per]').forEach(q=>q.setAttribute('aria-pressed',q===t));va(t.dataset.per)});
  va('a')};
/* le bouton, sous les chiffres de l'onglet Moi */
U.data.then(d=>{const u=document.getElementById('trL');if(!u||U.mode==='visite'||!d.L.length)return;const b=document.createElement('button');b.type='button';b.className='b1 w';b.id='trS';b.textContent='Partager mon carnet';b.onclick=U.carnet;u.after(b)});
})();
