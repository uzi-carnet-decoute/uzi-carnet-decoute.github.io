/* Bakus · le line-up : l'affiche du festival. La taille d'un nom, c'est à quel point on l'aime (les notes), le nombre d'albums départage.
   En dessous, les invités surprise : entendus en feat, jamais écoutés sur leur propre album. On ne propose que ceux dont on a trouvé de vrais projets à eux. Une affiche par mois, qu'on peut retrouver et partager. */
(()=>{
const U=UZI,{esc,nq,MO,ls}=U,$=i=>document.getElementById(i),MAX=30;
const X=`<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
let A=[],Q=[],per='m',mois='';
const maj=s=>s[0].toUpperCase()+s.slice(1),nomM=k=>`${maj(MO[+k.slice(5)-1])} ${k.slice(0,4)}`,ceM=()=>U.dkey().slice(0,7);
const qui=a=>U.names(a.artist).flatMap(n=>n.split(/\s+x\s+/i)).map(n=>n.trim()).filter(Boolean);
const choix=()=>{const m=ceM();return mois?A.filter(a=>String(a.date).startsWith(mois)):per==='a'?A:A.filter(a=>String(a.date).startsWith(per==='y'?m.slice(0,4):m))};
const titre=()=>mois?nomM(mois):per==='m'?nomM(ceM()):per==='y'?ceM().slice(0,4):'Depuis le début';
/* trois tailles. Chaque note compte, avec un peu de la moyenne du carnet : cinq albums à 9 passent devant un seul 10 */
U.affiche=L=>{
  const R=L.filter(a=>a.rating!=null),moy=R.length?R.reduce((s,a)=>s+ +a.rating,0)/R.length:0,rg=new Map(U.rang(R).map((a,i)=>[a,i])),M=new Map();
  L.forEach(a=>qui(a).forEach(n=>{const k=nq(n),e=M.get(k)||{n,c:0,s:0,v:0,r:1e6};e.c++;if(a.rating!=null){e.s+=+a.rating;e.v++;e.r=Math.min(e.r,rg.get(a))}M.set(k,e)}));
  const E=[...M.values()].map(e=>({...e,m:e.v?e.s/e.v:null,p:e.v?(e.s+moy)/(e.v+1):-1})).sort((p,q)=>q.p-p.p||q.c-p.c||p.r-q.r||p.n.localeCompare(q.n,'fr')),bon=e=>e.m==null?!R.length:e.m>=5;
  const n1=Math.max(1,Math.min(4,Math.ceil(E.length*.34))),un=E.filter(bon).slice(0,n1);if(!un.length&&E.length)un.push(E[0]);
  const deux=E.filter(e=>bon(e)&&!un.includes(e)).slice(0,Math.max(2,Math.min(8,Math.ceil(E.length*.4)))),trois=E.filter(e=>!un.includes(e)&&!deux.includes(e));
  return{n:E.length,G:[un,deux,trois.slice(0,MAX)],plus:Math.max(0,trois.length-MAX)}};
/* les candidats : invités jamais écoutés chez eux. Les artistes que Bakus ne propose jamais n'y sont pas */
function invites(L){
  const deja=new Set(A.flatMap(a=>qui(a).map(nq))),M=new Map();
  L.forEach(a=>{const vu=new Set(),pose=(g,t)=>g.forEach(n=>{n=n.trim();const k=nq(n);if(!k||k==='zek'||deja.has(k)||(U.libre&&!U.libre(n))||vu.has(k+t))return;vu.add(k+t);const e=M.get(k)||{n,c:0,d:'',av:new Map(),s:[]};e.c++;e.s.push([a,t]);if(String(a.date)>e.d)e.d=String(a.date);const h=U.names(a.artist)[0];e.av.set(h,(e.av.get(h)||0)+1);M.set(k,e)});
    (a.tracklist||[]).forEach(t=>{const m=/(?:feat|ft)\.?\s*([^)\]]+)/i.exec(t);if(m)pose(U.names(m[1]),nq(t))})});
  return[...M.values()].map(e=>({...e,q:Q.find(a=>qui(a).some(n=>nq(n)===nq(e.n))),h:[...e.av].sort((p,q)=>q[1]-p[1]).map(x=>x[0])})).sort((p,q)=>q.c-p.c||!!q.q-!!p.q||q.d.localeCompare(p.d)).slice(0,14)}
/* a-t-il au moins un vrai projet à lui ? On part du son où on l'a entendu : Deezer dit exactement quel artiste y est crédité, donc pas d'homonyme.
   Puis on garde les projets que sa page montre et qui sont bien à cet artiste-là. La réponse est gardée une semaine : { nom : {t, n} } */
const IK='uziInv2',memo=()=>ls.get(IK,{});
const projets=e=>{const c=memo()[nq(e.n)];return c&&Date.now()-c.t<6048e5?c.n:undefined};
const dz=async p=>{for(let i=0;;i++){const d=await U.jsonp(`https://api.deezer.com/${p}${p.includes('?')?'&':'?'}output=jsonp`);if(!d.error)return d;if(d.error.code!==4||i>2)throw new Error('deezer');await new Promise(r=>setTimeout(r,2500))}};
async function verifie(e){
  const k=nq(e.n);let id=0;
  for(const[a,t]of e.s.slice(-3)){const z=await U.chezDeezer(a);if(z===undefined)throw new Error('réseau');if(!z)continue;const l=(await dz(`album/${z}/tracks?limit=200`)).data||[],x=l.find(x=>nq(x.title)===nq(t))||l.find(x=>U.nu(x.title)===U.nu(t));if(!x)continue;
    const c=((await dz('track/'+x.id)).contributors||[]).find(c=>nq(c.name)===k);if(c){id=c.id;break}}
  let n=0;if(id){const S=new Set(((await dz(`artist/${id}/albums?limit=100`)).data||[]).map(a=>a.id));if(S.size){const non=await U.ecartes(e.n),D=(await U.missing(e.n,[],{...U.echo(e.n),lo:true})).filter(a=>!non.includes(nq(a.title)));n=D.filter(a=>S.has(a.dz)&&!a.abs).length;if(n<D.filter(a=>!a.abs).length/2)n=0}}
  const o=memo();o[k]={t:Date.now(),n};ls.set(IK,Object.fromEntries(Object.entries(o).sort((p,q)=>q[1].t-p[1].t).slice(0,200)))}
let CA=[],vu=false,go=false;const fait=new Set();
const bons=()=>CA.map(e=>({...e,p:projets(e)})).filter(e=>e.q||e.p>0).slice(0,3);
function pose(){const z=$('lupI');if(!z)return;const l=bons();z.hidden=!l.length;
  z.innerHTML=l.length?`<b class="ih">Invités surprise</b><p>Tu les as entendus en feat, mais jamais sur leur propre album.</p>${l.map(e=>`<div class="ir"><span><b>${esc(e.n)}</b><small>${e.c} son${e.c>1?'s':''} avec ${esc(e.h[0])}${e.h.length>1?` et ${e.h.length-1} autre${e.h.length>2?'s':''}`:''}${e.q?', déjà dans ta pile':`, ${e.p} projet${e.p>1?'s':''} à découvrir`}</small></span><button type="button" data-i="${CA.findIndex(x=>x.n===e.n)}">${e.q?'L\'écouter':'Découvrir'}</button></div>`).join('')}`:''}
/* on vérifie un par un, seulement quand l'affiche est à l'écran, dans l'ordre, et on s'arrête dès que les trois premiers sont sûrs. La réponse est gardée une semaine */
async function cherche(){
  if(go||!vu||!U.missing||!U.echo)return;go=true;let ko=0;
  try{while(ko<2&&navigator.onLine){let b=0;const e=CA.find(e=>{if(b>2)return false;if(e.q||projets(e)>0){b++;return false}return projets(e)===undefined&&!fait.has(nq(e.n))});if(!e||b>2)break;fait.add(nq(e.n));
    try{await verifie(e);pose()}catch(x){ko++}await new Promise(r=>setTimeout(r,1500))}}finally{go=false}}
/* un nom long rapetisse pour tenir sur sa ligne */
const taille=(n,i)=>`style="--c:${Math.max(i?i>1?15:11:6,[...n].length)}"`;
function dessine(){
  const z=$('lup');if(!z)return;const L=choix(),F=U.affiche(L),I=invites(L),h=e=>`<button type="button" data-n="${esc(e.n)}" aria-label="Page de ${esc(e.n)}"`;
  const ms=[...new Set(A.map(a=>String(a.date).slice(0,7)))].sort().reverse(),sel=mois||(per==='m'?ceM():'');
  z.innerHTML=`<div class="poster"><p class="pt"><span>Bakus présente</span><span>${esc(titre())}</span></p><h4 class="big">Line-up.</h4>
  ${F.n?`<div class="lu">${F.G.map((g,i)=>g.length?`<div class="r r${i+1}">${g.map(e=>`${h(e)} ${taille(e.n,i)}>${esc(e.n)}</button>`).join(i?'<i class="dot">•</i>':'')}${i===2&&F.plus?`<i class="dot">•</i><span>et ${F.plus} autres</span>`:''}</div>`:'').filter(Boolean).join('<span class="rule"></span>')}</div>`:'<p class="none">Personne à l\'affiche pour l\'instant. Note un album pour ouvrir le festival.</p>'}
  <div class="inv" id="lupI" aria-live="polite" hidden></div>
  <p class="pb"><span>${L.length} album${L.length>1?'s':''}, ${F.n} artiste${F.n>1?'s':''}</span><span>Entrée libre</span></p></div>
  ${F.n&&U.mode!=='visite'?'<button type="button" class="b1 w lus">Partager l\'affiche</button>':''}
  ${ms.length>1?`<div class="lum" role="group" aria-label="Tes affiches, mois par mois">${ms.map(m=>`<button type="button" data-m="${m}" aria-pressed="${m===sel}">${esc(nomM(m))}</button>`).join('')}</div>`:''}`;
  z.onclick=e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-n]'))return U.artist(b.dataset.n);if(b=q('[data-i]')){const x=CA[+b.dataset.i];return x.q?U.album(x.q):U.artist(x.n)}
    if(b=q('[data-m]')){const x=q('.lum').scrollLeft;mois=b.dataset.m;dessine();z.querySelector('.lum').scrollLeft=x;return}if(q('.lus'))partage(L,F)};
  CA=I;pose();cherche();points()}
