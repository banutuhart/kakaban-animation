import json,re,numpy as np,soundfile as sf,subprocess,glob
T=json.load(open('tl.json'));L=T['lines'];W=T['words'];SR=48000
y,_=sf.read('vo.wav');END=L[12][1]+.05;HIT=END+1.15;D=int((HIT+4.3)*30)/30
y=np.pad(y,(0,max(0,int(D*SR)-len(y))))[:int(D*SR)]
rng=np.random.default_rng(1)
def add(t,s,g):
    i=int(t*SR);n=min(len(s),len(y)-i)
    if n>0:y[i:i+n]+=g*s[:n]
def tt(d):return np.arange(int(d*SR))/SR
def chime(f=1200):
    x=tt(.7);return sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(5+k*2)) for k in (1,1.5,2))/3
def whoosh(d=.5):
    x=tt(d);n=rng.standard_normal(len(x));k=np.ones(24)/24;n=np.convolve(n,k,'same');return n*np.sin(np.pi*x/d)**2*2
def thud():
    x=tt(.8);return np.sin(2*np.pi*(90-50*x)*x)*np.exp(-x*6)+rng.standard_normal(len(x))*np.exp(-x*22)*.35
def pop():
    x=tt(.14);return np.sin(2*np.pi*(350+2600*x)*x)*np.exp(-x*25)
def rumble(d=2):
    x=tt(d);n=np.convolve(rng.standard_normal(len(x)),np.ones(300)/300,'same')*9;return (n+np.sin(2*np.pi*48*x)*.6)*np.sin(np.pi*x/d)
def wd(i,w,n=0):return [a for a in W if a[4]==i and a[2].lower().startswith(w)][n][0]
for i in (1,9):add(L[i][0]-.15,whoosh(),.12)
add(wd(1,'berlutut')+.3,thud(),.28);add(wd(4,'pitoy'),chime(1000),.16);add(wd(5,'dicuri'),whoosh(.8),.2)
add(wd(6,'membangunkan'),rumble(2),.22);add(wd(6,'cincin',2),chime(660),.12)
a,b,c=wd(7,'tiga'),wd(7,'dua'),wd(7,'satu')
for t in (a,a+.25,a+.5,b,b+.3):add(t,pop(),.15)
add(c,chime(1300),.15)
for k in range(8):add(wd(11,'bersama')+k*.09+.2,thud(),.07)
add(wd(11,'biskuit'),chime(1500),.15);add(END+.4,whoosh(.7),.25);add(HIT,thud(),.55);add(HIT,chime(520),.18)
for k in range(8):add(HIT+.5+k*.07,thud(),.1)
y=np.clip(y,-1,1);sf.write('mix.wav',y,SR)
def ts(t):return '%d:%02d:%05.2f'%(t//3600,t%3600//60,t%60)
ass="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Bangers,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,2,0,1,8,3,5,110,110,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
keys=['pitoy','cincin','merah','biskuit','madu','raja','monster','samsul','meiva','ibunya','ibu','guru','guru.','permen','lolipop']
ch=[];cur=[]
for w in W:
    if cur and (w[4]!=cur[0][4] or len(cur)>=3 or re.search(r'[.!?]$',cur[-1][2])):ch.append(cur);cur=[]
    cur.append(w)
ch.append(cur)
for i,c in enumerate(ch):
    st=c[0][0];en=c[-1][1]+.2
    if i+1<len(ch):en=min(en,ch[i+1][0][0])
    txt=' '.join(('{\\c&H2BD7FF&}'+w[2].upper()+'{\\c&HFFFFFF&}') if w[2].lower().strip('.,!?') in keys else w[2].upper() for w in c)
    ass+=f"Dialogue: 0,{ts(st)},{ts(en)},C,,0,0,0,,{{\\pos(540,1600)}}{txt}\n"
ass+=f"Dialogue: 0,{ts(HIT+2.2)},{ts(D)},C,,0,0,0,,{{\\pos(540,420)\\fs230\\fad(300,0)}}BERSAMBUNG...\\N{{\\fs140}}EPISODE 2: BISKUIT MADU\n"
open('c.ass','w').write(ass)
open('list.txt','w').write(''.join(f"file '{f}'\n" for f in sorted(glob.glob('c[0-9]*.mp4'))))
