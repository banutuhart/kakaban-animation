s=open('scene2.js').read()
lip=r"""
// ===== lip sync
const ENV=await (await fetch('env.json')).json();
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
 else{const w=.105+.032*Math.sin(t*13.7)+.03*v,h=.028+.105*v,my=q.mus?cy+.015:cy;
  const path=()=>{x.beginPath();x.moveTo(.5-w,my-h*.45);x.quadraticCurveTo(.5,my-h*.85,.5+w,my-h*.45);x.bezierCurveTo(.5+w*.9,my+h*1.15,.5-w*.9,my+h*1.15,.5-w,my-h*.45);x.closePath();};
  path();x.fillStyle='#4a1020';x.fill();x.save();path();x.clip();x.fillStyle='#ffffff';x.fillRect(.5-w,my-h*.9,2*w,h*.55);x.fillStyle='#ff6f86';x.beginPath();x.ellipse(.5,my+h*.8,w*.75,h*.5,0,0,7);x.fill();x.restore();path();x.strokeStyle='#141414';x.lineWidth=.022;x.stroke();}
 x.restore();q.t.needsUpdate=true;P.face.material.map=q.t;
 P.neck.rotation.x+=-v*.07+Math.sin(t*4.3)*.03;P.neck.rotation.z+=Math.sin(t*2.7)*.05;P.arm_L.rotation.y-=.12*v;P.hips.position.z+=v*.006;}
"""
s=s.replace("const DUR=HIT+4.3;",lip+"const DUR=HIT+4.3;")
s=s.replace("bokeh.uniforms.focus.value=focus;","lips(t);bokeh.uniforms.focus.value=focus;")
open('scene2.js','w').write(s)
