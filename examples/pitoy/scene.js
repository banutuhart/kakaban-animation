import * as THREE from 'three';
import { createAvatarKit, S, EXPR } from './lib/avatar.js';
import * as CT from './lib/codetex.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createCreature } from './lib/creature.js';
const Q=new URLSearchParams(location.search), W=+Q.get('w')||540, H=Math.round(W*16/9);
const TL=await (await fetch('tl.json')).json();
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H); document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(); const SET=new THREE.Group(); SET.rotation.x=-Math.PI/2; scene.add(SET);
const camera=new THREE.PerspectiveCamera(52,W/H,0.05,300);
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const tex=(c,r)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(r){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...r);}return t;};
const E={THREE,SET,scene,camera,L:{glow:1.5},texture:(src,o={})=>{const t=tex(src);return t;}};
const hemi=new THREE.HemisphereLight('#ffffff','#8a7a6a',1.6); scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff0d8',1.7); sun.position.set(-4,8,6); scene.add(sun);
const AV=createAvatarKit(E);
// ---------- helpers
const mats={}; const mat=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new THREE.MeshLambertMaterial({color:c,...o}));};
const mesh=(g,m,p,par=SET)=>{const x=new THREE.Mesh(g,typeof m==='string'?mat(m):m);x.position.set(...p);par.add(x);return x;};
const box=(s,p,m,par)=>mesh(new THREE.BoxGeometry(...s),m,p,par);
const cyl=(rt,rb,h,p,m,par,n=10)=>mesh(new THREE.CylinderGeometry(rt,rb,h,n).rotateX(Math.PI/2),m,p,par);
const ico=(r,p,m,par,d=0)=>mesh(new THREE.IcosahedronGeometry(r,d),m,p,par);
const group=(p=[0,0,0],par=SET)=>{const g=new THREE.Group();g.position.set(...p);par.add(g);return g;};
let seed=7;const rnd=(a=0,b=1)=>a+(b-a)*(((seed=(seed*16807)%2147483647)-1)/2147483646);
function cv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;}
const glowTex=tex(cv(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}));
function glow(color,size,p,par=SET,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);s.position.set(...p);par.add(s);return s;}
const shadowM=new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.32,map:glowTex,alphaMap:null,depthWrite:false});
const sky=(a,b)=>tex(cv(64,512,(x)=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,a);g.addColorStop(.62,b);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,64,512);}));
// ---------- props
const stoneC=CT.bricks({brick:'#b9ae9d',mortar:'#7d7466',rows:10,cols:5,size:512});
const darkC=CT.bricks({brick:'#4b4560',mortar:'#211d30',rows:9,cols:5,size:512});
const marbleC=CT.tiles({base:'#e9e1d2',grout:'#c7b98f',n:5,size:512});
const woodC=CT.woodPlanks({size:512});
const grassC=cv(512,512,(x)=>{x.fillStyle='#69b14a';x.fillRect(0,0,512,512);for(let i=0;i<2600;i++){x.fillStyle=['#5a9f3d','#7cc457','#86c95a','#4f9238'][i%4];x.fillRect(rnd(0,512),rnd(0,512),rnd(2,6),rnd(5,13));}});
const floor=(c,par,r=14,size=40)=>mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshLambertMaterial({map:tex(c,[r,r])}),[0,0,0],par);
const wall=(c,par,w,h,p,rx,ry)=>{const m=mesh(new THREE.PlaneGeometry(w,h).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({map:tex(c,[rx,ry])}),p,par);return m;};
function tree(p,par,s=1,leaf='#3f8f3a'){const g=group(p,par);g.scale.setScalar(s);cyl(.12,.2,1.4,[0,0,.7],'#7a5236',g,7);ico(.75,[0,0,1.8],leaf,g);ico(.55,[.4,.1,1.5],'#55a645',g);ico(.5,[-.4,0,2.2],'#6cbb50',g);return g;}
function flower(p,par,c){cyl(.012,.012,.16,[p[0],p[1],.08],'#3c7d32',par,5);ico(.055,[p[0],p[1],.19],c,par);}
function banner(p,par){box([.62,.05,1.5],p,'#b5202c',par);box([.5,.02,.08],[p[0],p[1]-.04,p[2]+.6],'#f2c14e',par);const r=mesh(new THREE.TorusGeometry(.15,.035,6,14).rotateX(Math.PI/2),'#f2c14e',[p[0],p[1]-.04,p[2]],par);box([.72,.1,.07],[p[0],p[1],p[2]+.79],'#f2c14e',par);}
function pillar(p,par,h=4){cyl(.26,.3,h,[p[0],p[1],h/2],'#efe6d4',par,10);box([.75,.75,.18],[p[0],p[1],h+.08],'#e0c16a',par);box([.75,.75,.2],[p[0],p[1],.1],'#cbbb9a',par);}
function torch(p,par){cyl(.04,.03,.5,p,'#5c3a22',par);const f=glow('#ff9a2a',.8,[p[0],p[1]-.05,p[2]+.38],par);const c=glow('#ffe58a',.32,[p[0],p[1]-.08,p[2]+.34],par);fx.push(t=>{const k=1+.16*Math.sin(t*17+p[0]*3)+.08*Math.sin(t*31+p[2]);f.scale.setScalar(.8*k);c.scale.setScalar(.32*k);});}
function lolli(par,p=[0,0,0],s=1){const g=group(p,par);g.scale.setScalar(s);cyl(.012,.012,.26,[0,0,0],'#ffffff',g,6);const t=tex(cv(128,128,(x)=>{x.fillStyle='#ff4f78';x.fillRect(0,0,128,128);x.strokeStyle='#ffffff';x.lineWidth=11;x.beginPath();for(let a=0;a<19;a+=.15){const r=a*3.3;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}x.stroke();}));const d=mesh(new THREE.CylinderGeometry(.11,.11,.05,18),new THREE.MeshLambertMaterial({map:t}),[0,0,.2],g);return g;}
function biscuit(par,p=[0,0,0],s=1){const g=group(p,par);g.scale.setScalar(s);cyl(.17,.17,.06,[0,0,0],'#d9953f',g,18);cyl(.135,.135,.066,[0,0,0],'#f0b354',g,18);for(const [a,b] of [[0,0],[.07,.05],[-.07,.04],[.05,-.07],[-.05,-.06]])cyl(.014,.014,.075,[a,b,0],'#8a5320',g,6);return g;}
function ring(par,p=[0,0,0],s=1){const g=group(p,par);g.scale.setScalar(s);const m=mesh(new THREE.TorusGeometry(.2,.05,10,28).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:'#ffcc33',emissive:'#7a4d00'}),[0,0,0],g);const gem=mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshLambertMaterial({color:'#ff2244',emissive:'#c00020'}),[0,0,.25],g);const gl=glow('#ff2a3c',1.1,[0,0,.2],g,.8);g.userData={gl,gem};return g;}
const fx=[];
// ---------- characters
// robe front painted as one texture: crossed collar on top, emblem in its own space below it
function robe(c,edge,emblem){const k=CT.tshirt({color:c}),x=k.getContext('2d');x.save();x.scale(k.width,k.height);x.lineJoin='round';x.lineCap='round';
 for(const [w,col] of[[.085,'rgba(0,0,0,.28)'],[.062,edge]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(.27,-.02);x.lineTo(.5,.36);x.lineTo(.73,-.02);x.stroke();}
 if(emblem){x.fillStyle=edge;x.beginPath();x.arc(.5,.6,.125,0,7);x.fill();x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const r=i%2?.042:.095,an=-Math.PI/2+i*Math.PI/5;x.lineTo(.5+Math.cos(an)*r,.6+Math.sin(an)*r);}x.closePath();x.fill();}
 x.restore();return k;}
