// Deterministic ballistic segments in metres and seconds, shared by server and TV.
export const gravity=9.81, halfLength=11.885, singlesWidth=4.115, doublesWidth=5.485;
export const surfaces={hard:{label:'Pista dura',bounce:.76,grip:.84,color:0x387da1},clay:{label:'Tierra batida',bounce:.81,grip:.72,color:0xc46b45},grass:{label:'Hierba',bounce:.60,grip:.91,color:0x4c8a55}};
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function segment(a,b,seconds,g=gravity){return {a,b,seconds,g,vy:(b.y-a.y+g*seconds*seconds/2)/seconds};}
export function sampleSegment(s,t){t=clamp(t,0,s.seconds);const f=t/s.seconds,drag=s.drag||0,u=drag?(1-Math.exp(-drag*t))/(1-Math.exp(-drag*s.seconds)):f;return {x:s.a.x+(s.b.x-s.a.x)*u+(s.curve||0)*4*f*(1-f),y:Math.max(0,s.a.y+s.vy*t-s.g*t*t/2),z:s.a.z+(s.b.z-s.a.z)*u};}
export function segmentVelocity(s,t){t=clamp(t,0,s.seconds);const f=t/s.seconds,drag=s.drag||0,d=drag?drag*Math.exp(-drag*t)/(1-Math.exp(-drag*s.seconds)):1/s.seconds;return {x:(s.b.x-s.a.x)*d+(s.curve||0)*4*(1-2*f)/s.seconds,y:s.vy-s.g*t,z:(s.b.z-s.a.z)*d};}
export function sampleBall(ball,now){
 if(!ball?.path?.length)return ball?.held||null;let t=Math.max(0,(now-ball.start)/1000);
 for(const s of ball.path){if(t<=s.seconds)return sampleSegment(s,t);t-=s.seconds;}
 const s=ball.path[ball.path.length-1],end=s.b;const extra=Math.min(.55,Math.max(0,t));if(ball.fault)return {...end};if(ball.kind==='toss')return {x:end.x,y:Math.max(0,end.y+(s.vy-s.g*s.seconds)*extra-.5*s.g*extra*extra),z:end.z};const roll=(1-Math.exp(-extra*5))/5;return {x:end.x+(end.x-s.a.x)/s.seconds*roll,y:0,z:end.z+(end.z-s.a.z)/s.seconds*roll};
}
export function toss(x,z){return [segment({x,y:1.15,z},{x,y:1.60,z},1.06)];}
export function trajectory({from,to,x0,x1,kind='drive',power=.6,quality=.8,surface='hard',doubles=false,contact=null,spin=0,depth=.5}){
 const s=surfaces[surface]||surfaces.hard,w=doubles?doublesWidth:singlesWidth;
 const effect=kind==='topspin'?1.18:kind==='slice'?.76:1;
 const start=contact&&[contact.x,contact.y,contact.z].every(Number.isFinite)?{x:contact.x,y:Math.max(.15,contact.y),z:contact.z}:{x:x0*w,y:kind==='smash'?2.35:kind==='volley'?1.35:1.08,z:from*9.5};
 const bounce={x:x1*w,y:0,z:to*(kind==='serve'?5.6:kind==='volley'?5.4+depth*1.6:kind==='lob'?7.7+depth:6.5+depth*3.2)};
 const travel=kind==='serve'?1.35:kind==='lob'?1.78:kind==='slice'?1.60:kind==='smash'?1.16:kind==='volley'?1.30:1.49;
 const seconds=Math.max(.94,travel-power*.30-quality*.13);
 const first={...segment(start,bounce,seconds,gravity*effect),drag:.24,curve:clamp(spin,-1,1)*.52};
 let lo=0,hi=seconds;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(sampleSegment(first,mid).z*from>0)lo=mid;else hi=mid;}const crossing=(lo+hi)/2,net=sampleSegment(first,crossing);
 const netFault=net.y<.92;
 const out=Math.abs(bounce.x)>w||Math.abs(bounce.z)>halfLength;
 if(netFault){const end={...net,z:0};return {path:[segment(start,end,Math.max(.01,crossing),gravity*effect)],fault:'Red',duration:crossing};}
 if(out)return {path:[first],fault:'Fuera',duration:seconds};
 const impact=first.vy-first.g*seconds,up=Math.abs(impact)*s.bounce*(kind==='slice'?.76:1);
 const velocity=segmentVelocity(first,seconds),vx=velocity.x*s.grip,vz=velocity.z*s.grip;
 const secondBounce=2*up/gravity;
 const dt=Math.min(secondBounce*.60,clamp((9.5-Math.abs(bounce.z))/Math.max(3,Math.abs(vz)),.23,.56));
 const end={x:bounce.x+vx*dt,y:up*dt-gravity*dt*dt/2,z:bounce.z+vz*dt};
 const landing={x:bounce.x+vx*secondBounce,y:0,z:bounce.z+vz*secondBounce};
 return {path:[first,segment(bounce,end,dt),segment(end,landing,secondBounce-dt)],duration:seconds+dt,secondBounce:seconds+secondBounce,fault:null};
}

// Render a small buffered view of server-stamped flight segments. If a packet is
// late, decay only its spatial correction; never restart the flight clock.
export const visualDelay=65;
export function presentationSample(track,ball,now){
 if(!ball){if(track.ball&&track.hiddenAt==null)track.hiddenAt=now;if(track.ball&&now-track.hiddenAt<180)return sampleBall(track.ball,now-visualDelay);track.ball=null;return null;}
 track.hiddenAt=null;
 const t=now-visualDelay;
 if(track.ball?.id!==ball.id){
  if(track.ball&&ball.kind!=='serve-ready'&&t<ball.start)return sampleBall(track.ball,t);
  const old=track.ball&&ball.kind!=='serve-ready'?sampleBall(track.ball,t):null,newPos=sampleBall(ball,t);
  track.offset=old&&newPos?{x:clamp(old.x-newPos.x,-2.5,2.5),y:clamp(old.y-newPos.y,-1.2,1.2),z:clamp(old.z-newPos.z,-2.5,2.5)}:{x:0,y:0,z:0};
  track.changed=now;track.ball=ball;
 }else track.ball=ball;
 const p=sampleBall(ball,t);if(!p)return null;
 const f=Math.max(0,1-(now-track.changed)/105),k=f*f;
 return {x:p.x+track.offset.x*k,y:Math.max(0,p.y+track.offset.y*k),z:p.z+track.offset.z*k};
}
