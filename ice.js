/* ICE · albums en attente (envoyés mais pas encore ajoutés) + mode hors ligne */
(()=>{
const K='icePending',nq=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const same=(a,b)=>nq(a.title)===nq(b.title)&&nq(a.artist)===nq(b.artist);
const get=()=>{try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return[]}};
const set=v=>{try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}};
// on oublie une attente au bout de 14 jours (envoi jamais arrivé)
const fresh=()=>{const lim=Date.now()-14*864e5,v=get().filter(p=>(p.sentAt||0)>lim);set(v);return v};
const svgCover=(t,c)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${c}"/><text x="40" y="540" font-family="Archivo,Arial Black,sans-serif" font-weight="900" font-size="64" fill="#111">${String(t).replace(/[<&]/g,'').slice(0,26)}</text></svg>`);
window.ICEpending={
  list:fresh,
  add(a){
    if(!a||!a.title)return;
    const p={date:a.date,title:a.title,artist:a.artist||'',year:a.year||'',cover:a.cover||svgCover(a.title,'#e9c46a'),apple:a.apple||'',minutes:a.minutes||0,
      rating:a.rating,fav_track:a.fav_track||'',note:a.note||'',tracklist:[],genre:'',released:'',label:'',duration:'',origin:'',
      producers:'À compléter',about:'Fiche envoyée, en attente : Claude la complète dès qu\'il la reçoit.',accent:'#e9c46a',pending:true,sentAt:Date.now()};
    set([p,...fresh().filter(x=>!same(x,p))]);
  },
  remove(t){set(get().filter(x=>x.title!==t))}
};
// les données passent par ici : on ajoute les albums en attente au carnet et on les retire de la pile
const of=window.fetch.bind(window);
window.fetch=function(input,init){
  const url=typeof input==='string'?input:(input&&input.url)||'';
  const isA=/data\/albums\.json/.test(url),isQ=/data\/queue\.json/.test(url);
  if(!isA&&!isQ)return of(input,init);
  return of(input,init).then(async r=>{
    if(!r.ok)return r;
    let d;try{d=await r.clone().json()}catch(e){return r}
    let P=fresh();
    if(isA){const left=P.filter(p=>!d.some(x=>same(x,p)));if(left.length!==P.length)set(left);d=[...d,...left]}
    else{d=d.filter(x=>!P.some(p=>same(x,p)))}
    return new Response(JSON.stringify(d),{status:200,headers:{'Content-Type':'application/json'}});
  });
};
// hors ligne
if('serviceWorker'in navigator&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
function off(){let b=document.getElementById('offl');if(!navigator.onLine){if(!b){b=document.createElement('div');b.id='offl';b.textContent='Hors ligne · dernière version enregistrée';document.body.appendChild(b)}}else if(b)b.remove()}
addEventListener('online',off);addEventListener('offline',off);addEventListener('DOMContentLoaded',off);
})();