const EDGE={'#f0a92b':'#fff0c8','#f4cfa0':'#f0a92b','#8d96a6':'#b5202c'};
const fit=(c,g='none',leg='#2C3E66',shoe='#f6f6f4')=>({front:robe(c,EDGE[c]||'#f2c14e',g=='star'),back:CT.tshirt({color:c}),sleeve:CT.sleeve({color:c}),leg:CT.jeansSneakers({denim:leg,shoe,stripe:c})});
function trim(P,belt){box([.52,.265,.07],[0,0,.06],belt,P.hips);}
function toLambert(P){P.root.traverse(o=>{if(!o.isMesh)return;const f=m=>{if(!m.isMeshPhysicalMaterial)return m;const n=new THREE.MeshLambertMaterial({color:m.color,map:m.map,transparent:true});n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;const i=P.ch.mats.indexOf(m);if(i>=0)P.ch.mats[i]=n;return n;};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material);});}
function person(name,spec){const P=AV.buildAvatar(name,spec);toLambert(P);const sh=mesh(new THREE.PlaneGeometry(1,.7),shadowM.clone(),[0,0,.012]);sh.material.map=glowTex;P.sh=sh;return P;}
const pitoy=person('pitoy',{outfit:fit('#f0a92b','star','#8a4b22','#fff0c8'),faces:CT.faceSheet({eyes:'wide',blush:true,freckles:true,eyeSize:1.18}),skin:'#E8B48C',scale:.82,hair:{color:'#3a2213',back:'short',fringe:'swoop',top:'messy',volume:1.1}});
trim(pitoy,'#b5202c','#fff0c8');box([.16,.09,.18],[.3,-.04,.0],'#c9783a',pitoy.hips);box([.17,.1,.04],[.3,-.04,.1],'#8a4b22',pitoy.hips);
const candy=lolli(pitoy.arm_R,[0,-.13,-.36],1.05);candy.rotation.x=2.0;
const held=biscuit(pitoy.arm_L,[0,-.12,-.4],.9);held.rotation.x=Math.PI/2;
const sages=[0,1,2].map(i=>{const col=['#3b6fd1','#2e9c78','#8a52c7'][i];const P=person('sage'+i,{outfit:fit('#efe9dc','none',col,'#f2c14e'),faces:CT.faceSheet({eyes:'narrow',wrinkles:true,brows:'thick',mustache:['bushy','thin','handlebar'][i]}),skin:['#E0A982','#C98E64','#F2C9A5'][i],scale:1.12,hair:{color:['#e8e8ee','#bfc3cc','#f4f1e8'][i],cap:i==1?0:.4,back:['long','short','shoulder'][i],sides:'long',top:i==0?'bun':'flat'}});trim(P,col,'#f2c14e');cyl(.025,.025,1.5,[0,-.08,-.1],'#7a5236',P.arm_R);ico(.085,[0,-.08,.67],new THREE.MeshLambertMaterial({color:col,emissive:col}),P.arm_R);return P;});
const meiva=person('meiva',{outfit:fit('#a86be0','star','#7a3fb8','#ffd7ef'),faces:CT.faceSheet({eyes:'wide',lashes:true,blush:true}),skin:'#F2C9A5',scale:.92,hair:{color:'#2a1710',back:'long',sides:'long',fringe:'curtain',length:1.1}});
trim(meiva,'#f2c14e','#f2c14e');mesh(new THREE.CylinderGeometry(.22,.4,.5,14,1,true).rotateX(Math.PI/2),mat('#9a55d6',{side:2}),[0,0,-.18],meiva.hips);cyl(.12,.1,.07,[0,0,.385],'#f2c14e',meiva.neck,8);for(const x of[-.08,0,.08])ico(.03,[x,-.09,.45],'#ff5a7a',meiva.neck);
const samsul=person('samsul',{outfit:fit('#2f6b3f','none','#1d2b22','#222222'),faces:CT.faceSheet({eyes:'narrow',brows:'flat',mustache:'thin'}),skin:'#C98E64',scale:1.12,hair:{color:'#15120f',back:'neck',fringe:'side',top:'quiff'}});
trim(samsul,'#d1a93c','#d1a93c');for(const x of[-.2,.2])box([.14,.12,.24],[x,.08,.52],'#1f4a2c',samsul.hips);box([.6,.04,.85],[0,.17,.1],'#5b1b25',samsul.hips);
const ibu=person('ibu',{outfit:fit('#f4cfa0','none','#c97b63','#8a4b22'),faces:CT.faceSheet({eyes:'oval',lashes:true,blush:true}),skin:'#E8B48C',scale:1.08,hair:{color:'#3a2213',back:'long',sides:'long',fringe:'side',tie:'braid'}});trim(ibu,'#f0a92b','#f0a92b');
const gfit=fit('#8d96a6','none','#4a5160','#333333');const gface=CT.faceSheet({eyes:'dot',brows:'thick'});
const army=Array.from({length:8},(_,i)=>{const P=person('g'+i,{outfit:gfit,faces:gface,skin:['#E0A982','#9C6B4A','#F2C9A5','#C98E64'][i%4],scale:1.04,hair:{color:'#222222',back:'short'}});trim(P,'#b5202c','#b5202c');box([.36,.36,.14],[0,0,.34],'#7b8494',P.neck);box([.05,.3,.14],[0,0,.46],'#c8202c',P.neck);cyl(.018,.018,1.5,[0,-.07,0],'#7a5236',P.arm_R,6);mesh(new THREE.ConeGeometry(.055,.2,6).rotateX(Math.PI/2),'#dfe6ee',[0,-.07,.85],P.arm_R);cyl(.19,.19,.05,[.1,-.04,-.25],'#b5202c',P.arm_L,12).rotation.z=Math.PI/2;return P;});
const everyone=[pitoy,...sages,meiva,samsul,ibu,...army];
// ---------- sets
const sets={};const mk=n=>(sets[n]=group());
{const g=mk('palace');floor(marbleC,g,16);box([1.5,9,.02],[0,1,.02],'#b5202c',g);for(const x of[-.78,.78])box([.08,9,.025],[x,1,.022],'#f2c14e',g);
 wall(stoneC,g,16,6,[0,5.6,3],5,2);for(const x of[-4.2,-2,2,4.2])pillar([x,4.9,0],g,4.4);box([1.7,.3,2.6],[0,5.5,1.3],'#6e3f22',g);mesh(new THREE.CylinderGeometry(.85,.85,.3,20),'#6e3f22',[0,5.5,2.6],g);for(const x of[-3.1,3.1])banner([x,5.5,2.8],g);
 for(const [x,c] of[[-5,'#e0b84a'],[5,'#e0b84a'],[0,'#e0b84a']]){box([1.9,1.4,1.2],[x,6.5,6.3],'#efe6d4',g);mesh(new THREE.SphereGeometry(.85,14,8,0,7,0,1.6),c,[x,6.5,6.9],g);ico(.14,[x,6.5,7.9],'#f2c14e',g);}
 for(const x of[-3.6,3.6])for(const y of[-.5,2.4]){cyl(.3,.22,.45,[x,y,.22],'#b86b3c',g);ico(.4,[x,y,.75],'#4f9a3c',g);for(let i=0;i<5;i++)ico(.07,[x+rnd(-.3,.3),y-.3,.75+rnd(-.2,.3)],['#ff6f91','#ffd23f','#ffffff'][i%3],g);}
 for(let i=0;i<14;i++)tree([rnd(-13,13),rnd(8,12),0],g,rnd(1.3,2.1));}
