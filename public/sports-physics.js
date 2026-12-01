// Deterministic ballistic segments in metres and seconds, shared by server and TV.
export const gravity=9.81, halfLength=11.885, singlesWidth=4.115, doublesWidth=5.485;
export const surfaces={hard:{label:'Pista dura',bounce:.76,grip:.84,color:0x387da1},clay:{label:'Tierra batida',bounce:.81,grip:.72,color:0xc46b45},grass:{label:'Hierba',bounce:.60,grip:.91,color:0x4c8a55}};
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function segment(a,b,seconds,g=gravity){return {a,b,seconds,g,vy:(b.y-a.y+g*seconds*seconds/2)/seconds};}
export function sampleSegment(s,t){t=clamp(t,0,s.seconds);const f=t/s.seconds;return {x:s.a.x+(s.b.x-s.a.x)*f,y:Math.max(0,s.a.y+s.vy*t-s.g*t*t/2),z:s.a.z+(s.b.z-s.a.z)*f};}
export function sampleBall(ball,now){
 if(!ball?.path?.length)return ball?.held||null;let t=Math.max(0,(now-ball.start)/1000);
 for(const s of ball.path){if(t<=s.seconds)return sampleSegment(s,t);t-=s.seconds;}
 const s=ball.path[ball.path.length-1],end=s.b;const extra=Math.min(.55,Math.max(0,t));if(ball.fault)return {...end};const vy=s.vy-s.g*s.seconds;return {x:end.x+(end.x-s.a.x)/s.seconds*extra,y:Math.max(0,end.y+vy*extra-.5*s.g*extra*extra),z:end.z+(end.z-s.a.z)/s.seconds*extra};
}
export function toss(x,z){return [segment({x,y:1.15,z},{x,y:1.60,z},1.06)];}
export function trajectory({from,to,x0,x1,kind='drive',power=.6,quality=.8,surface='hard',doubles=false,contact=null}){
 const s=surfaces[surface]||surfaces.hard,w=doubles?doublesWidth:singlesWidth;
 const effect=kind==='topspin'?1.18:kind==='slice'?.76:1;
 const start=contact&&[contact.x,contact.y,contact.z].every(Number.isFinite)?{x:contact.x,y:Math.max(.15,contact.y),z:contact.z}:{x:x0*w,y:kind==='smash'?2.35:kind==='volley'?1.35:1.08,z:from*9.5};
 const bounce={x:x1*w,y:0,z:to*(kind==='serve'?5.6:kind==='volley'?5.8:kind==='lob'?8.1:7.6)};
 const travel=kind==='serve'?1.35:kind==='lob'?1.86:kind==='slice'?1.73:kind==='smash'?1.16:kind==='volley'?1.35:1.64;
 const seconds=Math.max(.94,travel-power*.30-quality*.13);
 const first=segment(start,bounce,seconds,gravity*effect);
 const net=sampleSegment(first,seconds*Math.abs(start.z)/(Math.abs(start.z)+Math.abs(bounce.z)));
 const netFault=net.y<.92;
 const out=Math.abs(bounce.x)>w||Math.abs(bounce.z)>halfLength;
 if(netFault){const f=Math.abs(start.z)/(Math.abs(start.z)+Math.abs(bounce.z)),end={...net,z:0};return {path:[segment(start,end,seconds*f,gravity*effect)],fault:'Red',duration:seconds*f};}
 if(out)return {path:[first],fault:'Fuera',duration:seconds};
 const impact=first.vy-first.g*seconds,up=Math.abs(impact)*s.bounce*(kind==='slice'?.76:1);
 const vx=(bounce.x-start.x)/seconds*s.grip,vz=(bounce.z-start.z)/seconds*s.grip;
 const dt=clamp((9.5-Math.abs(bounce.z))/Math.max(3,Math.abs(vz)),.26,.60);
 const end={x:clamp(bounce.x+vx*dt,-w-1,w+1),y:Math.max(.18,up*dt-gravity*dt*dt/2),z:bounce.z+vz*dt};
 return {path:[first,segment(bounce,end,dt)],duration:seconds+dt,fault:null};
}
