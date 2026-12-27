"""Bakus : les nouveaux clips qui ne sont que sur YouTube, chez les artistes de data/clips.json.
Les chaînes viennent des clips déjà vérifiés à la main : aucune recherche, donc pas d'homonyme. Dans le doute, rien.
Écrit data/clips-auto.json : { artiste : [{ y, t, g : invités, a : année, d : date, o : 1 si la lecture est refusée ailleurs que sur YouTube }] }
data/clips-non.json : les numéros à ne jamais remettre. La clé vient du secret YOUTUBE_KEY. Elle n'est jamais écrite ni affichée."""
import datetime,json,os,re,sys,unicodedata,urllib.error,urllib.parse,urllib.request
JOURS=60;AUTO='data/clips-auto.json'
def plat(s):return ''.join(c for c in unicodedata.normalize('NFD',str(s).replace('’',"'")) if not unicodedata.combining(c)).lower()
def nq(s):return re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',str(s)) if not unicodedata.combining(c)).lower()).strip()
def colle(s):return re.sub(r'[^a-z0-9]','',plat(s))
def duree(s):
    m=re.fullmatch(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?',s or '');return sum(int(x or 0)*n for x,n in zip(m.groups(),(86400,3600,60,1))) if m else 0
OUI=re.compile(r'\bclip\b|\bvideo\s*clip|official\s+(?:music\s+)?video|music\s+video|video\s+officielle',re.I)
NON=re.compile(r"\baudio\b|lyrics?|paroles|visuali[sz]er|teaser|trailer|making|behind|coulisses|\blive\b|session|concert|interview|react|extrait|snippet|episode|documentaire|colors|#?shorts?\b|playlist|full album|album complet|instru|type beat|remix non|slowed|sped up|\bmix\b|\bep\s*\d",re.I)
SUF=r'(?:officiel(?:le)?|official|vevo|tv|music|musique|topic|channel|chaine|records?|prod)'
def chezlui(titre,k):
    """la chaîne porte le nom de l'artiste"""
    a=colle(k);z=ALIAS.get(k,a);c=re.sub(SUF+'+$','',colle(titre));return bool(a) and (c in(a,z) or len(a)>=5 and a in c)
ALIAS={'bu hi':'bushi'}  # le $ se lit s
def noms(k):return '(?:'+r'[\s\W_]*'.join(re.escape(x) for x in k.split())+('|'+ALIAS[k] if k in ALIAS else '')+')'
def commence(t,k):return re.match(r'^[^a-z0-9]*'+noms(k)+r"'?(?=\s*(?:[-–—|:,&(\[]|x\s|feat|ft\b|$))",plat(t))
def propre(t,k):
    """« Artiste - Titre feat. X (Clip officiel) » : le titre, puis les invités"""
    t=re.sub(r'\s+',' ',t).strip()
    # l'artiste (et ses invités) devant un tiret
    m=re.match(r'^(.{1,70}?)\s+[-–—|]\s*(.+)$',t) or re.match(r'^([^-–—|]{1,70}?)[–—|]\s*(.+)$',t);inv=[]
    if m and commence(m[1],k):
        dev,t=m[1],m[2];inv+=[x for x in re.split(r'\s*(?:,|\s&\s|\bx\b|\bfeat\.?|\bft\.?)\s*',dev,flags=re.I) if x.strip() and nq(x)!=k and colle(x)!=ALIAS.get(k)]
    f=re.search(r'[\s(\[]*\b(?:feat|ft)\.?\s+([^()\[\]|]+?)(?=\s*(?:[)\]|(\[]|\s[-–—]\s|$))[)\]]?',t,re.I)
    if f:inv+=re.split(r'\s*(?:,|\s&\s)\s*',f[1]);t=t[:f.start()]+' '+t[f.end():]
    t=re.sub(r'\s*[(\[|][^)\]|]*(?:clip|video|vidéo|prod\.?|4k|explicit)[^)\]|]*[)\]]?','',t,flags=re.I)
    t=re.sub(r'\s+prod\.?\s+(?:by\s+)?.{2,40}$','',t,flags=re.I)
    t=re.sub(r'\s*[-–—|]?\s*(?:clip\s+officiel|official\s+(?:music\s+)?video|clip\s+video|video\s*clip)\s*$','',t,flags=re.I).strip(' -–—|"«»“”')
    inv=[x.strip(' .') for x in inv if x.strip(' .')];return t,(inv[0] if len(inv)==1 else ', '.join(inv[:-1])+' et '+inv[-1] if inv else '')
def garde(v,k,lui,hors):
    """vrai si cette vidéo est, sans doute possible, un clip de cet artiste"""
    s=v['snippet'];t=s['title'];d=duree(v['contentDetails'].get('duration'))
    if v['status'].get('privacyStatus')!='public' or s.get('liveBroadcastContent','none')!='none' or not 75<=d<=900:return False
    if not OUI.search(plat(t)) or NON.search(plat(t)):return False
    p=' '+nq(t)+' '
    if any(' '+h+' ' in p for h in hors if h and h!=k):return False
    if commence(t,k):return True
    # chez lui, le titre peut ne pas redire son nom ; mais « Quelqu'un d'autre - Titre » n'est pas de lui
    return lui and not re.search(r'\s[-–—|]\s',re.sub(r'\s*[-–—|(\[]\s*(?:clip|official|video|vidéo).*$','',t,flags=re.I))
def hors_liste():
    m=re.search(r'const HORS=new Set\(`([^`]+)`',open('pile.js',encoding='utf8').read());return [nq(x) for x in m[1].split('|')]
def lit(p,x):
    try:return json.load(open(p,encoding='utf8'))
    except Exception:return x
def travail(api,auj=None):
    auj=auj or datetime.date.today();C=json.load(open('data/clips.json',encoding='utf8'));non=set(map(str,lit('data/clips-non.json',[])));old=lit(AUTO,{});H=hors_liste()
    if not H:sys.exit('Liste des artistes à ne pas proposer introuvable : je ne touche à rien.')
    def videos(ids):
        o={}
        for i in range(0,len(ids),50):
            for v in api('videos',part='snippet,contentDetails,status',id=','.join(ids[i:i+50]),maxResults=50)['items']:o[v['id']]=v
        return o
    base={k:[x['y'] for x in l if x.get('y') and not x.get('iv') and not x.get('c')] for k,l in C.items()};D=videos(sorted({y for l in base.values() for y in l}))
    CH={}  # chaîne : {nom, artistes}
    for k,l in base.items():
        for y in l:
            if y in D and k not in H:s=D[y]['snippet'];CH.setdefault(s['channelId'],[s['channelTitle'],{}])[1][k]=1
    print(len(CH),'chaînes vérifiées pour',len({k for _,a in CH.values() for k in a}),'artistes')
    deja={y for l in C.values() for x in l for y in [x.get('y')] if y};R={}
    # ceux trouvés avant : on ne garde que ce qui est encore en ligne
    vieux=videos(sorted({x['y'] for l in old.values() for x in l}))
    for k,l in old.items():
        for x in l:
            if x['y'] in vieux and x['y'] not in non|deja and vieux[x['y']]['status'].get('privacyStatus')=='public':R.setdefault(k,[]).append(x)
    lim=(auj-datetime.timedelta(days=JOURS)).isoformat();neufs=0
    for ch,(nom,arts) in sorted(CH.items()):
        try:it=api('playlistItems',part='contentDetails',playlistId='UU'+ch[2:],maxResults=50)['items']
        except LookupError:print('  chaîne sans liste :',nom);continue
        ids=[x['contentDetails']['videoId'] for x in it if x['contentDetails'].get('videoPublishedAt','')[:10]>=lim]
        for y,v in videos([i for i in ids if i not in deja|non]).items():
            for k in arts:
                if not garde(v,k,chezlui(nom,k),H):continue
                t,g=propre(v['snippet']['title'],k);d=v['snippet']['publishedAt'][:10]
                if not t or any(x['y']==y or nq(x['t'])==nq(t) for x in R.get(k,[])) or any(not x.get('iv') and nq(x['t'])==nq(t) for x in C.get(k,[])):continue
                x={'y':y,'t':t,**({'g':g} if g else {}),'a':int(d[:4]),'d':d,**({} if v['status'].get('embeddable',True) else {'o':1})};R.setdefault(k,[]).append(x);neufs+=1;print('  +',k,'|',t,'|',g,'|',d,'|',nom,'|',v['snippet']['title'])
    for l in R.values():l.sort(key=lambda x:x['d'],reverse=True)
    print(neufs,'nouveau(x) clip(s),',sum(map(len,R.values())),'en tout')
    return {k:R[k] for k in sorted(R)}
def ecrit(R):
    open(AUTO,'w',encoding='utf8').write('{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in l)+']' for k,l in R.items())+'\n}\n')
if __name__=='__main__':
    K=os.environ.get('YOUTUBE_KEY','').strip()
    if not K:print('Pas encore de clé : rien à faire.');sys.exit(0)
    def api(p,**q):
        try:return json.load(urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/'+p+'?'+urllib.parse.urlencode(q),headers={'X-Goog-Api-Key':K}),timeout=30))
        except urllib.error.HTTPError as e:
            if e.code==404:raise LookupError(p)
            try:m=json.load(e)['error']['message']
            except Exception:m=''
            sys.exit(f'YouTube répond {e.code} : {m}'.replace(K,'***'))
    ecrit(travail(api))
