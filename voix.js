/* Bakus · l'avis vocal : dix secondes, à la place (ou en plus) de l'avis écrit.
   Le son reste sur l'appareil (IndexedDB). uziVoix ne garde que la fiche de chaque voix : l'album, la date, la durée et la forme de l'onde */
(()=>{
const U=UZI,{ls,esc,nq}=U,MAX=10,N=42,K='uziVoix';
const AC=window.AudioContext||window.webkitAudioContext,ok=!!(window.indexedDB&&window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
/* ---------- le tiroir des sons ---------- */
let D=null;
const ouvre=()=>D||(D=new Promise((y,n)=>{const r=indexedDB.open('uziVoix',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>y(r.result);r.onerror=()=>{D=null;n(r.error)}}));
const tx=(m,f)=>ouvre().then(d=>new Promise((y,n)=>{const t=d.transaction('v',m),q=f(t.objectStore('v'));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>n(t.error)}));
const lis=id=>tx('readonly',s=>s.get(id)).catch(()=>null),jette=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
const nom=()=>'v'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
const fiches=()=>ls.get(K,null)||[],de=a=>fiches().filter(x=>U.same(x,a)).sort((p,q)=>String(p.date).localeCompare(String(q.date)));
const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};

/* ---------- le lecteur ---------- */
const onde=w=>[...String(w||'').padEnd(N,'1').slice(0,N)].map(c=>`<i style="--v:${Math.max(.08,(+c||0)/9)}"></i>`).join('');
let joue=null;
const PL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2 18.4 12 8 18.8Z"/></svg>',PA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/></svg>';
/* le son est chargé d'avance : l'iPhone ne joue que ce qui part tout de suite sous le doigt */
function lecteur(x,dit){
  const e=document.createElement('div');e.className='vxl';e.innerHTML=`<button type="button" class="vxp" aria-label="Écouter">${PL}</button><div><div class="vxo" aria-hidden="true">${onde(x.w)}</div><small>${dit?esc(dit)+', ':''}${x.s} seconde${x.s>1?'s':''}</small></div>`;
  const b=e.querySelector('button'),B=[...e.querySelectorAll('.vxo i')];let a=null,u='';
  const fin=()=>{b.innerHTML=PL;b.setAttribute('aria-label','Écouter');B.forEach(i=>i.classList.remove('on'));if(joue===a)joue=null};
  lis(x.id).then(r=>{if(!r){e.classList.add('absent');b.disabled=true;e.querySelector('small').textContent='Cette voix est restée sur l\'appareil où tu l\'as enregistrée.';return}
    u=URL.createObjectURL(new Blob([r.b],{type:r.t}));a=new Audio(u);a.preload='auto';a.onended=fin;a.onpause=fin});
  b.onclick=()=>{if(!a)return;if(!a.paused)return a.pause();if(joue)joue.pause();session('playback');joue=a;a.currentTime=0;
    a.play().then(()=>{b.innerHTML=PA;b.setAttribute('aria-label','Arrêter');const t=()=>{if(a.paused||!e.isConnected){if(!e.isConnected)a.pause();return}const p=a.currentTime/x.s*N;B.forEach((i,k)=>i.classList.toggle('on',k<p));requestAnimationFrame(t)};t()}).catch(()=>U.toast('Le son n\'a pas pu partir','Réessaie dans un instant.'))};
  return e}
/* toutes les voix d'un album, à la suite de l'avis écrit */
function pose(h,a){if(!h)return;de(a).forEach((x,i)=>h.appendChild(lecteur(x,(i?'Ta voix, le ':'Ta voix du ')+U.fdate(x.date,false))))}

/* ---------- l'enregistrement ---------- */
/* vx : la voix déjà faite, ou null. change(vx) prévient la fiche. garde(id) : cette voix est déjà dans le carnet, on ne l'efface pas en la refaisant */
function bloc(h,vx,change,garde){
  let R=null;
  const repos=()=>{h.className='vx';h.innerHTML=`<p>Dis-le comme ça vient.</p><button type="button" class="vxr" aria-label="Commencer l'enregistrement"><i></i></button><small>Dix secondes, pas plus.</small><p class="vxe" role="alert"></p>`;h.querySelector('.vxr').onclick=part},
  fait=()=>{h.className='vx fait';h.innerHTML='';h.appendChild(lecteur(vx));const b=document.createElement('button');b.type='button';b.className='vxf';b.textContent='Refaire';b.onclick=()=>{if(joue)joue.pause();const v=vx;vx=null;if(!garde(v.id))jette(v.id);change(null);repos()};h.appendChild(b)},
  dit=t=>{const e=h.querySelector('.vxe');if(e)e.textContent=t};
  async function part(){
    if(R)return;R={};if(joue)joue.pause();const bt=h.querySelector('.vxr');bt.disabled=true;session('play-and-record');let f;
    try{f=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
    catch(e){R=null;session('auto');bt.disabled=false;return dit(/NotAllowed|Security/.test(e.name)?'Le micro est bloqué. Autorise-le pour Bakus dans les réglages de ton téléphone, puis réessaie.':'Je ne trouve pas de micro.')}
    const lache=()=>f.getTracks().forEach(t=>t.stop());if(!h.isConnected){R=null;session('auto');return lache()}
    const t=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(x=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x)),M=[],P=[];let rec,cx=null,an=null;
    try{rec=new MediaRecorder(f,{...(t?{mimeType:t}:{}),audioBitsPerSecond:64000})}catch(e){lache();R=null;session('auto');bt.disabled=false;return dit('Ce navigateur ne sait pas enregistrer.')}
    try{cx=new AC();if(cx.state==='suspended')cx.resume();an=cx.createAnalyser();an.fftSize=1024;cx.createMediaStreamSource(f).connect(an)}catch(e){an=null}
    const buf=an&&new Uint8Array(an.fftSize);
    h.className='vx dit';h.innerHTML=`<b class="vxn" aria-live="off">${MAX}</b><div class="vxo" aria-hidden="true">${onde('0'.repeat(N))}</div><button type="button" class="vxs">C'est dit</button>`;
    const nb=h.querySelector('.vxn'),B=[...h.querySelectorAll('.vxo i')];let d0=performance.now(),stop=0;
    const arrete=()=>{if(stop)return;stop=1;try{rec.stop()}catch(e){fini()}};
    h.querySelector('.vxs').onclick=arrete;
    const cache=()=>{if(document.hidden)arrete()};document.addEventListener('visibilitychange',cache);
    f.getTracks()[0].addEventListener('ended',arrete);
    rec.ondataavailable=e=>{if(e.data&&e.data.size)M.push(e.data)};
    const fini=async()=>{
      document.removeEventListener('visibilitychange',cache);clearInterval(tic);lache();if(cx)cx.close().catch(()=>{});session('auto');R=null;
      const s=Math.min(MAX,Math.max(1,Math.round((performance.now()-d0)/1000))),bl=new Blob(M,{type:rec.mimeType||t||'audio/mp4'});
      if(!bl.size||performance.now()-d0<600){repos();return dit('C\'était trop court. Réessaie.')}
      const mx=Math.max(.05,...P),w=Array.from({length:N},(_,i)=>{const z=P.slice(Math.floor(i*P.length/N),Math.max(Math.floor(i*P.length/N)+1,Math.floor((i+1)*P.length/N)));return Math.min(9,Math.max(1,Math.round(Math.max(0,...z)/mx*9)))}).join('');
      const x={id:nom(),s,w};
      try{const b=await bl.arrayBuffer();await tx('readwrite',o=>o.put({b,t:bl.type,at:Date.now()},x.id))}catch(e){repos();return dit('Plus de place sur cet appareil pour garder ta voix.')}
      if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
      vx=x;change(x);if(h.isConnected)fait()};
    rec.onstop=fini;rec.start(500);d0=performance.now();
    const tic=setInterval(()=>{const e=(performance.now()-d0)/1000;let v=0;if(an){an.getByteTimeDomainData(buf);let s=0;for(const x of buf)s+=(x-128)*(x-128);v=Math.min(1,Math.sqrt(s/buf.length)/42)}P.push(v);
      if(!h.isConnected)return arrete();nb.textContent=Math.max(0,Math.ceil(MAX-e));B.forEach((i,k)=>{if(k===Math.min(N-1,Math.floor(e/MAX*N))){i.classList.add('on');i.style.setProperty('--v',Math.max(.08,+i.style.getPropertyValue('--v')||0,v*1.4>1?1:v*1.4))}});if(e>=MAX)arrete()},60);
  }
  vx?fait():repos();
}
/* range la voix avec l'album : une par écoute, la nouvelle remplace l'ancienne */
function range(a,vx,date,av){
  const l=fiches(),o=av?l.filter(x=>x.id===av.id):[];
  if(vx&&av&&vx.id===av.id)return ls.set(K,l.map(x=>x.id===av.id?{...x,date}:x));
  o.forEach(x=>jette(x.id));const r=l.filter(x=>!o.includes(x));
  if(vx)r.push({title:a.title,artist:a.artist,date,...vx});if(vx||o.length)ls.set(K,r)}
const oublie=a=>{const l=fiches(),o=l.filter(x=>U.same(x,a));if(!o.length)return;o.forEach(x=>jette(x.id));ls.set(K,l.filter(x=>!o.includes(x)))};
const vide=()=>tx('readwrite',s=>s.clear()).catch(()=>{});
U.voix={ok,de,pose,bloc,range,oublie,vide};
})();
