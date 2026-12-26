/* UZI · le fil : toute la toile sur un seul canvas
   - les positions viennent de data/fil.json (calculées une fois) ; un nouvel artiste se place près de ses liens
   - chaque artiste a son polaroid ; à chaque zoom, ceux qui ont la place sont agrandis, les autres restent à leur taille
   - deux polaroids ne se touchent jamais : la toile est écartée une fois au départ (ecarter), et à chaque zoom un petit
     polaroid qui serait sous un grand attend qu'on zoome (me.hid)
   - toucher un artiste range ses liens autour de lui, 12 à la fois */
(()=>{
const U=UZI,{esc,hash,ls}=U,$=id=>document.getElementById(id);
const key=n=>n.toLowerCase().replace(/\s+/g,' ').trim(),PAPER='#efeee9',INK='#141313',RED='#b8121d',HAND='"Shadows Into Light Two", cursive';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),still=matchMedia('(prefers-reduced-motion: reduce)');
const R=1.27;/* hauteur d'un polaroid pour une largeur de 1 */
let G=null,ART={},VZ=new Map();

/* ---------- le graphe ---------- */
function build(L,Q,F,pos){
  const seen=new Set(),albums=[];for(const [l,ok] of [[L,true],[Q,false]])for(const a of l){const k=a.title.toLowerCase();if(!seen.has(k)){seen.add(k);albums.push({...a,ok})}}
  const N=new Map(),E=new Map(),node=n=>{const k=key(n);if(!N.has(k))N.set(k,{id:k,name:n.trim(),main:false,albums:[],es:[]});return N.get(k)};
  const link=(l,p)=>{const u=[...new Set(l)];for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++){const [a,b]=u[i].id<u[j].id?[u[i],u[j]]:[u[j],u[i]],k=a.id+'|'+b.id;if(!E.has(k)){const e={a,b,p:[],ok:false};E.set(k,e);a.es.push(e);b.es.push(e)}const e=E.get(k);e.p.push(p);if(p.al.ok)e.ok=true}};
  for(const al of albums){const m=U.names(al.artist).map(node);m.forEach(n=>{n.main=true;if(!n.albums.includes(al))n.albums.push(al)});if(m.length>1)link(m,{k:'album',t:al.title,al});for(const [t,g] of(F[al.title]||[]))link([...m,...g.map(node)],{k:'son',t,al})}
  const nodes=[...N.values()],edges=[...E.values()];
  nodes.forEach(n=>{n.deg=n.es.length;n.ok=n.albums.some(a=>a.ok)||n.es.some(e=>e.ok);n.heard=n.albums.some(a=>a.ok);n.pr=n.deg+(n.main?25:0)+(n.heard?30:0)+n.albums.length;n.w=n.main?88+Math.min(5,n.albums.length)*5:58+Math.min(4,n.deg)*3;n.sz=n.main?.9+Math.min(.45,n.deg/90):.76;n.v=0;n.r=((hash(n.id)%9)-4)*.018;{const q=Math.abs(n.r);n.bx=1+R*q;n.by=R+q+.06};const v=VZ.get(n.id);if(v){if(v[1])n.at=v[0];n.md=v[1];n.nul=!v[1]}});
  nodes.sort((a,b)=>b.pr-a.pr);place(nodes,pos);ecarter(nodes);
  const b=[1e9,1e9,-1e9,-1e9];nodes.forEach(n=>{b[0]=Math.min(b[0],n.x);b[1]=Math.min(b[1],n.y);b[2]=Math.max(b[2],n.x);b[3]=Math.max(b[3],n.y);n.hx=n.x;n.hy=n.y});
  return{nodes,edges,albums,bb:b};
}
function place(nodes,pos){
  const nw=[];nodes.forEach(n=>{const p=pos[n.id];if(p){n.x=p[0];n.y=p[1]}else nw.push(n)});if(!nw.length)return;
  const all=nw.length===nodes.length,R=all?150*Math.sqrt(nodes.length):0;
  nw.forEach((n,i)=>{const t=(hash(n.id)%628)/100,k=n.es.map(e=>e.a===n?e.b:e.a).filter(o=>o.x!=null&&pos[o.id]);if(k.length){const cx=k.reduce((s,o)=>s+o.x,0)/k.length,cy=k.reduce((s,o)=>s+o.y,0)/k.length;n.x=cx+Math.cos(t)*150;n.y=cy+Math.sin(t)*150}
    else{const r=all?R*Math.sqrt((i+1)/nw.length)*.6:0;if(all){n.x=Math.cos(i*2.4)*r;n.y=Math.sin(i*2.4)*r*1.4}else{n.x=((hash(n.id)%2400)-1200);n.y=2450+(hash(n.id+'y')%300)}}});
  const S=new Set(nw),it=all?Math.min(400,60000/nodes.length|0):60;
  for(let q=0;q<it;q++){const h=1-q/it;for(const a of nw){let fx=0,fy=0;for(const b of nodes){if(a===b)continue;const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,m=(a.main?78:46)+(b.main?78:46);if(d<m*(all?3.2:1.1)){const f=(m*(all?3.2:1.1)-d)/d*(all?.09:.3);fx+=dx*f;fy+=dy*f}}
    for(const e of a.es){const o=e.a===a?e.b:e.a,dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy)||1,l=a.main&&o.main?240:115;fx+=dx/d*(d-l)*.12;fy+=dy/d*(d-l)*.12}
    if(all){fx-=a.x*.012;fy-=a.y*.006}a.x+=clamp(fx,-40,40)*h;a.y+=clamp(fy,-40,40)*h}}
}

