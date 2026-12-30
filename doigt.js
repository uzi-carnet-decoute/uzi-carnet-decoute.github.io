/* Bakus · le dessin de l'empreinte, commun à l'appli et à la page partagée. Un trait par album {title,artist,date,rating,cover} */
(()=>{
const MIN=30,sm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const cmp=(a,b)=>String(a.date).localeCompare(String(b.date))||(+a.at||0)-(+b.at||0);
/* du plus ancien au plus récent ; le même jour, dans l'ordre où ils ont été notés */
const ordre=L=>L.map((a,i)=>[a,i]).filter(([a])=>/^\d{4}/.test(a.date||'')).sort(([a,i],[b,j])=>cmp(a,b)||i-j).map(x=>x[0]);
/* une empreinte par année. Une année de moins de trente albums se joint à la suivante, sauf la dernière */
function annees(L){const G=[];let g=null;for(const a of ordre(L)){const y=a.date.slice(0,4);if(!g||(g.y!==y&&g.l.length>=MIN))G.push(g={y,l:[]});g.y=y;g.l.push(a)}return G}
/* les tours du bord sont plus longs : ils portent plus d'albums */
function tours(n){const m=n<=22?n:Math.min(46,Math.round(22+1.32*Math.sqrt(n-22))),T=m*(m-1)/2+.8*m,o=Array.from({length:m},(_,i)=>Math.max(1,Math.floor(n*(i+.8)/T)));let s=o.reduce((x,y)=>x+y,0);
  while(s>n){let k=0;o.forEach((x,i)=>{if(x>=o[k])k=i});o[k]--;s--}for(let i=m-1;s<n;i=(i+m-1)%m){o[i]++;s++}return o}
/* des nombres tirés du nom d'un album : toujours les mêmes pour le même album */
const de=a=>{let h=2166136261;for(const c of sm(a.title)+'|'+sm(a.artist))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)>>>0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* une forme de doigt un peu tordue, jamais ronde. Les cinq premiers albums la règlent, autour du même modèle : elles ont toutes un air de famille et aucune n'est pareille.
   Ensuite chaque album ajoute son petit tremblé à sa ligne */
function traits(l,R,c){
  const D=[0,1,2,3,4].map(i=>de(l[i]||l[0])),v=(i,k)=>k*(2*D[i]()-1),P=[1.494+v(0,.5),3.418+v(1,.55),2.323+v(2,1.1),3.793+v(3,.7)],k1=.1*(1+v(4,.22)),k2=.055*(1+v(0,.3)),k3=.03*(1+v(1,.4)),mi=D[2]()<.5?-1:1,al=de(l[0]),
  pt=(q,t,w)=>{const y=Math.sin(t),x=Math.cos(t),k=R*(q*(1+k1*Math.sin(2*t+P[0]+q*2.2)+k2*Math.sin(3*t+P[1]-q*3)+k3*Math.sin(5*t+P[2]+q*5))+q*w(t));
    return[c+mi*k*x*.8,c+k*y*1.08-R*.05*(1-q)+Math.max(0,y)**2*R*.1*Math.sin(x*3+P[3])*q]};
  const G=tours(l.length),m=G.length,o=[];let k=0;
  G.forEach((n,i)=>{const q=(i+.8)/m,a0=al()*6.283,tr=n>1?Math.min(.16,Math.max(.035,R/m*1.35/(R*q))):.12+al()*.12;
    for(let j=0;j<n;j++){const a=l[k++],g=de(a),h1=g()*6.283,h2=g()*6.283,am=.11/Math.max(m,9),w=n===1?t=>am*(Math.sin(3*t+h1)+Math.sin(4*t+h2)):()=>0,f=a0+6.283*j/n+tr/2,b=a0+6.283*(j+1)/n-tr/2,
      s=n===1&&m>2?[[f,f+(b-f)*(.56+g()*.1)],[f+(b-f)*(.7+g()*.05),b]]:[[f,b]];
      o.push({a,w:R/m*(a.rating==null?.6:.26+.056*a.rating),s:s.map(([u,z])=>{const N=Math.max(4,Math.ceil((z-u)*20));return Array.from({length:N+1},(_,x)=>pt(q,u+(z-u)*x/N,w))})})}});
  return o}
const taille=(n,M)=>M*Math.min(1,.2+.8*Math.sqrt(n/22));
/* co(album) : la couleur du trait ; x(i) : ce qu'on ajoute au trait */
const dess=(T,co,x)=>T.map((t,i)=>`<path d="${t.s.map(p=>'M'+p.map(z=>z[0].toFixed(1)+' '+z[1].toFixed(1)).join('L')).join('')}" stroke="${co(t.a)}" stroke-width="${t.w.toFixed(2)}"${x?x(i,T.length):''}/>`).join('');
/* à l'encre, d'une seule couleur, telle qu'elle était le jour de cet album (ou aujourd'hui). Le trait de l'album ressort un peu */
function encre(L,a,coul='currentColor'){const G=annees(L);if(!G.length)return'';let l=G[G.length-1].l;if(a){const g=G.find(g=>g.l.includes(a));if(!g)return'';l=g.l.slice(0,g.l.indexOf(a)+1)}
  return`<svg class="empi" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${dess(traits(l,taille(l.length,88),100),()=>coul,a?i=>i<l.length-1?' opacity=".62"':'':null)}</svg>`}
/* la couleur la plus franche d'une pochette (la médiane de ses points les plus vifs). Jamais trop sombre : elle se perdrait sur le noir */
const teinte=(u,u2)=>new Promise((y,n)=>{if(!u)return n();const im=new Image(),va=x=>{if(/^https?:/.test(x))im.crossOrigin='anonymous';else im.removeAttribute('crossorigin');im.src=x};let d2=0;im.dataset.ko=1;im.onerror=()=>{if(d2||!u2||u2===u)return n();d2=1;va(u2)};im.onload=()=>{try{
  const N=36,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N).data,P=[];
  for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,M=Math.max(r,g,b),e=M-Math.min(r,g,b),h=!e?0:M===r?((g-b)/e+6)%6:M===g?(b-r)/e+2:(r-g)/e+4;P.push([h*60,M?e/M:0,M])}
  P.sort((p,q)=>q[1]**1.5*q[2]-p[1]**1.5*p[2]);const T=P.slice(0,100),h0=T[0][0],me=k=>T.map(p=>k?p[k]:(p[0]-h0+540)%360).sort((p,q)=>p-q)[50],h=(me(0)+h0+180)%360,s=Math.max(.5,Math.min(.95,me(1))),v=Math.max(.64,me(2));
  const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))};y('#'+[f(5),f(3),f(1)].map(z=>z.toString(16).padStart(2,'0')).join(''))}catch(e){n(e)}};va(u)});
window.DOIGT={cmp,ordre,annees,traits,taille,dess,encre,teinte};
})();
