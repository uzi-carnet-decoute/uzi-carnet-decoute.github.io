/* UZI · moteur : données, carnet perso, recherche, couleurs, hors ligne
   Modes : origine = carnet du site (data/*.json) + ajouts faits sur cet appareil
           mien    = carnet vierge, tout est dans ce navigateur
           visite  = carnet du site en lecture seule */
(()=>{
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
  del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* un titre fait seulement de signes (+, ÷, ×) garde ses signes : sinon ils seraient tous « le même album » */
/* le même titre repasse des milliers de fois : on ne le nettoie qu'une */
const garde=f=>{let M=new Map();return s=>{const k=String(s||'');let v=M.get(k);if(v===undefined){if(M.size>3e4)M=new Map();M.set(k,v=f(k))}return v}};
const nq=garde(s=>{const t=String(s||'').toLowerCase();return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()||t.replace(/\s+/g,'')});
/* les jours où un album a été écouté : la première fois, puis chaque réécoute */
const jours=a=>[a.date,...(a.re||[]).map(r=>r.date)];
/* la série : jours d'écoute qui se suivent. Un jour raté ne la casse pas, à condition qu'il soit le seul en 7 jours (le joker) */
const nj=s=>{const[y,m,d]=String(s).split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const recule=(S,j)=>{let c=0,jk=null;for(;;j--){if(S.has(j)){c++;continue}if(S.has(j-1)&&(jk==null||jk-j>=7)){jk=j;continue}return{c,jk}}};
const serie=dates=>{const S=new Set(dates.map(nj)),t=nj(dkey()),r=recule(S,S.has(t)?t:t-1);return{n:r.c,joker:!!r.c&&!S.has(t-1)}};
/* si on n'écoute plus rien : le soir où la série se casse ou raccourcit, et sa longueur d'ici là */
const danger=dates=>{const S=new Set(dates.map(nj)),t=nj(dkey()),n=recule(S,S.has(t)?t:t-1).c;if(n<2)return null;let d=S.has(t)?t+1:t;for(let i=0;i<9;i++,d++)if(recule(S,d).c<n)break;const x=new Date(d*864e5);return{n,d:x.toISOString().slice(0,10)}};
const record=dates=>{const S=new Set(dates.map(nj));let b=0;for(const j of S)if(!S.has(j+1))b=Math.max(b,recule(S,j).c);return b};
/* « - EP », « (EP) », « - Single » : une étiquette du magasin, pas le titre. « X » et « X - EP » sont le même projet */
/* « (Mfit) », « (Mastered for iTunes) », « (Apple Digital Master) » : une mention technique d'Apple, pas une autre édition */
const sansM=t=>String(t||'').replace(/\s*(?:-\s*|[([]\s*)(?:mfit|(?:re)?mastered for itunes|apple digital masters?)\s*[)\]]?/ig,'').trim()||String(t||'');
const etq=garde(t=>{const s=sansM(t),r=s.replace(/\s*(?:-\s*|[([]\s*)(?:EP|Single)\s*[)\]]?\s*$/i,'').replace(/(\S)\s+E\.?P\.?\s*$/i,'$1');return nq(r)?r:s});
const same=(a,b)=>nq(etq(a.title))===nq(etq(b.title))&&nq(a.artist)===nq(b.artist);
const dkey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const fdate=(s,y=true)=>{const d=pd(s);return `${d.getDate()===1?'1er':d.getDate()} ${MO[d.getMonth()]}${y?' '+d.getFullYear():''}`};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const fr=v=>String(v).replace('.',',');
/* un seul artiste, même avec une virgule ou un « & » dans le nom */
const UN=/tyler, the creator|black country, new road|earth, wind (?:&|and) fire|crosby, stills(?:,? nash)?(?: & (?:nash|young))?|emerson, lake & palmer|blood, sweat & tears|simon & garfunkel|mumford & sons|kool & the gang|hall & oates|amadou & mariam|ike & tina turner|years & years|[^,&]+ & the (?:wailers|bad seeds|family stone|maytals|heartbreakers|machine|stooges|pips|e street band|revolution|news|dominos|banshees|medicals|waves|blackhearts|vandellas|miracles)(?![\p{L}\p{N}])/giu;
const names=s=>{const g=[];return String(s||'').replace(UN,m=>'\u0001'+(g.push(m.trim())-1)+'\u0001').split(/\s*(?:,|&)\s*/).map(x=>x.replace(/\u0001(\d+)\u0001/g,(_,i)=>g[i]).trim()).filter(Boolean)};

/* ---------- mode ---------- */
const tab={get(k,d){try{const v=JSON.parse(sessionStorage.getItem('visite:'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{sessionStorage.setItem('visite:'+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{sessionStorage.removeItem('visite:'+k)}catch(e){}}};
// une visite ne dure que le temps de l'onglet : à la prochaine ouverture, écran d'arrivée (ou son propre carnet s'il existe)
let mode=ls.get('uziMode',null);
if(mode==='visite'){mode=ls.get('uziAlbums',null)?'mien':null;if(mode)ls.set('uziMode',mode);else ls.del('uziMode')}
if(tab.get('on',0))mode='visite';
let welcome=false;
if(!mode){if(!/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)){mode='origine';ls.set('uziMode',mode)}else{mode='visite';welcome=true}}

/* ---------- pochettes ---------- */
/* les covers rangées sur le site sont petites, et parfois recadrées : on montre l'officielle d'Apple, la nôtre sert de secours */
const HD=new Map('2026-12-19-a 211 af4f9bfe-132f-9fd4-defd-34eb8c821474 5400863217808_cover|2026-12-19 122 95bb91ef-28bc-5793-8588-878e3463dfaa 4050538871203|2026-12-19-c 124 20768773-f988-bdf8-2c6b-8901280faacc 21UMGIM23725.rgb|2026-12-19-d 122 c065a14d-a136-4a5d-6d7b-495582d5a9b9 4050538827187|2026-12-20 221 d71dcad5-8be2-d8f5-d1b1-a562bc292612 196875043904|q/01 126 51bc8e1a-12a8-6794-94d0-0a61f0a6f0d1 4050538799903|q/02 126 94647b9d-35bb-92d2-0199-6548ef85def3 4050538762532|q/03 116 d8eb5f71-3ee2-5ce9-84ed-6733c1e4bcef 4050538747935|q/04 126 3ba8ac5c-e464-ad52-d08d-6d55e83f5652 4050538747928|q/05 221 b9c24a49-0828-406c-9773-28502a850f86 859748274446_cover|q/06 221 fd108bb5-e2ce-7024-9a93-300418c82ae9 24UMGIM35126.rgb|q/07 116 6cdc4455-0969-2403-4984-61b1c693e84d 22UMGIM09727.rgb|q/08 221 70377e17-62e8-7b8c-559d-ed067fc76f18 3610159595721_cover|q/09 211 b2c9a393-024d-20cf-661c-5a505d40b20d 5400863221638_cover|q/10 221 fb3cfd96-df1f-b07e-ee0e-f58ff6d4d58c 5051083200448_cover|q/11 126 da30761e-dabf-8ddd-345d-15a377b78a46 5051083189255_cover|q/12 221 eafc6dfc-dcf2-e6e6-5f77-aad320a24e38 5051083231770_cover|q/13 221 1e5692e9-2bf2-e1d7-628f-76251b7b7a3c 5414940019018_cover|q/14 124 521add61-b06a-b218-df65-61511e13f500 5414940015058_cover|q/15 211 0392cba3-332d-6939-2dc8-eb13d1f3fd2d 5051083205634_cover|q/16 3 9b062739-2d58-6c77-36c0-a83f64f1bf6c ChambersPackshot2|q/17 5 7fa65954-f180-569c-ef4e-157e227c050a dj.rdikslkj|q/18 122 1477dbf8-bc53-329c-a3c2-17ebec55cfa0 5414939780370_cover|q/19 3 0ba812e7-0f16-076b-2c41-dff50c3fb43e cover|q/20 221 f8c0c180-1f81-b28e-99bc-6cc17d700d45 cover|q/21 221 b200dffc-080e-481b-0ff2-c6cd263fe429 cover|q/22 221 131bbede-265d-2fc6-2a7e-280afd44c0bf cover|q/23 221 7780956f-be70-a5ff-22fd-965d2ea1a39e cover|q/24 211 8669da34-b9f9-0bf7-b239-841ca0daaa78 cover|q/25 221 bbfe043c-9afe-3c65-7521-031184ed101f cover|q/26 116 0f4e5228-029d-644a-02f0-06cdac08ba10 cover|q/27 116 dc8497a9-c4d1-f6d7-481e-0872bfc3fd68 5400863157432_cover|q/28 211 a96c0ffd-bd36-0739-5bf4-55625d79a9ae 5400863207847_cover|q/29 116 0a80dc03-a668-f3bd-fb3e-81b77d986003 196871181792|q/30 118 ca49557a-8653-46b9-6c76-5d29d8d48416 00602557683745.rgb|q/31 128 1a1dca6f-8335-c69e-7e98-a35f65f0c722 00602567399124.rgb|q/32 123 8b1f36e0-1fee-d919-8488-fb7374fbd20c 20UMGIM28214.rgb|q/33 126 a7754fb3-2f9b-924f-e7d9-ae69a502bb24 22UM1IM30612.rgb|q/34 126 f0e7ee62-98f6-92c2-2a07-b17a13986615 886449970414|q/35 115 19fa2ac9-c978-5b5a-eb38-fbc103386e1c 886449287314|q/36 126 8e7c49b7-48e5-b1e0-4608-b71a6272a47f 196871054621|q/37 115 b791718a-86a9-73e3-a909-ecd8e5f140df 886449412426|q/38 126 43d2133d-02a3-07ed-8577-79668b2f06c1 196871131148|q/39 126 5eedb3d9-e7db-1980-b1d1-e6783c103793 artwork|q/40 116 6e4e9c78-6335-6634-9c53-d26e3063541c artwork|q/41 124 2e316368-53ec-7021-fa5f-719cc36de925 190295937270|q/42 118 6cc73bbb-563b-2dc9-4c9b-5880eac6bf73 190295820558|q/43 124 5cb2071c-cd33-db0c-9228-2add489c24b1 190295644376|q/44 115 abc5eab6-1a33-3910-6f96-3954d76c5815 190295460259|q/45 124 e00167b9-7fc5-ee1a-e62f-10725af34aec 190295127442|q/46 126 5db45349-6035-32c8-1faf-0c7e47d62d22 190296368370|q/47 221 149accc7-965e-043a-666a-50ea360bab61 5021732509574|q/48 211 4993f1e8-a25a-24d4-2aea-c96084ef38da 1200220348640|q/49 116 8803c68b-20b3-f471-56cd-f82e67a2a2c1 5054197731204'.split('|').map(l=>{const[k,n,u,f]=l.split(' ');return['covers/'+k+'.jpg',`https://is1-ssl.mzstatic.com/image/thumb/Music${n}/v4/${u.slice(0,2)}/${u.slice(2,4)}/${u.slice(4,6)}/${u}/${f}.jpg/`]}));
const thumb=(u,s=300)=>{u=String(u||'');const h=HD.get(u);return h?`${h}${s}x${s}bb.jpg`:u.replace(/(dzcdn\.net\/.*)\/\d+x\d+-/,`$1/${s}x${s}-`).replace(/\/\d+x\d+(bb)?(-\d+)?\.(jpg|png|webp)$/,`/${s}x${s}bb.jpg`)};
const secours=u=>{if(/mzstatic/.test(u))for(const[k,h]of HD)if(u.startsWith(h))return k;return''};
function gen(a){
  const t=String(a.title||'?').toUpperCase(),h=hash(t)%360,w=[];let l='';
  for(const x of t.split(/\s+/)){if((l+' '+x).trim().length>10&&l){w.push(l);l=x}else l=(l+' '+x).trim()}w.push(l);
  const L=w.slice(0,4).map(x=>x.length>13?x.slice(0,12)+'…':x),fs=Math.min(96,820/Math.max(6,...L.map(x=>x.length)));
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><rect width="600" height="600" fill="hsl(${h},42%,30%)"/><circle cx="430" cy="170" r="250" fill="hsl(${(h+30)%360},52%,44%)"/>${L.map((x,k)=>`<text x="36" y="${560-(L.length-1-k)*fs*.98}" font-family="Archivo,Arial Black,Arial,sans-serif" font-weight="900" font-size="${fs}" letter-spacing="-2" fill="#f4f1ea">${esc(x)}</text>`).join('')}</svg>`);
}
/* une pochette qui ne charge pas : on met tout de suite une pochette typographique (ou la nôtre), et on retente la vraie derrière.
   Un réseau qui coupe une seconde ne doit pas laisser une fausse cover jusqu'à la prochaine ouverture */
const RAT=new Set();
const retente=r=>{if(r.en)return;if(!r.i.isConnected||r.i.getAttribute('src')!==r.g){RAT.delete(r);return}r.en=1;const t=new Image();t.dataset.ko=1;
  t.onload=()=>{RAT.delete(r);if(r.i.isConnected&&r.i.getAttribute('src')===r.g){delete r.i.dataset.ko;r.i.src=r.o}};
  t.onerror=()=>{r.en=0;if(r.n<4)setTimeout(()=>retente(r),[1500,4000,12000,30000][r.n++])};t.src=r.o};
const rattrape=()=>{if(document.visibilityState==='hidden')return;for(const r of RAT){r.n=Math.min(r.n,2);retente(r)}};
addEventListener('online',rattrape);document.addEventListener('visibilitychange',rattrape);
addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG'||i.dataset.ko)return;i.dataset.ko=1;
  const m=/^Pochette de (.+)$/.exec(i.alt||''),o=i.getAttribute('src')||'',t=i.dataset.t||(m&&m[1])||i.closest('[aria-label],[title]')?.getAttribute('title')||i.closest('[aria-label]')?.getAttribute('aria-label')||coverTitle[o]||'',g=secours(o)||gen({title:t||'—'});
  if(/^http/.test(o)){const r={i,o,g,n:0};RAT.add(r);setTimeout(()=>retente(r),900)}i.src=g},true);
const coverTitle={};
const img=(a,s=300,x='')=>`<img src="${esc(a.cover?thumb(a.cover,s):gen(a))}" data-t="${esc(a.title)}" alt="" ${x}>`;

/* ---------- couleurs d'une pochette ----------
   vdom/vacc : version franche (haut de l'accueil, bulle). dom/acc : version profonde (fiche, feuilles). ink : encre lisible sur papier.
   Tout vient de la pochette : la teinte la plus présente, une deuxième si elle existe, un gris teinté si elle n'a pas de couleur. */
const PC={};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
function lch(r,g,b){r=lin(r);g=lin(g);b=lin(b);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360]}
function raw3(L,C,h){const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
/* couleur affichable la plus proche ; max limite la clarté pour que le texte reste lisible */
function css(L,C,h,max=1){let c;for(let k=0;k<90;k++){c=raw3(L,C,h);if(c.some(v=>v<-.002||v>1.002)){C*=.95;continue}if(.2126*c[0]+.7152*c[1]+.0722*c[2]>max){L-=.01;continue}break}
  return `rgb(${c.map(v=>{v=cl(v,0,1);return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))}).join(',')})`}
function tones(px,red){
  const N=px.length,W=Array(36).fill(0),n=Array(36).fill(0),X=Array(36).fill(0);let aL=0,ax=0,ay=0;
  for(const [L,C,h] of px){aL+=L/N;ax+=C*Math.cos(h*Math.PI/180)/N;ay+=C*Math.sin(h*Math.PI/180)/N;if(C<.04||L<.16)continue;
    const skin=h>28&&h<82&&C<.095,k=Math.floor(h/10)%36,w=C**1.25*(skin?.3:1);W[k]+=w;n[k]++;X[k]+=C*w}
  const S=(A,k)=>A[(k+35)%36]*.7+A[k]+A[(k+1)%36]*.7,gap=(a,b)=>Math.min(Math.abs(a-b),36-Math.abs(a-b)),R=[...W.keys()].sort((a,b)=>S(W,b)-S(W,a));
  const mean=k=>{let x=0,y=0,c=0,w=0;for(const d of[-1,0,1]){const q=(k+d+36)%36,m=W[q],a=(q*10+5)*Math.PI/180;x+=m*Math.cos(a);y+=m*Math.sin(a);c+=X[q];w+=m}return{h:(Math.atan2(y,x)*180/Math.PI+360)%360,c:w?c/w:0}};
  const k1=R[0],has=S(n,k1)>N*.02;let v={};
  if(!has){const h=(Math.atan2(ay,ax)*180/Math.PI+360)%360,c=cl(Math.hypot(ax,ay)*1.4,.006,.03),L=.25+.2*aL;v={h1:h,c1:c,L1:L,h2:h,c2:c,L2:.62+.12*aL,part:1}}
  else{const a=mean(k1),k2=R.find(k=>gap(k,k1)>=5&&S(W,k)>S(W,k1)*.2&&S(n,k)>N*.02),b=k2==null?null:mean(k2);
    v={h1:a.h,c1:cl(a.c*1.15,.06,.19),L1:.34+.13*aL,h2:b?b.h:(a.h+14)%360,c2:b?cl(b.c*1.25,.09,.2):cl(a.c*1.35,.08,.21),L2:.68,part:cl(n.reduce((p,q)=>p+q,0)/N*2.2,.25,1)}}
  const o={vdom:css(v.L1,v.c1,v.h1,.115),vacc:css(v.L2,v.c2,v.h2,.34),dom:css(.25+.1*aL,Math.min(.11,v.c1*.72)*v.part,v.h1,.085),acc:css(.77,Math.min(.15,v.c2),v.h2),ink:has?css(.5,Math.max(.09,v.c1),v.h1,.17):'#151515'};
  if(red){o.vdom='#9e1649';o.vacc='#b84a72'}
  return o;
}
const hexL=x=>{const m=/^#([0-9a-f]{6})$/i.exec(x||'');if(!m)return null;const v=parseInt(m[1],16);return lch(v>>16,v>>8&255,v&255)};
function palette(a){
  const k=a.cover||'',id=k+'|'+(a.vif||'')+(k?'':a.title);if(PC[id])return PC[id];
  // un album peut imposer le rouge UZI avec "vif" dans sa fiche (Don Dada)
  const red=!!a.vif,back=()=>tones([hexL(a.accent)||[.5,.12,hash(String(a.title||'?').toUpperCase())%360]],red);
  return PC[id]=new Promise(res=>{if(!k)return res(back());const im=new Image(),v=thumb(k,200);im.dataset.ko=1;/* une pochette de l'appli peut venir de chez Apple en mieux : c'est l'adresse finale qui compte, sinon ses couleurs sont illisibles */if(/^https?:/.test(v))im.crossOrigin='anonymous';
    im.onload=()=>{try{const c=document.createElement('canvas'),n=40;c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,n,n);const d=x.getImageData(0,0,n,n).data,P=[];
      for(let i=0;i<d.length;i+=4)P.push(lch(d[i],d[i+1],d[i+2]));res(tones(P,red))}catch(e){res(back())}};
    /* pas de réseau : la couleur sera redemandée la prochaine fois */
    im.onerror=()=>{if(v!==k&&!/^https?:/.test(k)&&!im.local){im.local=1;im.removeAttribute('crossorigin');im.src=k;return}delete PC[id];res(back())};im.src=v});
}

/* ---------- recherche iTunes (JSONP) ---------- */
let jn=0;
function jsonp(url){return new Promise((ok,ko)=>{const n='uziCb'+(++jn),s=document.createElement('script');let t;const end=()=>{clearTimeout(t);s.remove();window[n]=()=>{}};
  window[n]=d=>{end();ok(d)};s.onerror=()=>{end();ko(new Error('réseau'))};t=setTimeout(()=>{end();ko(new Error('délai'))},9000);s.src=url+'&callback='+n;document.head.appendChild(s)})}
const big=u=>String(u||'').replace(/\/\d+x\d+bb\./,'/1000x1000bb.');
/* Sur iPhone, Apple redirige /search vers l'app Musique : on passe par //search, et Deezer prend le relais si Apple ne répond pas. */
const DZ='https://api.deezer.com/',APS=/iPhone|iPod/.test(navigator.userAgent)?['//','/']:['/','//'];
const itunes=p=>jsonp('https://itunes.apple.com'+APS[0]+p).catch(()=>jsonp('https://itunes.apple.com'+APS[1]+p));
const uniq=l=>{const s=new Set();return l.filter(a=>{const k=nq(a.title)+'|'+nq(a.artist);if(s.has(k))return false;s.add(k);return true})};
const strip=t=>sansM(t).replace(/ - (EP|Single)$/,'');
/* ressorties : Apple et Deezer donnent la date d'arrivée sur les plateformes. Ici, la vraie, vérifiée : titre, artiste, année, date */
const VRAIE=[['days before rodeo','travis scott',2014,'18 août 2014']];
const sortie=a=>a&&a.title&&VRAIE.find(v=>core(a.title)===v[0]&&names(a.artist).some(n=>nq(n)===v[1])),
juste=a=>{const v=sortie(a);return v&&(+a.year!==v[2]||(a.released&&a.released!==v[3]))?{...a,year:v[2],...(a.released?{released:v[3]}:{})}:a};
const fromApple=r=>juste({id:r.collectionId,title:strip(r.collectionName),artist:r.artistName,artistId:r.artistId,year:+String(r.releaseDate).slice(0,4)||'',cover:big(r.artworkUrl100),apple:String(r.collectionViewUrl||'').split('?')[0],genre:r.primaryGenreName||''});
const apple=q=>itunes(`search?media=music&entity=album&country=fr&limit=20&term=${encodeURIComponent(q)}`).then(d=>uniq((d.results||[]).filter(r=>r.collectionName&&r.trackCount>2).map(fromApple)));
const deezer=q=>jsonp(`${DZ}search/album?limit=20&output=jsonp&q=${encodeURIComponent(q)}`).then(d=>{if(d.error)throw new Error('deezer');return uniq((d.data||[]).filter(r=>r.nb_tracks>2).map(r=>({dz:r.id,title:r.title,artist:r.artist.name,year:'',cover:r.cover_xl||r.cover_big||''})))});
/* la première source qui a des résultats gagne ; Deezer part tout de suite si Apple échoue, sinon après 1,8 s */
function relay(a,b,ok){return new Promise((res,rej)=>{let done=0,n=0,started=0,last;const end=v=>{if(done)return;if(ok(v)){done=1;res(v)}else{last=v;fail()}},fail=()=>{n++;if(!started)go();if(n===2&&!done){done=1;last!==undefined?res(last):rej(new Error('hors ligne'))}},go=()=>{if(started||done)return;started=1;b().then(end,fail)};
  a().then(end,fail);setTimeout(go,1800)})}
const link=q=>(/(?:music|itunes)\.apple\.com\/\S*?\/(?:album\/)?(?:[^\/\s]+\/)?(?:id)?(\d{6,})/.exec(q)||[])[1];
/* le numéro d'un album Spotify ou YouTube Music se retrouve dans la liste relevée à l'avance ; pour le reste, on dit franchement que le lien n'est pas lisible */
const LIEN=()=>Object.assign(new Error('lien'),{code:'LIEN'});
async function search(q){
  const sp=/open\.spotify\.com\/(?:[\w-]+\/)?album\/(\w+)/.exec(q);
  if(sp){const J=await net('data/spotify.json').then(r=>r.json()).catch(()=>({})),k=Object.keys(J).find(k=>J[k]===sp[1]);if(!k)throw LIEN();const[t,n]=k.split('|'),r=await search(t+' '+n),x=r.filter(a=>nq(a.artist).includes(n));return x.length?x:r}
  const yt=/(?:music|www|m)\.youtube\.com\/playlist\?(?:\S*&)?list=OLAK5uy_([\w-]+)/.exec(q);
  if(yt){const J=(await net('data/youtube.json').then(r=>r.json()).catch(()=>({}))).albums||{},k=Object.keys(J).find(k=>J[k]===yt[1]);if(!k)throw LIEN();const[t,n]=k.split('|'),r=await search(t+' '+n),x=r.filter(a=>nq(a.artist).includes(n));return x.length?x:r}
  const id=link(q);
  if(id){const d=await itunes(`lookup?country=fr&id=${id}`);return(d.results||[]).filter(r=>r.wrapperType==='collection').map(fromApple)}
  const z=/deezer\.com\/(?:\w+\/)?album\/(\d+)/.exec(q);
  if(z){const r=await jsonp(`${DZ}album/${z[1]}?output=jsonp`);return r.title?[juste({dz:r.id,title:r.title,artist:r.artist.name,year:+String(r.release_date).slice(0,4)||'',cover:r.cover_xl||''})]:[]}
  if(/^https?:\/\//i.test(q.trim()))throw LIEN();
  return relay(()=>apple(q),()=>deezer(q),r=>r.length>0);
}
const numA=garde(u=>(/\/(\d{6,})(?:\?|$)/.exec(u)||[])[1]||null),appleId=a=>a.dz?null:a.id||numA(a.apple);
const hms=sec=>sec>=3600?`${Math.floor(sec/3600)}:${String(Math.floor(sec%3600/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
const day0=(o,v,a)=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v||'');if(m&&+m[1]){o.released=`${+m[3]} ${MO[+m[2]-1]} ${m[1]}`;o.year=a.year||+m[1];const v=sortie(a);if(v){o.year=v[2];o.released=v[3]}}};
/* Apple range souvent les invités dans le nom d'artiste du son : on les remet dans le titre, en « feat. » */
function withGuests(x,main){
  const t=x.trackName,who=x.artistName||'';if(!main||nq(who)===nq(main))return t;
  const all=names(who),mine=names(main).map(nq);if(!all.some(n=>mine.includes(nq(n))))return t;
  const m=/\s*[([](?:feat|ft|avec|with)\.?\s+([^)\]]+)[)\]]/i.exec(t),had=m?names(m[1]):[];
  const more=all.filter(n=>!mine.includes(nq(n))&&!had.some(h=>nq(h)===nq(n)));if(!more.length)return t;
  const tag=` (feat. ${[...had,...more].join(', ')})`;return m?t.replace(m[0],tag):t+tag;
}
async function dApple(a,id,seul){
  const d=await itunes(`lookup?entity=song&limit=200&country=fr&id=${id}`),r=d.results||[],c=r.find(x=>x.wrapperType==='collection')||{},s=r.filter(x=>x.wrapperType==='track'&&x.kind==='song').sort((p,q)=>p.discNumber-q.discNumber||p.trackNumber-q.trackNumber);
  const sec=Math.round(s.reduce((t,x)=>t+(x.trackTimeMillis||0),0)/1000),o={tracklist:s.map(x=>withGuests(x,c.artistName))};
  if(sec){o.minutes=Math.round(sec/60);o.duration=hms(sec)}day0(o,c.releaseDate,a);
  if(c.primaryGenreName)o.genre=c.primaryGenreName;
  if(c.collectionViewUrl)o.apple=c.collectionViewUrl.split('?')[0];if(!seul&&s.length&&s.every(x=>x.isStreamable===false)&&!(Date.parse(c.releaseDate)>Date.now()))try{const l=await appleLink({title:c.collectionName,artist:c.artistName,artistId:c.artistId,n:s.length});if(l){o.apple=l.apple;if(l.abs)o.abs=l.abs}}catch(e){}
  if(c.copyright)o.label=c.copyright.replace(/^[℗©\s]*(\d{4})?\s*/,'').split(/,|under exclusive/i)[0].trim().slice(0,60);
  if(c.artworkUrl100&&!a.cover)o.cover=big(c.artworkUrl100);if(c.artistId)o.artistId=c.artistId;
  /* Apple ne donne pas toujours tous les titres (il en compte plus qu'il n'en montre : des vidéos, ou des sons retirés de sa recherche). On regarde si Deezer a la liste entière */
  const tot=+c.trackCount||0;if(s.length&&tot>s.length&&!seul)try{const z=await within(dDeezer({title:a.title,artist:a.artist,apple:a.apple||'-'}),9000),n=z.tracklist.length;if(n>s.length&&n<=tot){o.tracklist=z.tracklist;o.minutes=z.minutes;o.duration=z.duration}}catch(e){}
  return o;
}
/* Deezer donne les titres d'un album par paquets de 25 : on va chercher la suite */
const entier=async(c,get)=>{const t=((c.tracks||{}).data||[]).slice(),n=+c.nb_tracks||0;
  while(t.length&&t.length<n){const d=await get(`album/${c.id}/tracks?output=jsonp&limit=200&index=${t.length}`);if(!d||d.error)throw new Error('deezer');if(!(d.data||[]).length)break;t.push(...d.data)}return t};
/* au-delà de 25 titres, la durée donnée par Deezer s'arrête aussi au 25e : on refait l'addition */
const secondes=(c,t)=>t.length>25?t.reduce((n,x)=>n+(+x.duration||0),0):+c.duration||0;
async function dDeezer(a){
  let id=a.dz;if(!id){const l=await deezer(`${a.artist} ${a.title}`),m=l.find(x=>nq(etq(x.title))===nq(etq(a.title))&&nq(a.artist).includes(nq(x.artist)));if(!m)throw new Error('introuvable');id=m.dz}
  const c=await jsonp(`${DZ}album/${id}?output=jsonp`);if(c.error)throw new Error('deezer');
  const t=await entier(c,p=>jsonp(DZ+p)),o={tracklist:t.map(x=>x.title)};const sec=secondes(c,t);if(sec){o.minutes=Math.round(sec/60);o.duration=hms(sec)}day0(o,c.release_date,a);
  const g=((c.genres||{}).data||[])[0];if(g)o.genre=g.name;if(c.label)o.label=c.label;if(!a.cover&&c.cover_xl)o.cover=c.cover_xl;if(!a.apple){const l=await appleLink({...a,nb:t.length},c.upc);if(l)Object.assign(o,l)}return o;
}
/* un album trouvé par Deezer : on cherche son vrai lien Apple Music (code-barres, puis titre et artiste) */
const within=(p,ms)=>Promise.race([p,new Promise((_,k)=>setTimeout(()=>k(new Error('délai')),ms))]);
/* certains albums ont encore leur page sur Apple Music mais plus aucun son lisible (droits retirés). Apple le dit titre par titre.
   Rend les numéros des albums muets ; gardé dix jours. Pas encore sorti, ou pas de réponse : on ne dit rien */
const idLien=u=>(/\/(\d{6,})(?:\?|$)/.exec(u||'')||[])[1]||'';
async function muets(ids){
  const C=ls.get('uziMuet',{}),now=Date.now(),l=[...new Set(ids.map(String))].filter(Boolean),q=l.filter(i=>!C[i]||now-C[i][0]>864e6);
  for(let i=0;i<q.length;i+=15){const b=q.slice(i,i+15),d=await within(itunes(`lookup?entity=song&limit=200&country=fr&id=${b.join(',')}`),12000).catch(()=>null);if(!d||!d.results)continue;
    for(const k of b){const c=d.results.find(x=>x.wrapperType==='collection'&&String(x.collectionId)===k),s=d.results.filter(x=>x.kind==='song'&&String(x.collectionId)===k);if(s.length)C[k]=[now,s.every(x=>x.isStreamable===false)&&!(c&&Date.parse(c.releaseDate)>now)?1:0]}}
  if(q.length)ls.set('uziMuet',Object.fromEntries(Object.entries(C).sort((x,y)=>y[1][0]-x[1][0]).slice(0,900)));
  return new Set(l.filter(i=>C[i]&&C[i][1]))}
async function appleLink(a,upc){
  let sourd=false;const vif=async L=>{L=L.filter(r=>r&&r.collectionId).slice(0,8);if(!L.length)return null;const M=await muets(L.map(r=>r.collectionId));if(M.size)sourd=true;return ok(L.find(r=>!M.has(String(r.collectionId))))};
  const ok=r=>r&&r.collectionViewUrl?{apple:r.collectionViewUrl.split('?')[0],...(r.artistId?{artistId:r.artistId}:{})}:null,ask=(p,ms)=>within(itunes(p),ms||7000).then(d=>d.results||[]).catch(()=>[]);
  const la=t=>nq(etq(t)).replace(/ /g,''),qui=r=>nq(r.artistName).includes(nq(names(a.artist)[0]))||nq(a.artist).includes(nq(r.artistName)),pile=l=>l.filter(r=>la(r.collectionName)===la(a.title)&&qui(r));let l;
  /* 1 · le code-barres, tel quel puis sans ses zéros. Certains sont faux : le titre ou le nombre de sons doit coller */
  const u=String(upc||'');for(const c of new Set([u,u.replace(/^0+/,'')]))if(c){const r=(await ask('lookup?country=fr&upc='+encodeURIComponent(c))).filter(r=>r.collectionId);l=await vif([r.find(r=>nu(etq(r.collectionName))===nu(etq(a.title)))||r.find(r=>!a.n||Math.abs(r.trackCount-a.n)<2)]);if(l)return l}
  /* 2 · le titre et l'artiste */
  l=await vif(pile(await ask(`search?media=music&entity=album&country=fr&limit=25&term=${encodeURIComponent(a.artist+' '+a.title)}`)));if(l)return l;
  /* 3 · toute la discographie de l'artiste */
  const n=names(a.artist)[0],id=a.artistId||((await ask(`search?country=fr&entity=musicArtist&limit=5&term=${encodeURIComponent(n)}`)).find(r=>nq(r.artistName)===nq(n))||{}).artistId;
  const T=id?(await ask(`lookup?country=fr&entity=album&limit=200&id=${id}`)).filter(r=>r.collectionId):[];l=await vif(pile(T));if(l)return l;
  /* 4 · cette édition n'y est pas (bonus, extension…) : l'album d'origine, plutôt qu'une recherche vide */
  const c=racine(a.title);l=await vif(T.filter(r=>r.trackCount>2&&racine(r.collectionName)===c).sort((p,q)=>Math.abs(p.trackCount-(a.n||0))-Math.abs(q.trackCount-(a.n||0))));if(l)return l;
  const PA=/\s*[([]([^)\]]*)[)\]]/g,AUT=/\b(live|en concert|instru\w*|remix\w*|acoustic|acoustique|unplugged|a ?cappella|sessions?|d[ée]mos?|karaoke|sped|slowed|chopped|b.?sides?|face [a-z]|vol\w*|tome|part\w*|pt|chapitre|chapter|saison|season|acte?|disc|disque|cd|[ivx]+|\d{1,2})\b/i,par=t=>[...sansM(t).matchAll(PA)].map(m=>m[1]).join(' '),nu0=t=>la(sansM(t).replace(PA,' ')),pa=par(a.title),b=nu0(a.title);
  /* 5 · Apple a ajouté quelque chose après le titre : même artiste, même début, même nombre de sons */
  const d=la(a.title),nb=a.n||a.nb;if(nb>2&&d.length>5)l=await vif(T.filter(r=>r.trackCount===nb&&la(r.collectionName).startsWith(d)&&(AUT.test(a.title)||!AUT.test(r.collectionName))&&qui(r)));
  if(l)return l;
  /* 6 · une parenthèse d'un seul côté ne compte pas, quoi qu'elle dise, sauf si elle annonce un autre disque (live, instrumental, volume…) */
  if(b.length>2&&!AUT.test(pa))l=await vif(T.filter(r=>{const p=par(r.collectionName);return!p!==!pa&&!AUT.test(p)&&r.trackCount>2&&nu0(r.collectionName)===b&&qui(r)&&(!nb||Math.abs(r.trackCount-nb)<=Math.max(3,nb*.4))}).sort((p,q)=>Math.abs(p.trackCount-(nb||0))-Math.abs(q.trackCount-(nb||0))));
  /* sa page existe, mais plus rien ne s'écoute */
  return l||(sourd?{apple:'',abs:3}:null);
}
/* le lien d'un album qu'on ouvre : trouvé s'il manque, remplacé ou retiré s'il ne donne plus rien. Rend vrai si quelque chose a changé */
async function lienSur(a){
  if(!navigator.onLine)return false;let p=null;const i=idLien(a.apple);
  if(a.apple){if(!i||!(await muets([i])).has(i))return false;
    const l=await appleLink({title:a.title,artist:a.artist,artistId:a.artistId,n:a.n||(a.tracklist||[]).length});p=l&&l.apple?{apple:l.apple}:{apple:'',abs:3,dz:a.dz||await window.UZI.chezDeezer(a)||0}}
  else{if(!findable(a))return false;const d=await details(a);
    if(d.apple)p={apple:d.apple,...(d.artistId?{artistId:d.artistId}:{})};else if(d.abs&&a.abs!==d.abs)p={abs:d.abs,dz:a.dz||await window.UZI.chezDeezer(a)||0}}
  if(!p)return false;Object.assign(a,p);try{db.patch(a,p)}catch(e){}return true}
/* tous les projets d'un artiste. Des homonymes existent (il y a deux SCH) : on prend le plus suivi, sinon celui qui a le plus d'albums */
/* le titre sans « (Deluxe) », « (Remastered) »… pour reconnaître deux éditions du même album */
/* « Pt. 2 », « part. II » et « Partie 2 » sont le même volume */
const ROM={ii:2,iii:3,iv:4,vi:6,vii:7,viii:8,ix:9},num=garde(s=>s.replace(/\b(?:part|partie|pt)\b/g,'pt').replace(/\bvolume\b/g,'vol').replace(/\b(pt|vol) (i|v|x)\b/g,(m,p,r)=>p+' '+{i:1,v:5,x:10}[r]).replace(/\b(ii|iii|iv|vi|vii|viii|ix)\b/g,r=>ROM[r]));
const core=garde(t=>num(nq(etq(etq(t).replace(/\s*[([][^)\]]*(deluxe|remaster|[ée]dition|bonus|expanded|version|anniversar|explicit|feat\.|original)[^)\]]*[)\]]/ig,'')))||nq(t)));
/* l'album derrière toutes ses éditions : « Architecte (Bonus Version) » et « Architecte » sont le même */
const EDI='deluxe|remaster\\w*|r[ée]{2}dition|[ée]dition|bonus|expanded|extended|extension|version|anniversar\\w*|anniversaire|explicit|original|complete|int[ée]grale|collector|v2|reloaded|augment[ée]e?',
  racine=t=>{const x=etq(t),y=x.replace(new RegExp('\\s*[([][^)\\]]*(?:'+EDI+')(?![a-z])[^)\\]]*[)\\]]','ig'),'').replace(new RegExp('\\s*[-:,]\\s*(?:the |l.)?(?:[\\w.]+ )?(?:'+EDI+')(?![a-z])[^-:]*$','i'),'').replace(/\s+\d+(?:th|e|[èe]me)? anni?versa\w*(?: edition)?\s*$/i,'').replace(/\s+(?:super )?(?:deluxe|bonus|r[ée]{2}dition)(?: (?:edition|version))?\s*$/i,'');return core(nq(y)?y:x).replace(/ /g,'')};