/* pousse les polaroids qui se touchent, juste ce qu'il faut : les invités bougent plus que les artistes du carnet, la forme de la toile reste */
function ecarter(nodes){
  const C=230,A=1.2,t0=performance.now();
  for(let q=0;q<700;q++){const g=new Map();let mal=0;nodes.forEach((n,i)=>{n.i=i;const k=Math.floor(n.x/C)*1e4+Math.floor(n.y/C);(g.get(k)||g.set(k,[]).get(k)).push(n)});
    for(const a of nodes){const i=Math.floor(a.x/C),j=Math.floor(a.y/C);
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const l=g.get((i+u)*1e4+j+v);if(l)for(const b of l){if(b.i<=a.i)continue;
        const dx=b.x-a.x||.5,dy=b.y-a.y||.5,ox=(a.w*a.bx+b.w*b.bx)/2*A-Math.abs(dx),oy=(a.w*a.by+b.w*b.by)/2*A-Math.abs(dy);if(ox<=3||oy<=3)continue;mal++;
        const t=a.main===b.main?.5:a.main?.25:.75;if(ox<oy){const m=Math.sign(dx)*ox*.8;a.x-=m*t;b.x+=m*(1-t)}else{const m=Math.sign(dy)*oy*.8;a.y-=m*t;b.y+=m*(1-t)}}}}
    if(!mal||performance.now()-t0>600)break}
}

/* ---------- images : une planche de miniatures pour tous, la pochette nette seulement au zoom ---------- */
const SHEET={im:null,t:64,c:28},IM=new Map(),again=()=>V.forEach(v=>v.fresh());
{const im=new Image();im.dataset.ko=1;im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{SHEET.im=im;SP.clear();aire=0;again()})};im.src='covers/fil-2.webp'}
/* la pochette d'un artiste : son album solo le plus aimé, la même partout. data/visages.json la donne pour les plus courants, dans l'ordre de la planche ;
   pour les autres, pile.js la cherche une fois, puis l'appareil s'en souvient */
const trouve=n=>U.faceCherche({cle:n.id,name:n.name,vite:n.main,albums:n.albums,sons:n.es.flatMap(e=>e.p.filter(p=>p.k==='son').map(p=>[p.t,p.al.artist]))});
const pick=n=>n.cv||(n.cv=n.albums.find(x=>x.ok&&x.cover)||n.albums.find(x=>x.cover)||n.albums[0]||(n.es[0]&&n.es[0].p[0].al));
/* gr : polaroid affiché en grand, il lui faut une image plus fine. En attendant, on garde celle qu'on a */
function sharp(n,gr){let q=IM.get(n);if(!q){q={im:null,n:0};IM.set(n,q)}const t=gr?2:1;if(q.n>=t)return q.im;q.n=t;
  const a=pick(n),im=new Image(),sien=()=>a&&a.cover?U.thumb(a.cover,gr?600:300):a?U.gen(a):'',adr=m=>m?`https://cdn-images.dzcdn.net/images/cover/${m}/${gr?'500x500':'250x250'}-000000-80-0-0.jpg`:sien();let ko=0;im.dataset.ko=1;
  im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(q.im&&q.t>t)return;q.im=im;q.t=t;for(const b of BK)ote(n.id+b);again()})};
  im.onerror=()=>{ko++;if(n.at==null&&a&&ko<3&&!q.im)im.src=ko<2&&im.src!==sien()?sien():U.gen(a);else if(!q.im&&(q.r=(q.r||0)+1)<4)setTimeout(()=>{q.n=0;for(const b of BK)ote(n.id+b);again()},4000*q.r)};
  if(n.md||n.nul)im.src=adr(n.md);else trouve(n).then(m=>{im.src=adr(m)});return q.im}
function photo(g,n,x,y,s,big,gr){const im=big||(n.at==null||!SHEET.im)?sharp(n,gr):IM.get(n)?.im;if(im)g.drawImage(im,x,y,s,s);else if(SHEET.im&&n.at!=null){const T=SHEET.t;g.drawImage(SHEET.im,n.at%SHEET.c*T,Math.floor(n.at/SHEET.c)*T,T,T,x,y,s,s)}else{g.fillStyle='#d9d5ca';g.fillRect(x,y,s,s)}}
/* polaroid : dessiné une fois par taille, puis réutilisé */
const SP=new Map(),BK=[72,136,200,280,400];let aire=0;
const ote=k=>{const p=SP.get(k);if(p){aire-=p.a;SP.delete(k);p.cv.width=p.cv.height=0}};
function pola(n,px){const b=BK.find(b=>b>=px*.94)||400,k=n.id+b;let p=SP.get(k);if(p){SP.delete(k);SP.set(k,p);return p}
  /* on borne la mémoire en pixels, pas en nombre : l'iPhone n'aime pas trop de grandes images dessinées */
  while(aire>32e6&&SP.size>20)ote(SP.keys().next().value);
  const m=b*.16,w=b,h=b*R,cv=document.createElement('canvas');cv.width=Math.ceil(w+2*m);cv.height=Math.ceil(h+2*m);const g=cv.getContext('2d');g.translate(cv.width/2,cv.height/2);g.rotate(n.r);g.imageSmoothingQuality='high';
  g.fillStyle='#00000022';g.fillRect(-w/2+b*.035,-h/2+b*.055,w,h);g.fillStyle='#fbfaf6';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='#0000001f';g.lineWidth=b*.008;g.strokeRect(-w/2,-h/2,w,h);
  const q=b*.068,ph=w-2*q;photo(g,n,-ph/2,-h/2+q,ph,b>72,b>280);g.strokeStyle='#00000018';g.strokeRect(-ph/2,-h/2+q,ph,ph);
  const fz=Math.min(b*.19,(w-b*.07)/Math.max(1,meas(n.name)));let t=n.name,f=fz;if(f<b*.105){f=b*.105;t=n.name.slice(0,Math.floor((w-b*.1)/(f*meas(n.name)/n.name.length))-1)+'…'}g.font=`400 ${f}px ${HAND}`;g.fillStyle='#151515';g.textAlign='center';const y0=-h/2+q+ph;g.fillText(t,0,y0+(h/2-y0)/2+f*.34);
  if(n.main){g.save();g.translate(0,-h/2);g.rotate(-n.r*1.7);g.fillStyle='#f3e7b8c4';g.fillRect(-w*.2,-b*.09,w*.4,b*.17);g.restore()}
  const rr=b*(n.main?.058:.07);g.fillStyle='#00000040';g.beginPath();g.arc(rr*.3,-h/2+b*.085+rr*.4,rr,0,6.284);g.fill();g.fillStyle='#c1121f';g.beginPath();g.arc(0,-h/2+b*.08,rr,0,6.284);g.fill();g.fillStyle='#ff9a9a';g.beginPath();g.arc(-rr*.3,-h/2+b*.08-rr*.3,rr*.34,0,6.284);g.fill();
  p={cv,s:cv.width/b,t:cv.height/b,a:cv.width*cv.height};aire+=p.a;SP.set(k,p);return p}
