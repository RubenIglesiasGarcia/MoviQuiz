// Authoritative court positioning and reachable contact candidates.
import {sampleBall,clamp,halfLength,tossWindowMs} from './sports-physics.js';
export const baselineZ=9.7,netPlayerZ=4.2;
export function volleyContact(path,duration,side){
 // A doubles net player may intercept before the bounce, if the ball is within reach.
 if(!path?.length)return null;const limit=Math.min(duration,path[0].seconds-.045);
 for(let t=.28;t<limit;t+=.015){
  const p=sampleBall({path,start:0},t*1000);
  if(p&&p.z*side>=3.0&&p.z*side<=5.4&&p.y>=.48&&p.y<=2.65&&Math.abs(p.x)<=5.75)return {seconds:t,contact:p};
 }
 return null;
}
export function shotOptions(ball,owner){if(!ball||!owner||ball.fault||ball.letServe)return [];const out=[];if(ball.intercept?.target===owner)out.push(ball.intercept);if(ball.target===owner)out.push(ball);return out;}
export const hitWindow=750;
export function contactWindow(ball,candidate=ball){return ball?.kind==='toss'?tossWindowMs:candidate?.window??hitWindow;}
// With +Z as the avatar's front, its anatomical right shoulder is local -X.
export function racketArmIndex(hand=1){return hand===-1?1:0;}
export function racketSideOffset(side,hand=1){return -side*.48*(hand===-1?-1:1);}
export function selectContact(ball,owner,when,window=Infinity){
 const choices=shotOptions(ball,owner);if(ball?.kind==='serve-ready')return choices[0]||null;
 return choices.filter(o=>Math.abs(o.at-when)<=Math.min(window,contactWindow(ball,o))&&(!Number.isFinite(ball.secondBounceAt)||when<ball.secondBounceAt)).sort((a,b)=>Math.abs(a.at-when)-Math.abs(b.at-when))[0]||null;
}
export function courtTarget(slot,match,ball,now){
 const side=slot.team?1:-1,doubles=match.teams[slot.team].length===2,front=doubles&&slot.index===0;
 const plan=ball?.intercept?.slot===slot.id&&now<=ball.intercept.at+(ball.intercept.window||180)?ball.intercept:ball?.slot===slot.id?ball:null;
 const last=match.last;
 if(last?.player===slot.id&&last.contact&&now-last.at<330)return {x:last.contact.x+racketSideOffset(side,slot.hand),z:last.contact.z-side*.22,active:true};
 if(plan?.contact||plan?.held){const p=plan.contact||plan.held;return {x:p.x+racketSideOffset(side,slot.hand),z:['serve-ready','toss'].includes(ball.kind)?side*Math.max(halfLength+.35,Math.abs(p.z)+.28):p.z-side*.20,active:true};}
 const bias=ball?.contact?clamp(ball.contact.x*.38,-1.7,1.7):0;
 return {x:front?bias-1.0:doubles?bias+1.1:bias,z:side*(front?netPlayerZ:baselineZ),active:false};
}
export function cpuAim(ball,match,level,n,slot=ball.slot){
 const from=ball.contact?.x??0,side=ball.to,opponents=match.teams[1-ball.team],last=match.last;
 const cover=last?.team===1-ball.team?(last.contact?.x??0):0;
 const open=opponents.length===2?(cover>0?-1:1):(cover>0?-1:1);
 const precision=[.35,.48,.60,.77,.91][level]??.6;
 const direction=level<2?(n-.5)*1.45:open*precision*(n>.18?1:-.55);
 const style=level>=3&&Math.abs(from)>2.6?'slice':n>.85?'lob':n<.2?'slice':'topspin';
 const personality=match.slots[slot]?.cpuStyle;return {power:clamp(.38+level*.11+(personality==='aggressive'?.12:personality==='defensive'?-.12:0),.2,1),dir:-direction,style:personality==='tactical'&&n<.30?'drop':personality==='defensive'&&n>.55?'lob':personality==='aggressive'&&n>.3?'drive':style,depth:personality==='aggressive'?.93:level>=2?.82:.48,spin:(n-.5)*precision};
}
