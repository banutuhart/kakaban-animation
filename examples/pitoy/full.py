import time,base64,threading,functools,http.server,os,shutil,subprocess
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
os.makedirs('frf',exist_ok=True);os.makedirs('seg',exist_ok=True);start=time.time();N=5814;C=240
VF="split[a][b];[b]curves=all='0/0 0.72/0 1/1',gblur=sigma=22[g];[a]format=gbrp[a2];[g]format=gbrp[g2];[a2][g2]blend=all_mode=screen:all_opacity=0.45,format=yuv420p,vignette=PI/5.5,setpts=PTS+{o}/TB,ass=c.ass:fontsdir=lib/fonts,setpts=PTS-STARTPTS"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index6.html?w=1080');pg.wait_for_function('window.ready',timeout=200000)
    for s in range((N+C-1)//C):
        out=f'seg/{s:03d}.mp4'
        if os.path.exists(out):continue
        a,z=s*C,min(N,(s+1)*C);full=True
        for i in range(a,z):
            f=f'frf/{i:05d}.jpg'
            if os.path.exists(f):continue
            if time.time()-start>245:full=False;break
            d=base64.b64decode(pg.evaluate(f'frame({i/60},.93)').split(',')[1]);open(f+'.t','wb').write(d);os.rename(f+'.t',f)
        if not full:break
        subprocess.run(['ffmpeg','-v','error','-y','-framerate','60','-start_number',str(a),'-i','frf/%05d.jpg','-frames:v',str(z-a),'-vf',VF.format(o=a/60),'-c:v','libx264','-preset','veryfast','-crf','19','seg/tmp.mp4'],check=True,timeout=45)
        os.rename('seg/tmp.mp4',out)
        for i in range(a,z):os.remove(f'frf/{i:05d}.jpg')
        print('seg',s,round(time.time()-start),flush=True)
        if time.time()-start>215:break
    b.close()
print(len([x for x in os.listdir('seg') if x[0]!='t']),'/',(N+C-1)//C,'frames pending',len(os.listdir('frf')))