const twin=(a,b)=>num(nq(etq(a.title)))===num(nq(etq(b.title)))&&names(a.artist).some(x=>names(b.artist).some(y=>nq(x)===nq(y)));
/* known : ses albums déjà dans le carnet ; entre homonymes, ils disent lequel est le bon */
/* tout : garder aussi les éditions qui portent le même titre */
/* Deezer range chez un artiste tous les albums où on l'entend, même sur un seul son. C'est Apple qui dit à qui l'album est crédité.
   Rend { artist, apple } si c'est aussi son album, 0 s'il n'y est qu'invité, null si on ne sait pas */
async function credit(titre,de,k,upc,qui){
  /* le code-barres d'abord : un album sorti cette nuit n'est pas encore dans la recherche d'Apple */
  const u=String(upc||'').replace(/^0+/,'');if(u){const d=await within(itunes(`lookup?country=fr&upc=${u}`),7000).catch(()=>null),r=((d&&d.results)||[]).find(r=>r.collectionId&&nq(etq(r.collectionName))===nq(etq(titre)));
    if(r)return names(r.artistName).some(n=>nq(n)===k)?{artist:r.artistName,apple:String(r.collectionViewUrl||'').split('?')[0]}:0}
  const d=await within(itunes(`search?media=music&entity=album&country=fr&limit=15&term=${encodeURIComponent(de+' '+titre)}`),7000).catch(()=>null);if(!d)return null;
  const t=nq(etq(titre)),l=(d.results||[]).map(r=>({r,n:names(r.artistName).map(nq)})).filter(x=>nq(etq(x.r.collectionName))===t&&(x.n.includes(k)||x.n.includes(nq(de)))),m=l.find(x=>x.n.includes(k));
  if(m)return{artist:m.r.artistName,apple:String(m.r.collectionViewUrl||'').split('?')[0]};if(l.length)return 0;
  /* sorti ces jours-ci : il n'est encore que sur la page Apple de l'artiste */
  if(qui)for(const i of (await homonymes(qui).catch(()=>[])).slice(0,2)){const P=await page(i).catch(()=>null),r=P&&P.l.find(r=>r.t===t&&r.u&&names(r.a).some(n=>nq(n)===k));if(r)return{artist:r.a,apple:r.u}}
  return null}
