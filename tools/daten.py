"""Erzeugt public/data aus KanjiVG, kanji-data, Yuji Syuku und svg-maps. Pfade oben anpassen. Siehe docs/LIZENZEN.md."""
import re,json,glob,sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
B='/home/claude/'; ZIEL=B+'kakehashi/'
txt=''.join(open(f).read() for f in sorted(glob.glob(ZIEL+'src/inhalt/*.ts')))
chars=set(c for c in txt if '\u3041'<=c<='\u30fe' or '\u4e00'<=c<='\u9fff')|set('ぁぃぅぇぉゃゅょっァィゥェォャュョッーヴ々。、言葉目次白紙漢')
num=re.compile(r'[MmCcSsLlZz]|-?(?:\d+\.\d*|\.\d+|\d+)')
def stroke(d):
    t=num.findall(d);i=0;x=y=0;out=[];cmd=None;pc=None
    def n():
        nonlocal i; v=float(t[i]); i+=1; return v
    while i<len(t):
        if t[i].isalpha(): cmd=t[i]; i+=1
        r=cmd.islower(); ox,oy=(x,y) if r else (0,0); c=cmd.upper()
        if c=='M': x,y=ox+n(),oy+n(); out+=[x,y]; pc=None; cmd='l' if r else 'L'
        elif c=='C':
            a=[n() for _ in range(6)]; a=[v+(ox if k%2==0 else oy) for k,v in enumerate(a)]
            out+=a; pc=(a[2],a[3]); x,y=a[4],a[5]
        elif c=='S':
            a=[n() for _ in range(4)]; a=[v+(ox if k%2==0 else oy) for k,v in enumerate(a)]
            c1=(2*x-pc[0],2*y-pc[1]) if pc else (x,y)
            out+=[*c1,*a]; pc=(a[0],a[1]); x,y=a[2],a[3]
        elif c=='L': 
            X,Y=ox+n(),oy+n(); out+=[x,y,X,Y,X,Y]; x,y=X,Y; pc=None
        else: raise Exception(cmd+d)
    return [round(v,1) if v%1 else int(v) for v in out]
def load(c):
    try: s=open(B+'dl/kvg/kanji/%05x.svg'%ord(c)).read()
    except FileNotFoundError: return None
    return [stroke(d) for d in re.findall(r'<path[^>]* d="([^"]+)"',s)]
def write(cs,f):
    L=[];miss=[]
    for c in sorted(cs):
        g=load(c)
        if g: L.append(json.dumps([c,g],ensure_ascii=False,separators=(',',':')))
        else: miss.append(c)
    open(ZIEL+'public/data/'+f,'w').write('[\n'+',\n'.join(L)+'\n]'); print(f,len(L),'fehlt:',''.join(miss))
write(chars,'striche.json')
ky=set(json.load(open(B+'dl/kd/kanji-jouyou.json')))
write(ky-chars,'striche-mehr.json')
# Pinselumrisse
need=set(re.search(r"KALLI = \[(.*?)\]",txt).group(1).replace("'",'').replace(',',''))|{'庭'}
res={}
for f in glob.glob(B+'dl/npm/fontsource-yuji*/package/files/*japanese*.woff2')+glob.glob(B+'dl/npm/fontsource-yuji*/package/files/*-[0-9]*-400-normal.woff2'):
    if len(res)==len(need): break
    F=TTFont(f);cm=F.getBestCmap();u=F['head'].unitsPerEm
    for c in need-set(res):
        if ord(c) in cm:
            p=DecomposingRecordingPen(F.getGlyphSet());F.getGlyphSet()[cm[ord(c)]].draw(p)
            asc=.88*u;s=1000/u;o=[]
            P=lambda q:[round(q[0]*s),round((asc-q[1])*s)]
            for op,a in p.value:
                if op=='moveTo':o.append(['M',*P(a[0])]);cur=a[0]
                elif op=='lineTo':o.append(['L',*P(a[0])]);cur=a[0]
                elif op=='curveTo':o.append(['C',*sum((P(q) for q in a),[])]);cur=a[-1]
                elif op=='qCurveTo':
                    pts=list(a)
                    for k in range(len(pts)-1):
                        q=pts[k];e=pts[k+1] if k==len(pts)-2 else ((q[0]+pts[k+1][0])/2,(q[1]+pts[k+1][1])/2)
                        c1=(cur[0]+2/3*(q[0]-cur[0]),cur[1]+2/3*(q[1]-cur[1]));c2=(e[0]+2/3*(q[0]-e[0]),e[1]+2/3*(q[1]-e[1]))
                        o.append(['C',*P(c1),*P(c2),*P(e)]);cur=e
                elif op=='closePath':o.append(['Z'])
            res[c]=o
json.dump(res,open(ZIEL+'public/data/pinsel.json','w'),ensure_ascii=False,separators=(',',':'));print('pinsel',len(res),need-set(res))
s=open(glob.glob(B+'dl/npm/svg*/package/index.js')[0]).read()
m=json.loads(s.replace('export default ','').rstrip().rstrip(';'))
json.dump({'vb':m['viewBox'],'p':{l['id']:re.sub(r'(\.\d\d)\d+',r'\1',l['path']) for l in m['locations']}},open(ZIEL+'public/data/karte.json','w'),separators=(',',':'))
regs=set(' '.join(re.findall(r"'([a-z ]+)','[A-Z]",txt)).split());print('karte',len(m['locations']),{l['id'] for l in m['locations']}^regs)
