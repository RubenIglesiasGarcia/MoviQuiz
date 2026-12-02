// Pure motion detector: one gesture per acceleration peak, with a quiet release.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function sensitivityThreshold(neutral,level='normal'){
 const floor=level==='high'?3:level==='low'?8:4.5;
 return clamp(Math.max(floor,(Number.isFinite(neutral)?neutral:0)*2.5+2.5),floor,24);
}
// W3C device orientation Z-X-Y: rotate phone-local vectors into the fixed court frame.
function deviceWorld(v,o){const r=Math.PI/180,a=o.alpha*r,b=o.beta*r,c=o.gamma*r,A=Math.cos(a),B=Math.sin(a),C=Math.cos(b),D=Math.sin(b),E=Math.cos(c),F=Math.sin(c);const x=E*v.x+F*v.z,y=v.y,z=-F*v.x+E*v.z;return {x:A*x-B*(C*y-D*z),y:B*x+A*(C*y-D*z),z:D*y+C*z};}
const validOrientation=o=>o&&[o.alpha,o.beta,o.gamma].every(Number.isFinite);
// Calibrate facing the TV, with the screen facing the player's body. The
// horizontal projection of the screen normal is independent of grip roll.
function courtFrame(baseline){
 if(!validOrientation(baseline))return null;
 const face=deviceWorld({x:0,y:0,z:1},baseline),n=Math.hypot(face.x,face.y);
 if(n>=.45)return {x:-face.y/n,y:face.x/n};
 const axis=deviceWorld({x:1,y:0,z:0},baseline),length=Math.hypot(axis.x,axis.y);
 return length>=.35?{x:axis.x/length,y:axis.y/length}:null;
}
export function naturalRacketFrame(sample,orientation,baseline){
 const frame=courtFrame(baseline);
 if(!validOrientation(orientation)||!frame||!sample.device)return sample;
 const {x,y}=frame,raw=deviceWorld(sample.device,orientation),w=deviceWorld(sample.angular||{x:0,y:0,z:0},orientation),shaft=deviceWorld({x:0,y:1,z:0},orientation);
 // Approximate the head above the grip: omega cross lever arm. Pure
 // pronation around an upright shaft does not move its tip sideways.
 const k=Math.PI/180*.12,tipX=(w.y*shaft.z-w.z*shaft.y)*k,tipY=(w.z*shaft.x-w.x*shaft.z)*k;
 // Some phones provide only accelerationIncludingGravity. Rotate that
 // measurement into world coordinates before removing vertical gravity.
 let v=raw,mag=sample.mag;
 if(sample.gravityOnly&&sample.gravityDevice){const g=deviceWorld(sample.gravityDevice,orientation);v={x:g.x,y:g.y,z:g.z-(g.z<0?-9.81:9.81)};mag=Math.hypot(v.x,v.y,v.z);}
 return {...sample,mag,horizontal:v.x*x+v.y*y,vertical:v.z,forward:v.y*x-v.x*y,up:null,twist:w.z,wristPitch:w.x*x+w.y*y,tipHorizontal:tipX*x+tipY*y,natural:true};
}
export function motionSample(e,previous=null,angle=0){
 const a=e.acceleration||{},g=e.accelerationIncludingGravity||{},r=e.rotationRate||{};
 const gravity=[g.x,g.y,g.z].every(Number.isFinite)?{x:g.x,y:g.y,z:g.z}:null;
 let x=a.x,y=a.y,z=a.z;const gravityOnly=![x,y,z].every(Number.isFinite);
 if(![x,y,z].every(Number.isFinite)){
  if(!gravity||!previous){const rotation=Math.hypot(...[r.alpha,r.beta,r.gamma].map(n=>Number.isFinite(n)?n:0));if(rotation>0)return {sample:{mag:0,rotation,horizontal:0,vertical:0,forward:0,twist:r.alpha||0,device:{x:0,y:0,z:0},angular:{x:r.beta||0,y:r.gamma||0,z:r.alpha||0},up:null,gravityOnly,gravityDevice:gravity},previous:gravity};return {sample:null,previous:gravity};}
  x=gravity.x-previous.x;y=gravity.y-previous.y;z=gravity.z-previous.z;
 }
 const radians=(Number.isFinite(angle)?angle:0)*Math.PI/180;
 const horizontal=x*Math.cos(radians)-y*Math.sin(radians);
 const rotation=Math.hypot(...[r.alpha,r.beta,r.gamma].map(n=>Number.isFinite(n)?n:0));const twist=Number.isFinite(r.alpha)?r.alpha:0;const wristPitch=(Number.isFinite(r.beta)?r.beta:0)*Math.cos(radians)+(Number.isFinite(r.gamma)?r.gamma:0)*Math.sin(radians);const vertical=x*Math.sin(radians)+y*Math.cos(radians);const gx=gravity&&Number.isFinite(a.x)?gravity.x-a.x:null,gy=gravity&&Number.isFinite(a.y)?gravity.y-a.y:null,gz=gravity&&Number.isFinite(a.z)?gravity.z-a.z:null;const norm=Math.hypot(gx??0,gy??0,gz??0);const up=norm>6&&norm<14?(x*gx+y*gy+z*gz)/norm:null;
 return {sample:{mag:Math.hypot(x,y,z),rotation,horizontal,vertical,forward:z,twist,wristPitch,device:{x,y,z},angular:{x:r.beta||0,y:r.gamma||0,z:r.alpha||0},gravityOnly,gravityDevice:gravity,up,gravityVertical:norm>6&&norm<14?(gx*Math.sin(radians)+gy*Math.cos(radians))/norm:null},previous:gravity};
}
function qualifies(s,threshold){return s.mag>=threshold||s.rotation>105&&s.mag>Math.max(1.7,threshold*.30)||s.rotation>185||s.mag>=threshold*.62&&(Math.abs(s.vertical||0)>s.mag*.50||s.rotation>55);}
export function gesture(detector,sample,threshold,now,neutral=0,hand=1){
 const {mag,rotation,horizontal}=sample;
 if(detector.latched){
  if(mag<threshold*.67&&rotation<115){detector.quietSince??=now;if(now-detector.quietSince>=45)detector.latched=false;}
  else detector.quietSince=null;
  return null;
 }
 if(!qualifies(sample,threshold))return null;
 detector.latched=true;detector.quietSince=null;
 if(now-(detector.last??-Infinity)<155)return null;
 detector.last=now;
 const direction=Number.isFinite(sample.swingDirection)?sample.swingDirection:Math.abs(horizontal||0)>.8?horizontal:sample.natural?clamp((sample.tipHorizontal||0)*12,-threshold,threshold):clamp((sample.twist||0)/55,-threshold,threshold);const vertical=Number.isFinite(sample.vertical)?sample.vertical:0;const physicalUp=Number.isFinite(sample.up)&&Number.isFinite(detector.upSign)?sample.up*detector.upSign:vertical;return {natural:sample.natural===true,power:clamp((mag-neutral)/19+rotation/1200,.10,1),dir:clamp(direction/Math.max(3,mag*.74),-1,1),stroke:direction*hand>0?'backhand':'forehand',vertical:clamp((sample.natural?vertical:vertical*.55+physicalUp*.45)/Math.max(4,mag),-1,1),forward:clamp((sample.forward||0)/Math.max(4,mag),-1,1),twist:clamp((sample.twist||0)/210,-1,1),wristPitch:clamp((sample.wristPitch||0)/230,-1,1)};
}

