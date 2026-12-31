import json,numpy as np,soundfile as sf
SR=48000;T=json.load(open('tl.json'));END=T['lines'][12][1]+.05;HIT=END+1.15
rng=np.random.default_rng(3);A,D=0.0,5814/60;N=int(D*SR)
fx=np.zeros((N+SR*2,2))
def t_(d):return np.arange(int(d*SR))/SR
def put(t,s,g,pan=0):
    i=int((t-A)*SR)
    if i<0:s=s[-i:];i=0
    n=min(len(s),len(fx)-i)
    if n>0:fx[i:i+n,0]+=s[:n]*g*np.sqrt((1-pan)/2);fx[i:i+n,1]+=s[:n]*g*np.sqrt((1+pan)/2)
def band(n,lo,hi):
    F=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F[(f<lo)|(f>hi)]=0;x=np.fft.irfft(F,n);return x/(np.abs(x).max()+1e-9)
def whoosh(d,a=300,b=5000):
    n=int(d*SR);k=np.linspace(0,1,n);lo=band(n,a*.5,a*2);hi=band(n,b*.4,b*1.6);return (lo*(1-k)+hi*k)*np.sin(np.pi*k)**2
def impact():
    x=t_(1.4);sub=np.sin(2*np.pi*np.cumsum(38+90*np.exp(-x*14))/SR)*np.exp(-x*3.2);body=band(len(x),80,900)*np.exp(-x*9);click=band(len(x),2000,9000)*np.exp(-x*60);return np.tanh((sub*1.3+body*.8+click*.6)*1.4)
def clank(f):
    x=t_(.5);s=sum(np.sin(2*np.pi*f*k*x+rng.random()*6)*np.exp(-x*(9+i*5)) for i,k in enumerate((1,1.47,2.09,2.56,3.7)));return s/4+band(len(x),3000,9000)*np.exp(-x*50)*.4
def bell(f,d=.9):
    x=t_(d);return sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(4+k*1.5))/k for k in (1,2.01,3.02))*np.minimum(1,x*300)
def crunch():
    x=t_(.09);return band(len(x),900,7000)*np.exp(-x*40)
def chirp(f):
    x=t_(.12);return np.sin(2*np.pi*(f*x+9000*x*x))*np.sin(np.pi*x/.12)**2
L=T['lines']
def wd(i,w,n=0):return [x for x in T['words'] if x[4]==i and x[2].lower().startswith(w)][n][0]
# birds and wind only in the forest and road scenes
for t0,t1 in ((wd(7,'lalu'),D),):
    t=t0+.3
    while t<t1-.5:
        p=rng.uniform(-.8,.8);f=rng.uniform(2600,3600)
        for k in range(rng.integers(2,4)):put(t+k*.17,chirp(f),.025,p)
        t+=rng.uniform(1.6,3.2)
    put(t0,band(int((t1-t0)*SR),150,900),.01)
for i in (1,8):put(L[i][0]-.2,whoosh(.5,300,2500),.12)
for k in range(12):put(L[1][0]+.2+k*.26,impact()[:SR//8]*np.linspace(1,0,SR//8),.05,(-1)**k*.3)
put(wd(1,'berlutut')+.3,impact(),.3);put(wd(4,'pitoy'),bell(1046),.08);put(wd(4,'pitoy')+.09,bell(1568),.06)
put(wd(5,'dicuri'),whoosh(.8,300,6000),.2);put(wd(6,'cincin'),bell(392,1.6),.08)
put(wd(6,'membangunkan')-.3,band(int(2.2*SR),30,160)*np.sin(np.pi*t_(2.2)[:int(2.2*SR)]/2.2),.35);put(wd(6,'monster'),impact(),.3)
for k,f in enumerate((660,880,990,1320)):put(wd(6,'cincin',2)+k*.14,bell(f,1.4),.05)
a,b,c=wd(7,'tiga'),wd(7,'dua'),wd(7,'satu')
for i,t in enumerate((a,a+.25,a+.5,b,b+.3)):put(t,chirp(500+i*60),.09)
put(c,bell(1318,1.2),.09)
for k in range(12):put(L[8][0]+.1+k*.33,crunch(),.05,.2)
for k in range(8):put(wd(11,'bersama')+k*.09+.25,clank(rng.uniform(380,900)),.07,rng.uniform(-.8,.8))
put(wd(11,'biskuit'),bell(1760),.07)
for i,f in enumerate((880,1109,1319,1760)):put(END+.05+i*.07,bell(f),.05,(-1)**i*.4)
put(END+.42,whoosh(.75,400,6000),.3,.3)
x=t_(1.0);put(HIT-1.0,np.sin(2*np.pi*np.cumsum(200+1200*x**2)/SR)*x**3,.07)
put(HIT,impact(),.75);put(HIT,whoosh(.9,3000,200),.22)
for k in range(26):put(HIT+.03+rng.random()*.6,crunch(),.1*(1-k/40),rng.uniform(-.8,.8))
for k in range(9):
    t=HIT+.5+k*.085;put(t,clank(rng.uniform(380,900)),.13,rng.uniform(-.8,.8));put(t+.03,impact()[:SR//3]*np.linspace(1,0,SR//3),.13,rng.uniform(-.6,.6))
for k,f in enumerate((1568,2093,1760,2349,1568,2093,1976,2637)):put(HIT+.9+k*.13,bell(f,.3),.028,np.sin(k*1.3)*.6)
for i,f in enumerate((784,988,1175,1568)):put(HIT+1.75+i*.09,bell(f,1.1),.07)
# room reverb
ir=np.stack([band(int(.9*SR),200,6000)*np.exp(-t_(.9)*6) for _ in range(2)],1);ir[:int(.02*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
L=len(fx)+len(ir);wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:N] for c in range(2)],1)
fxm=fx[:N]+wet*.28
vo,_=sf.read('vo.wav');v=vo[int(A*SR):int(A*SR)+N];v=np.pad(v,(0,N-len(v)))
m,_=sf.read('music.wav');m=m[:N].copy()
env=np.convolve(np.abs(v),np.ones(9600)/9600,'same');duck=1-.55*np.clip(env/.03,0,1);duck=np.convolve(duck,np.ones(7200)/7200,'same')
duck[:3600]=duck[3600];duck[-3600:]=duck[-3601]
hit=int((HIT-A)*SR);k=np.ones(N);k[hit-int(.25*SR):hit]=np.linspace(1,.25,int(.25*SR));n=int(.9*SR);k[hit:hit+n]=np.linspace(.25,1,n)
m*=(duck*k*.62)[:,None];f=int(1.0*SR);m[:f]*=np.linspace(0,1,f)[:,None];m[-f:]*=np.linspace(1,0,f)[:,None]
y=fxm+v[:,None]*1.05+m;y=np.tanh(y*.95);sf.write('mixfull.wav',y,SR)