async function signe(r,x,kn,lo){
  const k=nq(x.name);await graine();const ok=new Set(((ID[k]||{}).ok||[]).map(core));
  const M=new Map(((await dz(`search/album?limit=100&output=jsonp&q=${encodeURIComponent('artist:"'+x.name.replace(/"/g,'')+'"')}`,0,lo).catch(()=>({}))).data||[]).map(a=>[a.id,(a.artist||{}).name]));let q=0;
  const R=await Promise.all(r.map(async a=>{
    const de=M.get(a.dz)||await inside(a.dz,lo).then(i=>i.dn).catch(()=>x.name)||x.name;
    const neuf=Date.now()-Date.parse(a.rd)<45*864e5;delete a.rd;const i=neuf||nq(de)!==k?await inside(a.dz,lo).catch(()=>({by:[]})):{by:[]};
    if(nq(de)===k||names(de).some(n=>nq(n)===k)){a.artist=de;
      if(neuf&&i.by.length>1&&i.by.length<4){const c=await credit(a.title,de,k,i.upc,x.name);if(c&&names(c.artist).length>1)Object.assign(a,c,{co:1})}return a}
    if(ok.has(core(a.title))||kn.has(core(a.title)))return a;
    if(++q>10)return null;const c=await credit(a.title,de,k,i.upc,neuf?x.name:'');return c?Object.assign(a,c,{co:1}):null}));
  return R.filter(Boolean)}