// Estimate the initial direction of the stroke, not the deceleration at
// the end. Use signed impulse in a short time window (never integrate
// position over a rally). A racket-tip velocity is only secondary evidence.
export function swingDirection(samples){
 let impulse=0,peak=0,tip=0,tipWeight=0,previous=null,initial=0;
 for(const {at,sample:s} of samples){
  const dt=clamp(previous===null?16:at-previous,5,32)/1000;previous=at;
  const a=Number.isFinite(s.horizontal)?s.horizontal:0;
  if(!initial&&Math.abs(a)>=1.2)initial=Math.sign(a);
  if(initial&&a*initial<0&&Math.abs(impulse)>=.075)break;
  impulse+=a*dt;if(Math.abs(a)>Math.abs(peak))peak=a;
  const w=Math.max(1,s.rotation||0);tip+=(s.tipHorizontal||0)*w;tipWeight+=w;
 }
 if(Math.abs(impulse)>=.075&&Math.abs(peak)>=1.2)return Math.sign(impulse)*Math.max(Math.abs(impulse)/.055,Math.abs(peak)*.72);
 return Math.abs(peak)>=1.8?peak:Math.abs(tipWeight?tip/tipWeight:0)>.12?clamp(tip/tipWeight*12,-12,12):0;
}
// Capture a short acceleration peak instead of using the first threshold crossing.
// The quiet latch remains independent of the sampling buffer.
export function peakGesture(detector,sample,threshold,now,neutral=0,hand=1){
 if(!detector.peak){
  if(detector.latched){delete detector.preSwing;gesture(detector,sample,threshold,now,neutral,hand);return null;}
  if(!qualifies(sample,threshold)){
   if(sample.natural&&sample.mag>=1.2){detector.preSwing=(detector.preSwing||[]).filter(s=>now-s.at<=75).slice(-8);detector.preSwing.push({at:now,sample});}
   else delete detector.preSwing;
   return null;
  }
  const history=sample.natural?(detector.preSwing||[]).filter(s=>now-s.at<=75):[];delete detector.preSwing;
  detector.peak={at:now,best:sample,x:0,y:0,z:0,twist:0,pitch:0,up:0,upWeight:0,weight:0,bestAt:now,rotation:sample.rotation||0,history};
 }
 const p=detector.peak,w=Math.max(1,sample.mag);if(sample.natural)p.history.push({at:now,sample});p.x+=sample.horizontal*w;p.y+=(sample.vertical||0)*w;p.z+=(sample.forward||0)*w;p.twist+=(sample.twist||0)*w;p.pitch+=(sample.wristPitch||0)*w;p.rotation=Math.max(p.rotation,sample.rotation||0);if(Number.isFinite(sample.up)){p.up+=sample.up*w;p.upWeight+=w;}p.weight+=w;if(sample.mag>p.best.mag){p.best=sample;p.bestAt=now;}
 if(now-p.at<(p.best.natural?52:36))return null;
 delete detector.peak;const strongest={...p.best,horizontal:p.x/p.weight,vertical:p.y/p.weight,forward:p.z/p.weight,twist:p.twist/p.weight,wristPitch:p.pitch/p.weight,rotation:p.rotation,up:p.upWeight?p.up/p.upWeight:null,...(p.best.natural?{swingDirection:swingDirection(p.history)}:{})};
 const result=gesture(detector,strongest,threshold,now,neutral,hand);
 return result?{...result,delay:Math.min(90,now-p.bestAt)}:null;
}