let mc=null;const meas=t=>{mc=mc||document.createElement('canvas').getContext('2d');mc.font=`400 20px ${HAND}`;return mc.measureText(t).width/20};
document.fonts&&document.fonts.load(`400 20px ${HAND}`,'Aéz').then(()=>{SP.clear();aire=0;again()}).catch(()=>{});

/* ---------- une vue (l'écran du fil, ou l'aperçu dans Fouille) ---------- */
const V=[];
function View(cv,o){
  let c=cv.getContext('2d',{alpha:false});const bg={cv:document.createElement('canvas'),ok:false};bg.c=bg.cv.getContext('2d',{alpha:false});const me={k:1,x:0,y:0,kf:1,W:0,H:0,mode:'all',sel:null,on:new Set(),hid:new Set(),dim:0,born:null};let raf=0,need=false,last=0;const LC=new Map();
  me.dirty=()=>{if(!need){need=true;if(!raf)raf=requestAnimationFrame(frame)}};
  me.size=()=>{const r=cv.getBoundingClientRect();if(!r.width)return false;const d=Math.min(me.lent?2:3,devicePixelRatio||1);if(me.W!==r.width||me.H!==r.height||me.d!==d){me.W=r.width;me.H=r.height;me.d=d;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);LC.clear();bg.ok=false;me.fitK();me.dirty()}return true};
  me.pad=()=>o.pad?o.pad():[14,14,14,14];
  me.fitK=()=>{const [t,r,b,l]=me.pad(),B=G.bb;me.kf=Math.min((me.W-l-r)/(B[2]-B[0]+130),(me.H-t-b)/(B[3]-B[1]+150))};
  me.box=B=>{const [t,r,b,l]=me.pad(),w=me.W-l-r,h=me.H-t-b,k=Math.min(w/(B[2]-B[0]+130),h/(B[3]-B[1]+150),me.kf*7);return{k,x:l+w/2-(B[0]+B[2])/2*k,y:t+h/2-(B[1]+B[3])/2*k}};
  me.vis=n=>me.mode==='all'||n.ok;
  /* largeur d'un polaroid à l'écran : sa taille naturelle, ou une taille lisible s'il a la place. Plus on zoome, plus il revient à sa taille, pour laisser voir les autres */
  const z=()=>me.k/me.kf,wide=(n,on)=>n.fs?n.fs*clamp(me.k/n.fk,.6,2.4):on?Math.max(n.w*me.k,Math.min((o.tile||54)*n.sz*Math.pow(z(),.3),n.w*me.k*(1+(z()<2?99:Math.max(0,(4.6-z())/1.6))))):n.w*me.k*clamp(.6+.4*(z()-1)/2.2,.6,1);
  me.fresh=()=>{bg.ok=false;me.dirty()};
  function lod(){
    const b=Math.round(Math.log(z())/.14),id=me.mode+b;if(id===me.lk)return;me.lk=id;let [on,hid]=LC.get(id)||[];
    if(!on){on=new Set();hid=new Set();const k=me.kf*Math.exp(b*.14),K=me.k;me.k=k;const C=Math.max(170,165*k),g=new Map(),cap=o.cap||1e9;
      for(const n of G.nodes){if(on.size>=cap)break;if(!me.vis(n))continue;const W=wide(n,true),w=W*n.bx+(o.gap||10),h=W*n.by+(o.gap||10),x=n.hx*k,y=n.hy*k,i=Math.floor(x/C),j=Math.floor(y/C);let ok=true;
        for(let a=-1;a<=1&&ok;a++)for(let d=-1;d<=1&&ok;d++){const l=g.get((i+a)*1e4+j+d);if(l)for(const q of l)if(Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<(q[3]+h)/2){ok=false;break}}
        if(ok){on.add(n);const kk=i*1e4+j;(g.get(kk)||g.set(kk,[]).get(kk)).push([x,y,w,h])}}
      /* un petit polaroid sous un grand : il attend le zoom suivant */
      for(const n of G.nodes){if(on.has(n)||!me.vis(n))continue;const W=wide(n),w=W*n.bx-7,h=W*n.by-7,x=n.hx*k,y=n.hy*k,i=Math.floor(x/C),j=Math.floor(y/C);
        for(let a=-1;a<=1&&!hid.has(n);a++)for(let d=-1;d<=1;d++){const l=g.get((i+a)*1e4+j+d);if(l&&l.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<(q[3]+h)/2)){hid.add(n);break}}}
      me.k=K;LC.set(id,[on,hid])}
    me.on=on;me.hid=hid;o.stat&&o.stat(on.size);
  }
  const pins=()=>{for(const n of G.nodes)n.ph=wide(n,me.sel?me.sel.set.has(n):me.on.has(n))*(R/2-.08)};
  const curve=(e,of=0)=>{const ax=e.a.x*me.k+me.x,ay=e.a.y*me.k+me.y-e.a.ph,bx=e.b.x*me.k+me.x,by=e.b.y*me.k+me.y-e.b.ph;if((ax<-20&&bx<-20)||(ay<-20&&by<-20)||(ax>me.W+20&&bx>me.W+20)||(ay>me.H+20&&by>me.H+20))return;c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2+of*3,(ay+by)/2+Math.min(46,(Math.abs(ax-bx)+Math.abs(ay-by))*.08)+of*5,bx,by)};
  function web(u){if(u<=.02)return;pins();const zz=z();c.globalAlpha=(o.ea||clamp(.42-.05*Math.log2(zz),.22,.42))*u+.0;c.strokeStyle=RED;c.lineWidth=clamp(.7*Math.pow(zz,.35),.7,1.7);c.beginPath();if(me.mode==='all')for(const e of G.edges)if(!e.ok&&alive(e.a)&&alive(e.b))curve(e);c.stroke();
      c.globalAlpha=.85*u;c.lineWidth=clamp(1.2*Math.pow(zz,.35),1.2,2.6);c.beginPath();for(const e of G.edges)if(e.ok&&alive(e.a)&&alive(e.b))curve(e);c.stroke();
      /* double brin pour ceux qui ont plusieurs sons ensemble */
      if(zz>2.2){c.globalAlpha=.3*u;c.lineWidth=.9;c.beginPath();for(const e of G.edges)if(e.p.length>1&&(me.mode==='all'||e.ok)&&alive(e.a)&&alive(e.b))curve(e,1);c.stroke()}
      /* les polaroids à leur taille naturelle */
      c.globalAlpha=u;for(let i=G.nodes.length-1;i>=0;i--){const n=G.nodes[i];if(!me.vis(n)||!alive(n)||me.on.has(n))continue;const w=wide(n),x=n.x*me.k+me.x,y=n.y*me.k+me.y;if(x<-w||y<-w||x>me.W+w||y>me.H+w)continue;
        if(w>34){const p=pola(n,w*me.d);c.drawImage(p.cv,x-w*p.s/2,y-w*p.t/2,w*p.s,w*p.t)}else{const h=w*R,q=Math.max(.6,w*.08);c.fillStyle='#0000001c';c.fillRect(x-w/2+.8,y-h/2+1,w,h);c.fillStyle='#fbfaf6';c.fillRect(x-w/2,y-h/2,w,h);photo(c,n,x-w/2+q,y-h/2+q,w-2*q)}}}
  const alive=n=>(!me.born||me.born.has(n))&&!me.hid.has(n);
  function frame(now){
    raf=0;need=false;let hit=false;if(!me.W)return;const dt=Math.min(60,now-last||16);last=now;let go=false;const bou=me.mv&&now-me.mv<140;
    /* un téléphone qui peine pendant qu'on déplace le fil : on repasse à une finesse plus légère */
    if(bou&&!me.lent&&me.d>2){me.pe=clamp((me.pe||0)+(dt>25?1:-1),0,99);if(me.pe>10){me.lent=true;me.size()}}
    lod();const S=me.sel,D=S?1:0,st=still.matches?1:dt/170;me.dim+=clamp(D-me.dim,-st,st);if(Math.abs(D-me.dim)>.001)go=true;const u=1-me.dim;
    c.setTransform(me.d,0,0,me.d,0,0);c.globalAlpha=1;c.imageSmoothingQuality=bou?'low':'high';c.fillStyle=PAPER;c.fillRect(0,0,me.W,me.H);c.lineCap='round';
    /* fils : deux passes seulement, une par type */
    const plain=!S&&!me.dim&&!me.born&&me.W;
    if(plain&&me.mv&&now-me.mv<140&&bg.ok&&bg.id===me.mode){const q=me.k/bg.k,x=me.x-bg.x*q,y=me.y-bg.y*q;if(q>.62&&q<1.6&&x<=0&&y<=0&&x+bg.w*q>=me.W&&y+bg.h*q>=me.H){c.drawImage(bg.cv,x,y,bg.w*q,bg.h*q);go=true;hit=true}}
    if(!hit&&plain&&!o.still){const m=.35,w=Math.round(me.W*(1+2*m)),h=Math.round(me.H*(1+2*m)),d=me.mv&&now-me.mv<140?1:me.d;if(bg.cv.width!==w*d||bg.cv.height!==h*d){bg.cv.width=w*d;bg.cv.height=h*d}
      const main=c,ox=me.x,oy=me.y,oW=me.W,oH=me.H;c=bg.c;me.x+=oW*m;me.y+=oH*m;me.W=w;me.H=h;c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality='high';c.fillStyle=PAPER;c.globalAlpha=1;c.fillRect(0,0,w,h);c.lineCap='round';web(1);
      Object.assign(bg,{k:me.k,x:me.x,y:me.y,w,h,ok:true,id:me.mode});c=main;me.x=ox;me.y=oy;me.W=oW;me.H=oH;c.drawImage(bg.cv,-oW*m,-oH*m,w,h);hit=true;if(d<me.d)go=true}
    if(!hit)web(u);
    if(S){pins();c.globalAlpha=me.dim;c.strokeStyle='#d01020';for(const e of S.es){c.lineWidth=Math.min(3.4,1.6+e.p.length*.3);c.beginPath();curve(e);if(e.p.length>1)curve(e,1.4);c.stroke()}}
    /* cartes : de la moins à la plus importante */
    for(let i=G.nodes.length-1;i>=0;i--){const n=G.nodes[i],w=me===V[0]?n:n.pv||(n.pv={v:0}),inS=S&&S.set.has(n),t=(S?inS:alive(n)&&me.on.has(n)&&me.vis(n))?1:0;
      if(w.v!==t){w.v=still.matches||o.still?t:w.v+clamp(t-w.v,-dt/150,dt/150);if(w.v!==t)go=true}if(w.v<.02||(S&&n===S.c))continue;card(n,w.v)}
    if(S)card(S.c,1);
    if(go)me.dirty();
  }
  function card(n,v){
    const w=wide(n,true)*(.72+.28*v),x=n.x*me.k+me.x,y=n.y*me.k+me.y;if(x<-w||y<-w||x>me.W+w||y>me.H+w)return;const p=pola(n,w*me.d);c.globalAlpha=v;c.drawImage(p.cv,x-w*p.s/2,y-w*p.t/2,w*p.s,w*p.t);
  }
  me.at=(px,py)=>{const S=me.sel,l=S?[S.c,...S.list]:G.nodes;let b=null,bd=1e9;for(const n of l){if(!me.vis(n)||(!S&&me.hid.has(n)))continue;const up=S||me.on.has(n),w=Math.max(wide(n,up),20),dx=Math.abs(px-n.x*me.k-me.x),dy=Math.abs(py-n.y*me.k-me.y);if(dx<w/2+4&&dy<w*R/2+5){const d=Math.hypot(dx,dy)-(up?1e3:0);if(d<bd){bd=d;b=n}}}return b};
  me.edgeAt=(px,py)=>{if(!me.sel)return null;for(const e of me.sel.es){const ax=e.a.x*me.k+me.x,ay=e.a.y*me.k+me.y-e.a.ph,bx=e.b.x*me.k+me.x,by=e.b.y*me.k+me.y-e.b.ph,l=(bx-ax)**2+(by-ay)**2||1,t=clamp(((px-ax)*(bx-ax)+(py-ay)*(by-ay))/l,0,1);if(Math.hypot(px-ax-t*(bx-ax),py-ay-t*(by-ay)-4)<13)return e}return null};
  me.reset=()=>{me.lk=null;bg.ok=false;LC.clear();me.dirty()};
  V.push(me);return me;
}