async function disco(name,found=[],known=[],tout=false,lo=false){
  let vu=false;
  try{const d=await dz(`search/artist?limit=25&output=jsonp&q=${encodeURIComponent(name)}`,0,lo),H=(d.data||[]).filter(r=>nq(r.name)===nq(name)).sort((p,q)=>q.nb_fan-p.nb_fan).slice(0,known.length?4:1),kn=new Set(known.map(a=>core(a.title))),
      O=await Promise.all(H.map(x=>dz(`artist/${x.id}/albums?limit=100&output=jsonp`,0,lo).then(l=>({x,l,k:(l.data||[]).filter(a=>kn.has(core(a.title))).length}),()=>null))),best=O.filter(Boolean).sort((p,q)=>q.k-p.k)[0];vu=O.every(Boolean);
    if(best){const{x,l}=best;let r=(tout?x=>x:uniq)((l.data||[]).filter(a=>a.record_type!=='single').map(a=>({dz:a.id,title:a.title,artist:x.name,year:+String(a.release_date).slice(0,4)||'',rd:a.release_date,cover:a.cover_xl||a.cover_big||'',...(a.record_type==='ep'?{ep:1}:{})})));/* un « EP » d'un seul son est un single */
      const S=await Promise.all(r.map(a=>a.ep?inside(a.dz,lo).then(real).catch(()=>true):true));r=await signe(r.filter((a,i)=>S[i]),x,kn,lo);if(r.length){r.sure=best.k>0;r.nom=x.name;return r}}}catch(e){}
  const ids=[...new Set(found.filter(a=>nq(a.artist)===nq(name)&&a.artistId).map(a=>a.artistId))].slice(0,4);
  const L=await Promise.all(ids.map(id=>itunes(`lookup?country=fr&entity=album&limit=200&id=${id}`).then(d=>uniq((d.results||[]).filter(r=>r.wrapperType==='collection'&&r.trackCount>2).map(fromApple))).catch(()=>[])));
  const R=L.sort((p,q)=>q.length-p.length)[0]||[];R.vide=vu&&!R.length;return R;
}
/* ---------- ce qui manque d'un artiste ----------
   Ni le titre ni l'étiquette « EP » ne suffisent : on ouvre chaque projet et on regarde ses sons.
   On retire : moins de trois vrais sons, les projets où il n'est qu'invité, et ce dont les sons sont déjà dans le carnet. */
const VER='feat|ft|avec|with|prod|remix|mix|edit|version|instrumental|acapella|a cappella|sped|speed|slowed|reverb|screwed|chopped|remaster(?:ed|isé)?|explicit|bonus|live|c&s|extended|radio';
const son=t=>{const x=String(t||'').replace(/f\*+k/ig,'fuck').replace(/s\*+t/ig,'shit').replace(/b\*+h/ig,'bitch').replace(/n\*+a/ig,'nigga'),y=x.replace(new RegExp('\\s*[([](?:[^)\\]]*[\\s.&])?(?:'+VER+')(?=[\\s.)\\]:&])[^)\\]]*[)\\]]','ig'),'').replace(new RegExp('\\s+-\\s+[^-]*\\b(?:'+VER+')\\b[^-]*$','i'),'');return num(nq(y)||nq(x)).replace(/ /g,'')};
/* deux files : la page ouverte passe toujours devant la vérification d'avance (lo) */
const F1=[],F2=[];let occ=false;
const pomp=()=>{if(occ)return;const r=F1.shift()||F2.shift();if(!r)return;occ=true;r();setTimeout(()=>{occ=false;pomp()},125)};
const calm=lo=>new Promise(r=>{(lo?F2:F1).push(r);pomp()});
const dz=(p,n=0,lo=false)=>calm(lo).then(()=>jsonp(DZ+p)).then(d=>{if(d.error){if(d.error.code===4&&n<3)return new Promise(r=>setTimeout(r,2500)).then(()=>dz(p,n+1,lo));throw new Error('deezer')}return d});
const Tk=new Map();
function inside(id,lo){if(!Tk.has(id)){const p=dz(`album/${id}?output=jsonp`,0,lo).then(async d=>{const t=await entier(d,p=>dz(p,0,lo));return{t:[...new Set(t.map(x=>son(x.title)).filter(Boolean))],n:d.nb_tracks||t.length,min:Math.round(secondes(d,t)/60),lb:d.label||'',...(d.available===false?{ko:1}:{}),de:nq((d.artist||{}).name),dn:(d.artist||{}).name||'',upc:d.upc||'',ft:t.flatMap(x=>{const m=/[([](?:feat|ft|avec|with)\.?\s+([^)\]]+)/i.exec(x.title);return m?names(m[1]).map(nq):[]}),by:[...new Set([(d.artist||{}).name,...(d.contributors||[]).map(c=>c.name)].filter(Boolean).map(nq))]}});Tk.set(id,p);p.catch(()=>Tk.delete(id))}return Tk.get(id)}
/* un vrai projet : trois sons différents, ou un long format */
const real=x=>x.t.length>=3||(x.min>=20&&x.t.length>0&&x.t.length===x.n);
const WEEK=6048e5,DK='uziDisco13',memo=()=>MM||(MM=ls.get(DK,{}));let MM=null,GR={},ID={};ls.del('uziDisco');ls.del('uziDisco10');ls.del('uziDisco11');ls.del('uziDisco12');ls.del('uziDisco2');ls.del('uziDisco3');ls.del('uziDisco4');ls.del('uziDisco5');ls.del('uziDisco6');ls.del('uziDisco7');ls.del('uziDisco8');ls.del('uziDisco9');ls.del('uziTitres');
/* autres : { sons : ses sons déjà présents chez d'autres artistes du carnet, all : tout le carnet } */
/* réponses préparées d'avance pour les artistes du premier carnet : { artiste : {t,x,o,d,s} } */
let grn;const graine=()=>grn||(grn=Promise.all([getJ('data/manque.json',{}),getJ('data/identite.json',{})]).then(([g,i])=>{GR=g||{};ID=i||{}}));
/* ---------- est-ce bien lui ? ----------
   Deezer mélange parfois plusieurs artistes du même nom sur une seule page (il y a deux ZEK).
   On part donc de sa page Apple Music à lui, celle d'un album déjà dans le carnet, et on ne garde que ce qui s'y trouve,
   ou ce qui sort sur le même label. Le reste est un doute : on ne le propose pas.
   data/identite.json : les réponses données à la main { artiste : { id, ok:[titres], non:[titres] } } */
