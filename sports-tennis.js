// Server-authoritative arcade tennis. Times are milliseconds, court coordinates [-1,1].
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const windowMs=310, graceMs=170;
export function newMatch(players,goal=7,now=Date.now()){
 if(![2,4].includes(players.length))throw Error('Se necesitan dos o cuatro jugadores.');
 const teams=[players.filter((_,i)=>i%2===0).map(p=>p.id),players.filter((_,i)=>i%2===1).map(p=>p.id)];
 const m={teams,goal:[5,7,11].includes(goal)?goal:7,score:[0,0],phase:'play',rally:0,record:0,seq:0,serve:0,last:null};
 serve(m,now);return m;
}
function receiver(m,team,x){const t=m.teams[team];return t.length===1?t[0]:t[x<0?0:1];}
function flight(m,from,to,x0,x1,start,duration,kind){const team=to>0?1:0;m.ball={id:++m.seq,from,to,x0,x1,start,at:start+duration,kind,team,target:receiver(m,team,x1)};m.phase='play';}
function serve(m,now){const side=m.serve?1:-1;const total=m.score[0]+m.score[1],turn=Math.floor(total/4)%2;const x=m.teams[m.serve].length===2?(turn?.55:-.55):(total%2?.55:-.55);m.rally=0;flight(m,side,side,x,x,now+1800,1500,'serve');}
function point(m,team,reason,now){m.score[team]++;m.record=Math.max(m.record,m.rally);m.last={team,reason,at:now};m.ball=null;m.phase=m.score[team]>=m.goal&& (m.score[team]-m.score[1-team]>=2||m.score[team]>=m.goal+5)?'finished':'point';m.next=now+1800;m.serve=Math.floor((m.score[0]+m.score[1])/2)%2;}
export function advance(m,now){if(m.phase==='point'&&now>=m.next){serve(m,now);return true;}if(m.phase==='play'&&now>m.ball.at+windowMs+graceMs){point(m,1-m.ball.team,m.ball.kind==='serve'?'Falta de saque':'No llegó a la pelota',now);return true;}return false;}
export function due(m){return m.phase==='point'?m.next:m.phase==='play'?m.ball.at+windowMs+graceMs+1:null;}
export function swing(m,id,input,now){if(m.phase!=='play'||input?.ball!==m.ball.id||m.ball.target!==id)return {ok:false,reason:'Espera tu turno'};
 const b=m.ball;const lag=clamp(Number.isFinite(input.lag)?input.lag:0,0,graceMs);
 const delta=now-lag-b.at;if(Math.abs(delta)>windowMs)return {ok:false,reason:delta<0?'Demasiado pronto':'Demasiado tarde'};
 const power=clamp(Number.isFinite(input.power)?input.power:.5,0,1),dir=clamp(Number.isFinite(input.dir)?input.dir:0,-1,1);
 const quality=1-Math.abs(delta)/windowMs; m.rally++;m.record=Math.max(m.record,m.rally);
 const kind=quality>.78?'perfect':power<.32?'lob':quality<.3?'defensive':'drive';
 m.last={team:b.team,player:id,x:b.x1,reason:kind==='perfect'?'¡Golpe perfecto!':kind==='lob'?'Globo':kind==='defensive'?'¡Por los pelos!':'Buen golpe',at:now};
 const x=clamp(dir*.75+b.x1*.12,-.9,.9),duration=Math.max(700,Math.round((kind==='lob'?1850:1550)-m.rally*17-power*210-quality*120));
 flight(m,b.to,-b.to,b.x1,x,now+70,duration,kind);return {ok:true,reason:m.last.reason};
}
