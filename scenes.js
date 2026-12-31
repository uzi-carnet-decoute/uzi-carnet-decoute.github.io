/* Bakus · les petites scènes de l'ampoule. Une par fonctionnalité, dessinée en direct avec les albums de la personne : rien à refaire quand l'appli change de tête.
   Tout est mesuré en cqw, donc la même scène sert en vignette et en grand. Le mouvement ne tourne que dans une scène marquée « on » */
(()=>{
const U=UZI,{esc}=U;let P=[],L=[],go=null;
const P0='#9e1649',J='#ffd84d',C='#f6f3ea',N='#141414',G0='#262222',O='#ffa474',B='#6b0e31';
/* les pochettes : les albums écoutés d'abord, puis la pile, puis la sélection du site quand le carnet est presque vide */
const pret=()=>go||(go=U.data.then(async d=>{
  L=DOIGT.ordre(d.L).reverse();const vu=new Set();P=[...L,...d.Q].filter(a=>a.cover&&!vu.has(a.cover)&&vu.add(a.cover));
  if(P.length<12)try{const r=await Promise.race([fetch('data/selection.json').then(r=>r.json()),new Promise((y,n)=>setTimeout(n,1800))]);P=P.concat(r.filter(a=>a.cover&&!vu.has(a.cover)).slice(0,14-P.length))}catch(e){}
  while(P.length&&P.length<16)P=P.concat(P)}));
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
/* les exemples : de vrais albums, et de vrais liens (tous dans data/feats.json) */
const AP='https://is1-ssl.mzstatic.com/image/thumb/',X=(title,artist,cover)=>({title,artist,cover:/^c/.test(cover)?cover:AP+cover+'/1000x1000bb.jpg'}),E={
 survie:X('Survie','Zola','Music221/v4/ab/bb/cd/abbbcd45-a040-d4dd-1d30-e013910c2717/886448959793.jpg'),
 cica:X('Cicatrices','Zola','Music114/v4/ac/b5/a8/acb5a829-3f56-5ac2-c9d1-05478f0dbaf2/886447488355.jpg'),
 destin:X('Destin','Ninho','covers/q/44.jpg'),mils3:X('M.I.L.S 3','Ninho','covers/q/45.jpg'),jefe:X('Jefe','Ninho','covers/q/46.jpg'),mils4:X('M.I.L.S 4','Ninho','covers/q/48.jpg'),ni:X('NI','Ninho','covers/q/49.jpg'),
 koba:X('L\'affranchi','Koba LaD','Music124/v4/03/85/f5/0385f52a-9716-c9de-1481-d667932b786f/19UMGIM86557.rgb.jpg'),
 leto:X('100 visages','Leto','Music115/v4/1a/70/bb/1a70bbdf-fb56-713f-4e9e-1f2dcb4a1868/190295172381.jpg'),
 sch:X('JVLIVS','SCH','Music124/v4/cb/33/7e/cb337e71-7227-ce0f-fb61-214637c01c28/190295538347.jpg')},ex=(k,s=300)=>U.img(E[k],s,'decoding="async"');
/* un vrai morceau de l'appli, dessiné à sa taille puis réduit : l = largeur montrée, x et y = ce qu'on coupe à gauche et en haut */
const vrai=(l,x,y,h)=>`<div class="lzv" data-l="${l}" data-x="${x}" data-y="${y}">${h}</div>`;
/* clé : [couleur du fond, dessin] */
const S={
tirer:[P0,()=>`${fleche}<div class="lzre">${[0,1,2,3,4,5,6].map(i=>im(i)).join('')}</div><b class="lzbt">Tirer un album</b>`],
bulle:['#7a3b2e',()=>`<div class="lzbu">${im(0,'',400)}<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/><circle class="k" cx="50" cy="50" r="48" pathLength="100"/></svg></div>`],
film:[C,()=>`<div class="lzfi"><div class="d"><div><img src="disque.webp?v=1" alt="" data-ko="1"><span><em>Face A</em></span></div></div><div class="p">${im(1,'',400)}<img class="f f1" src="film-1.webp?v=2" alt="" data-ko="1"><img class="f f2" src="film-2.webp?v=2" alt="" data-ko="1"></div>${doigt}</div>`],
minutes:[P0,()=>`<b class="lzmi">J'ai <u>42</u> minutes</b>${vrai(393,0,-88,`<div class="lzfz"><div class="fmi pret"><div class="fmd"><div class="k7"><u></u><u></u><img src="fermeture/bobine.webp" alt="" data-ko="1"><img src="fermeture/bobine.webp" alt="" data-ko="1"><img class="kc" src="fermeture/cassette.webp" alt="" data-ko="1"><b>42 min</b></div></div><canvas data-zip></canvas></div></div>`)}`],
badge:['#7a3b2e',()=>vrai(620,-114,-2,`<div class="badge lzbd"><img class="mousq ar" src="badge/mousqueton.webp" alt="" data-ko="1"><img class="mousq av" src="badge/mousqueton.webp" alt="" data-ko="1"><div class="inner"><div class="sleeve front"><article class="card"><div class="top"><h2 class="big">Album<br>du jour.</h2><span class="no">N° ${String(Math.max(1,L.length)).padStart(3,'0')}.</span></div><div class="rule"></div><p class="sub">${t(0)}<br>${esc(a(0).artist)}${a(0).year?', '+esc(a(0).year):''}</p><div class="photo">${im(0,'',400)}</div></article><div class="plast"><img class="p-haut" src="badge/haut.webp" alt="" data-ko="1"><img class="p-milieu" src="badge/milieu.webp" alt="" data-ko="1"></div></div></div></div>`)],
sorties:[G0,()=>`<div class="lzso"><div>${ex('survie',400)}<b>Survie</b><small>Zola, 20 nov. 2020</small></div><div><span><img src="https://i.ytimg.com/vi/zJ_tj4hjpuQ/hqdefault.jpg" alt="" referrerpolicy="no-referrer" data-ko="1"></span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><b>Papillon</b><small>Zola, le clip</small></div></div>`],
retro:['#3a201b',()=>`<div class="lzrt">${im(3,'',400)}<b>Il y a un mois</b></div>`],
serie:[J,()=>`<div class="lzse"><b>7</b><span>jours<br>d'affilée</span><p>${'0001000'.split('').map((k,i)=>`<i class="${+k?'lzj':''}" style="--k:${i}"></i>`).join('')}</p></div>`],
note:[C,()=>`<div class="lzno"><b>${nt(0)}</b><i><u></u></i><p>${esc((L.find(x=>x.note&&x.note.length>14)||{note:'Une claque, du premier au dernier son.'}).note.slice(0,58)).replace(/\s\S*$/,'')}…</p></div>`],
vocal:[G0,()=>`<div class="lzvo"><b><i></i></b><p>${[3,5,8,6,10,7,12,9,5,8,11,7,4,6,9,5,3,6,4,2].map((h,i)=>`<i style="--h:${h};--k:${i}"></i>`).join('')}</p><span>0:07</span></div>`],
dos:[O,()=>`<div class="lzdo2"><div class="a">${im(0,'',300)}</div><div class="b"><p>Dernier train du soir.<br>Je l'ai remis deux fois.</p></div></div>`],
calendrier:[C,()=>{const d=new Date(),y=d.getFullYear(),m=d.getMonth(),d1=(new Date(y,m,1).getDay()+6)%7,n=Math.min(new Date(y,m+1,0).getDate(),35-d1);return`<div class="lzca"><b>${mois()} <u>${y}</u></b><div>${'LMMJVSD'.split('').map(x=>`<em>${x}</em>`).join('')}${'<s></s>'.repeat(d1)}${Array.from({length:n},(_,i)=>{const on=i<24&&(i*7)%5!==1;return`<i class="${on?'on':''}">${on?im(i%16,'loading="lazy"',100):''}<span>${i+1}</span></i>`}).join('')}</div></div>`}],
etagere:[B,()=>`<div class="lzet">${Array.from({length:13},(_,i)=>`<i style="background:${coul(i)};height:${62+(i*13)%22}%">${t(i)}</i>`).join('')}</div>`],
mur:[N,()=>`<div class="lzmu">${[[0,0,4],[4,0,3],[7,0,3],[4,3,2],[7,3,3],[6,3,1],[6,4,1],[4,5,3],[0,4,2],[2,4,2],[0,6,2],[2,6,2],[7,6,2],[9,6,1],[9,7,1]].map(([x,y,w],i)=>`<div style="left:${x*10}%;top:${y*12.5}%;width:${w*10+.1}%;--k:${i}">${im(i,'',w>2?300:200)}</div>`).join('')}</div>`],
pile:[G0,()=>`<div class="lzpi">${[1,2,4].map((i,k)=>`<div style="--k:${k}">${im(i)}<span><b>${t(i)}</b>${ar(i)}</span><u>${k?'+':'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</u></div>`).join('')}</div>`],
remplir:[P0,()=>`<div class="lzrp">${[7,8,9,10,11,12].map((i,k)=>`<div style="--k:${k}">${im(i)}</div>`).join('')}</div>`],
artiste:['#00353b',()=>`<div class="lzar"><div>${[['mils3',0],['jefe',1],['ni',0],['destin',0],['mils4',1]].map(([k,no],i)=>`<i class="${no?'no':''}" style="--k:${i-2}">${ex(k)}</i>`).join('')}</div><b>Ninho</b><span>5 sur 9 écoutés</span><p><u></u></p></div>`],
fil:['#efeee9',()=>`<div class="lzfl2"><svg viewBox="0 0 100 80"><path d="M17 8.4C30 22 38 16 50 27.4M70 8.4C66 20 57 16 50 27.4M50 27.4C40 52 30 38 17 48.4M50 27.4C60 52 70 38 83 48.4"/></svg>${[['cica','Zola',6,8,'Papers',31,8],['koba','Koba LaD',59,8,'La<br>vivance',83,18],['mils3','Ninho',39,27],['leto','Leto',6,48,'Macaroni',29,64],['sch','SCH',72,48,'Prêt à partir',47,64]].map(([k,n,x,y,s,u,v],i)=>`<div style="left:${x}cqw;top:${y}cqw;--k:${i}">${ex(k)}<b>${n}</b></div>${s?`<em style="left:${u}cqw;top:${v}cqw">${s}</em>`:''}`).join('')}</div>`],
bac:[P0,()=>vrai(490,-50,132,`<div class="bcs"><img class="bcf" src="bac/fond.webp" alt="" data-ko="1"><div class="bcr">${(U.bacPose?U.bacPose([0,1,2,3,4,5,6,7,8,9,10,11,12]):[]).map((x,i)=>`<div class="bcd" style="opacity:${x.o};z-index:${999-i};transform:${x.t}">${im((i*3+4)%16,'',300)}<i style="opacity:${x.n}"></i></div>`).join('')}${(U.bacPose?U.bacPose([2.55,5.55,8.55]):[]).map((x,i)=>`<div class="bco" style="z-index:${[997,994,991][i]};transform:${x.t};--c:${['#cfe0d2','#f6b9c8','#1d1a19'][i]};--e:${i>1?C:N}"><b style="left:${[86,24,118][i]}px">${['autour de 40 min','sortis en '+new Date().getFullYear(),'plus d\'une heure'][i]}</b></div>`).join('')}</div><img class="bcf av" src="bac/avant.webp" alt="" data-ko="1"></div>`)],
trajet:['#efeee9',()=>`<div class="lztr"><svg viewBox="0 0 100 80"><path d="M17 7C20 40 45 6 50 27"/><path d="M50 27C54 60 78 26 83 46"/></svg>${[['cica','Zola',5,7],['destin','Ninho',38,27],['koba','Koba LaD',71,46]].map(([k,n,x,y],i)=>`<div style="left:${x}cqw;top:${y}cqw;--k:${i*2}">${ex(k)}<b>${n}</b></div>`).join('')}<em style="left:35cqw;top:7cqw">Papers,<br>avec Ninho</em><em style="left:68cqw;top:26cqw">La vivance,<br>avec Koba LaD</em><strong>De Zola<br>à Koba LaD.</strong></div>`],
quiz:[P0,()=>`<div class="lzqu"><canvas width="9" height="9" data-px="${esc(U.thumb(a(7).cover||'',200))}"></canvas><b>?</b></div>`],
alphabet:[G0,()=>{const[k,l]=lettre();return`<div class="lzal"><b>${k}</b><div>${l.slice(0,4).map(i=>im(i)).join('')}</div><p>${'ABCDEFGHIJKLMNOP'.split('').map(x=>`<i>${x}</i>`).join('')}</p><u>${k}</u></div>`}],
empreinte:[G0,()=>`<div class="lzem">${emp()}</div>`],
releve:['#d8d3c6',()=>`<div class="lzrl"><div class="r"><div class="a">${emp()}<b>${mois()}</b></div><div class="b"><b>Face A</b>${[0,1,2,3].map(i=>`<p>${im(i)}<span>${t(i)}</span><u>${nt(i)}</u></p>`).join('')}</div></div></div>`],
classement:[P0,()=>`<div class="lzcl"><b>Lequel tu gardes ?</b><div>${im(0,'',300)}${im(1,'',300)}</div></div>`],
carnet:[J,()=>`<div class="lzcr"><b>Le carnet ${/^[aeiouyhéèê]/i.test(U.name&&U.name()||'')?'d\'':'de '}${esc((U.name&&U.name()||'Léo').slice(0,12))}</b><u>${L.length||34}</u><div>${[0,1,2,3,4,5].map(i=>im(i)).join('')}</div></div>`],
sac:[C,()=>`<div class="lzsa"><i>${im(2,'',300)}</i><i>${im(0,'',300)}</i><img src="sac/devant.webp" alt="" data-ko="1"></div>`],
image:['#2b2624',()=>`<div class="lzim" data-part>${[0,1,2,3,4].map(i=>`<div style="--k:${[-1,0,1,-2,2][i]};z-index:${[4,5,3,2,1][i]}"></div>`).join('')}</div>`],
rappels:[B,()=>`<div class="lzra"><b>20:00</b><div><img src="logo-192.png?v=5" alt="" data-ko="1"><p><b>Ta bulle t'attend</b>${t(1)}, ${ar(1)}.</p></div></div>`],
sauve:[G0,()=>`<div class="lzsv">${['Lundi','Mardi','Aujourd\'hui'].map((j,k)=>`<div style="--k:${k}"><b>${j}</b><span>${Math.max(1,(L.length||3)-2+k)} albums</span></div>`).join('')}</div>`],
compte:[C,()=>`<div class="lzco"><div class="g"><i>${im(0)}${im(1)}${im(2)}${im(3)}</i></div><div class="p"><i>${im(0)}${im(1)}${im(2)}${im(3)}</i></div></div>`],
installer:['linear-gradient(160deg,#9e1649,#4a0b26)',()=>`<div class="lzin">${Array.from({length:12},(_,i)=>i===6?'<span><img src="logo-192.png?v=5" alt="" data-ko="1"><b>Bakus</b></span>':'<i></i>').join('')}</div>`]
};
/* le quiz : la vraie pochette en neuf cases sur neuf */
const pixels=z=>z.querySelectorAll('canvas[data-px]').forEach(c=>{const u=c.dataset.px;delete c.dataset.px;const x=c.getContext('2d');x.fillStyle='#6b0e31';x.fillRect(0,0,9,9);if(!u)return;const i=new Image();i.dataset.ko=1;i.onload=()=>{try{x.imageSmoothingQuality='high';x.drawImage(i,0,0,9,9)}catch(e){}};i.src=u});
U.scene=(k,grand)=>{const s=S[k];return s?`<div class="lz lz-${k}${grand?' g':''}" style="background:${s[0]}" aria-hidden="true">${s[1]()}</div>`:''};
/* les vrais morceaux de l'appli, mis à la taille de leur scène */
const taille=z=>z.querySelectorAll('.lzv').forEach(e=>{const w=e.parentNode.clientWidth;if(!w)return;const k=w/e.dataset.l;e.style.transform=`translate(${-e.dataset.x*k}px,${-e.dataset.y*k}px) scale(${k})`});
addEventListener('resize',()=>taille(document));
/* la vraie fermeture éclair (ferm.js) : fixe en vignette, elle s'ouvre et se ferme quand la scène est regardée */
const M0=12,M1=57;
function zip(z){z.querySelectorAll('canvas[data-zip]').forEach(async c=>{delete c.dataset.zip;const f=U.ferm&&U.ferm.dessin&&await U.ferm.dessin(c).catch(()=>null);if(!f||!c.isConnected)return;
  const S=c.closest('.lz'),n=S.querySelector('.lzmi u'),k=S.querySelector('.k7'),[p1,p2]=k.querySelectorAll('u'),[b1,b2]=k.querySelectorAll('img'),nb=k.querySelector('b');let lu=42;
  const va=m=>{f(m);const q=(m-15)/75;b1.style.transform=`rotate(${(m-15)*26}deg)`;b2.style.transform=`rotate(${(m-15)*32}deg)`;p1.style.transform=`scale(${1-.5*q})`;p2.style.transform=`scale(${.5+.5*q})`;const r=Math.round(m);if(r!==lu){lu=r;n.textContent=r;nb.textContent=r+' min'}};
  va(42);if(!S.classList.contains('g')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let t0=0,vu=0;const pas=t=>{if(!c.isConnected)return;const on=S.closest('.on');if(!on){t0=0;vu=0;setTimeout(()=>requestAnimationFrame(pas),200);return}if(!vu){vu=1;t0=t}
    /* elle part de 42, va jusqu'au bout, revient, avec une pause à chaque fois */
    const T=[[42,M1,1500],[M1,M1,700],[M1,M0+7,2300],[M0+7,M0+7,500],[M0+7,42,1300],[42,42,1500]];let x=(t-t0)%7800;for(const[a,b,d]of T){if(x<d){if(a!==b){const e=x/d;va(a+(b-a)*(e<.5?2*e*e:1-2*(1-e)*(1-e)))}else if(lu!==Math.round(a))va(a);break}x-=d}requestAnimationFrame(pas)};requestAnimationFrame(pas)})}
/* le partage : les cinq images que Bakus crée vraiment, avec un album noté et commenté (un exemple quand le carnet est vide) */
const part=z=>z.querySelectorAll('[data-part]').forEach(async e=>{delete e.dataset.part;if(!U.partApercu)return;const x=L.find(x=>x.rating>=8&&x.note&&x.fav_track)||L.find(x=>x.rating!=null&&x.note)||L[0]||a(0),d=new Date();
  const ab={...x,rating:x.rating!=null?x.rating:9,note:(x.note||'').trim()||'Une claque, du premier au dernier son.',date:x.date||[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
  try{await U.partApercu(ab,e.closest('.g')?.5:.28,(i,c)=>{if(e.isConnected)e.children[i].appendChild(c)})}catch(q){}});
U.scenesPretes=pret;U.scenePose=z=>{taille(z);pixels(z);zip(z);part(z)};U.sceneCles=()=>Object.keys(S);
})();