/* ---------- écran du fil ---------- */
let M=null,an=0,home=null,page=0,built=false,opened=false;
const PER=12,cam=()=>({k:M.k,x:M.x,y:M.y});
function fly(to,ms=520,move){cancelAnimationFrame(an);const f=cam(),t0=performance.now(),D=still.matches?1:ms,cx=M.W/2,cy=M.H/2,w0=[(cx-f.x)/f.k,(cy-f.y)/f.k],w1=[(cx-to.x)/to.k,(cy-to.y)/to.k];
  const st=now=>{const t=clamp((now-t0)/D,0,1),e=1-Math.pow(1-t,3);M.k=f.k*Math.pow(to.k/f.k,e);const q=Math.abs(to.k-f.k)<1e-6?e:(1/f.k-1/M.k)/(1/f.k-1/to.k),wx=w0[0]+(w1[0]-w0[0])*q,wy=w0[1]+(w1[1]-w0[1])*q;M.x=cx-wx*M.k;M.y=cy-wy*M.k;M.mv=t<1?now:0;if(move)move.forEach(m=>{m.n.x=m.a+(m.c-m.a)*e;m.n.y=m.b+(m.d-m.b)*e});M.dirty();if(t<1)an=requestAnimationFrame(st)};an=requestAnimationFrame(st)}