// Separate toss detector: a small intentional lift in any grip, only in serve-ready.
export function detectToss(detector,sample,threshold,now,neutral=0){
 const mag=sample.mag||0,rotation=sample.rotation||0;
 const limit=clamp(Math.max(2.2,neutral*2+1.4,threshold*.30),2.2,7);
 if(detector.latched){gesture(detector,sample,threshold,now,neutral);return null;}
 if(mag<limit&&!(rotation>100&&mag>Math.max(1.3,neutral*2)))return null;
 detector.latched=true;detector.quietSince=null;detector.last=now;delete detector.peak;
 return {power:clamp(mag/22,.12,.65),dir:0,style:'toss',stroke:'forehand',delay:0};
}
// Relative device orientation for cosmetic racket tracking, not hit validation.
export function racketAxes(current,baseline){const frame=courtFrame(baseline);if(!validOrientation(current)||!frame)return null;const {x,y}=frame,project=v=>{const w=deviceWorld(v,current);return [w.x*x+w.y*y,w.z,w.y*x-w.x*y];};return {axis:project({x:0,y:1,z:0}),face:project({x:0,y:0,z:1})};}
export function liveSwingPower(sample,neutral=0){return clamp(Math.max(0,(sample?.mag||0)-neutral)/19+(sample?.rotation||0)/1200,0,1);}
export function racketPose(current,baseline,angle=0,hand=1){
 if(!current||!baseline||![current.alpha,current.beta,current.gamma,baseline.alpha,baseline.beta,baseline.gamma].every(Number.isFinite))return null;
 const delta=(a,b)=>((a-b+540)%360)-180,rad=Math.PI/180;
 const x=delta(current.gamma,baseline.gamma),y=delta(current.beta,baseline.beta),a=angle*rad;
 return {...racketAxes(current,baseline),pitch:clamp((y*Math.cos(a)+x*Math.sin(a))*rad,-1.45,1.45),roll:clamp((x*Math.cos(a)-y*Math.sin(a))*rad,-1.45,1.45),yaw:clamp(delta(current.alpha,baseline.alpha)*rad,-1.55,1.55),hand:hand===-1?-1:1};
}

// Dedicated serve strike: after a separate toss, even a small wrist flick is valid.
// Do not consume a gesture before the contact interval is open.
export function detectServeStrike(detector,sample,threshold,now,neutral=0,hand=1){
 const limit=clamp(Math.max(1.7,neutral*1.6+1.15,threshold*.40),1.7,5.5);
 if(detector.latched){gesture(detector,sample,limit,now,neutral,hand);return null;}
 if((sample.mag||0)<limit&&(sample.rotation||0)<65)return null;
 const s={...sample,mag:Math.max(sample.mag||0,limit)};
 const hit=gesture(detector,s,limit,now,neutral,hand);
 return hit?{...hit,power:Math.max(.24,hit.power),delay:0}:null;
}

// Calm calibration must reflect actual sensor samples, not just elapsed time.
export function calibrationQuality(samples){const values=samples.filter(Number.isFinite).sort((a,b)=>a-b);const median=values[Math.floor(values.length/2)]||0,p90=values[Math.floor((values.length-1)*.9)]||0;return {ready:values.length>=8&&median<1.6&&p90<3.8,median,p90,count:values.length};}
