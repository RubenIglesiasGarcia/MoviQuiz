import {createSportsAvatar} from './character3d.js';
import * as THREE from 'three';
import {sampleBall,surfaces,presentationSample,visualDelay} from '../public/sports-physics.js';
const {Mesh,BoxGeometry,SphereGeometry,CylinderGeometry,MeshStandardMaterial,Group,Vector3}=THREE;
const mat=(color,roughness=.85)=>new MeshStandardMaterial({color,roughness});
function MeshBasicMaterialFix(i){return new THREE.MeshBasicMaterial({color:0xe9ff8a,transparent:true,opacity:.42-i*.055,depthWrite:false});}
const white=mat(0xf7f5df),dark=mat(0x263646),skin=mat(0xe8b58c),shoe=mat(0xf1f3eb),lime=mat(0xdfff38);
function box(w,h,d,m,x=0,y=0,z=0){const o=new Mesh(new BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=h>.04;o.receiveShadow=true;return o;}
function sphere(r,m,x=0,y=0,z=0){const o=new Mesh(new SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;return o;}
function limb(length,radius,m){const g=new Group(),o=new Mesh(new CylinderGeometry(radius,radius,length,10),m);o.position.y=-length/2;o.castShadow=true;g.add(o);return g;}
function capsule(r,len,m,x,y,z){const o=new Mesh(new THREE.CapsuleGeometry(r,len,4,10),m);o.position.set(x,y,z);o.castShadow=true;return o;}
function athlete(slot){
 const g=new Group(),model=createSportsAvatar(slot.owner?slot.avatar||{}:{look:'classic',shirt:slot.team?'red':'blue',hat:'none'}),rig=model.root;g.add(rig);
 rig.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const trim=mat(slot.team?0xffc7a6:0xb6e5ff);
 function racket(){const r=new Group();r.position.set(0,-.52,.04);r.rotation.x=.18;r.add(box(.07,.31,.07,dark,0,-.14,0));const ring=new Mesh(new THREE.TorusGeometry(.23,.031,8,32),trim);ring.scale.y=1.30;ring.position.y=-.51;r.add(ring);for(let i=-3;i<=3;i++){const len=Math.sqrt(Math.max(0,.21**2-(i*.06)**2));r.add(box(.008,2*len*1.25,.009,white,i*.06,-.51,0));r.add(box(2*len,.009,.009,white,0,-.51+i*.072,0));}return r;}
 const rackets=[racket(),racket()];model.arms[0].add(rackets[0]);model.arms[1].add(rackets[1]);rackets[0].visible=false;
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle=slot.team?'#ba443d':'#155c9d';ctx.fillRect(0,0,256,64);ctx.fillStyle='#fff';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText(slot.name.slice(0,16),128,42);const label=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));label.position.y=3.0;label.scale.set(2.4,.60,1);g.add(label);
 const marker=new Mesh(new THREE.RingGeometry(.48,.58,40),new THREE.MeshBasicMaterial({color:slot.team?0xff8176:0x77c8ff,transparent:true,opacity:.85,side:THREE.DoubleSide}));marker.rotation.x=-Math.PI/2;marker.position.y=.023;g.add(marker);return {g,rig,model,arms:model.arms,legs:model.legs,slot,marker,label,rackets,vx:0,vz:0,step:0,hand:1};
}
function crowd(scene){
 const geometry=new SphereGeometry(.20,8,6),people=new THREE.InstancedMesh(geometry,new MeshStandardMaterial({roughness:1}),400),dummy=new THREE.Object3D(),palette=[0xe5c87d,0x5ba0ac,0xe98274,0xc0e2d5,0x406581,0xd3ddd8];let i=0;
 for(const side of [-1,1])for(let row=0;row<5;row++)for(let j=0;j<40;j++){const v=Math.sin(i*18.13)*.11;dummy.position.set(side*(10+row*1.1),row*.5+.67+v,-13.6+j*.69);dummy.scale.set(1,1.35,1);dummy.updateMatrix();people.setMatrixAt(i,dummy.matrix);people.setColorAt(i,new THREE.Color(palette[(i*13+row)%palette.length]));i++;}
 scene.add(people);return people;
}
export function mountSports3D(canvas,m){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});const maxRatio=Math.min(1.4,window.devicePixelRatio||1);renderer.setPixelRatio(maxRatio);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9cd2df);scene.fog=new THREE.Fog(0x9cd2df,48,100);const camera=new THREE.PerspectiveCamera(42,1,.1,150);camera.position.set(0,14,-30);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xfff9dd,0x537a83,2.1));const sun=new THREE.DirectionalLight(0xfff1d0,2.5);sun.position.set(-12,23,11);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-19,right:19,top:21,bottom:-21,near:1,far:65});sun.shadow.bias=-.0004;scene.add(sun);
 const surface=surfaces[m.settings.surface]||surfaces.hard,w=m.settings.format==='doubles'?5.485:4.115;scene.add(box(100,.22,100,mat(0x437a66),0,-.17,0),box(16,.04,31,mat(surface.color),0,-.02,0));if(m.settings.surface==='grass'){const stripe=mat(0x578e5a);for(let z=-10;z<=10;z+=4)scene.add(box(15.95,.003,2,stripe,0,.002,z));}const outer=mat(0x285e63);for(const x of [-8.35,8.35])scene.add(box(.7,.04,31,outer,x,-.01,0));
 for(const x of [...new Set([-w,w,-4.115,4.115])])scene.add(box(.055,.014,23.77,white,x,.008,0));for(const z of [-11.885,11.885,-6.4,6.4])scene.add(box(w*2,.014,.055,white,0,.009,z));scene.add(box(.055,.015,12.8,white,0,.01,0));
 const netMat=new MeshStandardMaterial({color:0x263846,transparent:true,opacity:.58});scene.add(box(w*2+.9,.91,.025,netMat,0,.455,0),box(w*2+.9,.075,.05,white,0,.93,0));for(const x of [-w-.45,w+.45])scene.add(box(.11,1.12,.11,dark,x,.56,0));for(let i=0;i<38;i++)scene.add(box(.015,.87,.025,dark,-w-.4+i*(w*2+.8)/37,.44,0));
 const seats=[mat(0x345968),mat(0x406d79),mat(0x58959b)];for(const side of [-1,1])for(let i=0;i<5;i++){scene.add(box(3,.45,29,seats[i%3],side*(10+i*1.1),i*.5+.15,0));}
 for(const side of [-1,1]){scene.add(box(15,1.4,.28,dark,0,.7,side*16));for(let i=0;i<6;i++)scene.add(box(1.8,.72,.08,mat(i%2?0xa9d342:0x345c72),-5.8+i*2.3,.65,side*15.83));}
 crowd(scene);for(const side of [-1,1])for(const z of [-14,14]){scene.add(box(.16,7,.16,dark,side*9,3.5,z),box(1.7,.32,.55,white,side*9,7,z));}const people=Object.values(m.slots).map(athlete);people.forEach(p=>{p.g.position.set(p.slot.index===0?-1.5:1.5,0,p.slot.team?9.5:-9.5);scene.add(p.g);});
 const ball=sphere(.135,lime);scene.add(ball);const shadow=new Mesh(new THREE.CircleGeometry(.20,24),new THREE.MeshBasicMaterial({color:0x142d31,transparent:true,opacity:.26,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);const trail=Array.from({length:6},(_,i)=>{const p=sphere(.09-i*.009,new MeshBasicMaterialFix(i));p.castShadow=false;scene.add(p);return p;});const ring=new Mesh(new THREE.RingGeometry(.22,.29,32),new THREE.MeshBasicMaterial({color:0xd9f954,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;scene.add(ring);
 let lastTime=0,lastShadow=0,frameAverage=16.7,frames=0,lastQuality=0;const ballTrack={};
 return {render(match,now){const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;if(canvas.width!==Math.round(width*renderer.getPixelRatio())||canvas.height!==Math.round(height*renderer.getPixelRatio())){renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}const raw=lastTime?Math.max(1,now-lastTime):16.7,dt=Math.min(.08,raw/1000);lastTime=now;if(raw<150&&match.pausedAt==null){frameAverage=frameAverage*.96+raw*.04;frames++;if(frames>90&&now-lastQuality>2500){const ratio=renderer.getPixelRatio();const next=frameAverage>23?Math.max(.75,ratio-.15):frameAverage<18?Math.min(maxRatio,ratio+.08):ratio;if(Math.abs(next-ratio)>.03){renderer.setPixelRatio(next);renderer.setSize(width,height,false);}lastQuality=now;}}if(now-lastShadow>Math.max(32,frameAverage)){renderer.shadowMap.needsUpdate=true;lastShadow=now;}const b=match.ball,pos=presentationSample(ballTrack,b,now),displayNow=now-visualDelay;ball.visible=!!pos;shadow.visible=!!pos;ring.visible=!!pos&&!!b&&!b.fault&&b.kind!=='serve-ready';for(let i=0;i<trail.length;i++){const p=b&&displayNow-b.start>(i+1)*18?sampleBall(b,displayNow-(i+1)*18):null;trail[i].visible=!!p&&!['serve-ready','toss'].includes(b.kind);if(p)trail[i].position.set(p.x,p.y+.135,p.z);}if(pos){ball.position.set(pos.x,pos.y+.135,pos.z);shadow.position.set(pos.x,.016,pos.z);shadow.scale.setScalar(1+pos.y*.13);const end=b?.contact||b?.held||pos;ring.position.set(end.x,.025,end.z);const timing=Math.abs((b?.at??0)-displayNow);ring.material.color.setHex(timing<310?0xefff54:0xffffff);ring.scale.setScalar(timing<310?1.35+Math.sin(now*.025)*.20:1+Math.sin(now*.012)*.13);}
 for(const p of people){
 const s=p.slot,side=s.team?1:-1,active=b?.slot===s.id,l=match.last,hit=l?.player===s.id&&now-l.at<520,base=match.teams[s.team].length===1?0:s.index===0?-2.3:2.3;
 const end=b?.contact||b?.held||b?.path?.at(-1)?.b,tx=active&&end?end.x+(side===1?-.43:.43):base,tz=side*(active&&end?Math.abs(end.z):match.teams[s.team].length===2&&s.index===0?6.6:9.5);
 const dx=tx-p.g.position.x,dz=tz-p.g.position.z,k=1-Math.exp(-dt*12),targetVx=Math.max(-8,Math.min(8,dx*5)),targetVz=Math.max(-8,Math.min(8,dz*5));p.vx+=(targetVx-p.vx)*k;p.vz+=(targetVz-p.vz)*k;p.g.position.x+=p.vx*dt;p.g.position.z+=p.vz*dt;
 p.g.rotation.y=side===1?Math.PI:0;const speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/4);p.step+=dt*(5+speed*2);const wind=active&&b&&b.kind!=='serve-ready'?Math.max(0,1-Math.abs(b.at-now)/650):0;
 if(hit)p.hand=l.hand||1;const main=p.hand===-1?0:1,off=1-main,sign=main?1:-1;p.rackets[0].visible=main===0;p.rackets[1].visible=main===1;
 const f=hit?Math.max(0,Math.min(1,(now-l.at)/520)):1,follow=hit?Math.sin(Math.PI*(.18+.82*f)):0,back=hit&&l.stroke==='backhand'?-1:1,over=hit&&['serve','smash'].includes(l.kind);
 const smooth=(object,axis,target)=>{object.rotation[axis]+=(target-object.rotation[axis])*(1-Math.exp(-dt*19));};
 smooth(p.legs[0],'x',Math.sin(p.step)*run*.62);smooth(p.legs[1],'x',-Math.sin(p.step)*run*.62);
 smooth(p.arms[off],'x',-Math.sin(p.step)*run*.35);smooth(p.arms[main],'x',hit?(over?-2.5:-1.35)*follow:active?-.42-wind*.76:-.16);
 smooth(p.arms[main],'z',hit?sign*(.32-back*1.65*follow):sign*(.28+wind*.85));smooth(p.arms[off],'z',-sign*.22);
 smooth(p.rig,'y',hit?back*sign*follow*.95:wind*sign*-.50);smooth(p.rig,'z',-p.vx*.028);smooth(p.rig,'x',run*.09);
 p.rig.position.y+=(Math.abs(Math.sin(p.step))*run*.085-p.rig.position.y)*k;p.marker.material.opacity=active?.95:.3;p.marker.scale.setScalar(active?1.17:1);
 if(active&&b.kind==='toss')smooth(p.arms[off],'x',-1.6*wind-.65);
 if(match.phase==='point'&&match.last?.team===s.team){p.rig.position.y=.15*Math.abs(Math.sin((now-match.last.at)*.014));smooth(p.arms[0],'z',-1.8);smooth(p.arms[1],'z',1.8);}
 }
 camera.position.x+=(Math.max(-1.3,Math.min(1.3,(pos?.x||0)*.20))-camera.position.x)*dt*2;const zoom=match.phase==='point'? -28.5:-30;camera.position.z+=(zoom-camera.position.z)*dt*2;camera.lookAt(0,.25,0);renderer.render(scene,camera);
 },dispose(){people.forEach(p=>{p.model.head.userData.disposed=true;});const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});for(const g of geometries)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}renderer.dispose();}};
}