function forest(g){floor(grassC,g,14);box([1.8,30,.015],[0,4,.012],'#c99a5e',g);for(let i=0;i<60;i++){const x=(i%2?1:-1)*rnd(3.1,10),y=rnd(-4,15);tree([x,y,0],g,rnd(.9,1.9),['#2f7a37','#3f8f3a','#53983a'][i%3]);}for(let i=0;i<26;i++)tree([rnd(-9,9),rnd(9,17),0],g,rnd(1.6,2.6),'#2c6b39');for(let i=0;i<110;i++)flower([(i%2?1:-1)*rnd(1,4.5),rnd(-3,7),0],g,['#ff6f91','#ffd23f','#ffffff','#b48cff'][i%4]);for(let i=0;i<14;i++)ico(rnd(.1,.35),[(i%2?1:-1)*rnd(1.3,4),rnd(-2,8),.08],'#8d8a80',g);}
{const g=mk('forest');forest(g);const c=group([-1.7,1.9,0],g);const body=group([0,0,.6],c);box([1.7,1,.9],[0,0,0],'#b5202c',body);box([1.85,1.12,.14],[0,0,.52],'#f2c14e',body);box([.5,.03,.42],[0,-.52,.08],'#2b2233',body);body.rotation.y=.55;for(const [x,z] of[[-.8,.28],[1.05,.6]]){const w=mesh(new THREE.TorusGeometry(.33,.07,7,18).rotateX(Math.PI/2),'#6e3f22',[x,-.62,z],c);box([.6,.04,.05],[x,-.62,z],'#8a5a30',c);box([.05,.04,.6],[x,-.62,z],'#8a5a30',c);}tree([1.35,2.45,0],g,1.35);}
const ropes=group([1.35,2.1,0],sets.forest);for(const z of[.55,.72,.89]){mesh(new THREE.TorusGeometry(.3,.025,6,32),'#d8b36a',[0,0,z],ropes).scale.set(1.6,.8,1);}
{const g=mk('field');forest(g);}
{const g=mk('altar');floor(darkC,g,12);wall(darkC,g,18,8,[0,5,4],5,2.2);for(const x of[-3,3]){pillar([x,3,0],g,4);torch([x*.78,2.7,2],g);}cyl(.6,.75,.3,[0,1,.15],'#5a5374',g,8);cyl(.3,.4,.7,[0,1,.65],'#6c648a',g,8);}
{const g=mk('table');floor(woodC,g,9);wall(woodC,g,14,7,[0,3.2,3.5],4,2);box([2.2,1,.09],[0,1,.7],'#8a5a30',g);for(const x of[-1,1])for(const y of[.6,1.4])box([.11,.11,.66],[x,y,.33],'#6e4524',g);box([1.3,.05,1],[0,3.15,1.9],'#8fd0ff',g);box([1.4,.06,.09],[0,3.12,1.9],'#ffffff',g);box([.09,.06,1.05],[0,3.12,1.9],'#ffffff',g);torch([-1.8,3,1.8],g);torch([1.8,3,1.8],g);
 box([.5,.34,.4],[.75,1.05,.95],'#c9783a',g);box([.52,.36,.09],[.75,1.05,1.17],'#8a4b22',g);}
