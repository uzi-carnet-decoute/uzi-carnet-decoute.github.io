/* Bakus · le relevé : chaque mois est un disque. Ton empreinte en pochette, tes albums en face A et face B dans l'ordre d'écoute */
(()=>{
const U=UZI,{esc}=U,$=id=>document.getElementById(id),MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
let A=[],per='m',mo=null;/* mo : un mois passé choisi dans la rangée, « 2026-12 » */
const maj=s=>s[0].toUpperCase()+s.slice(1),cle=(y,m)=>y+'-'+String(m+1).padStart(2,'0'),nomM=k=>MO[+k.slice(5,7)-1],min=a=>+a.minutes||0,som=l=>l.reduce((s,a)=>s+min(a),0),ok=a=>/^\d{4}-\d\d-\d\d/.test(a.date||'');
const h=m=>m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`:`${m} min`,pl=(n,s)=>`${n} ${s}${n>1?'s':''}`;
/* l'empreinte d'aujourd'hui, en couleurs. Les traits du mois choisi sont francs, les autres s'effacent un peu */
function pochette(l){const G=DOIGT.annees(A),g=G.find(x=>x.l.includes(l[l.length-1]))||G[G.length-1];if(!g)return'';const T=DOIGT.traits(g.l,DOIGT.taille(g.l.length,88),100),S=new Set(l),co=U.empCo?U.empCo.co:()=>'#b84a72';
  return`<svg viewBox="12 2 176 208" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${DOIGT.dess(T,co,i=>S.has(T[i].a)?'':' opacity=".34"')}</svg>`}
const dates=l=>{const d=s=>{const x=s.split('-');return(+x[2]===1?'1er':+x[2])+' '+MO[x[1]-1]},a=l[0].date,b=l[l.length-1].date,y=b.slice(0,4);if(a===b)return`Joué le ${d(a)} ${y}`;if(a.slice(0,4)!==y)return`Joué du ${d(a)} ${a.slice(0,4)} au ${d(b)} ${y}`;return`Joué du ${a.slice(0,7)===b.slice(0,7)?d(a).split(' ')[0]:d(a)} au ${d(b)} ${y}`};
/* une face : autant de minutes que possible des deux côtés */
function coupe(l,p){const T=l.reduce((s,x)=>s+p(x),0);let s=0,b=1e9,k=1;l.forEach((x,i)=>{s+=p(x);const e=Math.abs(T-2*s);if(e<b-1e-9){b=e;k=i+1}});return l.length>1?[l.slice(0,Math.min(k,l.length-1)),l.slice(Math.min(k,l.length-1))]:[l,[]]}
function dessine(){
  const e=$('kpis');if(!e)return;const now=new Date(),ici=cle(now.getFullYear(),now.getMonth()),an=String(now.getFullYear()),K=mo||ici,O=DOIGT.ordre(A.filter(ok));
  const l=O.filter(a=>per==='a'||(per==='y'?a.date.slice(0,4)===an:a.date.slice(0,7)===K)),t=per==='a'?'Depuis le début':per==='y'?an:maj(nomM(K)),R=l.filter(a=>a.rating!=null),n=l.length;
  /* trop d'albums pour une pochette : on les range par mois, puis par année */
  let P=l.map(a=>({t:a.title,s:a.artist,m:min(a),a})),gr=0;
  if(n>40){const by=k=>{const m=new Map;l.forEach(a=>{const c=a.date.slice(0,k);m.set(c,[...(m.get(c)||[]),a])});return[...m]};let g=by(7);const ans=new Set(l.map(a=>a.date.slice(0,4))).size>1;if(g.length>1){gr=1;if(g.length>24)P=by(4).map(([c,x])=>({t:c,s:pl(x.length,'album'),m:som(x)}));else P=g.map(([c,x])=>({t:maj(nomM(c))+(ans?' '+c.slice(0,4):''),s:pl(x.length,'album'),m:som(x),k:c}))}}
  const F=coupe(P,x=>x.m||1);let q=0;
  const face=(f,x)=>`<div><h4>Face ${f}</h4><ol>${x.map(p=>{q++;const c=`<i>${q}</i><span><b>${esc(p.t)}</b><small>${esc(p.s)}${p.m?`<u>${gr?h(p.m):p.m+' min'}</u>`:''}</small></span>`;return`<li>${p.a?`<button type="button" data-al="${A.indexOf(p.a)}">${c}</button>`:p.k?`<button type="button" data-mo="${p.k}">${c}</button>`:`<div>${c}</div>`}</li>`}).join('')}</ol>${x.some(p=>p.m)?`<p>${h(x.reduce((s,p)=>s+p.m,0))}</p>`:''}</div>`;
  const moy=R.length?(R.reduce((s,a)=>s+ +a.rating,0)/R.length).toFixed(1).replace('.',','):'',ser=U.record(l.flatMap(U.jours)),nA=new Set(l.flatMap(a=>U.names(a.artist))).size;
  /* les autres disques : tous les mois où il s'est passé quelque chose */
  const D=[...new Set(O.map(a=>a.date.slice(0,7)))].filter(k=>k<=ici);if(!D.includes(ici))D.push(ici);D.sort().reverse();
  const du=k=>O.filter(a=>a.date.slice(0,7)===k);
  e.innerHTML=`<button type="button" class="dmp" ${n?'':'disabled'} aria-label="${n?'Voir l\'empreinte en grand':esc(t)}"><div>${pochette(l)}</div><b class="${per==='a'?'lg':''}">${esc(t)}</b><em>Bakus</em></button>
  <div class="dmd${n?'':' vi'}">${n?`<div class="dmf">${face('A',F[0])}${F[1].length?face('B',F[1]):''}</div><div class="dmb"><p>${dates(l)}.<br>${pl(n,'album')}, ${h(som(l))}${moy?`, ${moy} de moyenne`:''}.<br>${pl(nA,'artiste')}${ser>1?`, ${ser} jours d'affilée`:''}.</p>${DOIGT.encre(A)}</div>`:`<h4>Face A</h4><p class="dmv">${per==='m'&&!mo?`Le premier album que tu notes en ${nomM(K)} ouvre ce disque.`:'Rien sur ce disque pour l\'instant.'}</p>`}</div>
  ${D.length>1?`<div class="dmr" role="group" aria-label="Tes disques">${D.map(k=>{const s=per==='m'&&k===K;return`<button type="button" data-mo="${k}" aria-pressed="${s}"><span>${pochette(du(k))}</span>${maj(nomM(k))}<small>${k.slice(0,4)}</small></button>`}).join('')}</div>`:''}`;
  if(U.empCo)U.empCo.couleurs(O,()=>{const z=e.querySelector('.dmp>div');if(z)z.innerHTML=pochette(l);e.querySelectorAll('.dmr button').forEach(b=>{b.firstChild.innerHTML=pochette(du(b.dataset.mo))})});
}
$('kpis').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.al!=null)return U.album(A[+b.dataset.al]);
  if(b.classList.contains('dmp'))return U.empreinte&&U.empreinte();
  if(b.dataset.mo){const x=e.currentTarget.querySelector('.dmr'),s=x?x.scrollLeft:0,now=new Date();per='m';mo=b.dataset.mo===cle(now.getFullYear(),now.getMonth())?null:b.dataset.mo;document.querySelectorAll('.tabs button').forEach(t=>t.setAttribute('aria-pressed',t.dataset.p==='m'&&!mo));dessine();const y=e.currentTarget.querySelector('.dmr');if(y)y.scrollLeft=s;const r=e.currentTarget.getBoundingClientRect();if(r.top<0)scrollTo({top:scrollY+r.top-20,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
U.disque=(l,p)=>{A=l;per=p;mo=null;dessine()};
if(U._disque)U.disque(...U._disque);
})();
