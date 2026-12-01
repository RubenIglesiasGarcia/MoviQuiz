// Separate tennis progression, with idempotent results and bounded history.
export function emptyProfile(){return {xp:0,played:0,wins:0,hits:0,perfect:0,fastServes:0,bestRally:0,rating:1000,mattWins:0,history:[]};}
export function rank(p){return Math.floor(Math.sqrt(Math.max(0,p.xp||0)/100))+1;}
export function arenaUnlock(p,arena){return arena==='day'||arena==='night'&&rank(p)>=3||arena==='sunset'&&rank(p)>=5;}
export function recordResult(p,event){
 if(!event?.id||p.history.some(x=>x.id===event.id))return p;
 const safe=(n,max=10000)=>Math.max(0,Math.min(max,Math.floor(Number.isFinite(n)?n:0)));
 const hits=safe(event.hits),perfect=safe(event.perfect,hits),fast=safe(event.fastServes,hits),record=safe(event.record),won=event.won===true;
 const beatMatt=won&&event.beatMatt===true;const xp=20+(won?45:0)+(beatMatt?100:0)+Math.min(35,perfect*2)+Math.min(20,fast*4)+Math.min(15,record);
 const rating=Math.max(100,Math.min(3000,(p.rating??1000)+(event.competitive?(won?20:-16):0)));return {...p,rating,mattWins:(p.mattWins||0)+Number(beatMatt),xp:p.xp+xp,played:p.played+1,wins:p.wins+(won?1:0),hits:p.hits+hits,perfect:p.perfect+perfect,fastServes:p.fastServes+fast,bestRally:Math.max(p.bestRally,record),history:[{id:event.id,at:event.at,won,score:event.score,format:event.format,xp},...p.history].slice(0,128)};
}