const items=[[-.72,.75,'l'],[-.52,.95,'l'],[-.32,.75,'l'],[-.1,.85,'g'],[.1,.72,'g'],[.36,.8,'b']].map(([x,y,k])=>{if(k=='l'){const l=lolli(sets.table,[x,y,.9],.9);return l;}if(k=='g'){const g=group([x,y,.81],sets.table);ico(.085,[0,0,0],'#e8a13a',g,1);for(const s of[-1,1])mesh(new THREE.ConeGeometry(.05,.09,6),'#ffd98a',[s*.11,0,0],g).rotation.z=s*Math.PI/2;return g;}const b=biscuit(sets.table,[x,y,.9],1.1);b.rotation.x=Math.PI/2.6;return b;});
const bigRing=ring(sets.altar,[0,1,1.25],1);
const mon=createCreature(E,{at:[0,3.6,0],scale:2.1,color:'#7c4fd6',belly:'#c3aaf2',muzzle:'#d6c4f8',eyes:{count:2,size:1.15,iris:'#ffcf3a',pupil:'slit',glow:.8},mouth:{teeth:'fangs'},horns:{count:2,length:.45},ears:'pointy',spikes:true,fur:false,shadows:false});
const monRoot=SET.children[SET.children.length-1];
// ---------- particles
const sparks=Array.from({length:60},()=>({s:glow('#ffe27a',.1,[0,0,0]),a:rnd(0,6.28),r:rnd(.2,1),z:rnd(0,1),v:rnd(.4,1.4)}));
const crumbs=Array.from({length:44},()=>({m:ico(rnd(.025,.07),[0,0,0],'#e7a144'),a:rnd(0,6.28),v:rnd(1,3.6),u:rnd(1.5,4)}));
const shock=mesh(new THREE.TorusGeometry(1,.035,6,48),new THREE.MeshBasicMaterial({color:'#ffd76a',transparent:true}),[0,0,.08]);
const motes=Array.from({length:36},()=>({s:glow('#fff6c8',rnd(.03,.07),[0,0,0],SET,.8),x:rnd(-3,3),y:rnd(-1,4),z:rnd(.2,3),p:rnd(0,6)}));
// ---------- animation helpers (time in seconds)
const L=i=>TL.lines[i][0], Wd=(i,w,n=0)=>TL.words.filter(x=>x[4]==i&&x[2].toLowerCase().startsWith(w))[n][0];
const cl=x=>Math.max(0,Math.min(1,x)), sm=x=>{x=cl(x);return x*x*(3-2*x);}, lp=(a,b,k)=>a+(b-a)*k, l3=(a,b,k)=>a.map((v,i)=>lp(v,b[i],k));
const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function put(P,x,y,h=0,z=0){P.root.visible=true;P.sh.visible=z<1;P.root.position.set(x,y,z);P.root.rotation.set(0,0,h);P.sh.position.set(x,y,.03);P.sh.scale.setScalar(P.scale*.85);}
function idle(P,t,i=0){const b=Math.sin(t*2.6+i*1.7);P.hips.position.z=2*S+b*.006;P.hips.rotation.set(0,0,0);P.leg_L.rotation.set(0,0,0);P.leg_R.rotation.set(0,0,0);P.arm_L.rotation.set(0,-.05-b*.025,0);P.arm_R.rotation.set(0,.05+b*.025,0);P.neck.rotation.set(Math.sin(t*1.3+i)*.035,0,Math.sin(t*.9+i*2)*.09);P.root.scale.setScalar(P.scale);}
function walk(P,t,a=.6,sp=9){const s=Math.sin(t*sp)*a;P.leg_L.rotation.x=s;P.leg_R.rotation.x=-s;P.arm_L.rotation.x=-s*.8;P.arm_R.rotation.x=s*.8;P.hips.position.z=2*S+Math.abs(Math.cos(t*sp))*.035;}
function bow(P,k){P.hips.rotation.x=.75*k;P.leg_L.rotation.x=-.75*k;P.leg_R.rotation.x=-.75*k;P.neck.rotation.x=.25*k;}
function kneel(P,k){P.hips.position.z=lp(2*S,.27,k);P.leg_L.rotation.x=-1.45*k;P.leg_R.rotation.x=1.5*k;P.hips.rotation.x=.18*k;P.neck.rotation.x=.3*k;}
function talk(P,t){P.neck.rotation.x+=Math.sin(t*11)*.05;P.arm_L.rotation.x+=-.5+Math.sin(t*5)*.25;}
function face(P,e,t,i=0){AV.setExpr(P,(e!=EXPR.sleep&&(t+i*.7)%3.4<.11)?EXPR.sleep:e);}
function lick(P,t){P.arm_R.rotation.x=-2.0+Math.sin(t*5)*.14;P.arm_R.rotation.y=-.5;P.neck.rotation.x=.08+Math.sin(t*5)*.05;}
let shake=0,focus=3;
function cam(u,a,b){const k=sm(u);const p=l3(a.slice(0,3),b.slice(0,3),k),q=l3(a.slice(3),b.slice(3),k);camera.position.copy(V(p[0]+Math.sin(u*40)*shake,p[1],p[2]+Math.cos(u*53)*shake));camera.lookAt(V(...q));focus=camera.position.distanceTo(V(...q));}
function burst(t,t0,c,n=60,sc=1){const d=t-t0;sparks.forEach((q,i)=>{if(d<0||d>1.3||i>=n)return;q.s.visible=true;const r=(.2+q.v*d*1.6)*sc;q.s.position.set(c[0]+Math.cos(q.a)*r*q.r,c[1]+Math.sin(q.a)*r*.5,c[2]+(q.z-.4)*r*1.5-d*d*.6);q.s.scale.setScalar(.18*(1-d/1.3));});}
function crumb(t,t0,c){const d=t-t0;crumbs.forEach(q=>{if(d<0||d>1.6)return;q.m.visible=true;const z=c[2]+q.u*d-4.9*d*d;q.m.position.set(c[0]+Math.cos(q.a)*q.v*d,c[1]+Math.sin(q.a)*q.v*d*.6,Math.max(.04,z));q.m.rotation.set(d*q.v*4,d*q.u*3,0);});}
function wave(t,t0,c){const d=t-t0;if(d<0||d>.9)return;shock.visible=true;shock.position.set(c[0],c[1],.1);shock.scale.set(.2+d*5,.2+d*5,1);shock.material.opacity=1-d/.9;}
function sparkleAround(t,c,n=18,r=.6,col){sparks.slice(0,n).forEach((q,i)=>{q.s.visible=true;const a=q.a+t*q.v*1.4;q.s.position.set(c[0]+Math.cos(a)*r*q.r,c[1]+Math.sin(a)*r*q.r,c[2]+((q.z+t*.25*q.v)%1-.5)*r*2);q.s.scale.setScalar(.09+.04*Math.sin(t*9+i));});}
const skies={day:sky('#5fb4ff','#d8f0ff'),dusk:sky('#3c2f78','#ffb27a'),dark:sky('#0c0a1c','#3a2654'),warm:sky('#ff9e6a','#ffe8c2')};
function world(name,s,dim=1){for(const k in sets)sets[k].visible=k==name;ropes.visible=name=='forest';scene.background=skies[s];const dk=s=='dark';hemi.intensity=(dk?.95:1.55)*dim;sun.intensity=(dk?.7:1.7)*dim;scene.fog=new THREE.Fog(dk?'#1c1430':s=='warm'?'#ffdcb4':s=='dusk'?'#e6a98c':'#cfe9ff',9,32);}
// ---------- shots: [start, fn(t, u, d)]
const shots=[];const at=(t,f)=>shots.push([t,f]);
const P0=[0,1.2];
function hero(t,e=EXPR.smile){put(pitoy,0,1.2);idle(pitoy,t);candy.visible=true;lick(pitoy,t);face(pitoy,e,t);}
function trio(t,k,kn=false){const pos=[[-1.15,2.0],[0,2.55],[1.15,2.0]];sages.forEach((P,i)=>{const [x,y]=pos[i];put(P,x,y,(i-1)*-.25);idle(P,t,i);face(P,EXPR.smile,t,i);if(kn)kneel(P,k);});}
at(0,(t,u)=>{world('palace','day');hero(t);cam(u,[1.6,-4.2,2.3,0,1.2,.8],[0,-1.1,1.05,0,1.2,.75]);});
at(Wd(0,'umurnya'),(t,u)=>{world('palace','day');hero(t,EXPR.laugh);pitoy.hips.position.z+=Math.abs(Math.sin(t*7))*.05;cam(u,[-.7,-.5,.75,0,1.2,.85],[-.25,-.35,.9,0,1.2,.88]);});
at(Wd(0,'hobinya'),(t,u)=>{world('palace','day');hero(t,EXPR.mischief);pitoy.neck.rotation.x=.12+Math.sin(t*12)*.07;cam(u,[.45,.05,1.0,-.1,1.15,.9],[.25,.35,1.0,-.1,1.15,.92]);});
at(Wd(0,'dari'),(t,u)=>{world('palace',u<.5?'day':'dusk');hero(t,u<.5?EXPR.laugh:EXPR.sleep);const a=lp(-1.1,1.1,sm(u));cam(u,[Math.sin(a)*2.4,1.2-Math.cos(a)*2.4,1.1,0,1.2,.75],[Math.sin(a)*2.4,1.2-Math.cos(a)*2.4,1.3,0,1.2,.75]);});
at(L(1),(t,u,d)=>{world('palace','day');hero(t,EXPR.smile);const k=cl((t-L(1))/3.2);sages.forEach((P,i)=>{const x=[-1.3,0,1.3][i];put(P,x,lp(3.9,2.5,k),0);idle(P,t,i);if(k<1)walk(P,t+i*.2,.55,7);face(P,EXPR.smile,t,i);});cam(u,[0,-2.6,1.0,0,2.6,1.1],[0,-2.0,1.5,0,2.6,1.1]);});
at(Wd(1,'mereka'),(t,u)=>{world('palace','day');hero(t);trio(t,0);const i=Math.min(2,Math.floor(u*3)),x=[-1.15,0,1.15][i];cam((u*3)%1,[x-.25,.55,1.5,x,2.1,1.45],[x,.8,1.55,x,2.1,1.45]);});
at(Wd(1,'dan'),(t,u)=>{world('palace','day');hero(t,EXPR.smirk);trio(t,back((t-Wd(1,'berlutut'))/.55),true);const t0=Wd(1,'berlutut')+.3;wave(t,t0,[0,2.2,0]);burst(t,t0,[0,2,.2],40,1.4);shake=t>t0&&t<t0+.4?.03:0;cam(u,[2.6,-1.4,2.1,0,1.8,.6],[.9,-2.2,1.0,0,1.8,.75]);});
at(L(2),(t,u)=>{world('palace','day');hero(t,EXPR.smile);trio(t,1,true);talk(sages[1],t);sages[1].neck.rotation.x-=.45;sages[1].hips.rotation.x=.05;face(sages[1],EXPR.sad,t);cam(u,[.6,.95,1.45,0,2.55,.95],[.32,1.25,1.35,0,2.55,1.0]);});
at(L(3),(t,u)=>{world('palace','day');hero(t,t<Wd(3,'lolipop')?EXPR.smile:EXPR.laugh);trio(t,1,true);talk(pitoy,t);lick(pitoy,t);const z=back(u*3);candy.scale.setScalar(.95+.25*z*(1-u));cam(u,[.05,-.2,1.1,-.08,1.2,.93],[-.2,-.08,1.12,-.08,1.2,.95]);});
at(L(4),(t,u)=>{world('palace','dusk',1.05);hero(t,EXPR.smirk);pitoy.arm_L.rotation.set(-.2,-.8*sm(u*3),0);trio(t,1,true);sparkleAround(t,[0,1.2,.8],26,.75);cam(u,[0,-1.3,.35,0,1.2,.9],[0,-.9,.45,0,1.2,.98]);});
at(Wd(4,'namanya'),(t,u)=>{world('palace','dusk');hero(t,EXPR.mischief);trio(t,1,true);burst(t,Wd(4,'pitoy'),[0,1.0,1.0],60);const k=back((t-Wd(4,'pitoy'))/.4);pitoy.root.scale.setScalar(.82*(1+.08*k*(1-u)));cam(u,[.1,-1.6,1.2,0,1.2,.85],[0,-.55,1.0,0,1.2,.9]);});
function altar(t,big=1){world('altar','dark');bigRing.visible=true;bigRing.position.z=1.5+Math.sin(t*2)*.07;bigRing.rotation.z=t*1.4;bigRing.scale.setScalar(big);bigRing.userData.gl.scale.setScalar(1.1+.2*Math.sin(t*6));sparkleAround(t,[0,1,1.4],16,.55);}
at(L(5),(t,u)=>{altar(t);const s=Wd(5,'dicuri');if(t>s){bigRing.position.z+=(t-s)*(t-s)*5;burst(t,s,[0,1,1.4],60);}cam(u,[1.3,-1.6,1.9,0,1,1.3],[.2,-.8,1.3,0,1,1.45]);});
at(Wd(5,'dan'),(t,u)=>{world('altar','dark');put(meiva,lp(-.3,3.2,sm(u)),-.15,Math.PI/2);idle(meiva,t);walk(meiva,t,.8,12);face(meiva,EXPR.scared,t);put(samsul,lp(-1.3,2.2,sm(u)),0,Math.PI/2);idle(samsul,t,1);walk(samsul,t,.8,12);samsul.arm_L.rotation.x=-1.5;face(samsul,EXPR.smirk,t);cam(u,[-.6,-3.0,1.2,-.2,0,.85],[1.4,-2.8,1.2,1.7,0,.85]);});
at(L(6),(t,u)=>{world('palace','dusk');hero(t,EXPR.surprised);const s=Wd(6,'berhenti');candy.visible=true;pitoy.arm_R.rotation.set(-1.7,-.35,0);pitoy.neck.rotation.x=-.05;trio(t,1,true);cam(u,[.55,-.55,1.05,0,1.2,.9],[.08,.25,1.02,0,1.2,.93]);});
at(Wd(6,'cincin'),(t,u)=>{altar(t,1.5);const a=u*3.6-1.8;cam(u,[Math.sin(a)*2.1,1-Math.cos(a)*2.1,1.8,0,1,1.45],[Math.sin(a)*2.1,1-Math.cos(a)*2.1,1.6,0,1,1.45]);});
at(Wd(6,'siapa'),(t,u)=>{altar(t,.8);const s=Wd(6,'membangunkan'),k=back((t-s+.2)/1.1);monRoot.visible=t>s-.2;monRoot.position.z=0;monRoot.scale.setScalar(Math.max(.01,k));mon.setExpr(t>Wd(6,'monster')?'angry':'mischief');mon.pose({lean:.15,look:-.1,armL:[-1.1*k,0,.5],armR:[-1.1*k,0,-.5],blink:0});shake=t>s?.035:0;burst(t,s,[0,2,.4],60,2.5);const m=sm((t-s+.55)/.55);cam(1,[0,0,0,0,0,0],l3(l3([.5,-1.3,1.7,0,1,1.45],[.25,-.8,1.6,0,1,1.45],u*2),l3([1.9,-1.5,1.0,0,2.6,1.35],[1.55,-.1,.8,0,3.3,2.0],sm((t-s)/(Wd(6,'dan')-s))),m));});
at(Wd(6,'dan'),(t,u)=>{world('palace','dusk',.85);hero(t,EXPR.sad);candy.visible=false;pitoy.arm_R.rotation.set(0,.05,0);pitoy.neck.rotation.x=.25;cam(u,[1.0,-.4,1.3,0,1.2,.85],[.35,.15,1.1,0,1.2,.9]);});
at(Wd(6,'cincin',2),(t,u)=>{world('field','warm');put(ibu,.3,1.6,-.15);idle(ibu,t);face(ibu,EXPR.smile,t);ibu.arm_L.rotation.x=-1.35;const r=items;bigRing.visible=false;const rg=ibuRing;rg.visible=true;rg.rotation.z=t*2;sparkleAround(t,[.55,1.2,1.2],14,.3);put(pitoy,-.6,1.3,.35);idle(pitoy,t);pitoy.root.scale.setScalar(.62);pitoy.neck.rotation.x=-.3;face(pitoy,EXPR.laugh,t);candy.visible=false;cam(u,[.7,-1.6,1.4,0,1.5,1],[-.2,-1.0,1.2,0,1.5,1.05]);});
at(Wd(6,'ibu',0),(t,u)=>{world('field','warm');const k=sm(u);put(ibu,0,lp(2,8.5,k),Math.PI);idle(ibu,t);walk(ibu,t,.4,5);put(pitoy,0,.8,Math.PI);idle(pitoy,t);pitoy.arm_R.rotation.x=-1.5*sm(u*2.5);candy.visible=false;face(pitoy,EXPR.sad,t);cam(u,[.9,-1.6,1.3,0,2.5,.8],[.3,-.9,1.5,0,4,.8]);});
function atTable(t,n){world('table','day',.9);items.forEach((m,i)=>{const s=n[i],d=t-s;m.visible=d>0;const k=back(d/.35);m.scale.setScalar(Math.max(.001,k)*(i==5?1.1:.9));});put(pitoy,.0,1.75);idle(pitoy,t);pitoy.sh.visible=false;pitoy.root.position.z=.18;face(pitoy,EXPR.smile,t);candy.visible=false;held.visible=false;pitoy.arm_L.rotation.x=-1.45+Math.sin(t*7)*.18;pitoy.arm_R.rotation.x=-1.45-Math.sin(t*7)*.18;}
const tb=()=>{const a=Wd(7,'tiga'),b=Wd(7,'dua'),c=Wd(7,'satu');return[a,a+.25,a+.5,b,b+.3,c];};
at(L(7),(t,u)=>{atTable(t,tb());cam(u,[1.7,-1.4,1.9,0,1,.95],[.6,-1.1,1.6,0,1,.95]);});
at(Wd(7,'tiga'),(t,u)=>{atTable(t,tb());cam(u,[-.8,-.5,1.45,-.45,.85,.9],[.2,-.5,1.45,.05,.85,.9]);});
at(Wd(7,'satu'),(t,u)=>{atTable(t,tb());sparkleAround(t,[.36,.8,.95],18,.32);cam(u,[.36,-.1,1.25,.36,.8,.9],[.36,.2,1.1,.36,.8,.9]);});
at(Wd(7,'lalu'),(t,u)=>{world('field','day');const k=cl((t-Wd(7,'lalu'))/1.9);put(pitoy,0,lp(0,3.4,k),Math.PI);idle(pitoy,t);walk(pitoy,t,.65,10);candy.visible=true;box1.visible=true;cam(u,[.4,-2.2,1.2,0,1.5,.7],[.2,-1.6,2.6,0,4,.6]);});
function tied(t,e){put(meiva,1.35,2.1);idle(meiva,t,2);meiva.arm_L.rotation.set(.35,0,0);meiva.arm_R.rotation.set(.35,0,0);meiva.neck.rotation.z=Math.sin(t*5)*.18;face(meiva,e,t);}
at(L(8),(t,u)=>{world('forest','day');const k=cl((t-L(8))/3);put(pitoy,.2,lp(-2.2,.2,k),Math.PI);idle(pitoy,t);if(k<1)walk(pitoy,t,.6,9);candy.visible=true;tied(t,EXPR.sad);cam(u,[1.2,-4.6,2.2,-.6,1.8,.7],[.4,-2.9,1.6,-1.2,1.9,.7]);});
at(Wd(8,'sampingnya'),(t,u)=>{world('forest','day');tied(t,EXPR.scared);cam(u,[-.2,-.6,1.0,1.35,2.1,.8],[1.0,.45,1.05,1.35,2.1,.9]);});
function amb(t){put(pitoy,.25,.7,-2.55);idle(pitoy,t);candy.visible=true;face(pitoy,EXPR.smile,t);}
at(L(9),(t,u)=>{world('forest','day');amb(t);tied(t,EXPR.scared);talk(meiva,t*1.4);meiva.root.position.x+=Math.sin(t*25)*.015;shake=.006;cam(u,[1.1,.55,1.15,1.35,2.1,.95],[1.25,1.0,1.1,1.35,2.1,1.0]);});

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
function villain(t,x=0,y=2.4){put(samsul,x,y);idle(samsul,t,3);face(samsul,EXPR.smirk,t);}
at(L(10),(t,u)=>{world('forest','dusk');amb(t);tied(t,EXPR.scared);const k=sm((t-L(10))/.9);villain(t,lp(-1.6,-.25,k),lp(4,2.0,k));if(k<1)walk(samsul,t,.45,6);talk(samsul,t*.6);samsul.arm_R.rotation.x=-1.1+Math.sin(t*3)*.12;samsul.arm_R.rotation.y=-.25;cam(u,[.95,.4,1.05,-.3,2.15,1.2],[.45,.85,1.25,-.25,2.05,1.32]);});
at(Wd(10,'serahkan'),(t,u)=>{world('forest','dusk');amb(t);tied(t,EXPR.sad);villain(t,-.25,2);samsul.arm_L.rotation.x=-1.5;talk(samsul,t*.5);face(samsul,t>Wd(10,'menangis')?EXPR.laugh:EXPR.mischief,t);cam(u,[.15,.35,1.55,-.25,2,1.4],[-.55,.95,1.45,-.25,2,1.45]);});
at(L(11),(t,u)=>{world('forest','dusk');amb(t);tied(t,EXPR.scared);villain(t,-.25,2.1);gang(t,Wd(11,'bersama'));shake=t>Wd(11,'bersama')&&t<Wd(11,'bersama')+1?.015:0;cam(u,[-.4,-1.8,1.2,-.2,2,1.0],[.3,-4.2,3.1,0,1.3,.5]);});
at(Wd(11,'pitoy'),(t,u)=>{world('forest','dusk');amb(t);pitoy.root.rotation.z=0;face(pitoy,EXPR.smirk,t);pitoy.arm_R.rotation.x=-2;gang(t,0);villain(t,-.25,2.1);cam(u,[.4,-.7,.85,.25,.7,.85],[.25,-.2,.9,.25,.7,.9]);});
function show(t,k){tied(t,EXPR.surprised);amb(t);pitoy.root.rotation.z=0;candy.visible=false;held.visible=true;pitoy.arm_L.rotation.set(lp(0,-2.7,back(k)),.34*cl(k),0);face(pitoy,EXPR.mischief,t);}
at(Wd(11,'lalu'),(t,u)=>{world('forest','dusk');show(t,(t-Wd(11,'mengeluarkan'))/.45);gang(t,0);villain(t,-.25,2.1);held.getWorldPosition(tmp);const b=Wd(11,'biskuit');if(t>b){const g=SET.worldToLocal(tmp.clone());sparkleAround(t,[g.x,g.y,g.z],24,.35);}cam(u,[.0,-1.3,.6,.3,.7,1.05],[.3,-.55,1.3,.35,.7,1.15]);});
at(L(12),(t,u)=>{world('forest','dusk');show(t,1);talk(pitoy,t);pitoy.arm_L.rotation.x=-2.6;gang(t,0);villain(t,-.25,2.1);face(samsul,EXPR.surprised,t);cam(u,[-.45,-.75,1.0,.3,.7,1.0],[.15,-.55,1.0,.3,.7,1.05]);});
const END=TL.lines[12][1]+.05, HIT=END+1.15;
function fight(t){show(t,1);const d=t-END;pitoy.arm_L.rotation.x=d<.35?lp(-2.7,-3.3,sm(d/.35)):lp(-3.3,-1.2,sm((d-.35)/.15));held.visible=d<.45;gang(t,0,HIT);villain(t,...SAM);if(t>HIT+.3){lie(samsul,FALL[0],SAM[0],SAM[1],0,t-HIT-.3);face(samsul,EXPR.surprised,t);}else face(samsul,EXPR.surprised,t);
 const fl=cl((d-.45)/.7);if(d>.45&&t<HIT){flying.visible=true;flying.position.set(lp(.45,0,fl),lp(.6,1.5,fl),lp(1.2,.15,fl)+Math.sin(fl*Math.PI)*1.2);flying.rotation.set(t*14,t*9,0);}
 wave(t,HIT,[0,1.5,0]);crumb(t,HIT,[0,1.5,.15]);burst(t,HIT,[0,1.5,.4],60,3);shake=t>HIT&&t<HIT+.55?.07:0;}
