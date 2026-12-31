/* Bakus · les petites scènes de l'ampoule. Une par fonctionnalité, dessinée en direct avec les albums de la personne : rien à refaire quand l'appli change de tête.
   Tout est mesuré en cqw, donc la même scène sert en vignette et en grand. Le mouvement ne tourne que dans une scène marquée « on » */
(()=>{
const U=UZI,{esc}=U;let P=[],L=[],go=null;
const P0='#9e1649',J='#ffd84d',C='#f6f3ea',N='#141414',G0='#262222',O='#ffa474',B='#6b0e31';
/* les pochettes : les albums écoutés d'abord, puis la pile, puis la sélection du site quand le carnet est presque vide */
const pret=()=>go||(go=U.data.then(async d=>{
  L=DOIGT.ordre(d.L).reverse();const vu=new Set();P=[...L,...d.Q].filter(a=>a.cover&&!vu.has(a.cover)&&vu.add(a.cover));
  if(P.length<12)try{const r=await Promise.race([fetch('data/selection.json').then(r=>r.json()),new Promise((y,n)=>setTimeout(n,1800))]);P=P.concat(r.filter(a=>a.cover&&!vu.has(a.cover)).slice(0,14-P.length))}catch(e){}
  while(P.length&&P.length<14)P=P.concat(P)}));
const a=i=>P[i%Math.max(1,P.length)]||{title:'Un album',artist:'Un artiste'},im=(i,x='',s=200)=>U.img(a(i),s,`decoding="async" ${x}`),t=i=>esc(a(i).title),ar=i=>esc(U.names(a(i).artist)[0]||a(i).artist);
const nt=i=>{const x=P[i%Math.max(1,P.length)];return U.fr(x&&x.rating!=null?x.rating:[9,8.5,7,10,8][i%5])};
const coul=i=>{const x=a(i);let h=0;for(const c of x.title+x.artist)h=(h*31+c.charCodeAt(0))>>>0;return[P0,'#2f6f73','#c8553d','#3d4f7c','#b98b2f','#4e7a4a',B,'#8a4b6b'][h%8]};
const fleche='<svg class="lzfl" viewBox="0 0 20 14"><path d="M0 0h20L10 14z"/></svg>',doigt='<i class="lzdo"></i>';
const emp=(x='')=>{const G=window.DOIGT&&L.length?DOIGT.annees(L):[];if(!G.length)return`<svg viewBox="0 0 200 200" ${x} fill="none" stroke-linecap="round">${[14,28,42,56,70,84].map((r,i)=>`<ellipse cx="100" cy="100" rx="${r*.8}" ry="${r*1.08}" stroke="${[J,P0,O,C,'#4e9a8a','#5d74b8'][i]}" stroke-width="7" stroke-dasharray="${r*3.6} ${r*.7}"/>`).join('')}</svg>`;
  const l=G[G.length-1].l;return`<svg viewBox="12 2 176 208" ${x} fill="none" stroke-linecap="round" stroke-linejoin="round">${DOIGT.dess(DOIGT.traits(l,DOIGT.taille(l.length,88),100),U.empCo?U.empCo.co:()=>P0,i=>` style="--k:${(i/l.length).toFixed(2)}"`)}</svg>`};
/* un artiste différent par photo */
const seuls=n=>{const o=[],vu=new Set();for(let i=0;i<P.length&&o.length<n;i++){const k=ar(i);if(!vu.has(k)){vu.add(k);o.push(i)}}while(o.length<n)o.push(o.length);return o};
/* la lettre où il y a le plus de disques */
const lettre=()=>{const G={};P.slice(0,60).forEach((x,i)=>{const k=(U.nq(U.names(x.artist)[0]||x.artist)[0]||'a').toUpperCase();(G[k]=G[k]||[]).push(i)});return Object.entries(G).filter(([k])=>/[A-Z]/.test(k)).sort((p,q)=>q[1].length-p[1].length)[0]||['A',[0]]};
const mois=()=>{const m=new Date().toLocaleDateString('fr-FR',{month:'long'});return m[0].toUpperCase()+m.slice(1)};
/* clé : [couleur du fond, dessin] */
const S={
tirer:[P0,()=>`${fleche}<div class="lzre">${[0,1,2,3,4,5,6].map(i=>im(i)).join('')}</div><b class="lzbt">Tirer un album</b>`],
bulle:['#7a3b2e',()=>`<div class="lzbu">${im(0,'',400)}<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/><circle class="k" cx="50" cy="50" r="48" pathLength="100"/></svg></div>`],
film:[C,()=>`<div class="lzfi">${im(1,'',400)}<img class="f" src="film-1.webp?v=2" alt="" data-ko="1">${doigt}</div>`],
minutes:[P0,()=>`<b class="lzmi">J'ai <u>42</u> minutes</b><div class="lzze"><i></i><img src="fermeture/cur.webp" alt="" data-ko="1"></div><div class="lzl3">${im(2)}${im(3)}${im(4)}</div>`],
badge:['#7a3b2e',()=>`<div class="lzba"><i></i><b>Album<br>du jour.</b>${im(0,'',300)}<u>${nt(0)}</u></div>`],
sorties:[G0,()=>`<div class="lzso">${[5,6].map((i,k)=>`<div>${im(i,'',300)}${k?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>':''}<b>${k?'Le clip':'L\'album'}</b></div>`).join('')}</div>`],
retro:['#3a201b',()=>`<div class="lzrt">${im(3,'',400)}<b>Il y a un mois</b></div>`],
serie:[J,()=>`<div class="lzse"><b>7</b><span>jours<br>d'affilée</span><p>${'0001000'.split('').map((k,i)=>`<i class="${+k?'lzj':''}" style="--k:${i}"></i>`).join('')}</p></div>`],
note:[C,()=>`<div class="lzno"><b>${nt(0)}</b><i><u></u></i><p>${esc((L.find(x=>x.note&&x.note.length>14)||{note:'Une claque, du premier au dernier son.'}).note.slice(0,58)).replace(/\s\S*$/,'')}…</p></div>`],
vocal:[G0,()=>`<div class="lzvo"><b><i></i></b><p>${[3,5,8,6,10,7,12,9,5,8,11,7,4,6,9,5,3,6,4,2].map((h,i)=>`<i style="--h:${h};--k:${i}"></i>`).join('')}</p><span>0:07</span></div>`],
dos:[O,()=>`<div class="lzdo2"><div class="a">${im(0,'',300)}</div><div class="b"><p>Dernier train du soir.<br>Je l'ai remis deux fois.</p></div></div>`],
calendrier:[C,()=>{const d=new Date(),dj=d.getDate();return`<div class="lzca">${Array.from({length:28},(_,i)=>{const on=i<Math.max(9,Math.min(25,dj))&&(i*7)%5!==1;return`<i>${on?im(i%12,'loading="lazy"',100):''}</i>`}).join('')}</div>`}],
etagere:[B,()=>`<div class="lzet">${Array.from({length:13},(_,i)=>`<i style="background:${coul(i)};height:${62+(i*13)%22}%">${t(i)}</i>`).join('')}</div>`],
mur:['#cfc6b6',()=>`<div class="lzmu">${[[4,8,34,-5,0],[36,3,27,4,1],[63,10,33,-3,2],[14,45,28,6,3],[41,36,36,-4,4],[73,50,25,7,5]].map(([x,y,w,r,i])=>`<div style="left:${x}%;top:${y}%;width:${w}%;transform:rotate(${r}deg);--k:${i}">${im(i,'',300)}</div>`).join('')}</div>`],
pile:[G0,()=>`<div class="lzpi">${[1,2,4].map((i,k)=>`<div style="--k:${k}">${im(i)}<span><b>${t(i)}</b>${ar(i)}</span><u>${k?'+':'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</u></div>`).join('')}</div>`],
remplir:[P0,()=>`<div class="lzrp">${[7,8,9,10,11,12].map((i,k)=>`<div style="--k:${k}">${im(i)}</div>`).join('')}</div>`],
artiste:['#3a2b2b',()=>`<div class="lzar"><div>${[4,5,1].map((i,k)=>`<i style="--r:${(k-1)*13}deg;--x:${(k-1)*17}cqw;z-index:${k===1?2:1}">${im(i)}</i>`).join('')}</div><b>${ar(5)}</b><p><u></u></p></div>`],
fil:['#efeee9',()=>`<div class="lzfl2"><svg viewBox="0 0 100 80"><path d="M22 24C38 30 44 20 54 38M54 38C66 32 70 26 80 20M54 38C48 54 36 56 26 62M54 38C64 50 70 54 80 60"/></svg>${(S5=>[[8,6],[41,24],[70,5],[11,50],[68,48]].map(([x,y],k)=>`<div style="left:${x}%;top:${y}%;--k:${k}">${im(S5[k])}<b>${ar(S5[k])}</b></div>`).join(''))(seuls(5))}</div>`],
bac:[P0,()=>`<div class="lzbc">${[6,5,4,3,2,1].map((i,k)=>`<div style="--k:${k}">${im(i,'',300)}</div>`).join('')}<b>Bakus</b></div>`],
trajet:[C,()=>`<div class="lztr"><svg viewBox="0 0 100 80"><path d="M18 16C52 4 28 46 50 40S50 74 84 60"/></svg>${[[7,9],[38,28],[68,46]].map(([x,y],k)=>`<div style="left:${x}%;top:${y}%;--k:${k}">${im(k*2)}</div>`).join('')}</div>`],
quiz:[P0,()=>`<div class="lzqu"><canvas width="9" height="9" data-px="${esc(U.thumb(a(7).cover||'',200))}"></canvas><b>?</b></div>`],
alphabet:[G0,()=>{const[k,l]=lettre();return`<div class="lzal"><b>${k}</b><div>${l.slice(0,4).map(i=>im(i)).join('')}</div><p>${'ABCDEFGHIJKLMNOP'.split('').map(x=>`<i>${x}</i>`).join('')}</p><u>${k}</u></div>`}],
empreinte:[G0,()=>`<div class="lzem">${emp()}</div>`],
releve:['#d8d3c6',()=>`<div class="lzrl"><div class="r"><div class="a">${emp()}<b>${mois()}</b></div><div class="b"><b>Face A</b>${[0,1,2,3].map(i=>`<p>${im(i)}<span>${t(i)}</span><u>${nt(i)}</u></p>`).join('')}</div></div></div>`],
classement:[P0,()=>`<div class="lzcl"><b>Lequel tu gardes ?</b><div>${im(0,'',300)}${im(1,'',300)}</div></div>`],
carnet:[J,()=>`<div class="lzcr"><b>Le carnet ${/^[aeiouyhéèê]/i.test(U.name&&U.name()||'')?'d\'':'de '}${esc((U.name&&U.name()||'Léo').slice(0,12))}</b><u>${L.length||34}</u><div>${[0,1,2,3,4,5].map(i=>im(i)).join('')}</div></div>`],
sac:[C,()=>`<div class="lzsa"><i>${im(2,'',300)}</i><i>${im(0,'',300)}</i><img src="sac/devant.webp" alt="" data-ko="1"></div>`],
image:[O,()=>`<div class="lzim">${[[1,P0,C],[2,C,N],[0,N,C]].map(([i,f,c],k)=>`<div style="background:${f};color:${c};--k:${k}">${im(i,'',300)}<b>${t(i)}</b><u>${nt(i)}</u></div>`).join('')}</div>`],
rappels:[B,()=>`<div class="lzra"><b>20:00</b><div><img src="logo-192.png?v=5" alt="" data-ko="1"><p><b>Ta bulle t'attend</b>${t(1)}, ${ar(1)}.</p></div></div>`],
sauve:[G0,()=>`<div class="lzsv">${['Lundi','Mardi','Aujourd\'hui'].map((j,k)=>`<div style="--k:${k}"><b>${j}</b><span>${Math.max(1,(L.length||3)-2+k)} albums</span></div>`).join('')}</div>`],
compte:[C,()=>`<div class="lzco"><div class="g"><i>${im(0)}${im(1)}${im(2)}${im(3)}</i></div><div class="p"><i>${im(0)}${im(1)}${im(2)}${im(3)}</i></div></div>`],
installer:['linear-gradient(160deg,#9e1649,#4a0b26)',()=>`<div class="lzin">${Array.from({length:12},(_,i)=>i===6?'<span><img src="logo-192.png?v=5" alt="" data-ko="1"><b>Bakus</b></span>':'<i></i>').join('')}</div>`]
};
/* le quiz : la vraie pochette en neuf cases sur neuf */
const pixels=z=>z.querySelectorAll('canvas[data-px]').forEach(c=>{const u=c.dataset.px;delete c.dataset.px;const x=c.getContext('2d');x.fillStyle='#6b0e31';x.fillRect(0,0,9,9);if(!u)return;const i=new Image();i.dataset.ko=1;i.onload=()=>{try{x.imageSmoothingQuality='high';x.drawImage(i,0,0,9,9)}catch(e){}};i.src=u});
U.scene=(k,grand)=>{const s=S[k];return s?`<div class="lz lz-${k}${grand?' g':''}" style="background:${s[0]}" aria-hidden="true">${s[1]()}</div>`:''};
U.scenesPretes=pret;U.scenePose=pixels;U.sceneCles=()=>Object.keys(S);
})();
