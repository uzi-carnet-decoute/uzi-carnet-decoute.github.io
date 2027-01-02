/* UZI · « Vient de sortir » : les albums, clips et interviews des 15 derniers jours, chez les artistes du carnet.
   Tout vient de leur page Apple Music à eux (pas d'homonyme), au plus toutes les trois heures, sans rien demander à personne. */
(()=>{
const U=UZI,{esc,img,nq,dkey}=U,$=id=>document.getElementById(id),S=$('neuS');if(!S)return;
const NK='uziNeuf',JOURS=15,MS=864e5,LOT=20;let L=[],Q=[],ART={},plus=false,court=false;
const PLAY='<i class="pl0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg></i>';
const age=d=>Math.floor((Date.now()-Date.parse(d))/MS),/* sorti dès minuit le jour dit : Apple note souvent 9 h du matin, alors que l'album s'écoute depuis la nuit */
  frais=d=>{const n=Math.round((U.pd(dkey())-U.pd(String(d).slice(0,10)))/MS);return n>=0&&n<=JOURS};
const quand=d=>{const n=Math.round((U.pd(dkey())-U.pd(String(d).slice(0,10)))/MS);return n<=0?'aujourd\'hui':n===1?'hier':`il y a ${n} j`};
const vis=()=>U.mode==='visite';
/* ses artistes, les plus présents d'abord */
function artistes(){const M=new Map();[...L,...Q].forEach(a=>U.names(a.artist).forEach(n=>{const k=nq(n);(M.get(k)||M.set(k,{n,a:[]}).get(k)).a.push(a)}));return[...M.values()].sort((p,q)=>q.a.length-p.a.length).slice(0,160)}
const lots=l=>{const r=[];for(let i=0;i<l.length;i+=LOT)r.push(l.slice(i,i+LOT));return r};

async function cherche(){
  if(court||!navigator.onLine)return;let A=artistes();if(!A.length){if(U.live.get(NK,null)){U.live.del(NK);montre()}return}
  /* fait il y a moins de trois heures, et aujourd'hui : on ne demande que les artistes arrivés depuis. Un ancien relevé sans liste d'artistes est refait */
  const c=U.live.get(NK,{}),q=A.map(x=>nq(x.n)),suite=c.j===dkey()&&Date.now()-c.t<108e5&&Array.isArray(c.k)&&c.v===2,t=suite?c.t:Date.now();
  if(suite)A=A.filter(x=>!c.k.includes(nq(x.n)));if(!A.length)return;court=true;
  /* une nouveauté déjà trouvée reste jusqu'à ses 15 jours, même si Apple l'oublie dans une réponse. Un artiste retiré du carnet emporte les siennes */
  const suivi=n=>U.names(n).some(x=>q.includes(nq(x))),A0=(c.A||[]).filter(a=>frais(a.d)&&suivi(a.artist)),V0=(c.V||[]).filter(v=>frais(v.r.d)&&suivi(v.n));
  try{
    const I=await U.numeros(A,ART),ids=[...new Set(I.keys())];if(!ids.length){U.live.set(NK,{v:2,j:dkey(),t,k:q,A:A0,V:V0});return}
    const alb=[],vid=[],rates=new Set();
    /* un lot sans réponse ne fait pas perdre les autres : ses artistes seront redemandés la prochaine fois */
    for(const l of lots(ids))try{
      const r=await U.apple(`lookup?country=fr&entity=album&limit=6&sort=recent&id=${l.join(',')}`);
      r.forEach(x=>{if(x.wrapperType!=='collection'||!frais(x.releaseDate)||/ - Single$/i.test(x.collectionName)||x.trackCount<3)return;
        const n=I.get(x.artistId)||U.names(x.artistName).map(y=>[...I.values()].find(z=>nq(z)===nq(y))).find(Boolean);if(!n)return;
        alb.push({title:x.collectionName.replace(/ - EP$/,''),artist:x.artistName,year:+x.releaseDate.slice(0,4),cover:String(x.artworkUrl100||'').replace(/\/\d+x\d+bb\./,'/1000x1000bb.'),apple:String(x.collectionViewUrl||'').split('?')[0],artistId:x.artistId,d:x.releaseDate.slice(0,10),ep:/ - EP$/.test(x.collectionName)||x.trackCount<7?1:0,e:x.collectionExplicitness==='explicit'?1:0,n:x.trackCount})});
      await new Promise(k=>setTimeout(k,500));
      /* la réponse range les vidéos derrière l'artiste à qui on les a demandées */
      let de='';(await U.apple(`lookup?country=fr&entity=musicVideo&limit=5&sort=recent&id=${l.join(',')}`)).forEach(x=>{if(x.wrapperType==='artist'){de=I.get(x.artistId)||'';return}
        if(!de||!x.trackId||!frais(x.releaseDate))return;vid.push({n:de,r:U.video(x,U.idDe(I,de))})});
      await new Promise(k=>setTimeout(k,500));
    }catch(e){l.forEach(i=>rates.add(nq(I.get(i))));await new Promise(k=>setTimeout(k,2500))}
    if(rates.size>=ids.length)return;alb.push(...A0);vid.push(...V0);
    /* même album en deux versions : la plus complète, non censurée */
    const B=[];alb.sort((p,q)=>q.n-p.n||q.e-p.e).forEach(a=>{if(!B.some(b=>U.twin(a,b)||(U.core(a.title)===U.core(b.title)&&nq(a.artist)===nq(b.artist))))B.push(a)});
    const vu=new Set(),V=vid.filter(v=>!vu.has(v.r.m)&&vu.add(v.r.m));
    U.live.set(NK,{v:2,j:dkey(),t,k:q.filter(x=>!rates.has(x)),A:B,V});montre();U.excl&&U.excl();
  }catch(e){}finally{court=false}
}

function montre(){
  const c=U.live.get(NK,null),vu=a=>L.some(x=>U.same(x,a)||U.twin(x,a)),pile=a=>Q.find(x=>U.same(x,a)||U.twin(x,a));
  const A=((c&&c.A)||[]).filter(a=>frais(a.d)&&!vu(a)).sort((p,q)=>q.d<p.d?-1:q.d>p.d?1:0);
  const V0=U.clipsNeufs(((c&&c.V)||[]).filter(v=>frais(v.r.d))),V=[...V0,...U.tubesNeufs(artistes().map(x=>x.n),frais).filter(x=>!V0.some(v=>v.k===x.k||nq(v.n)===nq(x.n)&&nq(v.c.t)===nq(x.c.t)))].sort((p,q)=>q.c.d<p.c.d?-1:q.c.d>p.c.d?1:0);
  if((!A.length&&!V.length)||(!L.length&&!Q.length)){S.hidden=true;S.innerHTML='';return}
  const une=A[0]||null,uv=une?null:V[0],ra=A.slice(une?1:0).map(a=>({a})),rv=V.slice(uv?1:0).map(v=>({v})),
    /* repliée, la page en montre trois (cinq s'il y en a vraiment beaucoup), toujours avec au moins un clip quand il y en a */
    cap=ra.length+rv.length>=10?4:2,nc=Math.min(rv.length,Math.max(cap/2,cap-ra.length)),na=cap-nc,
    R=[...ra.slice(0,na),...rv.slice(0,nc),...ra.slice(na),...rv.slice(nc)],repli=R.length>cap+1,k=plus||!repli?R.length:cap;
  const genre=v=>v.c.iv?'interview':'clip',nom=v=>v.c.iv?v.n:v.c.c?v.c.c+' avec '+v.n:[v.n,v.c.g].filter(Boolean).join(', ');
  const ligne=x=>x.a?`<button type="button" class="nl" data-al="${A.indexOf(x.a)}"><span class="p sq">${img(x.a,200,'loading="lazy"')}</span><span><b>${esc(x.a.title)}</b><small>${esc(x.a.artist)}, ${x.a.ep?'EP':'album'}, ${quand(x.a.d)}</small></span></button>`
    :`<button type="button" class="nl" data-clip="${esc(x.v.k)}"><span class="p">${x.v.im}${PLAY}</span><span><b>${esc(x.v.c.t)}</b><small>${esc(nom(x.v))}, ${genre(x.v)}, ${quand(x.v.c.d)}</small></span></button>`;
  const p=une&&pile(une);
  S.innerHTML=`<div class="wrap"><h2>Vient de sortir</h2><p class="sb">${vis()?'Chez les artistes de ce carnet':'Chez les artistes de ton carnet'}</p>`
  +(une?`<div class="une"><button type="button" class="cvb" data-al="0" aria-label="Voir ${esc(une.title)}">${img(une,600)}</button><div><b>${esc(une.title)}</b><small>${esc(une.artist)}<br>${une.ep?'Nouvel EP':'Nouvel album'}, ${quand(une.d)}</small></div></div>
    <div class="una">${p?'<button type="button" class="b1" data-jour>L\'écouter aujourd\'hui</button>':'<button type="button" class="b1" data-pile>Mettre dans ma pile</button>'}${U.mus(p||une,{c:'b3'})}</div>`
  :`<button type="button" class="unv" data-clip="${esc(uv.k)}"><span class="p">${uv.im}${PLAY}</span><b>${esc(uv.c.t)}</b><small>${esc(nom(uv))}, ${genre(uv)}, ${quand(uv.c.d)}</small></button>`)
  +R.slice(0,k).map(ligne).join('')+(!repli?'':plus?'<div class="nrp"><button type="button" class="b1" data-repli>Replier la liste</button></div>':`<button type="button" class="b3 tt" data-tout>Voir toutes les nouveautés (${R.length+1})</button>`)+'</div>';
  S.hidden=false;
  S.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.tout!=null){plus=true;return montre()}
    /* on replie, et on remonte au titre : la page ne saute pas ailleurs */
    if(b.dataset.repli!=null){plus=false;montre();return S.scrollIntoView({block:'start',behavior:'instant'})}
    if(b.dataset.al!=null){const a=A[+b.dataset.al];return U.album(pile(a)||a)}
    if(b.dataset.jour!=null)return vis()?U.invite():U.today(p);
    if(b.dataset.pile!=null){if(vis())return U.invite();const{d,ep,e:x,n,...a}=une;U.pile(a);montre()}};
}
/* le carnet a changé, ou l'accueil revient à l'écran */
U.neuf=()=>{montre();cherche()};
U.data.then(d=>{L=d.L;Q=d.Q;ART=d.A;U.clipsPrets.then(()=>{montre();setTimeout(cherche,2500)})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(U.neuf,800)});
addEventListener('uziapp',()=>montre());
})();