at(END,(t,u)=>{world('forest','dusk');fight(t);cam(u,[1.5,-1.9,1.5,0,1.1,.8],[.9,-2.6,1.8,0,1.4,.6]);});
at(HIT,(t,u)=>{world('forest','dusk');fight(t);cam(u,[0,-4.2,3.9,0,1.5,.2],[-.7,-4.8,4.8,0,1.6,0]);});
at(HIT+1.7,(t,u)=>{world('forest','warm');fight(t);put(pitoy,.25,.7,0);idle(pitoy,t);candy.visible=true;lick(pitoy,t);face(pitoy,EXPR.laugh,t);cam(u,[.25,-1.1,.9,.25,.7,.85],[.25,-.2,.98,.25,.7,.9]);});

// ===== upgrade
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;
sun.target.position.set(0,.5,-1.8);scene.add(sun.target);sun.position.set(-4,7,3);
const rim=new THREE.DirectionalLight('#9fc4ff',1.3);rim.position.set(3,4,-8);scene.add(rim);
const pal=sets.palace;
// arched door with gold frame, studs, steps
const arch=mesh(new THREE.TorusGeometry(.93,.09,8,32,Math.PI).rotateX(Math.PI/2),'#e8bd55',[0,5.3,2.6],pal);
for(const x of[-.93,.93])box([.18,.16,2.6],[x,5.3,1.3],'#e8bd55',pal);box([.05,.1,3.4],[0,5.32,1.7],'#3f2412',pal);
for(const x of[-.55,-.2,.2,.55])for(let z=.4;z<2.6;z+=.45)ico(.045,[x,5.32,z],'#f2c14e',pal);
for(let i=0;i<3;i++)box([3.4-i*.4,.5,.12],[0,4.5+i*.28,.06+i*.11],'#d8cdb6',pal);
// windows and light shafts
for(const x of[-3.1,3.1,-1.9,1.9]){const w=Math.abs(x)<2;if(!w)continue;box([.62,.06,1.3],[x,5.53,3.2],new THREE.MeshBasicMaterial({color:'#fff3c4'}),pal);mesh(new THREE.TorusGeometry(.31,.05,6,20,Math.PI).rotateX(Math.PI/2),'#e8bd55',[x,5.5,3.85],pal);box([.04,.08,1.3],[x,5.49,3.2],'#e8bd55',pal);box([.66,.08,.05],[x,5.49,3.2],'#e8bd55',pal);
 const sh=mesh(new THREE.PlaneGeometry(.7,4.6).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:2}),[x*.72,4.2,1.7],pal);sh.rotation.y=x>0?-.42:.42;}
