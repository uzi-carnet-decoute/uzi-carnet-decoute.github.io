/* UZI · les clips : pris sur les chaînes officielles, lus dans l'appli par le lecteur YouTube
   data/clips.json : { artiste : [{ y : numéro YouTube, t : titre, a : année, g : invités, c : chez qui (clip d'un autre où il est invité), o : 1 si YouTube refuse la lecture ailleurs que chez lui }] } */
(()=>{
const U=UZI,{esc,nq}=U;let T={};
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
const X='<button class="ic x" data-x aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
U.clipsPrets=fetch('data/clips.json').then(r=>r.ok?r.json():{}).then(d=>{T=d||{}}).catch(()=>{});
const de=n=>T[nq(n)]||[];
/* le titre sans ses invités, pour retrouver le son dans un album */
const nu=t=>nq(String(t||'').replace(/\s*[([](?:feat|ft|avec|with)\.?\s[^)\]]*[)\]]/i,''));
const dans=(c,l)=>(l||[]).some(t=>nu(t)===nu(c.t));
const sous=c=>[c.c?'Chez '+c.c:'',c.g?'Avec '+c.g:'',c.a||''].filter(Boolean).join(', ');
/* l'image officielle du clip ; si elle ne charge pas, la pochette de l'album ou ses couleurs restent dessous */
const carte=(c,n,al)=>`<button type="button" class="clp${al?' pc':''}" data-clip="${esc(c.y)}" data-n="${esc(n)}"><span class="cv">${al?U.img(al,300,'loading="lazy"'):''}<img class="vi" src="https://i.ytimg.com/vi/${encodeURIComponent(c.y)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>${PLAY}</i></span><b>${esc(c.t)}</b><small>${esc(sous(c))}</small></button>`;
/* page artiste : tous ses clips, du plus récent au plus vieux */
U.clipsArtiste=(n,mine)=>{const l=de(n);if(!l.length)return'';
  return`<section class="clps"><h3>Ses clips</h3><div class="crl">${l.map(c=>carte(c,n,c.c?null:mine.find(a=>dans(c,a.tracklist)||nu(a.title)===nu(c.t)))).join('')}</div></section>`};
/* fiche album : seulement les clips de ses titres. Pas encore écouté : on les laisse repliés, l'album d'abord */
U.clipsAlbum=(a,titres,ecoute)=>{const l=U.names(a.artist).flatMap(n=>de(n).filter(c=>!c.c&&dans(c,titres)).map(c=>({c,n}))).filter((x,i,z)=>z.findIndex(y=>y.c.y===x.c.y)===i);if(!l.length)return'';
  const h=`<div class="crl">${l.map(x=>carte(x.c,x.n,a)).join('')}</div>`;
  return ecoute?`<section class="clps"><h3>Ses clips</h3>${h}</section>`:`<details class="clps"><summary>${l.length>1?`Voir ses ${l.length} clips`:'Voir son clip'}</summary>${h}</details>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-clip]');if(!b)return;e.stopPropagation();
  const n=b.dataset.n,c=de(n).find(x=>x.y===b.dataset.clip);if(!c)return;
  if(c.o){window.open('https://www.youtube.com/watch?v='+encodeURIComponent(c.y),'_blank','noopener');return}
  U.sheet(`<div class="nt0 ecr">${X}<h2 class="hh">${esc(c.t)}</h2><p class="mup">${esc([c.c||n,c.c?'Avec '+n+(c.g?', '+c.g:''):c.g?'Avec '+c.g:'',c.a||''].filter(Boolean).join(', '))}</p>
  <div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.y)}?autoplay=1&playsinline=1&rel=0" title="${esc(c.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  <a class="b3" href="https://www.youtube.com/watch?v=${encodeURIComponent(c.y)}" target="_blank" rel="noopener">Ouvrir dans YouTube</a></div>`,'paper');
},true);
})();