const ap=async p=>{const d=await within(itunes(p),9000);if(!d||!d.results)throw new Error('réseau');return d.results};
async function homonymes(name){const k=nq(name);return(await ap(`search?country=fr&media=music&entity=musicArtist&limit=50&term=${encodeURIComponent(name)}`)).filter(r=>nq(r.artistName)===k).map(r=>r.artistId)}
const page=async id=>{const l=(await ap(`lookup?country=fr&entity=album&limit=200&id=${id}`)).filter(r=>r.wrapperType==='collection');return{id,ids:new Set(l.map(r=>String(r.collectionId))),t:[...new Set(l.map(r=>core(strip(r.collectionName))))],l:l.map(r=>({nom:strip(r.collectionName),a:r.artistName||'',i:r.artworkUrl100?big(r.artworkUrl100):'',t:nq(strip(r.collectionName)),n:r.trackCount,y:+String(r.releaseDate).slice(0,4),u:String(r.collectionViewUrl||'').split('?')[0]}))}};
const surPage=(P,c)=>P.t.some(y=>y===c||(Math.min(y.length,c.length)>5&&(y.startsWith(c+' ')||c.startsWith(y+' '))));
/* les titres refusés à la main pour un artiste */
const ecartes=async n=>{await graine();return((ID[nq(n)]||{}).non||[]).map(nq)};
async function identite(name,mine,id,juste){
  const k=nq(name),m=ID[k]||{};id=m.id||id;
  if(!id){const s=mine.find(a=>a.artistId&&nq(a.artist)===k);if(s)id=s.artistId}
  if(!id){const l=[...new Set(mine.map(appleId).filter(Boolean))].slice(0,40);
    if(l.length){const n={};(await ap(`lookup?country=fr&id=${l.join(',')}`)).forEach(r=>{if(r.artistId&&nq(r.artistName)===k)n[r.artistId]=(n[r.artistId]||0)+1});id=(Object.entries(n).sort((p,q)=>q[1]-p[1])[0]||[])[0]}}
  if(id)return juste?{id}:page(id);
  /* on ne le connaît que par un album en commun : parmi ceux qui portent son nom, le bon est celui qui a cet album */
  const h=await homonymes(name);if(!h.length)return null;
  for(const i of h.slice(0,6)){const P=await page(i);if(mine.some(a=>P.ids.has(String(appleId(a)))||P.t.includes(core(a.title)))||(h.length===1&&P.t.length)){P.flou=h.length>=8;return P}}
  return null;
}
/* les gros distributeurs ne prouvent rien : tout le monde passe par eux */
const label=s=>{const x=nq(s);return!x||/\bdk\d?\b|^\d+ |^(independent|independant|autoproduction|self released|universal|sony|warner|capitol|columbia|epic|believe|virgin|polydor|because music|empire|wm)\b/.test(x)?'':x.replace(/ (records?|rec|music|musique|prod|productions?|entertainment|llc|inc|global llc)\b.*$/,'')};
/* sépare les projets sûrs des doutes */
function trier(C,P,k,has){
  const m=ID[k]||{},ok=new Set((m.ok||[]).map(core)),non=new Set((m.non||[]).map(core)),sur=x=>has.has(x.c)||(!!P&&!P.flou&&surPage(P,x.c)),L=new Set(C.filter(sur).map(x=>label(x.i.lb)).filter(Boolean));
  return C.filter(x=>{x.dt=non.has(x.c)||!(ok.has(x.c)||x.a.co||sur(x)||L.has(label(x.i.lb)));return!x.dt})}
/* chaque projet doit pouvoir s'écouter sur Apple Music. Une édition qui n'y est pas laisse sa place à l'album d'origine,
   ou disparaît si l'album est déjà dans le carnet. Rien d'autre à mettre à la place : on la garde, et on le dit (abs) */
function editions(C,P,mine,no){
  if(!P||P.flou||!P.l.length||P.l.length>190||/spotify|deezer|youtube/.test(ls.get('uziApp','')))return C;
  const M=new Set(mine.map(a=>racine(a.title)));C.forEach(x=>x.rc=racine(x.a.title));P.l.forEach(e=>e.rc=racine(e.nom));
  C.forEach(x=>{if(x.a.apple)return;const m=P.l.find(e=>e.u&&nq(e.t).replace(/ /g,'')===nq(x.a.title).replace(/ /g,'')&&Math.abs(e.n-x.i.n)<3)||P.l.find(e=>e.u&&e.rc===x.rc&&e.n===x.i.n&&Math.abs(e.y-x.a.year)<3);if(m)x.a.apple=m.u});
  return C.filter(x=>{if(x.a.apple)return true;
    if(M.has(x.rc))return no(x,'cette édition n\'est pas sur Apple Music, et l\'album est déjà là');
    if(C.some(y=>y!==x&&y.a.apple&&y.rc===x.rc&&cov(y.i.t,x.s||new Set(x.i.t))>=.5))return no(x,'une autre édition est sur Apple Music');
    const m=P.l.filter(e=>e.u&&e.n>2&&e.rc===x.rc).sort((p,q)=>Math.abs(p.n-x.i.n)-Math.abs(q.n-x.i.n))[0];
    if(m){const{dz,...a}=x.a;x.a0=x.a;x.i0=x.i;x.a={...a,title:m.nom,apple:m.u,year:m.y||a.year,cover:m.i||a.cover};x.i={...x.i,n:m.n};x.c=core(m.nom)}else x.a.abs=x.i.ko?2:1;return true})}
/* réponse déjà connue, ou null. Une réponse qui date s'affiche quand même (vieux) : on la revérifie derrière */
function known(name,mine,o={}){
  const has=new Set(mine.map(a=>core(a.title))),k=nq(name),tout=x=>x.o.every(c=>has.has(c)||has.has(core(c)));let c=memo()[k],g=0;
  /* une réponse corrigée depuis (data/manque.json) passe devant celle gardée sur l'appareil */
  if(c&&mode!=='mien'&&GR[k]&&GR[k].t>c.t)c=null;
  if(!c){c=GR[k];g=1;if(!c||(mode==='mien'&&!tout(c)))return null}
  const d=c.d.filter(a=>a.up?mine.some(b=>b.title===a.up):!mine.some(b=>same(a,b)||(!a.plus&&core(b.title)===core(a.title))));d.sure=c.s;
  d.vieux=Date.now()-c.t>WEEK||!tout(c)||(g?mode==='mien':c.x!==(o.sons||[]).length);return plusNeuf(name,mine,d)}
/* les albums tout juste sortis, trouvés par l'accueil (nouv.js, plusieurs fois par jour) : sur la page de l'artiste sans attendre la semaine */
const sortis=(name,mine)=>{const k=nq(name);return(UZI.live.get('uziNeuf',{}).A||[]).filter(a=>Date.now()-Date.parse(a.d)<31*864e5&&names(a.artist).some(x=>nq(x)===k)&&!mine.some(b=>same(a,b)||core(b.title)===core(a.title))).map(({title,artist,year,cover,apple,artistId,n,ep})=>({title,artist,year,cover,apple,artistId,n,ep}))};
function plusNeuf(name,mine,d){d.forEach((a,i)=>{d[i]=juste(a)});const N=sortis(name,mine).filter(a=>!d.some(b=>core(b.title)===core(a.title)));if(!N.length)return d;
  const r=[...d.filter(a=>a.up),...N,...d.filter(a=>!a.up)];r.sure=true;r.vieux=d.vieux;return r}
/* les projets écartés d'un artiste du carnet : jamais proposés, même dans « Ajouter des albums » */
/* ses vidéos sur Apple Music, à partir de son numéro à lui : pas d'homonyme possible. Gardées une semaine */
const video=(r,id)=>({m:r.trackId,t:r.trackName,n:r.artistName,s:r.artistId===+id?1:0,d:String(r.releaseDate||'').slice(0,10),i:String(r.artworkUrl100||'').replace(/\/[^/]*$/,''),u:String(r.trackViewUrl||'').split('?')[0],f:r.kind==='feature-movie'?1:0,e:r.trackExplicitness==='explicit'?1:0});
const VK='uziVideos',videosLa=n=>{const c=ls.get(VK,{})[nq(n)];return c?c.v:null};
async function videos(name,mine,id){
  const k=nq(name),c=ls.get(VK,{})[k];if(c&&Date.now()-c.t<WEEK)return c.v;
  await graine();const P=await identite(name,mine||[],id,true);
  const v=!P||P.flou?[]:(await ap(`lookup?country=fr&entity=musicVideo&limit=200&id=${P.id}`)).filter(r=>r.trackId&&r.wrapperType==='track'&&/video|movie/.test(r.kind||'')).map(r=>video(r,P.id));
  const o=ls.get(VK,{});o[k]={t:Date.now(),v};ls.set(VK,Object.fromEntries(Object.entries(o).sort((p,q)=>q[1].t-p[1].t).slice(0,40)));return v}
/* le numéro Apple de chaque artiste, trouvé par ses albums à lui : Map numéro vers nom */
async function numeros(A,ART){
  await graine();const M=new Map(),C=ls.get('uziNum',{}),reste=[];
  A.forEach(({n,a})=>{const k=nq(n),s=a.find(x=>x.artistId&&nq(x.artist)===k),id=(ID[k]||{}).id||(s&&s.artistId)||(ART||{})[n]||C[k];if(id)M.set(+id,n);else reste.push({n,k,l:a.map(appleId).filter(Boolean)})});
  const l=[...new Set(reste.flatMap(x=>x.l.slice(0,3)))];
  for(let i=0;i<l.length;i+=80)(await ap(`lookup?country=fr&id=${l.slice(i,i+80).join(',')}`)).forEach(r=>{const x=r.artistId&&reste.find(y=>y.k===nq(r.artistName));if(x&&!C[x.k]){C[x.k]=r.artistId;M.set(r.artistId,x.n)}});
  if(l.length)ls.set('uziNum',C);return M}