for(const x of[-2.15,2.15])for(const y of[1.6,3.7]){cyl(.06,.1,1.0,[x,y,.5],'#c99a3a',pal);cyl(.17,.06,.14,[x,y,1.05],'#e8bd55',pal);torch([x,y,1.3],pal);}
const petals=Array.from({length:70},()=>({m:mesh(new THREE.CircleGeometry(.035,6),new THREE.MeshLambertMaterial({color:['#ffb3c7','#ffd6e0','#ff8fab'][Math.floor(rnd(0,3))],side:2}),[0,0,0],pal),x:rnd(-3,3),y:rnd(-1,4.5),z:rnd(0,3.4),p:rnd(0,6),v:rnd(.25,.5)}));
fx.push(t=>petals.forEach(q=>{q.m.position.set(q.x+Math.sin(t*1.4+q.p)*.25,q.y,((q.z-t*q.v)%3.4+3.4)%3.4);q.m.rotation.set(t*2+q.p,t*1.5,q.p);}));
// character details
const capeGeo=(w,h)=>{const g=new THREE.PlaneGeometry(w,h,6,8).rotateX(Math.PI/2);g.translate(0,0,-h/2);return g;};
function cape(P,c,h,w,edge){const g=capeGeo(w,h);const m=mesh(g,new THREE.MeshLambertMaterial({color:c,side:2}),[0,.15,.48],P.hips);box([w+.02,.05,.06],[0,.14,.48],edge,P.hips);const base=g.attributes.position.array.slice();
 fx.push(t=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const d=-base[i*3+2]/h;a.setY(i,base[i*3+1]+0);a.setZ(i,base[i*3+2]);a.setX(i,base[i*3]*(1+d*.3));a.setY(i,base[i*3+1]-0);m.position.y=.15;a.array[i*3+1]=base[i*3+1]+Math.sin(t*3.2+d*4+base[i*3]*7)*.035*d;a.array[i*3+2]=base[i*3+2];}g.rotateX(0);a.needsUpdate=true;g.computeVertexNormals();});m.rotation.x=-.12;(P.capes=P.capes||[]).push([m,h]);}
