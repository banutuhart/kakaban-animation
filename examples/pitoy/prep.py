import glob,subprocess,json,numpy as np,soundfile as sf
U='/mnt/user-data/uploads/*'
def load(s):
    subprocess.run(['ffmpeg','-v','error','-y','-i',glob.glob(U+s)[0],'-ac','1','-ar','48000','t.wav'],check=True)
    return sf.read('t.wav',dtype='float32')[0]
A={k:load(v) for k,v in dict(n='4_50AM.wav',p='4_51AM.wav',t='4_51AM__1_.wav',m='4_52AM.wav',s='4_52AM__1_.wav').items()}
SR=48000
L=[('n',0,7.5,"Lihat bocah ini. Umurnya kelihatan delapan tahun. Hobinya? Makan permen. Dari pagi... sampai malam."),
('n',7.5,17.05,"Tapi hari itu, tiga orang paling sakti di Kekaisaran datang. Mereka dijuluki Tiga Suci. Dan ketiganya... berlutut di depannya."),
('t',0,4.6,"Guru... kami butuh bantuanmu."),
('p',0,3.95,"Sebentar. Lolipopku belum habis."),
('n',17.05,22.25,"Ya, bocah ini adalah guru rahasia mereka. Namanya Pitoy."),
('t',4.6,12.08,"Cincin Merah telah dicuri, Guru. Dan Putri Meiva ikut dibawa."),
('n',22.25,38.7,"Permen Pitoy langsung berhenti di udara. Cincin Merah bukan cincin biasa. Siapa pun yang memakainya, bisa membangunkan Raja Monster. Dan hanya Pitoy yang tahu satu rahasia lagi. Cincin itu pernah dipakai... oleh ibunya. Ibu yang hilang sejak lama."),
('n',38.7,46.8,"Tanpa membuang waktu, Pitoy mengisi tasnya. Tiga lolipop, dua permen jahe, dan satu biskuit madu. Lalu ia berangkat."),
('n',46.8,53.45,"Di tengah hutan, ia menemukan kereta kerajaan yang terbalik. Di sampingnya, seorang putri terikat di pohon."),
('m',0,2.61,"Jangan mendekat! Ini jebakan!"),
('s',0,7.73,"Terlambat, anak manis. Serahkan biskuitmu... dan menangislah."),
('n',53.45,62.39,"Samsul yang licik keluar dari balik pohon, bersama puluhan pasukan. Pitoy cuma tersenyum. Lalu ia mengeluarkan biskuit madunya."),
('p',3.95,7.69,"Kalian yakin? Ini biskuit terakhirku.")]
out=[np.zeros(int(.2*SR),'float32')];t=.2;lines=[];words=[]
for who,a,b,txt in L:
    x=A[who][int(a*SR):int(b*SR)]
    h=480; e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)])
    v=e>0.012; idx=np.where(v)[0]
    i0=max(idx[0]*h-int(.08*SR),0); i1=min((idx[-1]+1)*h+int(.18*SR),len(x))
    x=x[i0:i1].copy(); v=v[i0//h:i1//h]
    f=int(.01*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    cum=np.cumsum(v); tot=cum[-1]
    ws=txt.split(); w=np.array([len(s.strip('.,!?'))+1.5 for s in ws]); c=np.r_[0,np.cumsum(w)]/w.sum()*tot
    for i,s in enumerate(ws):
        a0=np.searchsorted(cum,c[i]+1)*h/SR; a1=np.searchsorted(cum,c[i+1])*h/SR
        words.append((t+a0,t+a1,s,who,len(lines)))
    lines.append((t,t+len(x)/SR,who)); out.append(x); t+=len(x)/SR
    g=int(.28*SR); out.append(np.zeros(g,'float32')); t+=g/SR
out.append(np.zeros(int(1.2*SR),'float32'))
y=np.concatenate(out); sf.write('vo.wav',y,SR)
json.dump(dict(lines=lines,words=words,dur=len(y)/SR),open('tl.json','w'))
print(len(y)/SR)
for i,l in enumerate(lines): print(i,round(l[0],2),round(l[1],2),l[2], ' '.join(f"{w[2]}@{w[0]:.1f}" for w in words if w[4]==i))