/* un point au bout ou au début d'une ligne n'a rien à séparer */
function points(){document.querySelectorAll('#lup .r2,#lup .r3').forEach(r=>{if(!r.offsetWidth)return;r.querySelectorAll('br').forEach(b=>b.remove());r.querySelectorAll('.dot').forEach(d=>d.hidden=false);r.querySelectorAll('.dot').forEach(d=>{const p=d.previousElementSibling,n=d.nextElementSibling;if(p&&n&&Math.abs(p.getBoundingClientRect().top-n.getBoundingClientRect().top)>6){d.hidden=true;d.after(document.createElement('br'))}})})}
/* l'affiche en image, sans les invités ni les boutons */
async function partage(L,F){
  const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),NO='#151515',CO='#9e1649',ft=document.fonts;
  await Promise.all([ft&&ft.load('900 80px Archivo').catch(()=>{}),ft&&ft.load('700 40px Archivo').catch(()=>{}),ft&&ft.load('400 120px Bakus','Bakus').catch(()=>{})]);
  x.fillStyle='#f1ece1';x.fillRect(0,0,W,H);for(const [gx,gy,k] of[[220,190,'#fffdf6'],[970,1820,'#d9cfba']]){const g=x.createRadialGradient(gx,gy,0,gx,gy,900);g.addColorStop(0,k);g.addColorStop(1,k+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
  x.strokeStyle=NO;x.lineWidth=7;x.save();x.translate(38,38);U.contour(x,W-76,H-76,104);x.stroke();x.restore();
  const P=(s,w='900')=>{x.font=`${w} ${s}px Archivo, Arial, sans-serif`;try{x.letterSpacing=(w==='900'?-s*.045:0)+'px'}catch(e){}},LG=W-190,T=(t,X0,Y,al)=>{x.textAlign=al;x.fillText(t,X0,Y)};
  x.fillStyle=NO;try{x.letterSpacing='0px'}catch(e){}x.font='400 110px Bakus, Archivo';T('Bakus',88,170,'left');P(38,'700');T(titre(),W-92,160,'right');P(205);T('LINE-UP.',W/2,360,'center');
  /* on compose les lignes à une échelle, et on réduit tant que ça dépasse */
  const lignes=k=>{const o=[];F.G.forEach((g,i)=>{if(!g.length)return;if(o.length)o.push({tr:1,h:70*k});const N=g.map(e=>e.n.toUpperCase());if(i===2&&F.plus)N.push(`ET ${F.plus} AUTRES`);
    if(!i)N.forEach(n=>{let s=168*k;P(s);const w=x.measureText(n).width;if(w>LG)s*=LG/w;o.push({t:n,s,co:CO,h:s*.98})});
    else{const s0=(i>1?58:96)*k;let l='';const fin=t=>{let s=s0;P(s);const w=x.measureText(t).width;if(w>LG)s*=LG/w;o.push({t,s,co:NO,h:s*(i>1?1.14:1.04)})};N.forEach(n=>{const t=l?l+'  •  '+n:n;P(s0);if(l&&x.measureText(t).width>LG){fin(l);l=n}else l=t});if(l)fin(l)}});return o};
  const place=1690-450;let k=1.12,o=lignes(k);const tot=()=>o.reduce((s,q)=>s+q.h,0);while(tot()>place&&k>.3){k-=.04;o=lignes(k)}
  let y=450+(place-tot())*.42;o.forEach(q=>{if(q.tr){x.fillStyle=NO;x.fillRect(W/2-190,y+q.h/2-3,380,6)}else{P(q.s);x.fillStyle=q.co;T(q.t,W/2,y+q.s*.8,'center')}y+=q.h});
  x.fillStyle=NO;P(34,'700');T(`${L.length} album${L.length>1?'s':''}, ${F.n} artiste${F.n>1?'s':''}`,92,1826,'left');P(34,'600');T('uzi-carnet-decoute.github.io',W-92,1826,'right');
  U.coins(c.getContext('2d'));const url=c.toDataURL('image/png'),blob=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([blob],'line-up-bakus.png',{type:'image/png'}),can=navigator.canShare&&navigator.canShare({files:[f]});
  const v=U.sheet(`<div class="nt0 shr">${X}<img src="${url}" alt="Image à partager : ton line-up, ${esc(titre())}">${can?'<button class="b1 w" id="sG">Partager</button>':''}<p class="none">Tu peux aussi rester appuyé sur l'image pour l'enregistrer.</p></div>`,'paper');
  if(can)v.querySelector('#sG').onclick=()=>navigator.share({files:[f]}).catch(()=>{})}
U.verifieInvite=verifie;U.lineup=(L,p)=>{A=L;per=p;mois='';dessine()};
U.data.then(d=>{Q=d.Q;if(A.length)dessine();if(window.ResizeObserver)new ResizeObserver(points).observe($('lup'));if(window.IntersectionObserver)new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){vu=true;cherche()}}).observe($('lup'));else vu=true;if(document.fonts)document.fonts.ready.then(points)});
})();
