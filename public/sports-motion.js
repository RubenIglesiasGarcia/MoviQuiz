// Pure motion detector: one gesture per acceleration peak, with a quiet release.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function sensitivityThreshold(neutral,level='normal'){
 const floor=level==='high'?5:level==='low'?11:8;
 return clamp(Math.max(floor,(Number.isFinite(neutral)?neutral:0)*3+4),floor,24);
}
export function motionSample(e,previous=null,angle=0){
 const a=e.acceleration||{},g=e.accelerationIncludingGravity||{},r=e.rotationRate||{};
 const gravity=[g.x,g.y,g.z].every(Number.isFinite)?{x:g.x,y:g.y,z:g.z}:null;
 let x=a.x,y=a.y,z=a.z;
 if(![x,y,z].every(Number.isFinite)){
  if(!gravity||!previous)return {sample:null,previous:gravity};
  x=gravity.x-previous.x;y=gravity.y-previous.y;z=gravity.z-previous.z;
 }
 const radians=(Number.isFinite(angle)?angle:0)*Math.PI/180;
 const horizontal=x*Math.cos(radians)-y*Math.sin(radians);
 const rotation=Math.hypot(...[r.alpha,r.beta,r.gamma].map(n=>Number.isFinite(n)?n:0));const twist=Number.isFinite(r.alpha)?r.alpha:0;const vertical=x*Math.sin(radians)+y*Math.cos(radians);const gx=gravity&&Number.isFinite(a.x)?gravity.x-a.x:null,gy=gravity&&Number.isFinite(a.y)?gravity.y-a.y:null,gz=gravity&&Number.isFinite(a.z)?gravity.z-a.z:null;const norm=Math.hypot(gx??0,gy??0,gz??0);const up=norm>6&&norm<14?(x*gx+y*gy+z*gz)/norm:null;
 return {sample:{mag:Math.hypot(x,y,z),rotation,horizontal,vertical,forward:z,twist,up,gravityVertical:norm>6&&norm<14?(gx*Math.sin(radians)+gy*Math.cos(radians))/norm:null},previous:gravity};
}
function qualifies(s,threshold){return s.mag>=threshold||s.rotation>155&&s.mag>Math.max(3,threshold*.42)||s.mag>=threshold*.72&&(Math.abs(s.vertical||0)>s.mag*.55||s.rotation>75);}
export function gesture(detector,sample,threshold,now,neutral=0,hand=1){
 const {mag,rotation,horizontal}=sample;
 if(detector.latched){
  if(mag<threshold*.55&&rotation<95){detector.quietSince??=now;if(now-detector.quietSince>=85)detector.latched=false;}
  else detector.quietSince=null;
  return null;
 }
 if(!qualifies(sample,threshold))return null;
 detector.latched=true;detector.quietSince=null;
 if(now-(detector.last??-Infinity)<220)return null;
 detector.last=now;
 const vertical=Number.isFinite(sample.vertical)?sample.vertical:0;const physicalUp=Number.isFinite(sample.up)&&Number.isFinite(detector.upSign)?sample.up*detector.upSign:vertical;return {power:clamp((mag-neutral)/27+rotation/2200,.10,1),dir:clamp(horizontal/Math.max(4,mag*.74),-1,1),stroke:horizontal*hand<0?'backhand':'forehand',vertical:clamp((vertical*.55+physicalUp*.45)/Math.max(4,mag),-1,1),forward:clamp((sample.forward||0)/Math.max(4,mag),-1,1),twist:clamp((sample.twist||0)/300,-1,1)};
}

// Capture a short acceleration peak instead of using the first threshold crossing.
// The quiet latch remains independent of the sampling buffer.
export function peakGesture(detector,sample,threshold,now,neutral=0,hand=1){
 if(!detector.peak){
  if(detector.latched){gesture(detector,sample,threshold,now,neutral,hand);return null;}
  if(!qualifies(sample,threshold))return null;
  detector.peak={at:now,best:sample,x:0,y:0,z:0,twist:0,up:0,upWeight:0,weight:0};
 }
 const p=detector.peak,w=Math.max(1,sample.mag);p.x+=sample.horizontal*w;p.y+=(sample.vertical||0)*w;p.z+=(sample.forward||0)*w;p.twist+=(sample.twist||0)*w;if(Number.isFinite(sample.up)){p.up+=sample.up*w;p.upWeight+=w;}p.weight+=w;if(sample.mag>p.best.mag)p.best=sample;
 if(now-p.at<36)return null;
 delete detector.peak;const strongest={...p.best,horizontal:p.x/p.weight,vertical:p.y/p.weight,forward:p.z/p.weight,twist:p.twist/p.weight,up:p.upWeight?p.up/p.upWeight:null};
 const result=gesture(detector,strongest,threshold,now,neutral,hand);
 return result?{...result,delay:Math.min(90,now-p.at)}:null;
}