cape(pitoy,'#b5202c',.82,.54,'#f2c14e');
sages.forEach((P,i)=>{const col=['#3b6fd1','#2e9c78','#8a52c7'][i];cape(P,col,.9,.66,'#f2c14e');
 const bc=['#e8e8ee','#bfc3cc','#f4f1e8'][i];mesh(new THREE.ConeGeometry(.085,.24,9).rotateX(-Math.PI/2),bc,[0,-.175,-.135],P.neck);for(const x of[-.08,.08])ico(.038,[x*1.4,-.165,-.02],bc,P.neck);
 box([.15,.2,.05],[-.3,0,.51],'#f2c14e',P.hips);box([.15,.2,.05],[.3,0,.51],'#f2c14e',P.hips);});
for(const P of[pitoy,...sages])for(const l of[P.leg_L,P.leg_R]){box([.26,.33,.09],[0,-.035,-.46],P===pitoy?'#5a2f16':'#7a5a22',l);}
everyone.forEach(P=>P.root.traverse(o=>{if(o.isMesh&&!o.material.map?.isFaceSheet&&o!==P.face){o.castShadow=true;o.receiveShadow=true;}}));
Object.values(sets).forEach(g=>g.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}}));
everyone.forEach(P=>{P.sh.material.opacity=.22;});
const composer=new EffectComposer(renderer);composer.setSize(W,H);composer.addPass(new RenderPass(scene,camera));
const bokeh=new BokehPass(scene,camera,{focus:3,aperture:.0022,maxblur:.008});composer.addPass(bokeh);composer.addPass(new OutputPass());


