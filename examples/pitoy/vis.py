import json,numpy as np
T=json.load(open('tl.json'));env=json.load(open('env.json'));n=len(env)
H=np.array(env)*0+.0;Wd=np.ones(n)
S=dict(a=(1,1),e=(.6,1.15),i=(.42,1.25),o=(.9,.62),u=(.6,.52),m=(0,.95),b=(0,.95),p=(0,.95),f=(.18,1),v=(.18,1))
for a,b,w,who,li in T['words']:
    c=[x for x in w.lower() if x.isalpha()]
    for f in range(int(a*60),min(int(b*60)+1,n)):
        k=min(int((f/60-a)/max(b-a,.05)*len(c)),len(c)-1)
        h,wd=S.get(c[k],(.35,1));H[f]=h*min(1,env[f]*1.5);Wd[f]=wd
k=[.15,.7,.15]
H=np.convolve(H,k,'same');Wd=np.convolve(Wd,k,'same')
json.dump([[round(float(a),3),round(float(b),3)] for a,b in zip(H,Wd)],open('vis.json','w'))