const idDe=(M,n)=>([...M].find(x=>x[1]===n)||[])[0];
const refus=n=>new Set(((memo()[nq(n)]||GR[nq(n)]||{}).r)||[]);
/* un son déjà entendu, même écrit un peu autrement */
const got=(S,x)=>{if(S.has(x))return true;if(x.length<6)return false;for(const y of S){const[a,b]=x.length<y.length?[x,y]:[y,x];if(a.length>=6&&a.length>=b.length*.7&&b.startsWith(a)&&!/^\d/.test(b.slice(a.length)))return true}return false};
const cov=(t,S)=>t.length?t.filter(x=>got(S,x)).length/t.length:0;
/* les sons de ta version à toi. La source peut n'avoir que la version longue sous le même titre : la durée le dit */
async function yours(a,V){
  const near=V.map(x=>({x,d:a.minutes?Math.abs(x.i.min-a.minutes):0})).sort((p,q)=>p.d-q.d||p.x.i.t.length-q.x.i.t.length)[0];
  if(a.tracklist&&a.tracklist.length)return{t:a.tracklist.map(son),min:+a.minutes||0};
  if(near&&a.minutes&&near.d<=2)return{t:near.x.i.t,min:+a.minutes};
  const id=appleId(a);if(id)try{const d=await dApple(a,id);if(d.tracklist.length)return{t:d.tracklist.map(son),min:+a.minutes||d.minutes||0}}catch(e){}
  if(near)return{t:near.x.i.t,min:+a.minutes||near.x.i.min};
  return{t:(await titles(a)).map(son),min:+a.minutes||0};
}
/* Résultat : ses projets absents (la version la plus complète) ; up = version longue d'un album que tu as déjà ; plus = nombre de sons que tu n'as pas */
async function missing(name,mine,o={}){
  const old=known(name,mine,o);if(old&&!old.vieux&&!o.log)return old;
  const log=o.log||(()=>{}),l=await disco(name,mine,mine,true,o.lo);if(!l.length&&mine.length&&!l.vide)throw new Error('réseau');
  const has=new Set(mine.map(a=>core(a.title))),k=nq(name);let D=[],ok=true;const D0=[];
  if(l.length&&!l[0].dz){const m=new Map();l.forEach(a=>{const c=core(a.title);if(!has.has(c)&&!m.has(c))m.set(c,a)});D=[...m.values()]}
  else if(l.length){
    const Pq=identite(name,mine,o.id);Pq.catch(()=>{});let z=0;const Z=l.length+mine.length,tick=p=>p.finally(()=>o.tick&&o.tick(++z,Z));
    let C=(await Promise.all(l.map(a=>tick(inside(a.dz,o.lo).then(i=>({a,i,c:core(a.title)}),()=>{ok=false;return null}))))).filter(Boolean);
    if(!C.length)throw new Error('réseau');
    const P=await Pq;
    const own=await Promise.all(mine.map(a=>tick(yours(a,C.filter(x=>x.c===core(a.title))).catch(()=>{ok=false;return{t:[],min:0}}).then(y=>({a,...y,s:new Set(y.t)})))));
    const seen=new Set([...own.flatMap(x=>x.t),...(o.sons||[]).map(son)]),no=(x,w)=>{log(x.a,w,x.i);return false},fresh=(x,S)=>x.i.t.filter(t=>!got(S,t));
    C=C.filter(x=>{const i=x.i,a=x.a;
      if(!real(i))return no(x,'trop court');
      if(i.by.length&&!i.by.includes(k)&&!i.by.some(b=>names(b).map(nq).includes(k)))return no(x,'invité');
      if(i.de&&i.de!==k&&i.ft.includes(k)&&!has.has(x.c)&&!a.co)return no(x,'invité sur l\'album d\'un autre');
      if(!has.has(x.c)&&(o.all||[]).some(b=>core(b.title)===x.c&&names(b.artist).some(y=>i.by.includes(nq(y)))))return no(x,'déjà là sous un autre nom');
      x.live=/\b(live|unplugged|en concert)\b/i.test(a.title)&&!has.has(x.c);x.s=new Set(i.t);x.neuf=fresh(x,seen);
      if(/chopped|[s$]crewed|slowed|sped up|instrumental|a ?cappella/i.test(a.title)&&cov(i.t,seen)>=.6)return no(x,'mêmes sons, juste ralentis ou sans voix');return true});
    /* les homonymes dehors */
    if(P)C.forEach(x=>{if(x.a.apple)return;const m=P.l.find(r=>r.u&&r.t===nq(x.a.title)&&r.n===x.i.n&&Math.abs(r.y-x.a.year)<2);if(m)x.a.apple=m.u});
    /* un album en commun porte les deux noms */
    {let q=0;const deux=s=>names(s).length>1&&names(s).some(n=>nq(n)===k);
      await Promise.all(C.map(async x=>{if(x.a.co)return;const m=P&&P.l.find(r=>r.t===nq(x.a.title)&&Math.abs(r.y-x.a.year)<2);if(m){if(deux(m.a))x.a.artist=m.a;return}
        if(x.i.de!==k||x.i.by.length<2||x.i.by.length>3||has.has(x.c)||++q>6)return;const c=await credit(x.a.title,x.i.dn,k,x.i.upc);if(c&&deux(c.artist))Object.assign(x.a,c,{co:1})}))}
    const T=C;C=trier(C,P,k,has);T.forEach(x=>{if(x.dt){no(x,'pas sûr que ce soit lui');D0.push(x)}});{const Z=C;C=editions(Z,P,mine,no);
      /* un lien dont plus rien ne s'écoute ne compte pas : on refait le choix sans lui */
      const M=await muets(Z.map(x=>idLien(x.a.apple))).catch(()=>new Set());
      if(M.size){Z.forEach(x=>{if(!M.has(idLien(x.a.apple)))return;if(x.a0){x.a=x.a0;x.i=x.i0;x.c=core(x.a.title)}delete x.a.apple;x.mu=1});if(P)P.l=P.l.filter(e=>!M.has(idLien(e.u)));C=editions(Z,P,mine,no);C.forEach(x=>{if(x.mu&&!x.a.apple)x.a.abs=3})}}
    /* 1 · versions longues d'un album du carnet : une seule par album, celle qui a le plus de sons en plus */
    const ups=new Map(),rest=[];
    C.forEach(x=>{if(x.live)return rest.push(x);
      const p=own.filter(y=>y.t.length&&(x.c===core(y.a.title)||(y.t.length>2&&cov(x.i.t,y.s)>=.4))&&cov(y.t,x.s)>=.8).sort((a,b)=>(x.c===core(b.a.title))-(x.c===core(a.a.title))||cov(x.i.t,b.s)-cov(x.i.t,a.s))[0];
      if(!p)return rest.push(x);if(x.a.abs)return no(x,'version longue absente d\'Apple Music');if(!x.neuf.length)return no(x,'mêmes sons que '+p.a.title);
      /* pas plus de sons, ou pas plus long : c'est une version ralentie ou une autre orthographe */
      if(x.i.t.length<=p.t.length||(p.min&&x.i.min-p.min<(nq(etq(x.a.title))===nq(etq(p.a.title))?2:1)))return no(x,'pas plus longue que '+p.a.title);
      /* une compilation, ou un son de ta version y manque : on ne remplace pas, on propose à côté */
      if((p.min&&x.i.min>p.min*2.3)||p.t.some(t=>!got(x.s,t)))return rest.push(x);
      const b=ups.get(p.a);x.own=p;x.eq=nq(etq(x.a.title))===nq(etq(p.a.title));
      if(!b||x.neuf.length>b.neuf.length||(x.neuf.length===b.neuf.length&&b.eq&&!x.eq)){if(b)no(b,'version moins complète');ups.set(p.a,x)}else no(x,'version moins complète')});
    /* 2 · les autres, du plus complet au plus court */
    const S=new Set(seen);ups.forEach(x=>x.i.t.forEach(t=>S.add(t)));const keep=[],plus=[];
    rest.sort((p,q)=>q.i.t.length-p.i.t.length).forEach(x=>{
      if(x.live)return keep.some(b=>b.live&&b.c===x.c)?no(x,'même live'):keep.push(x);
      if(has.has(x.c)&&cov(x.i.t,seen)<.3)return no(x,'même titre que dans le carnet');if(has.has(x.c)||cov(x.i.t,seen)>=.6)return plus.push(x);
      const n=fresh(x,S);if(cov(x.i.t,S)>=.7&&n.length<2)return no(x,'mêmes sons qu\'un autre projet');
      if(cov(x.i.t,S)>=.6)return plus.push(x);keep.push(x);x.i.t.forEach(t=>S.add(t))});
    /* 3 · surtout des sons connus, mais quelques-uns que tu n'as nulle part */
    plus.sort((p,q)=>fresh(q,S).length-fresh(p,S).length).forEach(x=>{const n=fresh(x,S);if(n.length<2)return no(x,'mêmes sons que le carnet');
      /* l'album d'origine quand sa version longue est déjà proposée : un seul des deux */
      if(keep.some(b=>!b.live&&(b.c===x.c||b.c.startsWith(x.c+' '))&&b.i.t.length>x.i.t.length&&cov(x.i.t,b.s)>=.6))return no(x,'sa version longue est déjà proposée');x.plus=n.length;x.vu=cov(x.i.t,seen)>=.6;keep.push(x);n.forEach(t=>S.add(t))});
    D=[...[...ups.values()].map(x=>({...x.a,title:x.eq?x.a.title+' (version longue)':x.a.title,n:x.i.n,up:x.own.a.title,plus:x.neuf.length,mp:x.own.min?Math.max(0,x.i.min-x.own.min):0})),...keep.map(x=>({...x.a,...(mine.some(b=>nq(etq(b.title))===nq(etq(x.a.title)))?{title:x.a.title+' (version longue)'}:{}),n:x.i.n,...(x.plus?{plus:x.plus,vu:x.vu}:{})}))];
  }
  D=D.map(juste);D.sort((p,q)=>!!q.up-!!p.up||!!p.abs-!!q.abs||(q.year||0)-(p.year||0));D.sure=!!l.sure;
  if(ok){const M=memo();M[k]={t:Date.now(),x:(o.sons||[]).length,o:[...has],d:D,s:D.sure,...(D0.length?{r:D0.map(x=>x.a.dz)}:{})};const E=Object.entries(M);if(E.length>250){MM=Object.fromEntries(E.sort((p,q)=>q[1].t-p[1].t).slice(0,220));ls.set(DK,MM)}else ls.set(DK,M)}
  return plusNeuf(name,mine,D);
}
/* l'album qu'Apple Music ouvre est parfois une autre édition que celle de la fiche. Rend { n, nom } si le nombre de titres diffère, sinon null */
const EA=new Map();
async function ecart(a,combien){
  const i=numA(a.apple);if(!a.dz||!i||!combien||!navigator.onLine)return null;
  if(!EA.has(i)){const p=within(itunes(`lookup?country=fr&id=${i}`),9000).then(d=>{const r=(d.results||[]).find(r=>r.collectionId);return r?{n:+r.trackCount||0,nom:strip(r.collectionName)}:null});EA.set(i,p);p.catch(()=>EA.delete(i))}
  const r=await EA.get(i).catch(()=>null);return r&&r.n&&r.n!==combien?{n:r.n,nom:nq(etq(r.nom))===nq(etq(a.title))?'':r.nom}:null}
const details=a=>{const id=appleId(a);return id?relay(()=>dApple(a,id),()=>dDeezer(a),o=>o.tracklist.length>0):dDeezer(a)};
const findable=a=>!!(a.dz||appleId(a)||(a.title&&a.artist));