// ===== forest upgrade
for(const g of[sets.forest]){
 const dummy=new THREE.Object3D();const tg=new THREE.ConeGeometry(.035,.2,4).rotateX(Math.PI/2);const gi=new THREE.InstancedMesh(tg,new THREE.MeshLambertMaterial({color:'#ffffff'}),900);
 for(let i=0;i<900;i++){const x=(i%2?1:-1)*rnd(.95,6),y=rnd(-4,9);dummy.position.set(x,y,.08);dummy.rotation.set(rnd(-.3,.3),rnd(-.3,.3),rnd(0,6));dummy.scale.setScalar(rnd(.6,1.5));dummy.updateMatrix();gi.setMatrixAt(i,dummy.matrix);gi.setColorAt(i,new THREE.Color(['#4f9a36','#76bd45','#92cf52','#3f8a32'][i%4]));}gi.receiveShadow=true;g.add(gi);
 for(let i=0;i<34;i++){const x=(i%2?1:-1)*rnd(3.0,5.8),y=rnd(-1,9);for(let k=0;k<3;k++){const m=ico(rnd(.2,.4),[x+rnd(-.35,.35),y+rnd(-.2,.2),rnd(.15,.35)],['#3f8f3a','#55a645','#6cbb50'][k],g,1);m.castShadow=true;}}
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

// ===== climax upgrade
const trail=Array.from({length:16},()=>glow('#ffc247',.3,[0,0,0]));
const dust=Array.from({length:40},()=>{const m=ico(.16,[0,0,0],new THREE.MeshLambertMaterial({color:'#e8d2a8',transparent:true,depthWrite:false}),SET,1);return{m,a:rnd(0,6.28),v:rnd(1,3),z:rnd(.3,1.4),s:rnd(.6,1.5)};});
const stars=Array.from({length:27},()=>mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshBasicMaterial({color:'#ffe14d'}),[0,0,0]));
const shock2=mesh(new THREE.TorusGeometry(1,.02,6,64),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true}),[0,0,.3]);
const flash=glow('#fff3c0',6,[0,1.5,.6],SET,0);
const rays=Array.from({length:18},(_,i)=>{const m=mesh(new THREE.ConeGeometry(.035,1.6,4),new THREE.MeshBasicMaterial({color:'#fff0b0',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),[0,1.5,.4]);m.userData.d=new THREE.Vector3(Math.cos(i/18*6.283),0,Math.sin(i/18*6.283));return m;});
const bpos=fl=>[lp(.45,0,fl),lp(.6,1.5,fl),lp(1.2,.15,fl)+Math.sin(fl*Math.PI)*1.2];
const hv=new THREE.Vector3();
function climax(t){sages.forEach(P=>(P.capes||[]).forEach(([m,h])=>m.scale.z=Math.min(1,Math.max(.3,(P.hips.position.z+.43)/h))));[...trail,...stars,shock2,flash,...rays,...dust.map(d=>d.m)].forEach(o=>o.visible=false);
 let fov=52;const d=t-END,h=t-HIT;
 if(t>END-.2&&t<HIT){ if(d<.45){const k=Math.sin(cl((d+.2)/.65)*Math.PI);pitoy.hips.position.z-=.07*k;pitoy.hips.rotation.x=-.18*k;} fov=52-5*sm((t-END)/1.1);}
 if(d>.45&&t<HIT)trail.forEach((g,i)=>{const fl=cl((d-.45-i*.022)/.7);if(fl<=0)return;g.visible=true;g.position.set(...bpos(fl));g.scale.setScalar(.34*(1-i/16));g.material.opacity=.8*(1-i/16);});
 if(h>=0&&h<1.7){fov=52-9*Math.exp(-h*6)+2;
  if(h<.25){flash.visible=true;flash.material.opacity=1-h/.25;}
  if(h<.7){shock2.visible=true;shock2.position.set(0,1.5,.35);shock2.scale.setScalar(.2+h*7);shock2.material.opacity=1-h/.7;}
  if(h<.35)rays.forEach(m=>{m.visible=true;const u=m.userData.d,r=.4+h*7;m.position.set(u.x*r,1.5,.5+u.z*r);m.rotation.set(0,Math.atan2(u.x,u.z),0);m.rotation.set(Math.PI/2,0,0);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),u);m.material.opacity=1-h/.35;});
  dust.forEach(q=>{if(h>1.2)return;q.m.visible=true;const r=.2+q.v*(1-Math.exp(-h*3));q.m.position.set(Math.cos(q.a)*r,1.5+Math.sin(q.a)*r*.7,.16*q.s*(.5+h*1.1)+q.z*h*.6);q.m.scale.setScalar(q.s*(.5+h*1.1));q.m.material.opacity=.55*(1-h/1.2);});}
 if(h>.6){SET.updateMatrixWorld(true);[...army,samsul].forEach((P,i)=>{P.neck.getWorldPosition(hv);SET.worldToLocal(hv);for(let k=0;k<3;k++){const st=stars[i*3+k],a=t*5+k*2.09+i;st.visible=P.root.visible;st.position.set(hv.x+Math.cos(a)*.22,hv.y+Math.sin(a)*.22,hv.z+.28+Math.sin(a*2)*.04);st.rotation.set(a,a*1.7,0);}});}
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 renderer.toneMappingExposure=.98+(h>=0&&h<.3?.7*(1-h/.3):0);}
// ===== lip sync
const ENV=await (await fetch('env.json')).json();
const VIS=await (await fetch('vis.json')).json();
const WHO={p:pitoy,t:sages[1],m:meiva,s:samsul};
const talkers=new Map(Object.values(WHO).map(P=>{const c=cv(512,579,()=>{});const t=tex(c);t.anisotropy=8;return[P,{c,x:c.getContext('2d'),t,mus:P!==pitoy&&P!==meiva}];}));
function lips(t){talkers.forEach((q,P)=>{P.face.material.map=P.faceTex;});
 const li=TL.lines.find(l=>t>=l[0]-.05&&t<l[1]&&l[2]!='n');if(!li)return;const P=WHO[li[2]],q=talkers.get(P),x=q.x;
 const f=t*60,i=Math.floor(f),v=lp(ENV[i]||0,ENV[i+1]||0,f-i);
 const col=Math.round(P.faceTex.offset.x/.25),row=Math.round(1-P.faceTex.offset.y/.5),ex=row*4+col;
 x.clearRect(0,0,512,579);x.drawImage(P.faceTex.image,col*512,row*579,512,579,0,0,512,579);
 x.save();x.scale(512,512);const top=q.mus?.905:.79;x.clearRect(.25,top,.52,1.13-top);
 const sad=ex==3||ex==7,cy=.965;x.lineCap='round';x.lineJoin='round';
 if(v<.1){x.strokeStyle='#141414';x.lineWidth=.035;x.beginPath();x.moveTo(.38,cy);x.quadraticCurveTo(.5,cy+(sad?-.045:.06),.62,cy);x.stroke();}
 else{const vs=VIS[i]||[0,1],o=vs[0],w=.115*vs[1],h=.012+.125*o,my=q.mus?cy+.015:cy;
  if(o<.07){x.strokeStyle='#141414';x.lineWidth=.038;x.beginPath();x.moveTo(.5-w*.9,my);x.quadraticCurveTo(.5,my+.018,.5+w*.9,my);x.stroke();}else{
  const path=()=>{x.beginPath();x.moveTo(.5-w,my-h*.45);x.quadraticCurveTo(.5,my-h*.85,.5+w,my-h*.45);x.bezierCurveTo(.5+w*.9,my+h*1.15,.5-w*.9,my+h*1.15,.5-w,my-h*.45);x.closePath();};
  path();x.fillStyle='#4a1020';x.fill();x.save();path();x.clip();x.fillStyle='#ffffff';x.fillRect(.5-w,my-h*.9,2*w,h*.55);x.fillStyle='#ff6f86';x.beginPath();x.ellipse(.5,my+h*.8,w*.75,h*.5,0,0,7);x.fill();x.restore();path();x.strokeStyle='#141414';x.lineWidth=.022;x.stroke();}}
 x.restore();q.t.needsUpdate=true;P.face.material.map=q.t;
 P.neck.rotation.x+=-v*.07+Math.sin(t*4.3)*.03;P.neck.rotation.z+=Math.sin(t*2.7)*.05;P.arm_L.rotation.y-=.12*v;P.hips.position.z+=v*.006;}
const DUR=HIT+4.3;
const flying=biscuit(SET,[0,0,0],1.6);
const ibuRing=ring(sets.field,[.55,1.2,1.15],.55);
const box1=group();const tmp=new THREE.Vector3();
window.DUR=DUR;window.HIT=HIT;window.END=END;
window.frame=(t,q=.85)=>{let i=shots.length-1;while(i>0&&t<shots[i][0])i--;const t0=shots[i][0],t1=i+1<shots.length?shots[i+1][0]:DUR;
 everyone.forEach(P=>{P.root.visible=false;P.sh.visible=false;P.root.scale.setScalar(P.scale);});[...sparks.map(s=>s.s),...crumbs.map(c=>c.m),shock,flying,bigRing,ibuRing,monRoot].forEach(o=>o.visible=false);held.visible=false;shake=0;
 shots[i][1](t,cl((t-t0)/(t1-t0)),t1-t0);
 motes.forEach(m=>{m.s.position.set(m.x+Math.sin(t*.4+m.p)*.3,m.y,(m.z+t*.08)%3);m.s.visible=!sets.altar.visible;m.s.material.opacity=.6;});
 fx.forEach(f=>f(t));climax(t);lips(t);bokeh.uniforms.focus.value=focus;composer.render();return renderer.domElement.toDataURL('image/jpeg',q);};
window.ready=true;
