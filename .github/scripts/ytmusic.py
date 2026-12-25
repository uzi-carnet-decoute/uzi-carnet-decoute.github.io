"""Bakus : les liens YouTube Music, relevés dans MusicBrainz (base musicale libre, données CC0). Une demande par seconde, comme demandé par MusicBrainz."""
import json,os,re,time,unicodedata,urllib.parse,urllib.request
H={'User-Agent':'Bakus/1.0 ( https://uzi-carnet-decoute.github.io )','Accept':'application/json'}
MB='https://musicbrainz.org/ws/2/';Q=urllib.parse.quote;T0=time.time();bad=[]
def g(u):
    er=''
    for i in range(5):
        time.sleep(1.05)
        try:return json.load(urllib.request.urlopen(urllib.request.Request(MB+u,headers=H),timeout=60))
        except Exception as e:er=str(e);time.sleep(2+3*i)
    bad.append([u[:120],er]);return {}
def nq(s):return re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s.lower().replace('œ','oe').replace('æ','ae')).encode('ascii','ignore').decode()).strip()
def rac(s):return nq(re.sub(r'\s*[(\[].*$','',re.sub(r'\s*-\s*(ep|single)$','',s,flags=re.I)) or s)
J=lambda f:json.load(open(f'data/{f}.json'))
T=set()
for k in J('spotify'):T|={rac(k.split('|')[0]),k.split('|')[0]}
for f in ('albums','queue','selection'):
    for a in J(f):T|={rac(a['title']),nq(a['title'])}
for v in J('manque').values():
    for a in v['d']:T|={rac(a['title']),nq(a['title'])}
A={nq(n) for n in J('artists')}|{k.split('|')[1] for k in J('spotify')}
def tout(q,garde):
    n=0;o=0;tot=1
    while o<tot and time.time()-T0<4200:
        d=g(f'url?fmt=json&limit=100&offset={o}&query='+Q(q));tot=d.get('count',tot);
        for u in d.get('urls',[]):n+=1;garde(u)
        o+=100
    return [q,tot,n]
R={};C=[];log=[]
def alb(u):
    m=re.search(r'OLAK5uy_[\w-]+',u['resource'])
    if m:
        for x in u.get('relation-list',[]):
            for r in x.get('relations',[]):
                z=r.get('release')
                if z and (nq(z['title']) in T or rac(z['title']) in T):R.setdefault(z['id'],[z['title'],z.get('disambiguation','')]).append(m[0])
def art(u):
    m=re.search(r'channel/(UC[\w-]{22})',u['resource'])
    if m:
        for x in u.get('relation-list',[]):
            for r in x.get('relations',[]):
                z=r.get('artist')
                if z and nq(z['name']) in A:C.append([z['name'],z['id'],m[1],z.get('disambiguation','')])
log.append(tout('url:https\\:\\/\\/music.youtube.com\\/channel\\/*',art))
for c in 'klmn':log.append(tout('url:*OLAK5uy_'+c+'*',alb))
I=list(R);out=[]
for i in range(0,len(I),50):
    for x in g('release?fmt=json&limit=100&query='+Q('reid:('+' OR '.join(I[i:i+50])+')')).get('releases',[]):
        if x['id'] in R:out.append([x['title'],[[y['name'],y['artist']['name'],y['artist']['id']] for y in x.get('artist-credit',[])],x.get('date',''),x.get('track-count',0),x.get('country',''),x.get('disambiguation',''),R[x['id']][2:]])
os.makedirs('tools',exist_ok=True)
json.dump({'log':log,'bad':bad[:20],'nb':len(bad),'t':int(time.time()-T0),'artistes':C,'albums':out},open('tools/moisson.json','w'),ensure_ascii=False,separators=(',',':'))
