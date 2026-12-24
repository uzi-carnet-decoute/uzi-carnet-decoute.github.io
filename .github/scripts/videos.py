"""Bakus : la liste des vidéos des chaînes officielles Konbini et Booska-P, par l'API officielle de YouTube.
Écrit data/medias.json : [numéro YouTube, titre, année, média (0 Konbini, 1 Booska-P), repères (1 musique, 2 lecture refusée ailleurs que sur YouTube)]
La clé vient du secret YOUTUBE_KEY. Elle n'est jamais écrite ni affichée."""
import json,os,re,sys,urllib.parse,urllib.request,urllib.error
K=os.environ.get('YOUTUBE_KEY','').strip()
if not K:print('Pas encore de clé : rien à faire.');sys.exit(0)
def api(p,**q):
    try:
        r=urllib.request.Request('https://www.googleapis.com/youtube/v3/'+p+'?'+urllib.parse.urlencode(q),headers={'X-Goog-Api-Key':K})
        return json.load(urllib.request.urlopen(r,timeout=30))
    except urllib.error.HTTPError as e:
        try:m=json.load(e)['error']['message']
        except Exception:m=''
        sys.exit(f'YouTube répond {e.code} : {m}'.replace(K,'***'))
def duree(s):
    m=re.fullmatch(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?',s or '');return sum(int(x or 0)*n for x,n in zip(m.groups(),(86400,3600,60,1))) if m else 0
out=[]  # une ligne par vidéo gardée
for media,h in enumerate(('@konbini','@Booskap91')):
    c=api('channels',part='contentDetails',forHandle=h).get('items')
    if not c:sys.exit('Chaîne introuvable : '+h)
    pl=c[0]['contentDetails']['relatedPlaylists']['uploads'];ids=[];t=''
    while True:
        d=api('playlistItems',part='contentDetails',playlistId=pl,maxResults=50,**({'pageToken':t} if t else {}))
        ids+=[x['contentDetails']['videoId'] for x in d['items']];t=d.get('nextPageToken')
        if not t:break
    ids=list(dict.fromkeys(ids));n=0
    for i in range(0,len(ids),50):
        for v in api('videos',part='snippet,contentDetails,status,topicDetails',id=','.join(ids[i:i+50]),maxResults=50)['items']:
            s=v['snippet'];st=v['status']
            # les formats courts et les directs à venir ne sont pas des interviews
            if st.get('privacyStatus')!='public' or duree(v['contentDetails'].get('duration'))<100:continue
            mus=s.get('categoryId')=='10' or any('usic' in u for u in v.get('topicDetails',{}).get('topicCategories',[]))
            out.append([v['id'],re.sub(r'\s+',' ',s['title']).strip(),int(s['publishedAt'][:4]),media,(1 if mus else 0)|(0 if st.get('embeddable',True) else 2)]);n+=1
    print(h,len(ids),'vidéos,',n,'gardées')
# une liste anormalement courte ne remplace jamais la bonne
P='data/medias.json'
try:av=len(json.load(open(P)))
except Exception:av=0
if len(out)<max(500,av*.7):sys.exit(f'Liste trop courte ({len(out)}), je garde l\'ancienne ({av}).')
out.sort(key=lambda x:(x[3],-x[2],x[0]))
open(P,'w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in out)+'\n]\n')
