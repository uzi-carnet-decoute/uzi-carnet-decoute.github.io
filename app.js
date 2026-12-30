/* UZI · onglets, fiche de note, calendrier */
(()=>{
const U=UZI,{esc,img,nq,dkey,ls,fr}=U,$=id=>document.getElementById(id);

/* ---------- onglets ---------- */
let cur='today';const pos={},loaded={};
const V=document.currentScript.src.split('?v=')[1]||'';
const load=(...f)=>f.reduce((p,x)=>p.then(()=>loaded[x]||(loaded[x]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=x+'?v='+V;s.onload=ok;s.onerror=()=>{loaded[x]=null;s.remove();ko()};document.body.appendChild(s)}))),Promise.resolve());
let back='explore';
function go(t,keep){
  if(t===cur){if(t!=='fil')scrollTo({top:0,behavior:'smooth'});return}
  if(t==='fil'&&U.filOld&&!U.jobs)return U.reload('','','fil');
  pos[cur]=scrollY;
  if(cur==='fil'){document.body.classList.remove('tfil');window.ICEfil&&ICEfil.close()}else back=cur;
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.dataset.v===t));
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-current',b.dataset.t===(t==='fil'?'explore':t)?'page':'false'));
  cur=t;
  if(t==='carnet')load('arch.js','mur.js').catch(()=>U.toast('Tes archives n\'ont pas pu s\'ouvrir','Vérifie ta connexion.'));
  if(t==='fil'){document.body.classList.add('tfil');setTimeout(()=>load('fil.js').then(()=>{if(cur==='fil')ICEfil.open()}).catch(()=>{U.toast('Le fil n\'a pas pu s\'ouvrir','Vérifie ta connexion.');go(back)}),0)}
  else if(!keep)requestAnimationFrame(()=>scrollTo(0,pos[t]||0));
  if(t!=='today')U.pousse();
  if(t==='today'&&U.homeOld)U.homeFresh();
  U.onTab&&U.onTab(t);
}
UZI.tab=()=>cur;UZI.place=()=>({cur,pos:{...pos,[cur]:scrollY},ex:U.exState?U.exState():null});
window.ICEtab=go;U.load=load;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>go(b.dataset.t));
$('fx').addEventListener('click',()=>go(back));

let L=[],Q=[];
U.data.then(d=>{L=d.L;Q=d.Q;$('vcS').textContent=`${L.length} album${L.length>1?'s':''} écouté${L.length>1?'s':''}`});
addEventListener('load',()=>{let n=null;try{n=JSON.parse(sessionStorage.getItem('uziNext'));sessionStorage.removeItem('uziNext')}catch(e){}if(n){const s=n.at;if(s){Object.assign(pos,s.pos);if(s.ex&&U.exState)U.exState(s.ex)}if(n.tab){pos[n.tab]=0;if(n.tab!==cur)go(n.tab);else for(const t of[0,80])setTimeout(()=>scrollTo(0,0),t)}else if(s){if(s.cur!==cur)go(s.cur);U.data.then(()=>setTimeout(()=>scrollTo(0,s.pos[s.cur]||0),80))}if(n.artist)U.data.then(()=>setTimeout(()=>U.artist(n.artist),350));if(n.a)setTimeout(()=>U.toast(n.a,n.b),500)}});

