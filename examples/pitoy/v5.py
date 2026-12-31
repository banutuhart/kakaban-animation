s=open('scene4.js').read()
a=s.index("function gang(t,appear,fall=1e9){");b=s.index("function villain(",a)
new=r"""
// ===== solid placement: nothing may overlap (ground plane check)
const OB=[[-1.7,1.9,1.08],[1.35,2.45,.35],[1.35,2.1,.5],[.25,.7,.45]];
const STAND=[[-1.5,.15],[-1.05,3.05],[1.3,.55],[1.75,-.25],[-1.75,-.7],[1.75,1.3],[-.6,3.75],[.6,3.6]];
const SAM=[-.25,2.1];
function segD(a,b,c,d){let m=9;for(let i=0;i<=16;i++){const p=[lp(a[0],b[0],i/16),lp(a[1],b[1],i/16)];const vx=d[0]-c[0],vy=d[1]-c[1];const k=cl(((p[0]-c[0])*vx+(p[1]-c[1])*vy)/(vx*vx+vy*vy||1e-9));m=Math.min(m,Math.hypot(p[0]-c[0]-vx*k,p[1]-c[1]-vy*k));}return m;}
const FALL=[],placed=[];let worst=9,failed=0;
[SAM,...STAND.slice(0,5)].forEach((p,n)=>{const base=Math.atan2(p[1]-.7,p[0]-.25);let best=null;
 for(let r=0;r<=4.5&&!best;r+=.15)for(let k=0;k<(r?16:1)&&!best;k++){const q=[p[0]+Math.cos(k*.3927)*r,p[1]+Math.sin(k*.3927)*r];
  for(const da of[0,.35,-.35,.7,-.7,1.05,-1.05,1.5,-1.5,2,-2,2.5,-2.5,3.14]){const an=base+da,u=[Math.cos(an),Math.sin(an)],e=[q[0]+u[0]*1.45,q[1]+u[1]*1.45];
   if(Math.abs(q[0])>2.35||Math.abs(e[0])>2.35||e[1]>7.5||q[1]>7.5||q[1]<-2.2||e[1]<-2.2)continue;
   if(OB.some(o=>segD(q,e,o,o)<o[2]+.5))continue; if(placed.some(s=>segD(q,e,s[0],s[1])<1.03||segD(s[0],s[1],q,e)<1.03))continue;
   placed.push([q,e]);best={x:q[0],y:q[1],h:Math.atan2(-u[0],u[1]),u};break;}}
 if(!best){failed++;(window.FL=window.FL||[]).push(n);best={x:p[0],y:p[1],h:base-Math.PI/2,u:[Math.cos(base),Math.sin(base)]};}FALL.push(best);});
for(let i=0;i<placed.length;i++)for(let j=i+1;j<placed.length;j++)worst=Math.min(worst,segD(...placed[i],...placed[j]));
window.CHECK={failed,who:window.FL,n:placed.length,minGap:+worst.toFixed(2)};
const dropped=army.map(()=>{const g=group();cyl(.018,.018,1.2,[0,0,0],'#7a5236',g,6).rotation.x=Math.PI/2;mesh(new THREE.ConeGeometry(.055,.2,6),'#dfe6ee',[0,.7,0],g);return g;});
function lie(P,F,sx,sy,sh,d){const f=sm(d/.55);P.root.rotation.set(-Math.PI/2*f,0,lp(sh,sh+Math.atan2(Math.sin(F.h-sh),Math.cos(F.h-sh)),sm(d/.25)));
 P.root.position.set(lp(sx,F.x,f),lp(sy,F.y,f),Math.sin(f*Math.PI)*.4+.21*P.scale*f);P.sh.position.set(lp(sx,F.x+F.u[0]*.7,f),lp(sy,F.y+F.u[1]*.7,f),.02);}
function gang(t,appear,fall=1e9){army.forEach((P,i)=>{if(i>=5){dropped[i].visible=false;return;}const [x,y]=STAND[i];const k=back((t-appear-i*.09)/.4);dropped[i].visible=false;P.arm_R.children.slice(1).forEach(c=>c.visible=true);P.arm_L.children.slice(1).forEach(c=>c.visible=true);if(k<=0)return;
 const h=Math.atan2(.7-y,.25-x)+Math.PI/2;put(P,x,y,h,(1-Math.min(1,k))*1.4);idle(P,t,i);P.arm_R.rotation.x=-.75+Math.sin(t*3+i)*.08;face(P,EXPR.smirk,t,i);
 const d=t-fall-i*.07;if(d>0){const F=FALL[i+1];lie(P,F,x,y,h,d);const f=sm(d/.55);P.arm_L.rotation.set(-1.3*f,0,0);P.arm_R.rotation.set(-1.3*f,0,0);face(P,d<.4?EXPR.surprised:EXPR.sleep,0,i);
  if(d>.12){P.arm_R.children.slice(1).forEach(c=>c.visible=false);P.arm_L.children.slice(1).forEach(c=>c.visible=false);const g=dropped[i];g.visible=true;const px=-F.u[1],py=F.u[0],m=sm((d-.12)/.4);g.position.set(F.x+F.u[0]*.75+px*.54,F.y+F.u[1]*.75+py*.54,lp(1,.04,m));g.rotation.set(0,0,F.h);}}});}
"""
s=s[:a]+new+s[b:]
# samsul falls into his own clear spot
old="if(t>HIT){const f=sm((t-HIT-.3)/.5);samsul.root.rotation.x=-1.5*f;samsul.root.position.z=.14*f;face(samsul,EXPR.surprised,t);}else"
assert old in s
s=s.replace(old,"if(t>HIT+.3){lie(samsul,FALL[0],SAM[0],SAM[1],0,t-HIT-.3);face(samsul,EXPR.surprised,t);}else")
s=s.replace("villain(t,-.25,2.1);if(t>HIT+.3)","villain(t,...SAM);if(t>HIT+.3)")
# ropes go around the arms, held biscuit clears the hair, dust stays above the floor
s=s.replace("mesh(new THREE.TorusGeometry(.3,.025,6,20),'#d8b36a',[0,0,z],ropes);","mesh(new THREE.TorusGeometry(.3,.025,6,32),'#d8b36a',[0,0,z],ropes).scale.set(1.6,.8,1);")
s=s.replace("pitoy.arm_L.rotation.set(lp(0,-2.7,back(k)),-.15,0)","pitoy.arm_L.rotation.set(lp(0,-2.7,back(k)),.34*cl(k),0)")
s=s.replace(".1+q.z*h*.6);q.m.scale.setScalar(q.s*(.5+h*1.1));",".16*q.s*(.5+h*1.1)+q.z*h*.6);q.m.scale.setScalar(q.s*(.5+h*1.1));")
s=s.replace('rnd(2.3,10),y=rnd(-4,15)','rnd(3.1,10),y=rnd(-4,15)').replace('rnd(2.2,5.5),y=rnd(-1,9)','rnd(3.0,5.8),y=rnd(-1,9)')
s=s.replace("cam(u,[0,-3.6,2.6,0,1.4,.4],[-1.4,-4.2,3.2,0,1.4,.3]);","cam(u,[0,-4.2,3.9,0,1.5,.2],[-.7,-4.8,4.8,0,1.6,0]);")
open('scene5.js','w').write(s)
open('index5.html','w').write(open('index.html').read().replace('scene.js','scene5.js'))
open('r5.py','w').write(open('r.py').read().replace('index.html','index5.html').replace("dur=pg.evaluate('DUR')","dur=pg.evaluate('DUR');print(pg.evaluate('CHECK'))"))
open('clip5.py','w').write(open('clip4.py').read().replace('index4.html','index5.html').replace("'fr4'","'fr5'").replace("fr4/","fr5/"))