/* ---------- données ---------- */
const net=window.fetch.bind(window);
const getJ=(u,d)=>net(u,{cache:'no-store'}).then(r=>r.ok?r.json():d).catch(()=>d);
let base=null;
const loadBase=()=>base||(base=Promise.all([getJ('data/albums.json',null),getJ('data/queue.json',[]),getJ('data/feats.json',{}),getJ('data/artists.json',{})]).then(([L,Q,F,A])=>({ok:!!L,L:L||[],Q,F,A})));
const featsOf=a=>(a.tracklist||[]).map(t=>{const m=/[([](?:feat|ft|avec|with)\.?\s+([^)\]]+)[)\]]/i.exec(t);return m?[t.replace(m[0],'').trim(),names(m[1])]:null}).filter(Boolean);
/* le même album rangé depuis dans le carnet, même si le crédit y est plus complet (« Caballero & JeanJass ») */
const pareil=(x,y)=>same(x,y)||twin(x,y)||!!(appleId(x)&&appleId(x)===appleId(y))||!!(numA(x.apple)&&numA(x.apple)===numA(y.apple));
/* Akimbo : toute copie restée sur l'appareil (« version longue »…) laisse sa place à celle du carnet */
function repare(Q){
  const k=mode==='mien'?'uziQueue':'uziQAdd',ak=x=>same({title:String(x.title).replace(/\s*[([].*$/,''),artist:x.artist},{title:'Akimbo',artist:'Ziak'});
  const y=Q.find(q=>q.apple&&ak(q)),l=ls.get(k,[]);
  if(!y||!l.some(x=>ak(x)&&(x.apple!==y.apple||x.title!==y.title)))return;
  let mis=false;
  ls.set(k,l.map(x=>{if(!ak(x))return x;if(mode!=='mien'||mis)return null;mis=true;return clean(y)}).filter(Boolean));
  if(mode!=='mien')ls.set('uziQDel',ls.get('uziQDel',[]).filter(d=>!ak(d)));
}
/* un son garde toujours ses invités, partout où il est cité. On compare les titres sans « feat. », puis on reprend le plus complet :
   celui de la liste des titres, sinon les invités relevés pour cet album */
const FT=/\s*(?:[([]\s*(?:feat|ft|avec|with)\b[^)\]]*[)\]]|\s(?:feat|ft)\.?\s.+$)/i,nu=t=>nq(String(t||'').replace(FT,'')),aFt=t=>FT.test(String(t||''));
function invites(a,f){
  const G=new Map((f||[]).map(([t,g])=>[nu(t),g])),plein=t=>{if(!t||aFt(t))return t;const g=G.get(nu(t));return g&&g.length?`${t} (feat. ${g.join(', ')})`:t};
  const T=(a.tracklist||[]).map(plein),son=t=>{if(!t||aFt(t))return t;return T.find(x=>nq(x)===nq(t))||T.find(x=>nu(x)===nu(t))||plein(t)};
  return{...a,...(a.tracklist?{tracklist:T}:{}),...(a.fav_track?{fav_track:son(a.fav_track)}:{}),...(a.re?{re:a.re.map(r=>r.fav_track?{...r,fav_track:son(r.fav_track)}:r)}:{})};
}
/* deux fois le même album dans la pile, ajouté depuis deux artistes : même lien, même numéro, ou même titre et l'un des crédits contient l'autre */
const doublon=(x,y)=>{const i=numA(x.apple),j=numA(y.apple);if(i&&i===j||x.dz&&x.dz===y.dz)return true;if((i&&j)||nq(etq(x.title))!==nq(etq(y.title))||(x.year&&y.year&&Math.abs(juste(x).year-juste(y).year)>1))return false;
  const X=names(x.artist).map(nq),Y=names(y.artist).map(nq);return X.every(n=>Y.includes(n))||Y.every(n=>X.includes(n))};
/* on garde celui au crédit le plus complet, avec ce que l'autre savait en plus */
function sansDoublon(l){const R=[];l.forEach(x=>{const i=R.findIndex(y=>doublon(x,y));if(i<0)return R.push(x);const y=R[i],[a,b]=names(x.artist).length>names(y.artist).length?[x,y]:[y,x];
  R[i]={...a,apple:a.apple||b.apple||'',cover:a.cover||b.cover||'',minutes:a.minutes||b.minutes||0,...(a.dz||b.dz?{dz:a.dz||b.dz}:{}),...(a.feats||b.feats?{feats:a.feats||b.feats}:{})}});return R}
/* le même album en deux éditions presque pareilles (un ou deux sons d'écart) : on n'en montre qu'une, la plus complète. Un live ou un instrumental reste à part */
const AUTRE=/\b(live|en concert|instru\w*|remix\w*|acoustic|acoustique|unplugged|a ?cappella|sessions?|d[ée]mos?|sped|slowed|chopped|[s$]crewed)\b/i;
const jumeaux=(x,y)=>x.minutes>0&&y.minutes>0&&Math.abs(x.minutes-y.minutes)<=8&&Math.abs(x.minutes-y.minutes)<=Math.max(x.minutes,y.minutes)*.25&&AUTRE.test(x.title)===AUTRE.test(y.title)&&racine(x.title)===racine(y.title)&&names(x.artist).some(n=>names(y.artist).some(m=>nq(n)===nq(m)));
function uneEdition(Q){const P=new Map(),dehors=new Set();Q.forEach(x=>{const k=racine(x.title);P.has(k)?P.get(k).push(x):P.set(k,[x])});
  P.forEach(l=>{if(l.length<2)return;const g=[];[...l].sort((p,q)=>(q.minutes||0)-(p.minutes||0)).forEach(x=>{if(g.some(y=>jumeaux(x,y)))dehors.add(x);else g.push(x)})});return dehors.size?Q.filter(x=>!dehors.has(x)):Q}
function ranger(){const k=mode==='mien'?'uziQueue':'uziQAdd',l=ls.get(k,[]),r=sansDoublon(l);if(r.length<l.length)ls.set(k,r)}
/* l'album choisi aujourd'hui suit la correction de son crédit */
function suivre(Q){const p=ls.get('qpick',null);if(!p||Q.some(x=>same(x,p)))return;const x=Q.find(x=>nq(x.title)===nq(p.title)&&names(p.artist).some(n=>names(x.artist).some(m=>nq(m)===nq(n))));if(x)ls.set('qpick',{...p,artist:x.artist})}
/* carnet d'origine : ce que la personne a écrit elle-même (avis, note, sons, date, réécoutes) reste sur sa fiche, même quand l'album arrive aussi dans le carnet du site.
   Le 28 décembre 2026, sept albums ajoutés au site sans leurs avis ont remplacé les fiches complètes : ça ne doit plus pouvoir arriver */
const PERSO=['note','rating','fav_track','recos','date','at'],plein=v=>v!=null&&v!==''&&!(Array.isArray(v)&&!v.length),
perso=p=>({title:p.title,artist:p.artist,...Object.fromEntries(PERSO.filter(k=>plein(p[k])).map(k=>[k,p[k]])),...(p.re&&p.re.length?{re:p.re}:{})}),
couche=(b,l)=>{const p=l.find(x=>same(x,b));if(!p)return b;const{title,artist,re,...r}=p;return{...b,...r,...(re?{re:[...(b.re||[]),...re.filter(x=>!(b.re||[]).some(y=>y.date===x.date))]}:{})}};
async function compose(){
  if(mode!=='visite')ranger();
  const b=await loadBase();let L,Q,F={...b.F},A={...b.A};
  if(mode!=='visite')repare(b.Q);
  if(mode==='mien'){L=ls.get('uziAlbums',[]);Q=ls.get('uziQueue',[]).filter(x=>!L.some(y=>doublon(x,y)));F={}}
  else if(mode==='visite'){L=b.L;Q=b.Q}
  else{
    let P=ls.get('icePending',[]);
    if(b.ok){const left=P.filter(p=>!b.L.some(x=>same(x,p)));if(left.length!==P.length){
      /* on garde d'abord, on range ensuite. Si l'appareil est plein, on ne touche à rien */
      const x=P.filter(p=>!left.includes(p)).map(perso),av=ls.get('uziPerso',null)||[];if(ls.set('uziPerso',[...av.filter(a=>!x.some(y=>same(y,a))),...x.map(y=>({...(av.find(a=>same(a,y))||{}),...y}))])){ls.set('icePending',left);P=left}else P=left}}
    const re=ls.get('uziRe',[]),add=ls.get('uziQAdd',[]),del=ls.get('uziQDel',[]);
    const pe=ls.get('uziPerso',null)||[];L=[...b.L.map(a=>couche(a,pe)),...P].map(a=>{const r=re.filter(x=>same(x,a));return r.length?{...a,re:[...(a.re||[]),...r]}:a});
    const tous=[...b.Q,...b.L];Q=[...b.Q.filter(x=>!del.some(d=>same(d,x))),...add.filter(x=>!tous.some(y=>pareil(x,y)))].filter(x=>!P.some(p=>same(x,p)||(add.some(d=>same(d,x))&&doublon(x,p)))&&!(add.some(d=>same(d,x))&&b.L.some(y=>same(x,y))));
  }
  L=L.map(juste);Q=Q.map(juste);Q=uneEdition(Q);if(mode!=='visite')suivre(Q);
  L=L.map(a=>invites(a,F[a.title]));
  L.forEach(a=>{if(!F[a.title]){const f=featsOf(a);if(f.length)F[a.title]=f}});
  Q.forEach(a=>{if(!F[a.title]&&a.feats&&a.feats.length)F[a.title]=a.feats});
  if(mode!=='visite')[...L,...Q].forEach(a=>{if(a.artistId&&!A[a.artist])A[a.artist]=a.artistId});
  [...L,...Q].forEach(a=>{if(a.cover){coverTitle[a.cover]=a.title}});
  return{L,Q,F,A,ok:b.ok||mode==='mien'};
}
const data=compose();
/* les albums ajoutés depuis Deezer portaient le nom de l'artiste cherché, même quand il n'y était qu'invité ou qu'ils étaient deux.
   Une fois par album, Apple dit à qui il est crédité, et la pile est remise d'aplomb */
async function credits(){
  if(mode==='visite'||!navigator.onLine)return;const k=mode==='mien'?'uziQueue':'uziQAdd',vu=new Set(ls.get('uziCred',[])),l=ls.get(k,[]).filter(x=>x.dz&&numA(x.apple)&&!vu.has(x.dz)).slice(0,120);if(!l.length)return;
  const{Q}=await data;let bouge=false;
  for(let i=0;i<l.length;i+=40){const b=l.slice(i,i+40),d=await within(itunes(`lookup?country=fr&id=${b.map(x=>numA(x.apple)).join(',')}`),12000).catch(()=>null);if(!d||!d.results)return;
    for(const x of b){const r=d.results.find(r=>String(r.collectionId)===numA(x.apple));if(!r)continue;
      const n=names(r.artistName),moi=names(x.artist).map(nq);let a='';
      if(moi.some(m=>n.some(y=>nq(y)===m))){if(n.length>moi.length)a=r.artistName}
      /* ni l'un ni l'autre ne le citent : il n'était qu'invité */
      else{const v=await inside(x.dz,true).catch(()=>null);if(!v)continue;if(v.dn&&!names(v.dn).some(y=>moi.includes(nq(y))))a=r.artistName}
      vu.add(x.dz);if(!a||nq(a)===nq(x.artist))continue;
      const q=Q.find(y=>same(y,x)),p={artist:a,artistId:r.artistId};bouge=true;
      if(ls.get(k,[]).some(y=>same(y,{...x,...p})))db.unqueue(x);else db.patch(x,p);
      if(q){if(Q.some(y=>y!==q&&same(y,{...x,...p})))Q.splice(Q.indexOf(q),1);else Object.assign(q,p)}}
    ls.set('uziCred',[...vu].slice(-900))}
  if(!bouge)return;
  /* un crédit corrigé peut en rejoindre un autre déjà là, dans la pile ou parmi les albums écoutés */
  ranger();const{L}=await data;for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(!l.some(x=>x.dz===q.dz))continue;if(L.some(y=>doublon(q,y))||Q.some((y,j)=>j<i&&doublon(q,y)))Q.splice(i,1)}
  suivre(Q);if(window.UZI.soft)window.UZI.soft()}
data.then(()=>setTimeout(()=>credits().catch(()=>{}),4000));
// les modules lisent data/*.json : on leur sert le carnet composé
window.fetch=function(input,init){
  const u=typeof input==='string'?input:(input&&input.url)||'',m=/data\/(albums|queue|feats|artists)\.json/.exec(u);
  if(!m)return net(input,init);
  return data.then(d=>new Response(JSON.stringify(d[{albums:'L',queue:'Q',feats:'F',artists:'A'}[m[1]]]),{status:200,headers:{'Content-Type':'application/json'}}));
};
/* écritures */
const clean=a=>({title:a.title,artist:a.artist||'',year:a.year||'',cover:a.cover||'',apple:a.apple||'',minutes:a.minutes||0,...(a.artistId?{artistId:a.artistId}:{}),...(a.genre?{genre:a.genre}:{}),...(a.dz?{dz:a.dz}:{}),...(a.abs&&!a.apple?{abs:a.abs}:{}),...(a.feats&&a.feats.length?{feats:a.feats}:{})});
/* la note et l'avis se modifient pendant 24 h après leur ajout, ensuite ils restent la trace du jour.
   Les fiches d'avant cette règle ont 24 h à partir de sa mise en ligne */
