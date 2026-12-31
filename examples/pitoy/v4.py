s=open('scene3.js').read()
extra=r"""
// ===== climax upgrade
const trail=Array.from({length:16},()=>glow('#ffc247',.3,[0,0,0]));
const dust=Array.from({length:40},()=>{const m=ico(.16,[0,0,0],new THREE.MeshLambertMaterial({color:'#e8d2a8',transparent:true,depthWrite:false}),SET,1);return{m,a:rnd(0,6.28),v:rnd(1,3),z:rnd(.3,1.4),s:rnd(.6,1.5)};});
const stars=Array.from({length:27},()=>mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshBasicMaterial({color:'#ffe14d'}),[0,0,0]));
const shock2=mesh(new THREE.TorusGeometry(1,.02,6,64),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true}),[0,0,.3]);
const flash=glow('#fff3c0',6,[0,1.5,.6],SET,0);
const rays=Array.from({length:18},(_,i)=>{const m=mesh(new THREE.ConeGeometry(.035,1.6,4),new THREE.MeshBasicMaterial({color:'#fff0b0',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),[0,1.5,.4]);m.userData.d=new THREE.Vector3(Math.cos(i/18*6.283),0,Math.sin(i/18*6.283));return m;});
const bpos=fl=>[lp(.45,0,fl),lp(.6,1.5,fl),lp(1.2,.15,fl)+Math.sin(fl*Math.PI)*1.2];
const hv=new THREE.Vector3();
function climax(t){[...trail,...stars,shock2,flash,...rays,...dust.map(d=>d.m)].forEach(o=>o.visible=false);
 let fov=52;const d=t-END,h=t-HIT;
 if(t>END-.2&&t<HIT){ if(d<.45){const k=Math.sin(cl((d+.2)/.65)*Math.PI);pitoy.hips.position.z-=.07*k;pitoy.hips.rotation.x=-.18*k;} fov=52-5*sm((t-END)/1.1);}
 if(d>.45&&t<HIT)trail.forEach((g,i)=>{const fl=cl((d-.45-i*.022)/.7);if(fl<=0)return;g.visible=true;g.position.set(...bpos(fl));g.scale.setScalar(.34*(1-i/16));g.material.opacity=.8*(1-i/16);});
 if(h>=0&&h<1.7){fov=52-9*Math.exp(-h*6)+2;
  if(h<.25){flash.visible=true;flash.material.opacity=1-h/.25;}
  if(h<.7){shock2.visible=true;shock2.position.set(0,1.5,.35);shock2.scale.setScalar(.2+h*7);shock2.material.opacity=1-h/.7;}
  if(h<.35)rays.forEach(m=>{m.visible=true;const u=m.userData.d,r=.4+h*7;m.position.set(u.x*r,1.5,.5+u.z*r);m.rotation.set(0,Math.atan2(u.x,u.z),0);m.rotation.set(Math.PI/2,0,0);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),u);m.material.opacity=1-h/.35;});
  dust.forEach(q=>{if(h>1.2)return;q.m.visible=true;const r=.2+q.v*(1-Math.exp(-h*3));q.m.position.set(Math.cos(q.a)*r,1.5+Math.sin(q.a)*r*.7,.1+q.z*h*.6);q.m.scale.setScalar(q.s*(.5+h*1.1));q.m.material.opacity=.55*(1-h/1.2);});}
 if(h>.6){SET.updateMatrixWorld(true);[...army,samsul].forEach((P,i)=>{P.neck.getWorldPosition(hv);SET.worldToLocal(hv);for(let k=0;k<3;k++){const st=stars[i*3+k],a=t*5+k*2.09+i;st.visible=P.root.visible;st.position.set(hv.x+Math.cos(a)*.22,hv.y+Math.sin(a)*.22,hv.z+.28+Math.sin(a*2)*.04);st.rotation.set(a,a*1.7,0);}});}
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 renderer.toneMappingExposure=.98+(h>=0&&h<.3?.7*(1-h/.3):0);}
"""
s=s.replace("// ===== lip sync",extra+"// ===== lip sync")
s=s.replace("lips(t);bokeh","climax(t);lips(t);bokeh")
open('scene4.js','w').write(s)
open('index4.html','w').write(open('index.html').read().replace('scene.js','scene4.js'))
open('r4.py','w').write(open('r.py').read().replace('index.html','index4.html'))
open('clip4.py','w').write(open('clip.py').read().replace('index2.html','index4.html').replace('19.2+i/60','89.0+i/60').replace("'fr'","'fr4'").replace("fr/","fr4/"))
