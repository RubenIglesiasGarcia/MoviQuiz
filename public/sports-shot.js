// Gesture-to-shot mapping. Directions are relative to the shared TV, not the avatar.
import {clamp} from './sports-physics.js';
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
export function classifySwing(gesture,ball){
 const power=clamp(finite(gesture.power,.5),0,1),loft=clamp(finite(gesture.vertical),-1,1),forward=clamp(finite(gesture.forward),-1,1),twist=clamp(finite(gesture.twist),-1,1),dir=clamp(finite(gesture.dir)+twist*.12,-1,1);
 let style='drive';
 if(ball?.kind==='serve-ready')style=loft>.30?'toss':'none';
 else if(ball?.kind==='toss')style='drive';
 else if(loft<-.50&&ball?.kind==='lob')style='smash';
 else if(loft>.50&&power<.64)style='lob';
 else if(loft>.30)style='topspin';
 else if(power<.43&&loft<.22&&forward<.35)style='drop';
 else if(loft<-.32)style='slice';
 else if(power<.36)style='volley';
 return {style,power,dir,loft,spin:clamp(twist*.65+dir*(style==='slice'?-.40:style==='topspin'?.40:.16),-1,1),depth:clamp(.24+power*.65+forward*.12,0,1)};
}
export function shotProfile(input,ball,quality,delta,kind){
 const power=clamp(finite(input.power,.5),0,1),dir=clamp(finite(input.dir),-1,1),loft=clamp(finite(input.loft),-1,1),spin=clamp(finite(input.spin,dir*(kind==='slice'?-.75:kind==='topspin'?.75:.18)),-1,1);
 const precision=clamp(quality,0,1),energy=clamp(power*(.57+.43*precision)+precision*.12,0,1);
 const depth=clamp(finite(input.depth,.35+power*.5),0,1);
 // Timing affects placement; poor, hard swings can miss outside the line.
 const drift=clamp(delta/310,-1,1)*(.06+.13*power)*(1-precision);
 let x=clamp(-dir*(.92+Math.max(0,.35-precision)*.95)+drift+ball.x1*.045,-1.16,1.16);
 // Service box is diagonal and uses the singles width even in doubles.
 if(kind==='serve'){const side=ball.x1<0?1:-1;const ratio=.48+(-dir*side)*.36;x=side*clamp(ratio,.10,.95);}
 const fastServe=kind==='serve'&&precision>=.88&&power>=.73;
 return {power:energy,x,spin,depth,loft,fastServe};
}