const sheetH=()=>$('fil').classList.contains('sheet')&&innerWidth<760?$('fsheet').offsetHeight:0;
const whole=()=>{if(M.mode==='all')return M.box(G.bb);const b=[1e9,1e9,-1e9,-1e9];G.nodes.forEach(n=>{if(n.ok){b[0]=Math.min(b[0],n.hx);b[1]=Math.min(b[1],n.hy);b[2]=Math.max(b[2],n.hx);b[3]=Math.max(b[3],n.hy)}});if(b[0]<1e9){const e=(b[2]-b[0])*.05+60;b[0]-=e;b[2]+=e;return M.box(b)}return M.box(G.bb)};
function release(){const S=M.sel;if(!S)return[];M.sel=null;return[S.c,...S.list].map(n=>{n.fs=0;return{n,a:n.x,b:n.y,c:n.hx,d:n.hy}})}
function back(){const mv=release();closeSheet();$('fgold').classList.remove('act');fly(home||whole(),520,mv);home=null}
/* range les liens en couronne, à une taille lisible quel que soit le nombre */
function focus(c,list,es){
  if(!M.sel)home=cam();const old=M.sel?new Map([M.sel.c,...M.sel.list].map(n=>[n,1])):new Map();old.forEach((_,n)=>{n.fs=0});
  M.sel={c,list,es,set:new Set([c,...list])};
  requestAnimationFrame(()=>{if(!M.sel||M.sel.c!==c)return;const [t]=M.pad(),h=M.H-t-sheetH()-8,w=M.W-(innerWidth<760?0:400),k=M.kf*3.2,m=list.length,rx=Math.min(w/2-38,300),ry=Math.min(h/2-42,260),mv=[];
    const S=clamp(Math.min(w,h)/(m>8?6:4.8),46,88);c.fs=S*1.4;c.fk=k;mv.push({n:c,a:c.x,b:c.y,c:c.hx,d:c.hy});
    if(m===1)mv[0].c-=rx*.5/k;list.forEach((n,i)=>{if(m===1){n.fs=c.fs;n.fk=k;mv.push({n,a:n.x,b:n.y,c:c.hx+rx*.5/k,d:c.hy});return}const a=-Math.PI/2+(i+.5*(m%2?0:1))/m*Math.PI*2,j=m>8?(i%2?1:.8):.94;n.fs=S*(n.main?1:.9);n.fk=k;mv.push({n,a:n.x,b:n.y,c:c.hx+Math.cos(a)*rx*j/k,d:c.hy+Math.sin(a)*ry*(m>8?(i%2?1:.86):.94)/k})});
    /* deux voisins de la couronne qui se touchent s'écartent, sans sortir de l'écran */
    for(let q=0;q<60&&m>1;q++){let mal=0;for(let i=0;i<mv.length;i++)for(let j=i+1;j<mv.length;j++){const A=mv[i],B=mv[j],dx=(B.c-A.c)*k||.5,dy=(B.d-A.d)*k||.5,ox=(A.n.fs*A.n.bx+B.n.fs*B.n.bx)/2+5-Math.abs(dx),oy=(A.n.fs*A.n.by+B.n.fs*B.n.by)/2+5-Math.abs(dy);if(ox<=.5||oy<=.5)continue;mal++;const t=i?.5:0,X=ox<oy?Math.sign(dx)*ox/k:0,Y=ox<oy?0:Math.sign(dy)*oy/k;A.c-=X*t;A.d-=Y*t;B.c+=X*(1-t);B.d+=Y*(1-t)}
      mv.forEach((e,i)=>{if(i){const gx=(w/2-e.n.fs*e.n.bx/2-3)/k,gy=(h/2-e.n.fs*e.n.by/2)/k;e.c=clamp(e.c,c.hx-gx,c.hx+gx);e.d=clamp(e.d,c.hy-gy,c.hy+gy)}});if(!mal)break}
    old.forEach((_,n)=>{if(!M.sel.set.has(n))mv.push({n,a:n.x,b:n.y,c:n.hx,d:n.hy})});
    fly({k,x:w/2-c.hx*k,y:t+h/2-6-c.hy*k},560,mv)});
}
function links(n){return n.es.filter(e=>M.mode==='all'||e.ok).map(e=>({e,o:e.a===n?e.b:e.a})).sort((x,y)=>y.e.p.length-x.e.p.length||y.o.pr-x.o.pr)}
function selectNode(n,pg=0){page=pg;const l=links(n),L=l.slice(pg*PER,pg*PER+PER);sheetNode(n,l,pg);focus(n,L.map(x=>x.o),L.map(x=>x.e))}
function selectEdge(e){sheetEdge(e);focus(e.a,[e.b],[e])}

