s=open('scene2.js').read()
s=s.replace("const ENV=await (await fetch('env.json')).json();","const ENV=await (await fetch('env.json')).json();\nconst VIS=await (await fetch('vis.json')).json();")
a=s.index(" else{const w=.105");b=s.index("x.fillStyle='#4a1020'",a)
s=s[:a]+" else{const vs=VIS[i]||[0,1],o=vs[0],w=.115*vs[1],h=.012+.125*o,my=q.mus?cy+.015:cy;\n  if(o<.07){x.strokeStyle='#141414';x.lineWidth=.038;x.beginPath();x.moveTo(.5-w*.9,my);x.quadraticCurveTo(.5,my+.018,.5+w*.9,my);x.stroke();}else{\n  const path=()=>{x.beginPath();x.moveTo(.5-w,my-h*.45);x.quadraticCurveTo(.5,my-h*.85,.5+w,my-h*.45);x.bezierCurveTo(.5+w*.9,my+h*1.15,.5-w*.9,my+h*1.15,.5-w,my-h*.45);x.closePath();};\n  path();"+s[b:].replace("path();x.strokeStyle='#141414';x.lineWidth=.022;x.stroke();}","path();x.strokeStyle='#141414';x.lineWidth=.022;x.stroke();}}",1)
extra=r"""
// ===== forest upgrade
for(const g of[sets.forest]){
 const dummy=new THREE.Object3D();const tg=new THREE.ConeGeometry(.035,.2,4).rotateX(Math.PI/2);const gi=new THREE.InstancedMesh(tg,new THREE.MeshLambertMaterial({color:'#ffffff'}),900);
 for(let i=0;i<900;i++){const x=(i%2?1:-1)*rnd(.95,6),y=rnd(-4,9);dummy.position.set(x,y,.08);dummy.rotation.set(rnd(-.3,.3),rnd(-.3,.3),rnd(0,6));dummy.scale.setScalar(rnd(.6,1.5));dummy.updateMatrix();gi.setMatrixAt(i,dummy.matrix);gi.setColorAt(i,new THREE.Color(['#4f9a36','#76bd45','#92cf52','#3f8a32'][i%4]));}gi.receiveShadow=true;g.add(gi);
 for(let i=0;i<34;i++){const x=(i%2?1:-1)*rnd(2.2,5.5),y=rnd(-1,9);for(let k=0;k<3;k++){const m=ico(rnd(.2,.4),[x+rnd(-.35,.35),y+rnd(-.2,.2),rnd(.15,.35)],['#3f8f3a','#55a645','#6cbb50'][k],g,1);m.castShadow=true;}}
 for(let i=0;i<9;i++){const m=mesh(new THREE.PlaneGeometry(rnd(.25,.7),9).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffe6a6',transparent:true,opacity:.028,blending:THREE.AdditiveBlending,depthWrite:false,side:2}),[rnd(-4,4),rnd(4,8),3],g);m.rotation.y=.45;}
 for(let i=0;i<40;i++)ico(rnd(.015,.045),[rnd(-.85,.85),rnd(-3,7),.025],['#a97c48','#d9b47a','#8d8a80'][i%3],g);
}
const leaves=Array.from({length:60},()=>({m:mesh(new THREE.CircleGeometry(.04,5),new THREE.MeshLambertMaterial({color:['#e9a53c','#d8662f','#8cc24a'][Math.floor(rnd(0,3))],side:2}),[0,0,0],sets.forest),x:rnd(-3,3.5),y:rnd(-1,5),z:rnd(0,3),p:rnd(0,6),v:rnd(.3,.6)}));
fx.push(t=>leaves.forEach(q=>{q.m.position.set(q.x+Math.sin(t*1.7+q.p)*.3,q.y,((q.z-t*q.v)%3+3)%3);q.m.rotation.set(t*2.3+q.p,t*1.9,q.p);}));
const flies=[['#ffcf3a',-.9,1.6],['#7ad0ff',2.2,1.5],['#ff8fc8',.8,3]].map(([c,x,y],i)=>{const g=group([x,y,1],sets.forest);const w=[-1,1].map(d=>{const p=group([0,0,0],g);mesh(new THREE.CircleGeometry(.05,8),new THREE.MeshBasicMaterial({color:c,side:2}),[d*.05,0,0],p);return[p,d];});return{g,w,x,y,i};});
fx.push(t=>flies.forEach(f=>{f.g.position.set(f.x+Math.sin(t*.9+f.i)*.4,f.y+Math.cos(t*.7+f.i)*.3,1.15+Math.sin(t*2+f.i*2)*.18);f.w.forEach(([p,d])=>p.rotation.y=d*Math.sin(t*22)*1);}));
// character extras
cape(samsul,'#5b1b25',.95,.66,'#d1a93c');for(const x of[-.3,.3])ico(.05,[x,-.13,.47],'#f2c14e',samsul.hips);ico(.06,[0,-.14,.4],new THREE.MeshLambertMaterial({color:'#2ee08a',emissive:'#0a5a30'}),samsul.hips);
for(const l of[samsul.leg_L,samsul.leg_R])box([.26,.33,.11],[0,-.035,-.45],'#1a1410',l);
for(const l of[meiva.leg_L,meiva.leg_R])box([.255,.31,.07],[0,-.025,-.47],'#f2c14e',l);for(const x of[-.17,.17])ico(.035,[x,-.04,.14],'#ffd76a',meiva.neck);ico(.04,[0,-.14,.4],new THREE.MeshLambertMaterial({color:'#ff4a78',emissive:'#701030'}),meiva.hips);
[samsul,meiva].forEach(P=>P.root.traverse(o=>{if(o.isMesh&&o!==P.face){o.castShadow=true;o.receiveShadow=true;}}));
"""
s=s.replace("// ===== lip sync",extra+"// ===== lip sync")
s=s.replace("cam(u,[-1.5,-.3,.6,-.2,2.2,1.15],[-1.0,.6,.85,-.25,2.1,1.35]);","samsul.arm_R.rotation.x=-1.1+Math.sin(t*3)*.12;samsul.arm_R.rotation.y=-.25;cam(u,[.95,.4,1.05,-.3,2.15,1.2],[.45,.85,1.25,-.25,2.05,1.32]);")
s=s.replace("const k=sm((t-L(10))/1.6);villain","const k=sm((t-L(10))/.9);villain")
s=s.replace("cam(u,[.18,.12,1.06,0,1.2,.95],[-.14,.22,1.08,0,1.2,.97]);","cam(u,[.05,-.2,1.1,-.08,1.2,.93],[-.2,-.08,1.12,-.08,1.2,.95]);")
open('scene3.js','w').write(s)
open('index3.html','w').write(open('index.html').read().replace('scene.js','scene3.js'))
open('r3.py','w').write(open('r.py').read().replace('index.html','index3.html'))
open('clip3.py','w').write(open('clip.py').read().replace('index2.html','index3.html').replace('19.2+i/60','68.2+i/60').replace("'fr'","'fr3'").replace("fr/","fr3/"))
