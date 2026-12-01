// Deterministic ballistic segments in metres and seconds, shared by server and TV.
export const gravity=9.81, halfLength=11.885, singlesWidth=4.115, doublesWidth=5.485;
export const serveZ=halfLength+.55;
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
// Arcade serve: slower gravity gives the player time to see the toss and swing.
export const tossPeakMs=1250,tossWindowMs=950,tossDurationMs=2450;
export function toss(x,z){return [segment({x,y:1.15,z},{x,y:1.60,z},tossDurationMs/1000,3.0)];}
// Speed up the simulation clock without changing net clearance or landing geometry.
export function tennisPace(difficulty){return ({'Muy fácil':1,'Fácil':1.06,'Normal':1.15,'Difícil':1.24,'Experto':1.32})[difficulty]||1.15;}
// Faster opposing-human rallies, without random errors or altered court boundaries.
export function competitivePace(match,power=.5,quality=.8,kind='drive'){const base=tennisPace(match.settings.difficulty),human=match.teams.every(team=>team.some(id=>match.slots[id]?.owner));if(!human||match.practice||match.settings.difficulty==='Muy fácil')return base;const ramp=Math.min(.24,Math.max(0,match.rally-2)*.027);const attack=kind==='lob'||kind==='drop'?0:Math.max(0,power-.55)*Math.max(0,quality-.50)*.46;return Math.min(1.78,base+.14+ramp+attack);}
export function paceTrajectory(t,pace=1){if(pace===1)return t;const result={...t,path:t.path.map(s=>({...s,seconds:s.seconds/pace,vy:s.vy*pace,g:s.g*pace*pace,drag:(s.drag||0)*pace}))};for(const k of ['duration','bounceAt','netAt','secondBounce'])if(Number.isFinite(t[k]))result[k]=t[k]/pace;return result;}
export function trajectory({from,to,x0,x1,kind='drive',power=.6,quality=.8,surface='hard',doubles=false,contact=null,spin=0,depth=.5,loft=0,fastServe=false,serveStyle=null}){
 const s=surfaces[surface]||surfaces.hard,w=doubles?doublesWidth:singlesWidth;
 const kick=kind==='serve'&&serveStyle==='kick',slice=kind==='slice'||kind==='serve'&&serveStyle==='slice',top=kind==='topspin'||kick;
 const effect=top?1.18:slice?.82:1;
 const start=contact&&[contact.x,contact.y,contact.z].every(Number.isFinite)?{x:contact.x,y:Math.max(.15,contact.y),z:contact.z}:{x:x0*w,y:kind==='smash'?2.35:kind==='volley'?1.35:1.08,z:from*9.5};
 const bounce={x:x1*(kind==='serve'?singlesWidth:w),y:0,z:to*(kind==='serve'?4.8+depth*.95:kind==='drop'?2.0+depth*1.4:kind==='volley'?5.4+depth*1.6:kind==='lob'?7.7+depth:5.7+depth*4.4)};
 const travel=kind==='serve'?(fastServe?.94:kick?1.63:slice?1.48:1.40):kind==='lob'?2.30+Math.max(0,loft)*.40:kind==='drop'?1.55:kind==='slice'?1.60:kind==='smash'?1.22:kind==='volley'?1.37:1.57;
 const distance=Math.hypot(bounce.x-start.x,bounce.z-start.z),scale=clamp(distance/16,.55,1.24);
 let seconds=Math.max(kind==='serve'?.65:.68,travel*scale-power*(kind==='lob'?.18:.40)-quality*.13+(!['serve','lob','drop'].includes(kind)?loft*.14:0));
 // At good timing, arcade assistance keeps fast strokes just above the net.
 if(quality>.45&&kind!=='serve'){const f=Math.abs(start.z)/Math.max(.1,Math.abs(start.z)+Math.abs(bounce.z)),minTime=Math.sqrt(Math.max(0,2*(1.12-start.y*(1-f))/(gravity*effect*Math.max(.01,f*(1-f)))));seconds=Math.max(seconds,minTime+.035);}
 if(kind==='serve'){const f=Math.abs(start.z)/Math.max(.1,Math.abs(start.z)+Math.abs(bounce.z));seconds=Math.max(seconds,Math.sqrt(Math.max(0,2*(1.38-start.y*(1-f))/(gravity*effect*Math.max(.01,f*(1-f)))))+.09);}
 const first={...segment(start,bounce,seconds,gravity*effect),drag:.24,curve:clamp(spin,-1,1)*(slice?1.05:top?.80:.60)};
 let lo=0,hi=seconds;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(sampleSegment(first,mid).z*from>0)lo=mid;else hi=mid;}const crossing=(lo+hi)/2,net=sampleSegment(first,crossing);
 const netFault=net.y<.92,netClip=!netFault&&net.y<1.035;
 const edge=kind==='serve'?singlesWidth:w,limit=kind==='serve'?6.4:halfLength,margin=.033;const wrongBox=kind==='serve'&&(bounce.x*start.x>margin||bounce.z*to<0);const out=wrongBox||Math.abs(bounce.x)>edge+margin||Math.abs(bounce.z)>limit+margin;const line=!out&&(Math.abs(Math.abs(bounce.x)-edge)<.10||Math.abs(Math.abs(bounce.z)-limit)<.10);
 if(netFault){const end={...net,z:0};return {path:[segment(start,end,Math.max(.01,crossing),gravity*effect)],fault:'Red',duration:crossing};}
 if(out)return {path:[first],fault:'Fuera',duration:seconds};
 let air=[first],airTime=seconds,lastAir=first;if(netClip){const end={...net,z:0},before=segment(start,end,Math.max(.01,crossing),gravity*effect);const after=segment(end,bounce,Math.max(.10,(seconds-crossing)*1.20),gravity*effect);air=[before,after];airTime=before.seconds+after.seconds;lastAir=after;}
 const impact=lastAir.vy-lastAir.g*lastAir.seconds,up=Math.max(.70,Math.abs(impact)*s.bounce*(kind==='drop'?.36:slice?.69:top?1.10:1));
 const velocity=segmentVelocity(lastAir,lastAir.seconds),vx=velocity.x*s.grip*(kind==='drop'?.43:1)+clamp(spin,-1,1)*(slice?1.5:top?.85:.45),vz=velocity.z*s.grip*(kind==='drop'?.43:slice?.86:top?1.08:1);
 const secondBounce=2*up/gravity;
 // Prefer a waist-height rising-ball contact; drop shots remain playable at lower height.
 const idealHeight=Math.min(1.05,up*up/(2*gravity)*.88),rising=(up-Math.sqrt(Math.max(0,up*up-2*gravity*idealHeight)))/gravity;
 const dt=Math.max(.035,Math.min(secondBounce*.60,clamp(Math.max(rising,(9.5-Math.abs(bounce.z))/Math.max(3,Math.abs(vz))),.23,.56)));
 const end={x:bounce.x+vx*dt,y:up*dt-gravity*dt*dt/2,z:bounce.z+vz*dt};
 const landing={x:bounce.x+vx*secondBounce,y:0,z:bounce.z+vz*secondBounce};
 return {path:[...air,segment(bounce,end,dt),segment(end,landing,secondBounce-dt)],duration:airTime+dt,bounceAt:airTime,bounce,netAt:netClip?crossing:null,secondBounce:airTime+secondBounce,line,fault:null};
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