/* fiches */
const li=(a,t,s)=>`<li class="${a.ok?'ok':'no'}"><div class="cv">${U.img(a,200,'loading="lazy"')}</div><div><b>${esc(t)}</b><small>${esc(s)}</small><div class="row">${a.ok?'<span class="st">Écouté</span>':'<span class="st p">Dans la pile</span>'}${U.mus(a)}</div></div></li>`;
function openSheet(h,acts,more){const s=$('fsheet');s.classList.remove('full');s.innerHTML=`<button class="sx" type="button" aria-label="Fermer">×</button>${h}<div class="fact">${acts}${more?'<button type="button" class="fplus" id="fMore" aria-expanded="false">Détails</button>':''}</div>${more?`<div class="fmc">${more}</div>`:''}`;s.scrollTop=0;s.querySelector('.sx').onclick=back;
  const p=$('fMore');if(p)p.onclick=()=>{const f=s.classList.toggle('full');p.setAttribute('aria-expanded',f);p.textContent=f?'Réduire':'Détails'};$('fil').classList.add('sheet')}
function closeSheet(){$('fil').classList.remove('sheet')}
function sheetNode(n,l,pg){
  const tot=Math.ceil(l.length/PER),ok=n.albums.filter(a=>a.ok).length,id=ART[n.id];
  openSheet(`<h4>${esc(n.name)}</h4><p class="ss">${l.length} lien${l.length>1?'s':''}${n.albums.length?`, ${ok} album${ok>1?'s':''} écouté${ok>1?'s':''} sur ${n.albums.length}`:', croisé en invité'}</p>`,
    `${tot>1?`<button type="button" class="fplus hot" id="fNext">Suivants (${pg+1}/${tot})</button>`:''}${n.main?'<button type="button" class="fplus" id="fArt">Page artiste</button>':''}${U.musA(n.name,id,{c:'fplus'})}`,
    `${l.length?`<div class="fsec">Relié à</div><div class="fchips">${l.map((x,i)=>`<button type="button" data-l="${i}" class="${x.o.main?'main':''}">${esc(x.o.name)}${x.e.p.length>1?`<b>×${x.e.p.length}</b>`:''}</button>`).join('')}</div>`:''}${n.albums.length?`<div class="fsec">Dans ton carnet</div><ul class="fpl">${[...n.albums].sort((a,b)=>(b.year||0)-(a.year||0)).map(a=>li(a,a.title,a.year||'')).join('')}</ul>`:''}`);
  const x=$('fNext'),a=$('fArt');if(x)x.onclick=()=>selectNode(n,(pg+1)%tot);if(a)a.onclick=()=>U.artist(n.name);$('fsheet').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>selectEdge(l[+b.dataset.l].e));
}
function sheetEdge(e){const p=[...e.p].sort((x,y)=>(y.al.year||0)-(x.al.year||0));
  openSheet(`<h4><button type="button" data-n="a">${esc(e.a.name)}</button> <em>×</em> <button type="button" data-n="b">${esc(e.b.name)}</button></h4><p class="ss">${p.length} titre${p.length>1?'s':''} ensemble. Touche un nom pour suivre ses liens.</p>`,'',`<ul class="fpl">${p.map(x=>li(x.al,x.t,`${x.k==='album'?'Album':'Sur '+x.al.title}${x.al.year?', '+x.al.year:''}`)).join('')}</ul>`);
  $('fsheet').querySelectorAll('h4 button').forEach(b=>b.onclick=()=>selectNode(e[b.dataset.n]))}

