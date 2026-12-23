/* UZI · la bulle : l'écoute plein écran. L'état survit si on part dans son appli de musique. */
(()=>{
const U=UZI,{esc,img}=U,K='uziBulle';
let s=null,o=null,tick=0,wake=null;
const save=()=>U.live.set(K,s),vis=()=>U.mode==='visite';
const el=()=>s.acc+(s.run?Date.now()-s.start:0);
const mm=ms=>{const t=Math.floor(ms/1000);return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
async function lock(){try{if(s&&s.run&&!document.hidden&&navigator.wakeLock)wake=await navigator.wakeLock.request('screen')}catch(e){}}
function unlock(){try{wake&&wake.release()}catch(e){}wake=null}
function open(a){
  const cur=U.live.get(K,null);
  if(cur&&U.same(cur,a))s=cur;
  else s={title:a.title,artist:a.artist,year:a.year,cover:a.cover,apple:a.apple,minutes:a.minutes||0,artistId:a.artistId,start:Date.now(),day:U.dkey(),acc:0,run:true,fav:'',note:'',tracks:a.tracklist||[]};
  save();
  o=U.sheet(`<div class="bu"><div class="bubg"></div>
  <div class="butop"><button class="ic" data-x aria-label="Réduire la bulle"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button><span id="buEnd"></span><button class="ic" id="buQ" aria-label="Arrêter cette écoute"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="orb" id="buOrb"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="r0" cx="100" cy="100" r="96"/><circle class="r1" id="buR" cx="100" cy="100" r="96" pathLength="100"/></svg><button id="buP" aria-label="Pause ou reprise">${img(s,1000)}<i></i></button></div>
  <h2>${esc(s.title)}</h2><p class="ar">${esc(s.artist)}</p><p class="tm" id="buT"></p>
  <div class="cta">${U.mus(s,{c:'b1',p:'Ouvrir ',v:'Lancer l\'album'})}</div>
  <details class="buN"${s.note||s.fav?' open':''}><summary>Mes impressions à chaud</summary><textarea id="buNo" aria-label="Mes impressions" placeholder="Une phrase, un son, ce que ça te fait…">${esc(s.note)}</textarea><div id="buTr"></div>${vis()?'<p class="sm">Tu visites : rien n\'est gardé après.</p>':''}</details>
  <button class="b1 end" id="buF">${vis()?'C\'est fini':'C\'est fini, je note'}</button></div>`,'full bub');
  U.palette(s).then(p=>{if(o){o.style.setProperty('--h1',p.vdom);o.style.setProperty('--h2',p.vacc)}});
  const $=q=>o.querySelector(q);
  $('#buP').onclick=()=>{if(s.run){s.acc=el();s.run=false;unlock()}else{s.start=Date.now();s.run=true;lock()}save();draw()};
  $('#buNo').oninput=e=>{s.note=e.target.value;save()};
  $('#buF').onclick=()=>{if(vis()){U.live.del(K);const c=o;s=null;c.close();return U.invite('Garde<br>cette trace.','Avec ton carnet, tu notes l\'album, ton son préféré et ce que ça t\'a fait. Et tu retrouves tout.')}const p={note:s.note,fav_track:s.fav,tracks:s.tracks,fromB:true,date:s.day||U.dkey(new Date(s.start))},a2={...s};o.close();U.note(a2,p)};
  let sure=0;$('#buQ').onclick=()=>{if(!sure){sure=1;$('#buEnd').textContent='Touche encore pour arrêter';setTimeout(()=>{sure=0;draw()},2600);return}U.live.del(K);const c=o;s=null;c.close();U.toast('Écoute arrêtée',vis()?'':'L\'album reste dans ta pile.')};
  o.onclose=()=>{clearInterval(tick);unlock();o=null;U.homeRender&&U.homeRender()};
  tracks();if(!s.tracks.length&&U.findable(s))U.details(s).then(d=>{if(!s)return;s.tracks=d.tracklist||[];if(!s.minutes&&d.minutes)s.minutes=d.minutes;save();if(o)tracks()}).catch(()=>{});
  tick=setInterval(draw,1000);draw();lock();
}
function tracks(){const b=o.querySelector('#buTr');if(!s.tracks.length){b.innerHTML='';return}
  b.innerHTML=`<p>Touche ton préféré</p><div class="tr">${s.tracks.map((t,k)=>`<button data-k="${k}" aria-pressed="${t===s.fav}">${esc(t)}</button>`).join('')}</div>`;
  b.onclick=e=>{const x=e.target.closest('button');if(!x)return;const t=s.tracks[+x.dataset.k];s.fav=s.fav===t?'':t;save();b.querySelectorAll('button').forEach((y,k)=>y.setAttribute('aria-pressed',s.tracks[k]===s.fav))}}
function draw(){if(!o||!s)return;const e=el(),T=s.minutes*6e4,$=q=>o.querySelector(q);
  $('#buOrb').classList.toggle('off',!s.run);$('#buT').textContent=s.minutes?`${mm(Math.min(e,T))} sur ${s.minutes} min`:mm(e);
  $('#buR').style.strokeDashoffset=T?100-Math.min(100,e/T*100):100;
  const f=$('#buEnd');if(f.textContent!=='Touche encore pour arrêter'){const left=T-e;f.textContent=!s.run?'En pause':!T?'':left<=0?'Dernière note passée':'Fini vers '+new Date(Date.now()+left).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&o){draw();lock()}});
UZI.bulle=open;UZI.bulleEnd=()=>U.live.del(K);
})();
