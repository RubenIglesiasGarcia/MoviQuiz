// Gesture-to-shot mapping. Directions are relative to the shared TV, not the avatar.
import {clamp} from './sports-physics.js';
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
// Wide contact acceptance is separate from the smaller, skill-based sweet spot.
export function timingQuality(delta,serve=false,volley=false,pace=1){
 const factor=pace*(serve?1:1.10),sweet=(serve?125:volley?70:105)/factor,falloff=(serve?600:volley?220:440)/factor;
 return clamp(1-Math.pow(Math.max(0,Math.abs(delta)-sweet)/falloff,1.15),.14,1);
}
export function perfectTimingWindow(serve=false,volley=false,pace=1){const factor=pace*(serve?1:1.10),sweet=(serve?125:volley?70:105)/factor,falloff=(serve?600:volley?220:440)/factor;return sweet+falloff*Math.pow(.12,1/1.15);}
export function timingLabel(delta,quality){return quality>=.88?'Perfecto':quality>=.64?'Buen golpe':delta<0?'Temprano':'Tarde';}
export function classifySwing(gesture,ball){
 const power=clamp(finite(gesture.power,.5),0,1),loft=clamp(finite(gesture.vertical),-1,1),forward=clamp(finite(gesture.forward),-1,1),twist=clamp(finite(gesture.twist),-1,1),dir=clamp(finite(gesture.dir)+(gesture.natural?0:twist*.12),-1,1);
 let style='drive';
 if(ball?.kind==='serve-ready')style=loft>.30?'toss':'none';
 else if(ball?.kind==='toss')style='drive';
 else if((loft<-.43||finite(gesture.wristPitch)<-.65)&&ball?.kind==='lob'&&power>.48)style='smash';
 else if(loft>.50&&power<.64)style='lob';
 else if(loft<-.24||finite(gesture.wristPitch)<-.48&&(!gesture.natural||loft<-.09))style='slice';
 else if(loft>.26||finite(gesture.wristPitch)>.48&&(!gesture.natural||loft>.09)||!gesture.natural&&Math.abs(twist)>.72&&power>.48)style='topspin';
 else if(power<.40&&Math.abs(loft)<.22&&forward<.30)style='drop';
 else if(power<.46&&forward>.35)style='volley';
 return {style,power,dir,loft,spin:clamp(twist*.85+dir*(style==='slice'?-.46:style==='topspin'?.46:.12),-1,1),depth:clamp(.24+power*.65+forward*.12,0,1)};
}
export function shotProfile(input,ball,quality,delta,kind){
 const power=clamp(finite(input.power,.5),0,1),dir=clamp(finite(input.dir),-1,1),loft=clamp(finite(input.loft),-1,1),spin=clamp(finite(input.spin,dir*(kind==='slice'?-.75:kind==='topspin'?.75:.18)),-1,1);
 const precision=clamp(quality,0,1),competitive=!!ball.competitive&&kind!=='serve',energy=clamp(power*((competitive?.16:.30)+(competitive?.84:.70)*precision)+precision*.10,0,1);
 const depth=clamp(finite(input.depth,.35+power*.5)*(.65+.35*precision),0,1);
 // Timing affects placement; poor, hard swings can miss outside the line.
 const drift=clamp(delta/(competitive?180:330),-1,1)*(competitive?.23+.49*power:.13+.32*power)*(1-precision);
 let x=clamp(-dir*(.88+Math.max(0,(competitive?.78:.60)-precision)*(competitive?1.55:1.12)*power)+drift+ball.x1*.045,-1.16,1.16);
 // Service box is diagonal and uses the singles width even in doubles.
 if(kind==='serve'){const side=ball.x1<0?1:-1;const ratio=.48+(-dir*side)*.36+Math.sign(delta)*.23*(1-precision)*power;x=side*clamp(ratio,.08,.97);}
 const serveStyle=kind==='serve'?(loft>.32?'kick':Math.abs(spin)>.42?'slice':'flat'):null;
 const fastServe=kind==='serve'&&serveStyle==='flat'&&precision>=.88&&power>=.73;
 return {power:energy,x,spin:spin*(.50+.50*precision),depth,loft,fastServe,serveStyle};
}