const DEPUIS=1798065549920,reste=a=>Math.max(0,864e5-(Date.now()-Math.max(+a.at||+a.sentAt||0,DEPUIS)));
const K=()=>mode==='mien'?'uziAlbums':'icePending';
/* plus de place : ce qui se retrouve en ligne (vidéos, titres, couleurs) s'efface d'abord. Le carnet passe avant tout */
const CACHES=['uziVideos','tranches2','uziTitres2','uziDisco13','uziNeuf','uziDz','uziNum','uziVis','uziMuet','uziCred'];
const vide=()=>{CACHES.forEach(ls.del);MM=null};
const write=(k,v)=>{if(ls.set(k,v))return;vide();if(!ls.set(k,v))throw new Error('Plus de place dans ce navigateur. Exporte ton carnet, puis réessaie.')};
const db={
  local:a=>mode==='mien'||ls.get('icePending',[]).some(x=>same(x,a)),
  listen(a){
    const e={date:a.date,released:'',label:'',duration:'',origin:'',tracklist:[],genre:'',...a,at:Date.now(),rating:a.rating==null?null:a.rating,cover:a.cover||''};delete e.id;delete e.re;delete e.dz;
    if(mode==='origine'){e.pending=true;e.sentAt=Date.now();e.producers=e.producers||'À compléter'}
    const L=ls.get(K(),[]).filter(x=>!same(x,e));write(K(),[...L,e]);
    if(mode==='mien')write('uziQueue',ls.get('uziQueue',[]).filter(x=>!same(x,e)));
  },
  edit(a,p){
    /* une fiche du carnet du site : ce qu'on y change est gardé à part, par-dessus */
    if(mode==='origine'&&!db.local(a)){const l=ls.get('uziPerso',null)||[],o=l.find(x=>same(x,a))||{title:a.title,artist:a.artist};return write('uziPerso',[...l.filter(x=>x!==o),{...o,...p}])}
    write(K(),ls.get(K(),[]).map(x=>same(x,a)?{...x,...p,sent:false}:x))},
  remove(a){write(K(),ls.get(K(),[]).filter(x=>!same(x,a)))},
  again(a,p){
    if(db.local(a))return write(K(),ls.get(K(),[]).map(x=>same(x,a)?{...x,re:[...(x.re||[]),p],sent:false}:x));
    write('uziRe',[...ls.get('uziRe',[]),{title:a.title,artist:a.artist,...p}]);
  },
  queue(a){a=clean(a);if(mode==='mien')return write('uziQueue',[...ls.get('uziQueue',[]).filter(x=>!same(x,a)),a]);
    write('uziQDel',ls.get('uziQDel',[]).filter(x=>!same(x,a)));write('uziQAdd',[...ls.get('uziQAdd',[]).filter(x=>!same(x,a)),a])},
  /* complète un album de la pile sans toucher au reste */
  /* annule un unqueue */
  back(a){const d=ls.get('uziQDel',[]);if(mode!=='mien'&&d.some(x=>same(x,a)))write('uziQDel',d.filter(x=>!same(x,a)));else db.queue(a)},
  patch(a,p){const k=mode==='mien'?'uziQueue':'uziQAdd',l=ls.get(k,[]);if(!l.some(x=>same(x,a)))return false;write(k,l.map(x=>same(x,a)?clean({...x,...p}):x));return true},
  unqueue(a){if(mode==='mien')return write('uziQueue',ls.get('uziQueue',[]).filter(x=>!same(x,a)));
    const add=ls.get('uziQAdd',[]);if(add.some(x=>same(x,a)))write('uziQAdd',add.filter(x=>!same(x,a)));else write('uziQDel',[...ls.get('uziQDel',[]),{title:a.title,artist:a.artist}])}
};
/* message pour Claude : tout ce qui n'est que sur cet appareil (carnet d'origine) */
function changes(all){const f=x=>all||!x.sent;return{P:ls.get('icePending',[]).filter(f),R:ls.get('uziRe',[]).filter(f),A:ls.get('uziQAdd',[]).filter(f),D:ls.get('uziQDel',[]).filter(f)}}
function message(){
  const c=changes(),o=['Bakus · mes changements'],lk=a=>a.apple?' · '+a.apple:'';
  c.P.forEach(a=>{o.push('',`Album écouté : ${a.title} — ${a.artist}${a.year?` (${a.year})`:''}${lk(a)}`,`Écouté le : ${fdate(a.date)}`,`Note : ${a.rating==null?'pas noté':fr(a.rating)+'/10'}`);if(a.fav_track)o.push('Son préféré : '+a.fav_track);if(a.note)o.push('Mon avis : '+a.note);(a.re||[]).forEach(r=>o.push(`Réécouté le ${fdate(r.date)} : ${r.rating==null?'pas noté':fr(r.rating)+'/10'}${r.note?' · '+r.note:''}`))});
  if(c.R.length)o.push('','Réécoutes :',...c.R.map(r=>`- ${r.title} — ${r.artist}, le ${fdate(r.date)} : ${r.rating==null?'pas noté':fr(r.rating)+'/10'}${r.fav_track?' · son préféré : '+r.fav_track:''}${r.note?' · '+r.note:''}`));
  if(c.A.length)o.push('','Nouveaux albums à écouter :',...c.A.map(a=>`- ${a.title} — ${a.artist}${a.year?` (${a.year})`:''}${lk(a)}`));
  if(c.D.length)o.push('','À retirer de la pile :',...c.D.map(a=>`- ${a.title} — ${a.artist}`));
  return o.join('\n');
}
function markSent(){for(const k of['icePending','uziRe','uziQAdd','uziQDel'])ls.set(k,ls.get(k,[]).map(x=>({...x,sent:true})))}

/* ---------- petits outils d'interface ---------- */
let tt;function toast(a,b){const t=document.getElementById('toast');if(!t)return;t.innerHTML=`${esc(a)}${b?`<small>${esc(b)}</small>`:''}`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3000)}
/* tab vide : on revient exactement où on était */
function reload(a,b,tab,artist){try{sessionStorage.setItem('uziNext',JSON.stringify({a,b,tab,artist,at:UZI.place&&UZI.place()}))}catch(e){}location.reload()}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}x.remove();return ok}}
const stack=[];
function sheet(html,cls=''){
  const o=document.createElement('div');o.className='ov '+cls;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML=`<div class="ovc" tabindex="-1">${html}</div>`;document.body.appendChild(o);const last=document.activeElement;
  const close=()=>{const i=stack.indexOf(o);if(i<0)return;stack.splice(i,1);o.classList.remove('show');if(!stack.length)document.documentElement.classList.remove('lock');setTimeout(()=>o.remove(),260);o.onclose&&o.onclose();try{last&&last.focus({preventScroll:true})}catch(e){}};
  const ti=o.querySelector('h2');o.setAttribute('aria-label',ti?ti.innerText.replace(/\s+/g,' ').trim()||ti.textContent:'Fenêtre');
  o.close=close;stack.push(o);pousse();document.documentElement.classList.add('lock');
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))close()});
  o.firstChild.focus({preventScroll:true});requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add('show')));return o;
}
/* le bouton retour du téléphone ferme la fenêtre ouverte, puis ramène à l'accueil, au lieu de quitter UZI */
const pousse=()=>{try{if(!(history.state&&history.state.uzi))history.pushState({uzi:1},'')}catch(e){}};
addEventListener('popstate',()=>{const o=stack[stack.length-1],seuil=document.documentElement.classList.contains('seuil');
  if(o){if(seuil&&stack.length===1&&!o.querySelector('.pq [data-b]'))return;const r=o.querySelector('.pq [data-b]');r?r.click():o.close();if(stack.length)pousse();else if(UZI.tab&&UZI.tab()!=='today')pousse();return}
  if(UZI.tab&&UZI.tab()!=='today')window.ICEtab('today')});
addEventListener('keydown',e=>{if(!stack.length)return;const o=stack[stack.length-1];
  if(e.key==='Escape'&&!document.documentElement.classList.contains('seuil')){e.stopImmediatePropagation();o.close()}
  if(e.key==='Tab'){const f=[...o.querySelectorAll('button,a[href],input,textarea,select,summary')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===o.firstChild)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}}},true);
/* les titres d'un album : ceux de la fiche, sinon cherchés une fois puis gardés ici */
async function titles(a){
  if(a.tracklist&&a.tracklist.length)return a.tracklist;
  /* la version compte : un autre lien, ce sont d'autres titres */
  const k=nq(a.title)+'|'+nq(a.artist)+'|'+(appleId(a)||a.dz||''),m=ls.get('uziTitres2',{});if(m[k])return m[k];
  const t=(await details(a)).tracklist||[];if(!t.length)throw new Error('vide');
  const n=ls.get('uziTitres2',{}),e=Object.entries(n).slice(-250);e.push([k,t]);ls.set('uziTitres2',Object.fromEntries(e));return t;
}
const amLink=a=>a.apple||'https://music.apple.com/fr/search?term='+encodeURIComponent(a.title+' '+a.artist);

window.UZI={juste,ls,ecart,uneEdition,muets,lienSur,idLien,racine,editions,entier,secondes,esc,nq,nu,ecartes,reste,invites,same,jours,serie,danger,record,dkey,pd,MO,fdate,hash,fr,names,thumb,gen,img,palette,search,disco,core,twin,missing,known,graine,refus,sortis,videos,videosLa,video,numeros,idDe,apple:ap,homonymes,appleLink,details,appleId,findable,data,db,vide,pousse,changes,message,markSent,toast,reload,copy,sheet,amLink,titles,featsOf,jsonp,welcome,
  get mode(){return mode},setMode(m){mode=m;if(m==='visite')tab.set('on',1);else{tab.del('on');ls.set('uziMode',m)}},get open(){return stack.length},
  name:()=>ls.get('uziName',''),
  /* en visite, l'album tiré et la bulle ne vivent que le temps de l'onglet : le vrai carnet de l'appareil n'est jamais touché */
  get live(){return mode==='visite'?tab:ls},
  pick(){const p=UZI.live.get('qpick',null);return p&&p.date===dkey()?p:null},setPick(a){UZI.live.set('qpick',{date:dkey(),title:a.title,artist:a.artist})}};

/* un nouveau jour : l'accueil repart à zéro */
const day=dkey();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dkey()!==day&&!stack.length)location.reload()});
if(mode!=='visite'&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
/* hors ligne */
if('serviceWorker'in navigator&&/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  /* du nouveau est arrivé pendant qu'on affichait la copie : un petit bouton pour le voir, sinon ça se fait tout seul en quittant l'appli */
  let maj=false;const libre=()=>!stack.length&&!ls.get('uziBulle',null)&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'');
  navigator.serviceWorker.addEventListener('message',e=>{const m=e.data&&e.data.maj;if(!m||maj||(m==='data'&&mode==='mien'))return;maj=true;
    const b=document.createElement('button');b.type='button';b.className='maj';b.textContent='Nouveautés prêtes. Afficher';b.onclick=()=>reload('','',null);document.body.appendChild(b);setTimeout(()=>b.classList.add('on'),50);setTimeout(()=>{b.classList.remove('on');setTimeout(()=>b.remove(),400)},9000)});
  document.addEventListener('visibilitychange',()=>{if(maj&&document.hidden&&libre())reload('','',null)})}
function off(){let b=document.getElementById('offl');if(!navigator.onLine){if(!b){b=document.createElement('div');b.id='offl';b.textContent='Hors ligne, ton carnet reste là';document.body.appendChild(b)}}else if(b)b.remove()}
addEventListener('online',off);addEventListener('offline',off);addEventListener('DOMContentLoaded',off);
})();
