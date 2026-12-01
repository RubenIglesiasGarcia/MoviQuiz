import {clamp,trajectory,toss,sampleBall,surfaces,singlesWidth,doublesWidth} from './public/sports-physics.js';
export {clamp};
export const windowMs=310,graceMs=170;
export const levels=['Muy fácil','Fácil','Normal','Difícil','Experto'];
export function normalizeSettings(data={}){return {format:data.format==='doubles'?'doubles':'singles',surface:Object.hasOwn(surfaces,data.surface)?data.surface:'hard',difficulty:levels.includes(data.difficulty)?data.difficulty:'Normal'};}
export function defaultLineup(players,format='singles'){
 const n=format==='doubles'?2:1,teams=[Array(n).fill(null),Array(n).fill(null)];
 players.forEach((p,i)=>{if(i<n*2)teams[i%2][Math.floor(i/2)]=p.id;});return teams;
}
export function validLineup(players,settings,lineup){
 const n=settings.format==='doubles'?2:1,ids=players.map(p=>p.id);
 if(!Array.isArray(lineup)||lineup.length!==2||lineup.some(t=>!Array.isArray(t)||t.length!==n||t.some(x=>x!==null&&!ids.includes(x))))return false;
 return ids.every(id=>lineup.flat().includes(id)&&!(lineup[0].includes(id)&&lineup[1].includes(id)));
}
export function newMatch(players,goal=7,now=Date.now(),options={}){
 const settings=normalizeSettings({...options,format:options.format??(players.length>2?'doubles':'singles')});
 const lineup=options.lineup??defaultLineup(players,settings.format);
 if(!players.length||!validLineup(players,settings,lineup))throw Error('Todos los jugadores deben tener un personaje en un solo equipo.');
 const slots={},teams=lineup.map((team,t)=>team.map((owner,i)=>{const slot='slot-'+t+'-'+i,p=players.find(p=>p.id===owner);slots[slot]={id:slot,owner:owner||null,name:p?p.name||p.id:'CPU '+(t*2+i+1),avatar:p?.avatar||{},team:t,index:i};return slot;}));
 const m={teams,slots,settings,goal:[5,7,11].includes(goal)?goal:7,score:[0,0],phase:'play',rally:0,record:0,seq:0,serve:0,last:null,stats:[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}],bestRally:0};
 serve(m,now);return m;
}
function receiver(m,team,x){const t=m.teams[team];return t.length===1?t[0]:t[x<0?0:1];}
function flight(m,from,to,x0,x1,start,kind,power=.5,quality=.8,contact=null){
 const team=to>0?1:0,w=m.settings.format==='doubles'?doublesWidth:singlesWidth;
 const tr=kind==='serve'?{path:toss(x1*w,to*9.5),duration:1.5,fault:null}:trajectory({from,to,x0,x1,kind,power,quality,surface:m.settings.surface,doubles:m.settings.format==='doubles',contact});
 const end=tr.path[tr.path.length-1].b,slot=receiver(m,team,kind==='serve'?x1:end.x/w);
 const b={id:++m.seq,from,to,x0,x1:end.x/w,start,at:start+Math.round(tr.duration*1000),kind,team,slot,target:m.slots[slot].owner,path:tr.path,fault:tr.fault};
 if(!b.target&&!b.fault){const d=levels.indexOf(m.settings.difficulty),noise=((b.id*37+17)%101)/100,miss=[.36,.23,.13,.06,.025][d];b.cpuAt=b.at+Math.round((noise-.5)*[450,350,240,150,80][d]);b.cpuMiss=(((b.id*71+29)%103)/103)<miss;}
 m.ball=b;m.phase='play';
}
function serve(m,now){const side=m.serve?1:-1,total=m.score[0]+m.score[1],turn=Math.floor(total/4)%2,x=m.teams[m.serve].length===2?(turn?.55:-.55):(total%2?.55:-.55);m.rally=0;flight(m,side,side,x,x,now+1800,'serve');}
function point(m,team,reason,now){m.score[team]++;m.record=Math.max(m.record,m.rally);m.stats??=[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}];m.stats[team].winners++;if(['Red','Fuera','Falta de saque'].includes(reason))m.stats[1-team].faults++;m.last={team,reason,at:now,point:true};m.ball=null;m.phase=m.score[team]>=m.goal&&(m.score[team]-m.score[1-team]>=2||m.score[team]>=m.goal+5)?'finished':'point';m.next=now+1800;m.serve=Math.floor((m.score[0]+m.score[1])/2)%2;}
export function pauseMatch(m,now){if(!m||m.phase==='finished'||m.pausedAt!=null)return false;m.pausedAt=now;return true;}
export function resumeMatch(m,now){if(!m||m.pausedAt==null)return false;const dt=Math.max(0,now-m.pausedAt)+1200;if(m.ball){m.ball.start+=dt;m.ball.at+=dt;if(Number.isFinite(m.ball.cpuAt))m.ball.cpuAt+=dt;}if(Number.isFinite(m.next))m.next+=dt;if(m.last)m.last.at+=dt;delete m.pausedAt;return true;}
export function advance(m,now){if(m.pausedAt!=null)return false;
 if(m.phase==='point'&&now>=m.next){serve(m,now);return true;}
 if(m.phase!=='play')return false;
 const b=m.ball;
 if(b.fault&&now>=b.at){point(m,b.team,b.fault,now);return true;}
 if(!b.target&&!b.cpuMiss&&now>=b.cpuAt){const d=levels.indexOf(m.settings.difficulty),n=((b.id*53)%97)/96;return hit(m,b.slot,{ball:b.id,power:.38+d*.11,dir:(n-.5)*(1+d*.17),style:n>.85?'lob':n<.2?'slice':'topspin'},b.cpuAt,now).ok;}
 if(now>b.at+windowMs+graceMs){point(m,1-b.team,b.kind==='serve'?'Falta de saque':'Segundo bote',now);return true;}return false;
}
export function due(m){if(m.pausedAt!=null)return null;if(m.phase==='point')return m.next;if(m.phase!=='play')return null;const b=m.ball;return b.fault?b.at:!b.target&&!b.cpuMiss?b.cpuAt:b.at+windowMs+graceMs+1;}
function hit(m,slot,input,when,now){
 const b=m.ball,delta=when-b.at;if(Math.abs(delta)>windowMs)return {ok:false,reason:delta<0?'Demasiado pronto':'Demasiado tarde'};
 const power=clamp(Number.isFinite(input.power)?input.power:.5,0,1),dir=clamp(Number.isFinite(input.dir)?input.dir:0,-1,1),quality=1-Math.abs(delta)/windowMs;
 let kind=['topspin','slice','lob','volley','smash','drive'].includes(input.style)?input.style:power<.32?'lob':'drive';
 if(kind==='smash'&&b.kind!=='lob'&&b.kind!=='serve')kind='drive';
 const labels={topspin:'Liftado',slice:'Cortado',lob:'Globo',volley:'Volea',smash:'Remate',drive:'Derecha / revés'};
 m.rally++;m.record=Math.max(m.record,m.rally);
 m.stats??=[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}];if(quality>.78)m.stats[b.team].perfect++;m.last={team:b.team,player:slot,x:b.x1,quality,kind,reason:quality>.78?'¡Golpe perfecto! · '+labels[kind]:labels[kind],at:now};
 const x=clamp(dir*(quality<.23&&power>.77?1.19:.91)+b.x1*.12,-1.15,1.15);
 const contact=sampleBall(b,when);flight(m,b.to,-b.to,b.x1,x,now+70,kind,power,quality,contact);return {ok:true,reason:m.last.reason};
}
export function swing(m,id,input,now){const b=m.ball;if(m.pausedAt!=null||m.phase!=='play'||!b||b.fault||input?.ball!==b.id||!id||b.target!==id)return {ok:false,reason:'Espera tu turno'};return hit(m,b.slot,input,now-clamp(Number.isFinite(input.lag)?input.lag:0,0,graceMs),now);}