/* ---------- noter une écoute ---------- */
const words=n=>n>=9.5?'Classique':n>=8.5?'Excellent':n>=7?'Très bon':n>=5.5?'Pas mal':n>=4?'Moyen':n>=2?'Décevant':'Pas pour moi';
/* o : {edit:true} corrige une fiche locale ; {fromB,note,fav_track,tracks} vient de la bulle */
UZI.note=(a,o={})=>{
  if(U.mode==='visite')return U.invite();
  if(!a)return choose();
  const old=L.find(x=>U.same(x,a)),re=old&&!o.edit,src=o.edit?old:a;
  /* passé 24 h, la note et l'avis sont figés : il ne reste que la date et le préféré à corriger */
  const ms=o.edit?U.reste(old):0,fige=o.edit&&!ms,h=Math.floor(ms/36e5),dit=h>1?`${h} h`:h?'1 h':`${Math.max(1,Math.ceil(ms/6e4))} min`;
  const dk='uziDraft:'+nq(a.title+' '+a.artist),d={...(o.edit?{rating:src.rating,fav_track:src.fav_track,note:src.note,date:src.date}:{}),...(o.edit?{}:ls.get(dk,{})),...(o.note?{note:o.note}:{}),...(o.fav_track?{fav_track:o.fav_track}:{})};
  /* la date proposée : le jour où la bulle a commencé, sinon aujourd'hui */
  const jour=o.date||dkey();
  let T3=[...(o.edit&&src.recos||[]),...(d.recos||[]),...(re&&!o.edit&&old.recos||[])].filter((t,i,l)=>t&&l.indexOf(t)===i).slice(0,3);if(d.fav_track&&!T3.some(t=>U.nu(t)===U.nu(d.fav_track)))T3=[d.fav_track,...T3].slice(0,3);
  /* l'avis peut être dit au lieu d'être écrit. En corrigeant, on retrouve la voix de ce jour-là */
  const vo=!fige&&U.voix&&U.voix.ok,vx0=o.edit&&U.voix?U.voix.de(old).find(x=>x.date===old.date)||null:null;let vx=o.edit?vx0:d.vx||null;
  let tr=(o.tracks&&o.tracks.length?o.tracks:(src.tracklist&&src.tracklist.length?src.tracklist:(old&&old.tracklist)||[])),det=null;
  const v=U.sheet(`<div class="nt0"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="nh">${img(a,300)}<div><h2>${esc(a.title)}</h2><p>${esc(a.artist)}${re?`<br><b>Déjà écouté le ${U.fdate(old.date)}</b>`:''}</p></div></div>
  ${fige?`<p class="nfi">${old.rating!=null?`Ta note, ${fr(old.rating)}/10, et ton avis restent`:'Ton avis reste'} comme le jour où tu l'as écouté. Tu as changé d'avis ? Touche « Je l'ai réécouté ».</p>`:o.edit?`<p class="nfi">Encore ${dit} pour changer ta note et ton avis.</p>`:''}
  <div${fige?' hidden':''}><div class="nv"><output id="nO"></output><span id="nW"></span></div>
  <input id="nR" type="range" min="0" max="10" step="0.5" value="${d.rating==null?5:d.rating}" aria-label="Ma note sur 10">
  <label class="ck"><input type="checkbox" id="nN" ${d.nn||d.rating==null?'checked':''}> Je ne le note pas</label></div>
  <label class="fl" for="nF">Tes trois sons</label><p class="nf3">Le premier, c'est ton préféré. Les autres, tu les ferais écouter à un pote.</p><input id="nF" type="text" value="${esc(T3[0]||'')}" placeholder="Le son qui t'a marqué" autocomplete="off"><div class="tr" id="nT"></div>
  <div${fige?' hidden':''}><label class="fl" for="nA">Mon avis</label>${vo?`<div class="sgm" id="nG" role="group" aria-label="Avis écrit ou vocal"><i></i><button type="button" data-g="e">Écrit</button><button type="button" data-g="v">Vocal</button></div>`:''}<textarea id="nA" placeholder="Avec tes mots.">${esc(d.note)}</textarea>${vo?'<div id="nX" hidden></div>':''}</div>
  <label class="fl" for="nD">Écouté le</label><input id="nD" type="date" max="${dkey()}" value="${esc(d.date||jour)}">
  <button class="b1 w" id="nS">${o.edit?'Enregistrer':re?'Ajouter cette réécoute':'Mettre dans mon carnet'}</button><p class="err" id="nE" role="alert"></p></div>`,'paper');
  const q=s=>v.querySelector(s);
  U.palette(a).then(p=>{v.style.setProperty('--h1',p.dom);v.style.setProperty('--h2',p.acc)});
  const draw=()=>{const nn=q('#nN').checked;q('#nO').textContent=nn?'?':fr(q('#nR').value);q('#nW').textContent=nn?'Glisse pour noter':words(+q('#nR').value);q('#nR').classList.toggle('nn',nn);q('#nR').setAttribute('aria-valuetext',nn?'Sans note':fr(q('#nR').value)+' sur 10');q('#nR').style.setProperty('--p',nn?'0%':q('#nR').value*10+'%');
    T3=T3.map(t=>tr.find(x=>x===t)||tr.find(x=>U.nu(x)===U.nu(t))||t);q('#nF').hidden=tr.length>0&&(!T3[0]||tr.includes(T3[0]));q('#nT').innerHTML=tr.map((t,k)=>{const i=T3.indexOf(t);return`<button type="button" data-k="${k}" aria-pressed="${i>=0}">${i>=0?`<i>${i+1}</i>`:''}${esc(t)}</button>`}).join('')};
  const keep=()=>ls.set(dk,{rating:+q('#nR').value,nn:q('#nN').checked,fav_track:T3[0]||'',recos:T3,note:q('#nA').value,...(vx?{vx}:{}),...(q('#nD').value!==jour?{date:q('#nD').value}:{})});
  /* venu de la bulle : elle garde aussi ce qui vient d'être écrit */
  const suit=()=>{if(o.edit)return;keep();const b=ls.get('uziBulle',null);if(b&&U.same(b,a))ls.set('uziBulle',{...b,note:q('#nA').value,fav:q('#nF').value})};
  /* pas de note tant qu'on n'a pas touché le curseur : le moindre geste dessus en donne une */
  v.addEventListener('input',e=>{if(e.target.id==='nF'){const t=e.target.value.trim();T3=t?[t,...T3.slice(1)]:T3.slice(1);if(!t)return suit()}if(e.target.id==='nR')q('#nN').checked=false;draw();suit()});q('#nR').addEventListener('click',()=>{if(q('#nN').checked){q('#nN').checked=false;draw();suit()}});draw();
  q('#nT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=tr[+b.dataset.k],y=q('#nT').scrollTop;if(T3.includes(t))T3=T3.filter(x=>x!==t);else if(T3.length<3)T3=[...T3,t];else return U.toast('Trois sons, pas plus','Touche un son choisi pour l\'enlever.');q('#nF').value=T3[0]||'';draw();q('#nT').scrollTop=y;suit()};
  if(vo){const G=q('#nG'),va=(k,m)=>{G.vers(k==='v'?1:0);G.querySelectorAll('button').forEach(b=>b.classList.remove('sur'));G.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===k));q('#nA').hidden=k==='v';q('#nX').hidden=k!=='v';if(m)ls.set('uziAvis',k)};
    U.voix.bloc(q('#nX'),vx&&{id:vx.id,s:vx.s,w:vx.w},x=>{vx=x;suit()},id=>!!(vx0&&vx0.id===id));
    /* la goutte se laisse aussi glisser du doigt. Elle est menée image par image : l'iPhone compte par points entiers, la suivre telle quelle saccade quand on va lentement */
    let gl=0,x0=null,p0=0,x=G.p||0,vt=0,but=x,tenu=0,im=0,t0=0;const go=G.querySelector('i'),peint=()=>{go.style.transform=`translate3d(${x*100}%,0,0) scale(${1+.05*ech},${1+.2*ech})`};let ech=0;
    const pas=t=>{const d=Math.min(.032,(t-t0)/1000||.016);t0=t;ech+=((tenu?1:0)-ech)*(1-Math.exp(-d/.07));if(tenu&&gl){const a=x;x+=(but-x)*(1-Math.exp(-d/.05));vt=(x-a)/d}else for(let k=0;k<4;k++){vt+=((but-x)*330-vt*27)*d/4;x+=vt*d/4}
      peint();if(tenu||Math.abs(but-x)>.0008||Math.abs(vt)>.004||ech>.004)im=requestAnimationFrame(pas);else{im=0;x=but;vt=ech=0;peint()}},roule=()=>{if(!im){t0=performance.now();im=requestAnimationFrame(pas)}};
    G.vers=k=>{but=k;if(G.pret)roule();else{x=k;peint();G.pret=1}};
    G.onpointerdown=e=>{if(x0!=null||e.button)return;x0=e.clientX;p0=but;gl=0;tenu=1;try{G.setPointerCapture(e.pointerId)}catch(y){}roule()};
    G.onpointermove=e=>{if(x0==null)return;if(!gl){if(Math.abs(e.clientX-x0)<4)return;gl=1;x0=e.clientX;p0=x}but=Math.max(0,Math.min(1,p0+(e.clientX-x0)/(G.clientWidth/2-4)));G.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('sur',(but>.5?1:0)===k))};
    const lache=e=>{if(x0==null)return;x0=null;tenu=0;const b=G.getBoundingClientRect(),k=gl?but+Math.max(-.3,Math.min(.3,vt*.12))>.5:e.type==='pointercancel'?but>.5:e.clientX>b.left+b.width/2;gl=0;va(k?'v':'e',1);roule()};G.onpointerup=G.onpointercancel=lache;
    /* clavier et lecteur d'écran : le doigt, lui, est déjà traité au-dessus */
    G.onclick=e=>{const b=e.target.closest('button');if(b&&!e.detail)va(b.dataset.g,1)};va(vx?'v':q('#nA').value.trim()?'e':ls.get('uziAvis','e'))}
  // on complète la fiche tout seul quand l'album a un lien Apple
  const dp=!old&&U.findable(a)?U.details(a).then(r=>{det=r;if(!tr.length&&r.tracklist.length){tr=r.tracklist;if(v.isConnected)draw()}}).catch(()=>{}):null;
  q('#nS').onclick=async()=>{
    const p={date:q('#nD').value||dkey(),rating:q('#nN').checked?null:+q('#nR').value,fav_track:(T3[0]||'').trim(),recos:T3.length>1?T3:undefined,note:q('#nA').value.trim()};
    if(p.date>dkey()){q('#nE').textContent='Cette date est dans le futur. Choisis aujourd\'hui ou avant.';return}
    if(v.querySelector('.vx.dit'))return q('#nE').textContent='Termine ta phrase d\'abord : touche « C\'est dit ».';
    const bt=q('#nS').textContent;q('#nS').disabled=true;q('#nS').textContent='Un instant…';
    if(dp&&!det)await Promise.race([dp,new Promise(r=>setTimeout(r,2500))]);
    if(!v.isConnected||!v.classList.contains('show'))return;
    try{
      if(o.edit){if(fige){delete p.rating;delete p.note}U.db.edit(old,p)}
      else if(re){const{recos,...r}=p;U.db.again(old,r);if(recos&&U.db.local(old))U.db.edit(old,{recos})}
      else{const{start,acc,run,day,tracks,fav,sent,...b}=a;U.db.listen({...b,...(tr.length?{tracklist:tr}:{}),...(det||{}),title:a.title,artist:a.artist,cover:a.cover||(det&&det.cover)||'',year:a.year||(det&&det.year)||'',...p})}
    }catch(e){q('#nE').textContent=e.message;q('#nS').disabled=false;q('#nS').textContent=bt;return}
    if(U.voix&&!fige)U.voix.range(old||a,vx,p.date,vx0);else if(vx0&&vx0.date!==p.date)U.voix.range(old,vx0,p.date,vx0);
    if(!o.edit)ls.del(dk);const b=ls.get('uziBulle',null);if(b&&U.same(b,a))U.bulleEnd();
    if(!o.edit&&!re)U.palier&&U.palier(L.length+1);
    const st=document.createElement('div');st.className='tampon';st.style.cssText=v.style.cssText;st.innerHTML=`<div>${o.edit?'Corrigé':re?'Réécouté':'Écouté'}<b>${U.fdate(p.date,false)}</b></div>`;document.body.appendChild(st);
    setTimeout(()=>U.reload(a.title,o.edit?'Ta fiche est à jour.':re?'Ta réécoute est dans le carnet.':'C\'est dans ton carnet.','today'),1150);
  };
};
/* choisir quoi noter */
function choose(){
  const p=U.pick(),b=ls.get('uziBulle',null),top=b||(p&&Q.find(a=>a.title===p.title));
  const v=U.sheet(`<div class="nt0"><button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 class="hh">Qu'est-ce que<br>tu as écouté ?</h2>${top?`<button class="ln hot" id="cT">${img(top,200)}<span><b>${esc(top.title)}</b><small>${esc(top.artist)}, ton album du jour</small></span></button>`:''}
  <input id="cQ" type="search" placeholder="Titre ou artiste" autocomplete="off" aria-label="Chercher un album"><div id="cL"></div></div>`,'paper tall');
  const q=s=>v.querySelector(s);if(top)q('#cT').onclick=()=>{v.close();b?UZI.note(b,{note:b.note,fav_track:b.fav,tracks:b.tracks,date:b.day}):UZI.note(top)};
  U.finder(q('#cQ'),q('#cL'),a=>{v.close();UZI.note(a)},{Q,L});
}
$('sendbtn').onclick=()=>UZI.note();

/* recherche partagée : la pile et le carnet d'abord, puis Apple Music */
UZI.finder=(inp,box,pick,{Q:q0=[],L:l0=[],webOnly}={})=>{
  let n=0,t;const loc=[...q0.map(a=>({a,s:'dans ta pile'})),...l0.map(a=>({a,s:'déjà écouté'}))];
  const row=(x,k)=>`<button class="ln" data-k="${k}">${img(x.a,200,'loading="lazy"')}<span><b>${esc(x.a.title)}</b><small>${esc(x.a.artist)}${x.a.year?', '+esc(x.a.year):''}${x.s?` · ${x.s}`:''}</small></span></button>`;
  let R=[];const draw=st=>{box.innerHTML=R.map(row).join('')+(st||'')+(inp.value.trim()?`<button class="lk ink" data-m>Je ne le trouve pas, je l'écris à la main</button>`:'')};
  const run=()=>{const v=inp.value.trim(),k=nq(v),me=++n;clearTimeout(t);
    const lo=webOnly||!k?[]:loc.filter(x=>nq(x.a.title+' '+x.a.artist).includes(k)).slice(0,8);R=lo;
    if(k.length<2){box.innerHTML='';return}draw('<p class="none">Recherche…</p>');
    t=setTimeout(()=>U.search(v).then(r=>{if(me!==n)return;R=[...lo,...r.filter(a=>!lo.some(x=>U.same(x.a,a))).map(a=>{const f=loc.find(x=>U.same(x.a,a));return f||{a,s:''}})];draw(R.length?'':'<p class="none">Aucun album à ce nom.</p>')}).catch(x=>{if(me===n)draw('<p class="none">'+(x&&x.code==='LIEN'?'Ce lien n\'est pas lisible ici. Écris plutôt le titre ou l\'artiste.':/(^|\.)(github\.io|bakus\.app)$/.test(location.hostname)?'La recherche ne répond pas. Vérifie ta connexion, ou écris l\'album à la main.':'Le panneau à côté du chat ne peut pas chercher en ligne. <a href="https://bakus.app/" target="_blank" rel="noopener">Ouvre Bakus sur le site</a>, ou écris l\'album à la main.')+'</p>')}),420)};
  inp.oninput=run;
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.closest('form'))return;if(b.dataset.k!=null)return pick(R[+b.dataset.k].a);
    n++;clearTimeout(t);box.innerHTML=`<form class="man"><label class="fl" for="mT">Titre</label><input id="mT" type="text" required value="${esc(inp.value.trim())}"><label class="fl" for="mA">Artiste</label><input id="mA" type="text" required><button class="b1 w">Continuer</button></form>`;
    box.querySelector('form').onsubmit=ev=>{ev.preventDefault();const T=box.querySelector('#mT').value.trim(),A=box.querySelector('#mA').value.trim();if(T&&A)pick({title:T,artist:A})}};
};

