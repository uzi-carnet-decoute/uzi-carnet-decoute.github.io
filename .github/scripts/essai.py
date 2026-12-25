"""Essai temporaire : l'API officielle de YouTube connaît-elle les albums ?"""
import json,os,urllib.parse,urllib.request,urllib.error
K=os.environ.get('YOUTUBE_KEY','').strip();out={}
def api(p,**q):
    try:return json.load(urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/'+p+'?'+urllib.parse.urlencode(q),headers={'X-Goog-Api-Key':K}),timeout=30))
    except urllib.error.HTTPError as e:
        try:m=json.load(e)['error']['message']
        except Exception:m=''
        return {'err':f'{e.code} {m}'.replace(K,'***') if K else 'sans clé'}
def pls(d):return d.get('err') or [[x['id'].get('playlistId'),x['snippet']['title'],x['snippet']['channelTitle'],x['snippet']['channelId']] for x in d.get('items',[])]
L=[('PNL','Deux frères'),('Damso','Ipséité'),('Daft Punk','Discovery'),('Radiohead','OK Computer'),('Josman','000'),('JeanJass','Goldman'),('Laylow','Trinity'),('Billie Eilish','Happier Than Ever')]
for a,t in L:
    out[f'{a}|{t}']=pls(api('search',part='snippet',type='playlist',q=f'{a} {t} album',maxResults=8,regionCode='FR'))
C={}
for a in ('PNL','Damso','Daft Punk','Josman'):
    d=api('search',part='snippet',type='channel',q=f'{a} - Topic',maxResults=5,regionCode='FR')
    l=d.get('err') or [[x['id']['channelId'],x['snippet']['title']] for x in d.get('items',[])]
    r={'chaines':l}
    if isinstance(l,list):
        for i,n in l:
            if n.endswith('- Topic') or n==a:
                p=api('playlists',part='snippet,contentDetails',channelId=i,maxResults=50);r['listes '+n]=p.get('err') or [[x['id'],x['snippet']['title'],x['contentDetails']['itemCount']] for x in p['items']][:30]
                s=api('channelSections',part='snippet,contentDetails',channelId=i);r['sections '+n]=s.get('err') or [[x['snippet'].get('type'),x['snippet'].get('title'),x.get('contentDetails')] for x in s['items']][:12]
    C[a]=r
out['CHAINES']=C
os.makedirs('tools',exist_ok=True);open('tools/essai.json','w').write(json.dumps(out,ensure_ascii=False,indent=0))
