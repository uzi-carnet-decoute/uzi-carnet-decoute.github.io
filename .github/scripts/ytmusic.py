"""Bakus : les liens YouTube Music (albums et artistes), pris dans la copie publique de MusicBrainz (données libres CC0), puis vérifiés un par un auprès de l'API officielle de YouTube."""
import collections,json,os,re,subprocess,sys,time,traceback,unicodedata,urllib.parse,urllib.request
T0=time.time();OUT={'log':[]};log=lambda *a:(OUT['log'].append(' '.join(map(str,a))+f' [{int(time.time()-T0)}s]'),print(*a,flush=True))
def nq(s):
    t=unicodedata.normalize('NFD',str(s or '').lower());t=re.sub('[\u0300-\u036f]','',t);r=re.sub(r'(?:[^\w]|_)+',' ',t).strip();return r or re.sub(r'\s+','',str(s).lower())
def cl(t):return nq(re.sub(r'\s*\((version longue|(\d{4} )?remaster(ed)?( \d{4})?)\)$','',t,flags=re.I))
def rows(f):
    with open('mbdump/'+f,encoding='utf-8',errors='replace') as h:
        for l in h:yield l.rstrip('\n').split('\t')
def main():
    B='https://data.metabrainz.org/pub/musicbrainz/data/fullexport/';H={'User-Agent':'Bakus/1.0 ( https://uzi-carnet-decoute.github.io )'}
    d=urllib.request.urlopen(urllib.request.Request(B+'LATEST',headers=H),timeout=60).read().decode().strip();log('copie du',d)
    F=['url','l_release_url','l_artist_url','release','artist_credit_name','artist']
    r=subprocess.run(['bash','-c',f"set -o pipefail; curl -sSfL --retry 5 -A 'Bakus/1.0 ( https://uzi-carnet-decoute.github.io )' '{B}{d}/mbdump.tar.bz2' | lbzip2 -dc | tar -x "+' '.join('mbdump/'+f for f in F)],capture_output=True,text=True);log('lue',r.returncode,r.stderr[-300:],{f:os.path.getsize('mbdump/'+f)>>20 for f in F if os.path.exists('mbdump/'+f)})
    K=set(json.load(open('tools/k.json')));NA={k.rsplit('|',1)[1] for k in K}|{nq(n) for n in json.load(open('data/artists.json'))}
    al,ch={},{}
    for x in rows('url'):
        m=re.search(r'list=OLAK5uy_([\w-]+)',x[2])
        if m:al[x[0]]=m[1];continue
        m=re.match(r'https?://music\.youtube\.com/channel/(UC[\w-]{22})',x[2])
        if m:ch[x[0]]=m[1]
    log(len(al),'albums,',len(ch),'artistes dans la base')
    RL=collections.defaultdict(set)
    for x in rows('l_release_url'):
        if x[3] in al:RL[x[2]].add(al[x[3]])
    AL=collections.defaultdict(set)
    for x in rows('l_artist_url'):
        if x[3] in ch:AL[x[2]].add(ch[x[3]])
    A={x[0]:(x[2],x[13]) for x in rows('artist')}
    REL=[(x[0],x[2],x[3],x[10]) for x in rows('release') if x[0] in RL];cr={x[2] for x in REL};AC=collections.defaultdict(list)
    for x in rows('artist_credit_name'):
        if x[0] in cr:AC[x[0]].append((int(x[1]),x[2],x[3],x[4]))
    C=collections.defaultdict(lambda:collections.defaultdict(list));ids=set()
    for i,t,c,com in REL:
        l=sorted(AC[c]);N=[]
        for _,a,n,j in l:N+=[nq(n),nq(A.get(a,('',))[0])]
        tout=nq(''.join(n+('' if j=='\\N' else j) for _,a,n,j in l));T=cl(t);p=[(T,N[0]),(T,N[1])] if N else []
        for a in dict.fromkeys(N+[tout]):
            for tt in {T,re.sub(r' (ep|single)$','',T),T+' ep'}:
                if f'{tt}|{a}' in K:p.append((tt,a))
        for tt,a in dict.fromkeys(p):
            if a in NA:
                for y in RL[i]:C[f'{tt}|{a}'][y].append([t,com if com!='\\N' else '']);ids.add(y)
    log(len(C),'albums pour nos artistes, dont',len(K&set(C)),'sur',len(K),'des nôtres ;',len(ids),'liens')
    AR=collections.defaultdict(list)
    for i,s in AL.items():
        n=nq(A.get(i,('',))[0])
        if n in NA:AR[n].append([A[i][0],A[i][1],sorted(s)])
    hom=collections.Counter(nq(v[0]) for v in A.values());OUT['artistes']={n:[hom[n],v] for n,v in AR.items()}
    key=os.environ.get('YOUTUBE_KEY','').strip();V={};I=sorted(ids);err=0
    for i in range(0,len(I),50):
        try:
            q=urllib.parse.urlencode({'part':'snippet,contentDetails,status','id':','.join('OLAK5uy_'+x for x in I[i:i+50]),'maxResults':50})
            for x in json.load(urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/playlists?'+q,headers={'X-Goog-Api-Key':key}),timeout=30)).get('items',[]):V[x['id'][8:]]=[x['snippet']['title'],x['snippet'].get('channelTitle',''),x['contentDetails']['itemCount'],x['status']['privacyStatus']]
        except Exception as e:
            err+=1
            if err<4:log('YouTube',type(e).__name__,getattr(e,'code',''))
            if err>8:break
    log(len(V),'liens confirmés par YouTube')
    OUT['albums']={k:[[y,v[:3],V.get(y)] for y,v in d.items()] for k,d in C.items()}
try:main()
except Exception:OUT['log'].append(traceback.format_exc()[-1500:])
os.makedirs('tools',exist_ok=True);json.dump(OUT,open('tools/moisson.json','w'),ensure_ascii=False,separators=(',',':'))