/* gestes : glisser avec élan, pincer, toucher deux fois pour zoomer */
function gestures(cv){
  const P=new Map();let mv=false,pin=null,vx=0,vy=0,lt=0,tapT=0,tapP=null,st=null;const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},lim=k=>clamp(k,M.kf*.7,M.kf*16);
  const zoom=(k,x,y,wx,wy)=>{M.mv=performance.now();M.k=k;M.x=x-wx*k;M.y=y-wy*k;M.dirty()};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}cancelAnimationFrame(an);const p=pt(e);P.set(e.pointerId,p);vx=vy=0;lt=performance.now();if(P.size===1){mv=false;st=p}if(P.size===2){mv=true;const [a,b]=[...P.values()],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;pin={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,k:M.k,wx:(x-M.x)/M.k,wy:(y-M.y)/M.k}}});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const p=pt(e);P.set(e.pointerId,p);
    if(P.size===2&&pin){const [a,b]=[...P.values()];zoom(lim(pin.k*Math.hypot(a[0]-b[0],a[1]-b[1])/pin.d),(a[0]+b[0])/2,(a[1]+b[1])/2,pin.wx,pin.wy);return}
    if(P.size!==1)return;if(!mv){if(Math.hypot(p[0]-st[0],p[1]-st[1])<7)return;mv=true}
    const n=performance.now(),dt=Math.max(4,n-lt),dx=p[0]-o[0],dy=p[1]-o[1];vx=vx*.55+dx/dt*.45;vy=vy*.55+dy/dt*.45;lt=n;M.mv=n;M.x+=dx;M.y+=dy;M.dirty()});
  const up=e=>{if(!P.has(e.pointerId))return;const p=P.get(e.pointerId);P.delete(e.pointerId);if(P.size===1){pin=null;st=[...P.values()][0];vx=vy=0;return}if(P.size)return;pin=null;
    if(e.type==='pointercancel')return;
    if(mv){if(performance.now()-lt<70&&Math.hypot(vx,vy)>.06&&!still.matches){let t=performance.now();const go=now=>{const d=Math.min(40,now-t);t=now;M.mv=now;const f=Math.pow(.9965,d);M.x+=vx*d;M.y+=vy*d;vx*=f;vy*=f;M.dirty();if(Math.hypot(vx,vy)>.015)an=requestAnimationFrame(go)};an=requestAnimationFrame(go)}return}
    stop();const n=M.at(p[0],p[1]);if(n){if(M.sel&&M.sel.c===n)back();else selectNode(n);return}
    const eg=M.edgeAt(p[0],p[1]);if(eg){selectEdge(eg);return}if(M.sel){back();return}
    const now=performance.now();if(now-tapT<330&&tapP&&Math.hypot(p[0]-tapP[0],p[1]-tapP[1])<30){const k=lim(M.k*2.2),wx=(p[0]-M.x)/M.k,wy=(p[1]-M.y)/M.k;fly({k,x:p[0]-wx*k,y:p[1]-wy*k},380);tapT=0}else{tapT=now;tapP=p}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(an);const p=pt(e),wx=(p[0]-M.x)/M.k,wy=(p[1]-M.y)/M.k;zoom(lim(M.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016))),p[0],p[1],wx,wy)},{passive:false});
  cv.addEventListener('gesturestart',e=>e.preventDefault());
}
const zoomBy=f=>{const k=clamp(M.k*f,M.kf*.7,M.kf*16),x=M.W/2,y=M.H/2;fly({k,x:x-(x-M.x)*k/M.k,y:y-(y-M.y)*k/M.k},300)};

/* rejouer : la toile se tisse dans l'ordre de tes écoutes */
let rp=0;
function stop(){if(!M.born)return;cancelAnimationFrame(rp);M.born=null;$('fcap').classList.remove('on');$('frep').classList.remove('run');M.dirty()}
function replay(){if(still.matches)return;if(M.born)return stop();const mv=release();closeSheet();home=null;fly(whole(),400,mv);
  const L=G.albums.filter(a=>a.ok).sort((a,b)=>String(a.date).localeCompare(String(b.date))),O=[...L,...(M.mode==='all'?G.albums.filter(a=>!a.ok):[])],seq=[],got=new Set(),of=new Map();G.nodes.forEach(n=>n.albums.forEach(a=>(of.get(a)||of.set(a,[]).get(a)).push(n)));G.edges.forEach(e=>e.p.forEach(p=>(of.get(p.al)||of.set(p.al,[]).get(p.al)).push(e.a,e.b)));
  O.forEach(a=>(of.get(a)||[]).forEach(n=>{if(!got.has(n)){got.add(n);seq.push([n,a])}}));const D=clamp(seq.length*22,2500,11000);M.born=new Set();$('frep').classList.add('run');let i=0,t0=0,ca=null;
  const st=now=>{if(!M.born)return;t0=t0||now;const e=Math.min(1,(now-t0)/D),to=Math.floor(seq.length*(e*.6+e*e*.4));while(i<to){M.born.add(seq[i][0]);i++}const a=seq[Math.max(0,i-1)]?.[1];if(a&&a.ok&&a!==ca){ca=a;$('fcap').innerHTML=`<span>${esc(U.fdate(a.date))}</span>${esc(a.title)}`;$('fcap').classList.add('on')}else if(a&&!a.ok)$('fcap').classList.remove('on');M.dirty();if(e<1)rp=requestAnimationFrame(st);else stop()};rp=requestAnimationFrame(st)}

