"""Essai temporaire : combien d'albums ont leur lien YouTube Music dans MusicBrainz (base libre, CC0) ?"""
import json,os,random,re,time,unicodedata,urllib.parse,urllib.request
H={'User-Agent':'Bakus/1.0 ( https://uzi-carnet-decoute.github.io )','Accept':'application/json'};out={}
def g(u):
    for i in range(3):
        time.sleep(1.1)
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=40))
        except Exception as e:er=str(e);time.sleep(3)
    return {'err':er}
MB='https://musicbrainz.org/ws/2/';Q=urllib.parse.quote
for q in ('url:*OLAK5uy*','url:https\\:\\/\\/music.youtube.com\\/playlist*','url:https\\:\\/\\/music.youtube.com\\/channel*','url:*open.spotify.com\\/album*'):
    d=g(MB+'url?fmt=json&limit=3&query='+Q(q));out[q]=[d.get('count'),d.get('err'),d.get('urls',[])[:2]]
def nq(s):return re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
ks=list(json.load(open('data/spotify.json')));random.seed(4);S=random.sample(ks,60);n=0;r=[]
for k in S:
    t,a=k.split('|');d=g(MB+'release?fmt=json&limit=12&query='+Q(f'release:"{t}" AND artist:"{a}"'));l=[x for x in d.get('releases',[]) if nq(x['title'])==nq(t)];y=''
    for x in l[:5]:
        e=g(MB+f"release/{x['id']}?fmt=json&inc=url-rels");u=[z['url']['resource'] for z in e.get('relations',[]) if 'music.youtube' in z['url']['resource'] or 'OLAK' in z['url']['resource']]
        if u:y=u[0];break
    r.append([k,len(l),y]);n+=bool(y)
out['echantillon']=[n,len(S),r]
os.makedirs('tools',exist_ok=True);open('tools/essai.json','w').write(json.dumps(out,ensure_ascii=False,indent=0))
