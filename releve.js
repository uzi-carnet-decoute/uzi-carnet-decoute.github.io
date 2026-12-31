/* Bakus · le relevé : chaque mois est un disque. Ton empreinte en pochette ; on la touche, elle s'approche, se retourne, et tous les albums sont au dos */
(()=>{
const U=UZI,{esc}=U,$=id=>document.getElementById(id),MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
let A=[],cur=null,scene=null,per='m',mo=null;/* mo : un mois passé choisi dans la rangée, « 2026-12 » */
const maj=s=>s[0].toUpperCase()+s.slice(1),cle=(y,m)=>y+'-'+String(m+1).padStart(2,'0'),nomM=k=>MO[+k.slice(5,7)-1],min=a=>+a.minutes||0,som=l=>l.reduce((s,a)=>s+min(a),0),ok=a=>/^\d{4}-\d\d-\d\d/.test(a.date||'');
const h=m=>m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`:`${m} min`,pl=(n,s)=>`${n} ${s}${n>1?'s':''}`;
/* l'empreinte d'aujourd'hui, en couleurs. Les traits du mois choisi sont francs, les autres s'effacent un peu */
function pochette(l,mi){const G=DOIGT.annees(A),g=G.find(x=>x.l.includes(l[l.length-1]))||G[G.length-1];if(!g)return'';const T=DOIGT.traits(g.l,DOIGT.taille(g.l.length,88),100),S=new Set(l),co=U.empCo?U.empCo.co:()=>'#b84a72';
  return`<svg${mi?' class="mi"':''} viewBox="12 2 176 208" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${DOIGT.dess(T,co,i=>S.has(T[i].a)?'':` opacity="${mi?.22:.34}"`)}</svg>`}
const face=(l,t)=>`<div>${pochette(l)}</div><b class="${t.length>10?'lg':''}">${esc(t)}</b><em>Bakus</em>`;
/* ---------- le dos : papier crème, face A et face B, dans l'ordre d'écoute ---------- */
const tete=()=>{const l=cur.l,m=som(l),n=l.length,ar=U.croises?U.croises(l):new Set(l.flatMap(a=>U.names(a.artist))).size,c=(t,v)=>`<div><dt>${t}</dt><dd>${v}</dd></div>`;
  return`<div class="dvh"><h2>${esc(cur.t)}</h2><dl class="dvt">${c(n>1?'Albums écoutés':'Album écouté',n)}${c("Temps d'écoute",m>=60000?Math.round(m/60)+' h':h(m))}${c(ar>1?'Artistes rencontrés':'Artiste rencontré',ar)}</dl></div>`};
const MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function dos(){
  const l=cur.l,m=Math.ceil(l.length/2),ans=new Set(l.map(a=>a.date.slice(0,4))).size>1,d=a=>{const[y,mm,j]=a.date.split('-');return`${+j===1?'1er':+j}\u00a0${MC[mm-1]}${ans?'\u00a0'+y:''}`};
  const f=(n,x,o)=>x.length?`<h3 class="dvl">Face ${n}</h3>${x.map((a,i)=>`<button type="button" class="dvl dvr" data-al="${o+i}"><i>${n}${i+1}</i>${U.img(a,150,o+i>14?'loading="lazy" decoding="async"':'')}<span><b>${esc(a.title)}</b><small>${esc(a.artist)}, ${d(a)}</small></span><u>${a.rating==null?'–':esc(U.fr(a.rating))}</u></button>`).join('')}`:'';
  return`<div class="dvp">${tete()}<button class="ic x" data-x aria-label="Refermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${f('A',l.slice(0,m),0)}${f('B',l.slice(m),m)}<div class="dvf"><em>Bakus</em>${DOIGT.encre(A)}</div></div>`}
/* ---------- la pochette s'approche, se retourne et grandit. Rien que des déplacements calculés d'avance et confiés à la puce graphique : la page n'est jamais redessinée pendant le mouvement ---------- */
const borne=x=>x<0?0:x>1?1:x,doux=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,fin=x=>1-Math.pow(1-x,3),mel=(a,b,k)=>a+(b-a)*k,DUR=1480;
function monte(src){
  const r=src.getBoundingClientRect(),s=document.createElement('div');s.className='dvs';s.setAttribute('aria-hidden','true');
  s.innerHTML=`<i class="dvn"></i><div class="dvc"><div class="dmp dva" style="width:${r.width}px;height:${r.width}px;margin:${-r.width/2}px 0 0 ${-r.width/2}px">${face(cur.l,cur.t)}</div><div class="dvb"><i></i></div><div class="dve">${tete()}</div></div>`;document.body.append(s);
  const q=x=>s.querySelector(x),W=s.clientWidth,H=s.clientHeight,E=q('.dve'),hE=(E.style.marginTop=-E.offsetHeight/2+'px',E.offsetHeight),N=48,a=[],b=[],c=[],pr=Math.min(r.width*.935,H*.6);
  for(let i=0;i<=N;i++){const T=i/N*1.48,ap=doux(borne(T/.62)),fl=doux(borne((T-.5)/.85)),gr=fin(borne((T-.98)/.5)),w=mel(mel(r.width,pr,ap),W,gr),hh=mel(mel(r.width,pr,ap),H,gr),
      M=`translate3d(${(mel(r.left+r.width/2,W/2,ap)-W/2).toFixed(2)}px,${(mel(r.top+r.width/2,H/2,ap)-H/2).toFixed(2)}px,${(190*Math.sin(Math.PI*borne(T/1.42))).toFixed(1)}px) rotateZ(${(-3*Math.sin(Math.PI*borne(T/1.3))).toFixed(2)}deg)`;
    a.push({transform:`${M} rotateY(${(180*fl).toFixed(2)}deg) scale(${(w/r.width).toFixed(4)})`});b.push({transform:`${M} rotateY(${(180*fl-180).toFixed(2)}deg) scale(${(w/W).toFixed(4)},${(hh/H).toFixed(4)})`});
    c.push({transform:`${M} rotateY(${(180*fl-180).toFixed(2)}deg) translateY(${((hE-hh)/2).toFixed(1)}px) scale(${Math.min(1,w/W).toFixed(4)})`})}
  const o={duration:DUR,fill:'both',easing:'linear'},V=[q('.dva').animate(a,o),q('.dvb').animate(b,o),E.animate(c,o),q('.dvn').animate([{opacity:0},{opacity:.86,offset:.42},{opacity:.86}],o),q('.dvb i').animate([{transform:'translateX(-120%)',offset:.55},{transform:'translateX(120%)'}],o)];
  V.forEach(x=>x.pause());return{s,V,src}}
function retourne(){
  if(scene||!cur||!cur.l.length)return;const src=$('kpis').querySelector('.dmp'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!src.animate;
  const ouvre=()=>{const L=cur.l,v=U.sheet(dos(),'full dvv');v.setAttribute('aria-label',`Relevé, ${cur.t}`);
    v.addEventListener('click',e=>{const b=e.target.closest('[data-al]');if(b)U.album(L[+b.dataset.al])});
    if(!calme)[...v.querySelectorAll('.dvl')].slice(0,14).forEach((x,i)=>x.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:380,delay:i*38,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}));
    v.onclose=()=>{if(!scene)return;const c=scene;c.V.forEach(x=>{x.playbackRate=-1.55;x.play()});c.V[0].finished.catch(()=>{}).then(()=>{c.src.style.visibility='';c.s.remove();scene=null})}};
  if(calme)return ouvre();
  scene=monte(src);const c=scene;
  /* deux images d'avance : tout est prêt avant que ça bouge */
  requestAnimationFrame(()=>requestAnimationFrame(()=>{src.style.visibility='hidden';c.V.forEach(x=>x.play());c.V[0].finished.then(ouvre)}))}
function dessine(){
  const e=$('kpis');if(!e)return;const now=new Date(),ici=cle(now.getFullYear(),now.getMonth()),an=String(now.getFullYear()),K=mo||ici,O=DOIGT.ordre(A.filter(ok));
  const l=O.filter(a=>per==='a'||(per==='y'?a.date.slice(0,4)===an:a.date.slice(0,7)===K)),t=per==='a'?'Depuis le début':per==='y'?an:maj(nomM(K)),n=l.length;
  /* les autres disques : tous les mois où il s'est passé quelque chose */
  const D=[...new Set(O.map(a=>a.date.slice(0,7)))].filter(k=>k<=ici);if(!D.includes(ici))D.push(ici);D.sort().reverse();
  const du=k=>O.filter(a=>a.date.slice(0,7)===k);
  cur={l,t};
  e.innerHTML=`<button type="button" class="dmp" ${n?'':'disabled'} aria-label="${n?`${esc(t)} : voir le relevé`:esc(t)}">${face(l,t)}</button>
  ${n?`<button type="button" class="dvo">Voir le relevé</button>`:`<p class="dms">${per==='m'&&!mo?`Le premier album que tu notes en ${nomM(K)} ouvre ce disque.`:'Rien sur ce disque pour l\'instant.'}</p>`}
  ${D.length>1?`<div class="dmr" role="group" aria-label="Tes disques">${D.map(k=>{const s=per==='m'&&k===K;return`<button type="button" data-mo="${k}" aria-pressed="${s}"><span><i>${pochette(du(k),1)}</i><b>${maj(nomM(k))}</b></span><small>${du(k).length?pl(du(k).length,'album'):'Vide'}${k.slice(0,4)===an?'':`, ${k.slice(0,4)}`}</small></button>`}).join('')}</div>`:''}`;
  if(U.empCo)U.empCo.couleurs(O,()=>{const z=e.querySelector('.dmp>div');if(z)z.innerHTML=pochette(l);e.querySelectorAll('.dmr button').forEach(b=>{b.querySelector('i').innerHTML=pochette(du(b.dataset.mo),1)})});
}
$('kpis').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.matches('.dmp,.dvo'))return retourne();
  if(b.dataset.mo){const x=e.currentTarget.querySelector('.dmr'),s=x?x.scrollLeft:0,now=new Date();per='m';mo=b.dataset.mo===cle(now.getFullYear(),now.getMonth())?null:b.dataset.mo;document.querySelectorAll('.tabs button').forEach(t=>t.setAttribute('aria-pressed',t.dataset.p==='m'&&!mo));dessine();const y=e.currentTarget.querySelector('.dmr');if(y)y.scrollLeft=s;const r=e.currentTarget.getBoundingClientRect();if(r.top<0)scrollTo({top:scrollY+r.top-20,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
U.disque=(l,p)=>{A=l;per=p;mo=null;dessine()};
if(U._disque)U.disque(...U._disque);
})();