function search(){const inp=$('fsq'),box=$('fsug');
  inp.oninput=()=>{const q=U.nq(inp.value);if(!q){box.classList.remove('on');return}const r=G.nodes.filter(n=>M.vis(n)&&U.nq(n.name).includes(q)).sort((a,b)=>(U.nq(a.name).startsWith(q)?0:1)-(U.nq(b.name).startsWith(q)?0:1)||b.pr-a.pr).slice(0,6);
    box.innerHTML=r.length?r.map((n,i)=>`<button type="button" data-i="${i}">${esc(n.name)}<span>${n.deg} lien${n.deg>1?'s':''}</span></button>`).join(''):'<button type="button" disabled>Aucun artiste</button>';box.classList.add('on');box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{box.classList.remove('on');inp.value='';inp.blur();stop();selectNode(r[+b.dataset.i])})};
  inp.onkeydown=e=>{if(e.key==='Enter'){const b=box.querySelector('[data-i]');b&&b.click()}if(e.key==='Escape'){e.stopPropagation();inp.value='';box.classList.remove('on');inp.blur()}};inp.onblur=()=>setTimeout(()=>box.classList.remove('on'),180)}
function gold(){const p=U.pick(),c=$('fgold'),a=p&&G.albums.find(x=>x.title===p.title),n=a&&G.nodes.find(x=>x.albums.includes(a));c.hidden=!n;if(!n)return;c.innerHTML=`<i></i>${esc(a.title)}`;
  c.onclick=()=>{if(c.classList.contains('act'))return back();stop();const l=links(n).filter(x=>x.e.p.some(q=>q.al===a)).slice(0,PER);sheetNode(n,links(n),0);focus(n,l.map(x=>x.o),l.map(x=>x.e));c.classList.add('act')}}

function setMode(m){M.mode=m;ls.set('filMode',m);M.reset();document.querySelectorAll('.fseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m))}
const ready=Promise.all([U.data,fetch('data/fil.json').then(r=>r.ok?r.json():{}).catch(()=>({})),fetch('data/visages.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([d,p,v])=>{let i=0;for(const k in v)VZ.set(k,v[k]?[i++,U.hexa(v[k])]:[-1,'']);for(const k in d.A)ART[key(k)]=d.A[k];/* un carnet perso a sa propre toile : les places du premier carnet l'éclateraient */G=build(d.L,d.Q,d.F,U.mode==='mien'?{}:p);
  const cv=$('filsvg');M=View(cv,{pad:()=>{const b=document.querySelector('.fbar');return[(b?b.offsetHeight:90)+6,12,16,12]},stat:s=>{const v=M.mode==='all'?G.nodes.length:G.nodes.filter(n=>n.ok).length;$('filstat').textContent=s<v?`${v} artistes. Zoome pour lire chaque polaroid.`:`${v} artistes`}});M.mode=ls.get('filMode','all')});
function open(){opened=true;const F=$('fil');F.classList.add('on');document.documentElement.style.overflow='hidden';
  ready.then(()=>{if(!opened)return;
    if(!G.edges.length){$('filstat').textContent='Le fil se tisse avec tes premiers albums.'}
    if(!built){built=true;gestures($('filsvg'));search();$('fzin').onclick=()=>zoomBy(1.7);$('fzout').onclick=()=>zoomBy(1/1.7);$('fzfit').onclick=()=>{const m=release();closeSheet();home=null;fly(whole(),520,m)};$('frep').onclick=replay;
      document.querySelectorAll('.fseg button').forEach(b=>b.onclick=()=>{if(M.mode===b.dataset.m)return;stop();const m=release();closeSheet();home=null;setMode(b.dataset.m);fly(whole(),520,m)});
      new ResizeObserver(()=>{if(opened&&M.size()&&!M.sel)fly(whole(),1)}).observe($('filsvg'));
      addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!U.open)M.sel?back():$('fx').click()})}
    M.size();setMode(M.mode);gold();const w=whole();Object.assign(M,{k:w.k*.82,x:M.W/2-(M.W/2-w.x)*.82,y:M.H/2-(M.H/2-w.y)*.82});fly(w,700);
    const l=F.querySelector('.fleg');l.classList.remove('out');clearTimeout(open.t);open.t=setTimeout(()=>l.classList.add('out'),6500)})}
function close(){opened=false;cancelAnimationFrame(an);if(M){stop();release().forEach(m=>{m.n.x=m.c;m.n.y=m.d})}closeSheet();$('fil').classList.remove('on');document.documentElement.style.overflow=''}
/* aperçu : la vraie toile entière */
function preview(cv){return ready.then(()=>{if(!G.edges.length)return null;const v=View(cv,{pad:()=>[26,18,20,18],tile:innerWidth<700?62:74,gap:16,cap:15,ea:.5,still:true});const s=()=>{if(v.size()){const w=v.box(G.bb);v.k=w.k;v.x=w.x;v.y=w.y;v.dirty()}};s();new ResizeObserver(s).observe(cv);return{n:G.nodes.length,e:G.edges.length}})}
window.ICEfil={open,close,preview,_v:()=>M};
})();
