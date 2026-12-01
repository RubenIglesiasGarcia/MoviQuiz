// Shared, time-based court locomotion. Both the server and TV use the same positions.
import {clamp,sampleBall,halfLength} from './sports-physics.js';
import {racketSideOffset} from './sports-court.js';
export const profiles={balanced:{speed:8.6,reach:1.72},aggressive:{speed:8.1,reach:1.50},defensive:{speed:8.6,reach:1.65},tactical:{speed:7.9,reach:1.6},net:{speed:8.2,reach:1.7}};
export function home(slot,match){const side=slot.team?1:-1,d=match.teams[slot.team].length===2;return {x:d?(slot.index===0?-1.35:1.35):0,z:side*(d&&slot.index===0?4.2:9.5)};}
export function playerLimits(slot,m){const p=profiles[slot.cpuStyle]||profiles.balanced,level=['Muy fácil','Fácil','Normal','Difícil','Experto'].indexOf(m.settings.difficulty),difficulty=slot.owner?1:[.78,.88,1,1.04,1.09][level]||1,fatigue=Math.min(.09,Math.max(0,m.rally-12)*.004);return {speed:p.speed*difficulty*(1-fatigue),reach:p.reach};}
export function playerPosition(plan,now){if(!plan)return null;const t=Math.max(0,(now-plan.start)/1000),distance=Math.hypot(plan.to.x-plan.from.x,plan.to.z-plan.from.z);if(distance<.001)return {...plan.to};const travel=plan.speed*Math.max(0,t-.11*(1-Math.exp(-t/.11))),f=clamp(travel/distance,0,1);return {x:plan.from.x+(plan.to.x-plan.from.x)*f,z:plan.from.z+(plan.to.z-plan.from.z)*f};}
export function setPlans(m,b,start,reset=false){
 const old=m.plans||{},plans={};for(const slot of Object.values(m.slots)){const h=home(slot,m),from=reset?h:playerPosition(old[slot.id],start)||h,side=slot.team?1:-1,plan=b?.intercept?.slot===slot.id?b.intercept:b?.slot===slot.id?b:null,contact=plan?.contact||plan?.held;
 const serving=plan&&['serve-ready','toss'].includes(b.kind);const to=contact?{x:clamp(contact.x+racketSideOffset(side,slot.hand),-7.2,7.2),z:side*(serving?Math.max(halfLength+.35,Math.abs(contact.z)+.28):clamp(Math.abs(contact.z)-.20,1.2,13.3))}:{x:clamp(h.x+(b?.contact?.x||0)*.20,-4.5,4.5),z:h.z};
 const limits=playerLimits(slot,m);plans[slot.id]={from:reset&&serving?{...to}:from,to,start,speed:limits.speed,reach:limits.reach};
 }m.plans=plans;return plans;
}
export function assessReach(m,b,slot,when){if(!m.plans?.[slot]||['toss','serve-ready'].includes(b.kind))return {ok:true,stretch:0};const plan=m.plans[slot],p=playerPosition(plan,when),ball=sampleBall(b,when);if(!p||!ball)return {ok:false,stretch:1};const d=Math.hypot(p.x-ball.x,p.z-ball.z),height=Math.max(0,ball.y-2.85,.30-ball.y),reach=plan.reach;return {ok:d<=reach+.22&&height<.65,stretch:clamp((d-.65)/Math.max(.1,reach-.65),0,1),distance:d};}
