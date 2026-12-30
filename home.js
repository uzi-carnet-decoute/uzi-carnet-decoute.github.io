/* UZI · accueil : le rituel du jour, « j'ai … minutes », retrouvailles */
(()=>{
const U=UZI,{esc,img,dkey,pd}=U,$=id=>document.getElementById(id);
const root=document.documentElement.style,H=$('home');
let L=[],Q=[],rolling=false,again=false;
const today=dkey(),NOW=()=>new Date().getHours();
const shuffle=x=>{x=[...x];for(let k=x.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[x[k],x[j]]=[x[j],x[k]]}return x};
let couleur=null;const tint=a=>{if(!a){root.removeProperty('--h1');root.removeProperty('--h2');H.classList.remove('col');return}couleur=U.palette(a).then(p=>{root.setProperty('--h1',p.vdom);root.setProperty('--h2',p.vacc);H.classList.add('col')})};
const picked=()=>{const p=U.pick();return p?[...Q,...L].find(a=>a.title===p.title&&(!p.artist||U.nq(a.artist)===U.nq(p.artist))):null};

function render(){
  if(dkey()!==today&&!U.open&&!rolling)return location.reload();
  const b=U.live.get('uziBulle',null),done=L.filter(a=>U.jours(a).includes(today)),w=picked();
  if(b)return inBubble(b);
  if(done.length&&!again)return finished(done);
  if(w&&!L.includes(w))return chosen(w);
  choose();
}
/* 1 · choisir */
function choose(){
  tint(null);
  if(!Q.length){H.innerHTML=`<h1>Ta pile<br>est vide.</h1><p class="lead">Ajoute les albums que tu veux écouter. Chaque jour, tu en tires un.</p><div class="cta"><button class="b1" id="hFill">Propose-moi des albums</button><button class="b2" id="hAdd">J'en ajoute un</button></div>`;$('hAdd').onclick=()=>U.add();$('hFill').onclick=()=>U.fill();return}
  H.innerHTML=`<h1>${NOW()<18?'Quel album<br>aujourd\'hui ?':'Un album<br>ce soir ?'}</h1>
  <div class="reel" id="reel"><div class="track" id="track"></div><div class="needle"></div></div>
  <div class="cta"><button class="b1" id="roll">Tirer un album</button></div>
  <p class="lead sm" id="hq">${Q.length} album${Q.length>1?'s':''} t'attend${Q.length>1?'ent':''} dans la pile.${U.mode!=='visite'&&U.serie(L.flatMap(U.jours)).joker?'<br>Hier a sauté, mais ton joker garde ta série.':''}${U.surprise(L.length)?`<br>${U.surprise(L.length)}`:''}</p>${Q.length<8?'<button class="lk" id="hFill">Remplir ma pile</button>':''}`;
  if($('hFill'))$('hFill').onclick=()=>U.fill();
  lay(null);$('roll').onclick=roll;
}
let target=0;
function lay(win){
  let s=[],bag=[];while(s.length<46){if(!bag.length)bag=shuffle(Q);let n=bag.pop();if(Q.length>1&&n===s[s.length-1]){bag.unshift(n);n=bag.pop()||n}s.push(n)}
  target=s.length-5;if(win){s[target]=win;const o=Q.filter(a=>a!==win);if(o.length){if(s[target-1]===win)s[target-1]=o[0];if(s[target+1]===win)s[target+1]=o[o.length-1]}}
  $('track').innerHTML=s.map(a=>`<div class="tile">${img(a,800,'draggable="false"')}</div>`).join('');
  $('track').style.transform=`translateX(${off(win?1:2)}px)`;
}
function off(k){const r=$('reel'),t=$('track').children[0],w=t.offsetWidth;return -(k*(w+12)+w/2-r.clientWidth/2)}
/* le tout premier tirage : un artiste choisi au départ, et un album pas trop long. Ensuite, le hasard */
function premier(z){
  if(U.mode!=='mien'||L.length)return z;const D=new Set(U.ls.get('uziDepart',[]).map(U.nq)),a=z.filter(x=>U.names(x.artist).some(n=>D.has(U.nq(n)))),c=l=>l.filter(x=>x.minutes>=20&&x.minutes<=50);
  if(c(a).length)return c(a);if(a.length)return[...a].sort((p,q)=>(p.minutes||99)-(q.minutes||99)).slice(0,3);return c(z).length?c(z):z}
function roll(){
  if(rolling||!Q.length)return;rolling=true;
  const p0=picked(),C=Q.filter(a=>a!==p0),z=C.length?C:Q,bon=premier(z),w=bon[Math.random()*bon.length|0];lay(w);
  // pendant que ça tourne, on prépare la grande pochette et ses couleurs : à l'arrêt, plus rien à attendre
  const big=new Image();big.dataset.ko=1;big.src=w.cover?U.thumb(w.cover,1000):U.gen(w);if(big.decode)big.decode().catch(()=>{});U.palette(w);
  const t=$('track'),tile=t.children[target],rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('roll').disabled=true;$('roll').textContent='Ça tourne…';
  const fin=()=>{const r=tile.getBoundingClientRect(),i=tile.querySelector('img');U.setPick(w);rolling=false;again=true;chosen(w,rm?null:{r,src:i.currentSrc||i.src})};
  if(rm||!t.animate)return fin();
  t.animate([{transform:`translateX(${off(1)}px)`},{transform:`translateX(${off(target)}px)`}],{duration:4200,easing:'cubic-bezier(.13,.6,.25,1)',fill:'forwards'}).onfinish=fin;
}
/* 2 · album du jour */
/* from : la pochette arrêtée sous la flèche ; elle glisse et grandit jusqu'à sa place, le texte suit */
function chosen(a,from){
  tint(a);
  H.innerHTML=`<div class="day1"><button class="cvb" id="hCov" aria-label="Voir ${esc(a.title)}">${img(a,1000)}</button>
  <h1 class="t">${esc(a.title)}</h1><p class="lead">${esc(a.artist)}${a.year?', '+esc(a.year):''}${a.minutes?`<br>${a.minutes} minutes rien que pour toi.`:''}</p>
  <div class="cta"><button class="b1" id="hGo">Entrer dans ma bulle</button>${Q.length>1?'<button class="b2" id="hRe">Un autre</button>':''}</div>
  <p class="two">${U.mus(a,{c:'lk',id:'hAm'})}<button class="lk" id="hDone">Déjà écouté, je le note</button></p><div class="ail" aria-live="polite"></div><p class="ec" aria-live="polite"></p></div>`;
  const ail=()=>{const b=H.querySelector('.ail');if(b)U.ailleurs(b,a,$('hAm'));U.ecartDit(H.querySelector('.ec'),a).catch(()=>{})};ail();
  if(from){const c=$('hCov'),r=c.getBoundingClientRect();c.style.background=`center/cover url("${from.src}")`;c.style.transformOrigin='0 0';
    c.animate([{transform:`translate(${from.r.left-r.left}px,${from.r.top-r.top}px) scale(${from.r.width/r.width})`},{transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.8,.2,1)'});
    [...c.parentNode.children].slice(1).forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:90+k*50,easing:'ease-out',fill:'backwards'}))}
  // un album ajouté sans lien direct : on le retrouve en arrière-plan
  U.lienSur(a).then(ok=>{if(!ok)return;const l=$('hAm');if(l)U.musMaj(l,a);ail()}).catch(()=>{});
  $('hGo').onclick=()=>U.bulle(a);$('hCov').onclick=()=>U.album(a);if($('hRe'))$('hRe').onclick=()=>{again=true;choose();roll()};$('hDone').onclick=()=>U.note(a);
}
/* 3 · écoute en cours */
function inBubble(b){
  tint(b);
  H.innerHTML=`<div class="day1"><button class="cvb orb" id="hCov" aria-label="Revenir dans la bulle">${img(b,1000)}</button><h1 class="t">Ta bulle<br>t'attend.</h1><p class="lead">${esc(b.title)}, ${esc(b.artist)}</p>
  <div class="cta"><button class="b1" id="hGo">Y retourner</button></div>
  <p class="two">${U.mode==='visite'?'':'<button class="lk" id="hFin">C\'est fini, je note</button>'}<button class="lk" id="hStop">Arrêter cette écoute</button></p></div>`;
  if($('hFin'))$('hFin').onclick=()=>U.note(b,{note:b.note,fav_track:b.fav,tracks:b.tracks,fromB:true,date:b.day});
  $('hStop').onclick=e=>{const x=e.currentTarget;if(!x.dataset.s){x.dataset.s=1;x.textContent='Oui, l\'arrêter';return}U.bulleEnd();render()};
  $('hGo').onclick=$('hCov').onclick=()=>U.bulle(b);
}
/* 4 · c'est fait */
function finished(d){
  const a=d[d.length-1];tint(a);const rj=(a.re||[]).filter(r=>r.date===today).pop(),note=rj&&a.date!==today?rj.rating:a.rating,vis=U.mode==='visite';
  H.innerHTML=`<div class="day1"><button class="cvb" id="hCov" aria-label="Voir ${esc(a.title)}">${img(a,1000)}${note!=null?`<span class="nt">${U.fr(note)}</span>`:''}</button>
  <h1 class="t">${vis?'Écouté<br>aujourd\'hui.':d.length>1?`${d.length} albums<br>aujourd'hui.`:'C\'est fait<br>pour aujourd\'hui.'}</h1><p class="lead">${esc(a.title)}, ${esc(a.artist)}${!vis&&U.surprise(L.length)?`<br><span class="sm">${U.surprise(L.length)}</span>`:''}</p>
  <div class="cta">${vis?'<button class="b1" id="hGo">Voir le badge</button>':'<button class="b1" id="hSh">Partager</button>'}${Q.length?`<button class="b2" id="hRe">${vis?'Tirer un album':'Encore un'}</button>`:vis?'':'<button class="b2" id="hFill">Remplir ma pile</button>'}</div>${vis?'':'<p class="two"><button class="lk" id="hGo">Voir le badge</button></p>'}</div>`;if($('hSh'))$('hSh').onclick=()=>U.share(rj&&a.date!==today?{...a,...rj}:a);if($('hFill'))$('hFill').onclick=()=>U.fill();
  $('hCov').onclick=()=>U.album(a);$('hGo').onclick=()=>$('stage').scrollIntoView({behavior:'smooth'});const r=$('hRe');if(r)r.onclick=()=>{again=true;const w=picked();w&&!L.includes(w)?chosen(w):choose()};
}
UZI.today=a=>{const b=U.live.get('uziBulle',null);if(b&&!U.same(b,a))U.toast('Ta bulle est encore ouverte','Termine-la ou arrête-la pour passer à '+a.title+'.');U.setPick(a);again=true;const ici=UZI.tab()==='today';if(!ici)ICEtab('today',1);render();/* venu d'une autre page : on arrive directement tout en haut */scrollTo({top:0,behavior:ici?'smooth':'instant'})};
UZI.homeRender=()=>render();
/* la pile a changé ailleurs : on redessine dès que l'accueil est à l'écran */
UZI.homeFresh=()=>{if(rolling)return;U.homeOld=false;render();time();U.neuf&&U.neuf()};

/* ---------- j'ai … minutes ---------- */
let fM=0,fP=0;
function time(){
  const T=$('timeS');if(!Q.some(a=>a.minutes)){T.hidden=true;return}T.hidden=false;
  let att=0;U.ferm.minutes($('mins'),m=>{fM=m;fP=0;T.querySelector('h2 span').textContent=m;att=att||setTimeout(()=>{att=0;fit()},70)});if(fM)fit();
}
function fit(){
  const D=Q.filter(a=>a.minutes>0),tient=D.filter(a=>a.minutes<=fM),juste=tient.filter(a=>a.minutes>=fM*.5),c=(juste.length?juste:tient).sort((a,b)=>Math.round((fM-a.minutes)/4)-Math.round((fM-b.minutes)/4)||U.hash(a.title+today)-U.hash(b.title+today));
  if(!c.length){const s=D.reduce((x,a)=>!x||a.minutes<x.minutes?a:x,null);$('fit').innerHTML=`<p class="none">Rien ne tient en ${fM} minutes. Le plus court dure ${s.minutes} minutes : ${esc(s.title)}.</p>`;return}
  const n=Math.ceil(c.length/3),l=c.slice(fP%n*3,fP%n*3+3);
  /* les mêmes albums ? on ne touche à rien. Sinon on change les lignes sur place, sans refaire toute la liste pendant qu'on tire */
  const F=$('fit'),V=F.querySelectorAll('.ln'),pl=n>1?`<button class="lk ink" id="fmore">D'autres idées (${c.length} albums)</button>`:'',li=(a,k)=>`<button class="ln" data-k="${k}">${img(a,200)}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}</small></span><em>${a.minutes} min</em></button>`,cl=a=>a.title+'|'+a.artist+'|'+a.minutes;
  if(V.length===l.length)l.forEach((a,k)=>{if(V[k].cl===cl(a))return;const t=document.createElement('div');t.innerHTML=li(a,k);V[k].replaceWith(t.firstChild);F.querySelectorAll('.ln')[k].cl=cl(a)});
  else{F.innerHTML=l.map(li).join('');F.querySelectorAll('.ln').forEach((b,k)=>{b.cl=cl(l[k])})}
  const fx=$('fmore');if((fx?fx.outerHTML:'')!==pl){fx&&fx.remove();F.insertAdjacentHTML('beforeend',pl)}
  $('fit').querySelectorAll('.ln').forEach(b=>b.onclick=()=>U.album(l[+b.dataset.k]));if(n>1)$('fmore').onclick=()=>{fP++;fit()};
}
/* ---------- retrouvailles ---------- */
function memory(){
  const S=$('memS'),t=pd(today),ago=a=>Math.round((t-pd(a.date))/864e5);
  const M=[[365,'Il y a un an'],[180,'Il y a six mois'],[90,'Il y a trois mois'],[30,'Il y a un mois'],[7,'Il y a une semaine']];
  let a,k;for(const [d,l] of M){a=L.find(x=>ago(x)===d);if(a){k=l;break}}
  if(!a){const c=L.filter(x=>ago(x)>=2&&x.rating>=8);if(c.length){a=c[U.hash(today)%c.length];k=`Il y a ${ago(a)} jours`}}
  if(!a){S.hidden=true;return}S.hidden=false;
  $('mem').innerHTML=`<button class="memc" id="memB">${img(a,1000)}<span class="mk">${k}</span></button><div class="memt"><h3>${esc(a.title)}</h3><p>${esc(a.artist)}${a.rating!=null?`. Tu lui as mis ${U.fr(a.rating)}/10`:''}.</p>${a.note?`<blockquote>${esc(a.note)}</blockquote>`:''}<div class="vxs0"></div>${a.fav_track?`<p class="ft">Ton préféré : ${esc(a.fav_track)}</p>`:''}${U.mus(a,{c:'b3',f:'Le remettre'})}</div>`;
  if(U.voix&&U.mode!=='visite')U.voix.pose($('mem').querySelector('.vxs0'),a);
  U.palette(a).then(p=>{S.style.setProperty('--m1',p.dom);S.style.setProperty('--m2',p.acc)});$('memB').onclick=()=>U.album(a);
}
/* l'écran d'ouverture s'en va quand l'accueil est vraiment prêt : pochette, couleurs et lettres en place, d'un seul coup */
function leve(){
  const h=document.documentElement,o=$('ouv');if(!o||!h.classList.contains('ouvre'))return;
  const c=H.querySelector('.cvb img')||H.querySelector('.tile:nth-child(3) img'),att=(p,ms)=>Promise.race([Promise.resolve(p).catch(()=>{}),new Promise(k=>setTimeout(k,ms))]);
  Promise.all([c&&c.decode?att(c.decode(),900):0,document.fonts&&document.fonts.load?att(document.fonts.load('900 20px Archivo'),900):0,couleur?att(couleur,900):0,/* un logo entrevu un dixième de seconde fait brouillon : il se pose, puis s'en va */new Promise(k=>setTimeout(k,Math.max(0,700-performance.now()+((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0))))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!h.classList.contains('ouvre'))return;o.classList.add('part');h.classList.remove('ouvre');setTimeout(()=>o.remove(),420)})));
}
U.data.then(d=>{L=d.L;Q=d.Q;render();leve();time();memory()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!rolling&&$('track'))$('track').style.transform=`translateX(${off(2)}px)`},200)});
})();