/* ---------- calendrier : albums du jour ---------- */
let pop=null;
function closePop(){if(pop){pop.remove();pop=null;document.querySelectorAll('.day.sel').forEach(x=>x.classList.remove('sel'))}}
document.addEventListener('click',e=>{
  const d=e.target.closest('.day[data-d]');
  if(!d){if(pop&&!e.target.closest('.dpop'))closePop();return}
  e.stopPropagation();
  if(pop&&pop.dataset.d===d.dataset.d){closePop();return}
  closePop();
  const A=L.map((a,k)=>[a,k]).sort((p,q)=>String(q[0].date).localeCompare(String(p[0].date))||q[1]-p[1]).map(x=>x[0]);
  const day=A.filter(a=>U.jours(a).includes(d.dataset.d)).reverse(),W=U.vidsDu?U.vidsDu(d.dataset.d):[];if(!day.length&&!W.length)return;
  const dt=U.pd(d.dataset.d),jo=dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  pop=document.createElement('div');pop.className='dpop';pop.dataset.d=d.dataset.d;
  pop.innerHTML=`<div class="dk">${jo}</div><div class="dl">`+day.map(a=>`<button class="dr" data-i="${A.indexOf(a)}">${img(a,200)}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}${a.date!==d.dataset.d?', réécouté':', écouté'}</small></span></button>`).join('')
    +(W.length?`<div class="dv">Vidéos, hors série</div>`+W.map(w=>`<button class="dr" data-vid="${esc(w.k)}"><span class="dvi">${w.im?`<img src="${esc(w.im)}" alt="" referrerpolicy="no-referrer" data-ko="1" onerror="this.remove()">`:''}</span><span><b>${esc(w.t)}</b><small>${esc(w.n)}, ${w.iv?'interview':'clip'}</small><em class="${w.etat==='regardé'?'ok':'enj'}">${w.etat}</em></span></button>`).join('')+(day.length?'':'<p class="dn3">Pas d\'album ce jour-là : ta série ne compte que les albums.</p>'):'')+'</div>';
  document.body.appendChild(pop);d.classList.add('sel');
  const r=d.getBoundingClientRect(),w=pop.offsetWidth,hh=pop.offsetHeight,vw=document.documentElement.clientWidth;
  const x=Math.max(10,Math.min(vw-w-10,r.left+r.width/2-w/2)),below=r.bottom+10+hh<innerHeight-80;
  pop.style.left=x+'px';pop.style.top=((below?r.bottom+10:r.top-10-hh)+scrollY)+'px';pop.classList.add(below?'bl':'ab');
  pop.style.setProperty('--ax',(r.left+r.width/2-x)+'px');
  requestAnimationFrame(()=>pop&&pop.classList.add('on'));if(d.matches(':focus-visible'))pop.querySelector('.dr').focus({preventScroll:true});
  pop.querySelectorAll('.dr').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.vid;setTimeout(()=>{closePop();if(k)U.vidOuvre(k)},0)}));
},true);
addEventListener('resize',closePop);
addEventListener('keydown',e=>{if(e.key==='Escape'&&pop&&!U.open){const s=document.querySelector('.day.sel');closePop();s&&s.focus()}});
})();
