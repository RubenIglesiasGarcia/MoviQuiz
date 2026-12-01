import {rivalForSlot,recordStroke,trainingSuccess} from './public/sports-tactics.js';
import {setPlans,assessReach} from './public/sports-locomotion.js';
import {shotProfile,timingQuality,timingLabel} from './public/sports-shot.js';
import {volleyContact,selectContact,cpuAim,hitWindow,contactWindow,timingPace} from './public/sports-court.js';
import {newScore,awardPoint,matchLength} from './public/sports-score.js';
import {clamp,trajectory,toss,sampleBall,paceTrajectory,tennisPace,competitivePace,segmentVelocity,surfaces,singlesWidth,doublesWidth,serveZ,tossPeakMs,tossWindowMs,tossDurationMs} from './public/sports-physics.js';
export {clamp};
export const windowMs=hitWindow,graceMs=300;
export const levels=['Muy fácil','Fácil','Normal','Difícil','Experto'];
export function normalizeSettings(data={}){return {format:data.format==='doubles'?'doubles':'singles',surface:Object.hasOwn(surfaces,data.surface)?data.surface:'hard',difficulty:levels.includes(data.difficulty)?data.difficulty:'Normal',cpuStyle:['balanced','aggressive','defensive','tactical','net'].includes(data.cpuStyle)?data.cpuStyle:'balanced',replays:data.replays!==false,arena:['day','night','sunset'].includes(data.arena)?data.arena:'day',tournament:data.tournament===true,drill:['free','aim','power','serve','timing','variety'].includes(data.drill)?data.drill:'free'};}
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
 const practice=goal===0;if(practice&&players.length!==1)throw Error('El entrenamiento libre es individual.');
 const settings=normalizeSettings({...options,format:practice?'singles':options.format??(players.length>2?'doubles':'singles')});
 const lineup=practice?defaultLineup(players,'singles'):options.lineup??defaultLineup(players,settings.format);
 if(!players.length||!validLineup(players,settings,lineup))throw Error('Todos los jugadores deben tener un personaje en un solo equipo.');
 const slots={},teams=lineup.map((team,t)=>team.map((owner,i)=>{const slot='slot-'+t+'-'+i,p=players.find(p=>p.id===owner),rival=rivalForSlot(settings,lineup,t,i);slots[slot]={id:slot,owner:owner||null,name:p?p.name||p.id:rival.name,avatar:p?.avatar||(!owner?rival.avatar:{}),hand:p?.hand===-1?-1:1,team:t,index:i,cpuStyle:owner?'balanced':rival.style};return slot;}));
 const m={teams,slots,settings,goal:practice?0:matchLength(goal),practice,tennis:newScore(goal),score:[0,0],phase:'play',rally:0,record:0,seq:0,serve:0,last:null,stats:[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}],bestRally:0,matchId:crypto.randomUUID(),personal:{},highlight:null,telemetry:{shots:[[],[]],patterns:[{},{}],longest:0},drillStats:{attempts:0,successes:0,target:settings.drill==='variety'?0:1}};
 if(practice)m.tennis.server=settings.drill==='serve'?0:1;serve(m,now);return m;
}
function receiver(m,team,x){const t=m.teams[team];return t.length===1?t[0]:t[x<0?0:1];}
function flight(m,from,to,x0,x1,start,kind,power=.5,quality=.8,contact=null,spin=0,depth=.5,loft=0,fastServe=false,serveStyle=null){
 const team=to>0?1:0,w=m.settings.format==='doubles'?doublesWidth:singlesWidth;
 const competitive=m.settings.difficulty!=='Muy fácil'&&!m.practice&&m.teams.every(t=>t.some(id=>m.slots[id]?.owner)),pace=kind==='toss'?tennisPace(m.settings.difficulty):competitivePace(m,power,quality,kind),tr=kind==='toss'?{path:toss(x1*w,to*serveZ),duration:tossPeakMs/1000,fault:null}:paceTrajectory(trajectory({from,to,x0,x1,kind,power,quality,surface:m.settings.surface,doubles:m.settings.format==='doubles',contact,spin,depth,loft,fastServe,serveStyle}),pace);
 const end=sampleBall({path:tr.path,start:0},tr.duration*1000),slot=m.teams[team].length===2&&kind!=='toss'?m.teams[team][1]:receiver(m,team,kind==='toss'?x1:end.x/w);
 const b={id:++m.seq,from,to,x0,x1:end.x/w,start,at:start+Math.round(tr.duration*1000),kind,pace,competitive,fastServe,serveStyle,team,slot,target:m.slots[slot].owner,path:tr.path,contact:end,line:!!tr.line,bounce:tr.bounce||null,bounceAt:Number.isFinite(tr.bounceAt)?start+Math.round(tr.bounceAt*1000):null,netAt:Number.isFinite(tr.netAt)?start+Math.round(tr.netAt*1000):null,letServe:kind==='serve'&&Number.isFinite(tr.netAt)&&!tr.fault,secondBounceAt:Number.isFinite(tr.secondBounce)?start+Math.round(tr.secondBounce*1000):null,fault:tr.fault};
 if(!b.target&&!b.fault){const d=levels.indexOf(m.settings.difficulty),noise=((b.id*37+17)%101)/100,legend=m.slots[slot].cpuStyle==='legend',miss=legend?.006:[.19,.13,.085,.045,.02][d];b.cpuAt=b.at+Math.round((noise-.5)*(legend?24:[450,350,240,150,80][d]));b.cpuMiss=(((b.id*71+29)%103)/103)<miss+(fastServe?(legend?.035:.12):kind==='drop'?(legend?.025:.08):0)+Math.max(0,power-.65)*(legend?.10:.20);if(b.secondBounceAt)b.cpuAt=Math.min(b.cpuAt,b.secondBounceAt-10);}
 if(m.teams[team].length===2&&!b.fault&&!['toss','serve'].includes(kind)){const front=m.teams[team][0],v=volleyContact(b.path,tr.duration,to);if(v){const intercept={slot:front,target:m.slots[front].owner,contact:v.contact,at:start+Math.round(v.seconds*1000),window:Math.round((competitive?205:250)/pace)};if(!intercept.target){const d=levels.indexOf(m.settings.difficulty);if(((b.id*41)%97)/97<[.12,.25,.48,.70,.87][d])intercept.cpuAt=intercept.at;}b.intercept=intercept;}}
 m.ball=b;m.phase='play';setPlans(m,b,start);
}
function serve(m,now,second=false){
 const s=m.tennis,team=s.server,side=team?1:-1,turn=Math.floor(s.serveSlot/2)%2,total=s.points[0]+s.points[1],x=(total%2?.55:-.55)*(-side);
 const slot=m.teams[team].length===2?m.teams[team][turn]:receiver(m,team,x),w=m.settings.format==='doubles'?doublesWidth:singlesWidth,target=m.slots[slot].owner;
 const opening=m.seq===0;const intro=opening?4000:650;m.introUntil=opening?now+intro:null;m.serve=team;m.rally=0;m.secondServe=second;m.phase='play';m.ball={id:++m.seq,from:side,to:side,x0:x,x1:x,start:now+intro,at:now+12500+intro-850,kind:'serve-ready',team,slot,target,path:[],fault:null,held:{x:x*w,y:1.15,z:side*serveZ}};
 if(!target)m.ball.cpuAt=now+intro+350;setPlans(m,m.ball,now,true);m.highlight=null;
}
function startToss(m,now){const b=m.ball;flight(m,b.to,b.to,b.x1,b.x1,now,'toss');m.ball.slot=b.slot;m.ball.target=b.target;if(b.target){delete m.ball.cpuAt;delete m.ball.cpuMiss;}else{m.ball.cpuAt=m.ball.at;m.ball.cpuMiss=false;}setPlans(m,m.ball,now);}
function deadBall(b,now){if(!b?.path?.length)return null;let t=Math.max(0,((b.fault?Math.min(now,b.at-22):now)-b.start)/1000),segment=b.path[0];for(const s of b.path){segment=s;if(t<=s.seconds)break;t-=s.seconds;}const v=segmentVelocity(segment,t),p=sampleBall(b,b.fault?Math.min(now,b.at-22):now);if(!p)return null;return {key:b.id,at:now,p,v:{x:v.x*.72,y:v.y*.72,z:v.z*.72}};}
function serviceFault(m,now,reason='Falta de saque'){if(!m.secondServe){m.last={team:m.serve,reason:reason+' · segundo saque',at:now,serviceFault:true,deadBall:deadBall(m.ball,now)};m.ball=null;m.phase='point';m.next=now+1000;m.retryServe=true;return;}point(m,1-m.serve,'Doble falta',now);}
function point(m,team,reason,now){
 const b=m.ball,stroke=m.last;const replay=!m.practice&&m.settings.replays!==false&&b?.path?.length&&stroke?.player&&(m.rally>=5||stroke.fastServe||b.line||stroke.stretch>.72);if(replay)m.highlight={ball:b,plans:m.plans,stroke,from:Math.max(b.start,now-1700),to:now,at:now+850,duration:2100};
 const result=m.practice?'point':awardPoint(m.tennis,team);if(m.practice)m.tennis.server=m.settings.drill==='serve'?0:1;m.score=m.tennis.games.slice();m.record=Math.max(m.record,m.rally);
 m.stats??=[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}];m.stats[team].winners++;if(['Red','Fuera','Falta de saque','Doble falta'].includes(reason))m.stats[1-team].faults++;
 m.last={team,reason,at:now,point:true,game:result!=='point',deadBall:deadBall(m.ball,now)};m.ball=null;m.phase=result==='match'?'finished':'point';m.next=now+(m.highlight&&result!=='match'?3300:result==='game'?1750:1000);
}
export function pauseMatch(m,now){if(!m||m.phase==='finished'||m.pausedAt!=null)return false;m.pausedAt=now;return true;}
export function resumeMatch(m,now){if(!m||m.pausedAt==null)return false;const dt=Math.max(0,now-m.pausedAt)+1200;if(m.ball){m.ball.start+=dt;m.ball.at+=dt;if(Number.isFinite(m.ball.cpuAt))m.ball.cpuAt+=dt;if(Number.isFinite(m.ball.secondBounceAt))m.ball.secondBounceAt+=dt;if(Number.isFinite(m.ball.bounceAt))m.ball.bounceAt+=dt;if(Number.isFinite(m.ball.netAt))m.ball.netAt+=dt;if(m.ball.intercept){m.ball.intercept.at+=dt;if(Number.isFinite(m.ball.intercept.cpuAt))m.ball.intercept.cpuAt+=dt;}}if(Number.isFinite(m.next))m.next+=dt;if(Number.isFinite(m.introUntil))m.introUntil+=dt;if(m.plans)for(const p of Object.values(m.plans))p.start+=dt;if(m.highlight){m.highlight.at+=dt;}if(m.last){m.last.at+=dt;if(Number.isFinite(m.last.contactAt))m.last.contactAt+=dt;if(m.last.deadBall)m.last.deadBall.at+=dt;}delete m.pausedAt;return true;}
export function advance(m,now){if(m.pausedAt!=null)return false;
 if(m.phase==='point'&&now>=m.next){const retry=!!m.retryServe;delete m.retryServe;serve(m,now,retry);return true;}
 if(m.phase!=='play')return false;
 const b=m.ball;
 if(b.kind==='serve-ready'){if(!b.target&&now>=b.cpuAt){startToss(m,now);return true;}if(now>=b.at){serviceFault(m,now);return true;}return false;}
 if(b.letServe&&now>=b.bounceAt){m.last={team:m.serve,reason:'Let · se repite el saque',at:now,serviceFault:true,deadBall:deadBall(b,now)};m.ball=null;m.phase='point';m.next=now+1200;m.retryServe=m.secondServe;return true;}
 if(b.fault&&now>=b.at){if(b.kind==='serve')serviceFault(m,now,b.fault);else point(m,b.team,b.fault,now);return true;}
 if(b.intercept?.cpuAt!=null&&now>=b.intercept.cpuAt){const c=b.intercept,when=c.cpuAt;delete c.cpuAt;const d=levels.indexOf(m.settings.difficulty),n=((b.id*53)%97)/96;hit(m,c.slot,{ball:b.id,...cpuAim(b,m,d,n,c.slot),style:'volley'},when,now,c);return true;}
 if(!b.target&&!b.cpuMiss&&Number.isFinite(b.cpuAt)&&now>=b.cpuAt){const d=levels.indexOf(m.settings.difficulty),n=((b.id*53)%97)/96;const result=hit(m,b.slot,{ball:b.id,...cpuAim(b,m,d,n)},b.cpuAt,now);if(!result.ok){b.cpuMiss=true;return true;}return true;}
 if(now>=missAt(b)){if(b.kind==='toss'&&b.target){const second=m.secondServe;serve(m,now,second);m.last={team:m.serve,reason:'Vuelve a lanzar la pelota',at:now,retoss:true};}else if(b.kind==='toss')serviceFault(m,now);else point(m,1-b.team,'Segundo bote',now);return true;}return false;
}
function missAt(b){return b.kind==='toss'?Math.max(b.start+tossDurationMs,b.at+contactWindow(b)+graceMs+1):Math.max(b.at+contactWindow(b)+graceMs+1,Number.isFinite(b.secondBounceAt)?b.secondBounceAt:0);}
export function due(m){if(m.pausedAt!=null)return null;if(m.phase==='point')return m.next;if(m.phase!=='play')return null;const b=m.ball;if(b.kind==='serve-ready')return b.target?b.at:b.cpuAt;return b.letServe?b.bounceAt:b.fault?b.at:Math.min(b.intercept?.cpuAt??Infinity,!b.target&&!b.cpuMiss&&Number.isFinite(b.cpuAt)?b.cpuAt:missAt(b));}
function hit(m,slot,input,when,now,candidate=null){
 const b=m.ball,c=candidate||b,delta=when-c.at,window=contactWindow(b,c);if(Number.isFinite(b.secondBounceAt)&&when>=b.secondBounceAt)return {ok:false,reason:'Segundo bote'};if(Math.abs(delta)>window)return {ok:false,reason:delta<0?'Demasiado pronto':'Demasiado tarde'};
 const power=clamp(Number.isFinite(input.power)?input.power:.5,0,1),dir=clamp(Number.isFinite(input.dir)?input.dir:0,-1,1),quality=timingQuality(delta,b.kind==='toss',!!candidate?.window,timingPace(b));const timing=timingLabel(delta,quality);
 const contactTime=b.kind==='toss'?clamp(when,b.at-tossWindowMs,b.at+tossWindowMs):b.competitive?when:clamp(when,Math.max(c.at-135/(b.pace||1),b.bounceAt&&!candidate?.window?b.bounceAt:c.at-135/(b.pace||1)),Math.min(c.at+140/(b.pace||1),(b.secondBounceAt??Infinity)-1));const reach=assessReach(m,b,slot,contactTime);if(!reach.ok)return {ok:false,reason:'Fuera de alcance'};
 let kind=['topspin','slice','lob','volley','smash','drive','drop'].includes(input.style)?input.style:power<.32?'lob':'drive';
 if(candidate&&candidate!==b)kind='volley';if(b.kind==='toss')kind='serve';if(kind==='smash'&&b.kind!=='lob')kind='drive';
 const labels={topspin:'Liftado',slice:'Cortado',lob:'Globo',volley:'Volea',smash:'Remate',drive:'Derecha / revés',serve:'Saque',drop:'Dejada'};
 m.rally++;m.record=Math.max(m.record,m.rally);
 m.stats??=[{winners:0,perfect:0,faults:0},{winners:0,perfect:0,faults:0}];if(quality>=.88)m.stats[b.team].perfect++;const contact=sampleBall(b,contactTime),shot=shotProfile(input,b,quality*(1-reach.stretch*(b.competitive?.40:.25)),delta,kind);if(reach.stretch>.6)shot.power*=reach.rescue?.68:.82;const owner=m.slots[slot].owner;if(owner){m.personal??={};const stats=m.personal[owner]??={hits:0,perfect:0,fastServes:0};stats.hits++;if(quality>=.88)stats.perfect++;if(shot.fastServe)stats.fastServes++;}m.last={team:b.team,player:slot,x:b.x1,contact,contactAt:Math.max(contactTime,now-100),quality,timing,timingError:Math.round(delta),kind,dir,spin:shot.spin,stretch:reach.stretch,power:shot.power,fastServe:shot.fastServe,serveStyle:shot.serveStyle,hand:m.slots[slot].hand,stroke:input.stroke==='backhand'?'backhand':'forehand',reason:shot.fastServe?'¡Saque rápido!':reach.rescue?'¡Devolución al límite!':timing+' · '+(kind==='serve'?(shot.serveStyle==='kick'?'Saque liftado':shot.serveStyle==='slice'?'Saque cortado':'Saque plano'):labels[kind]),at:now};
 flight(m,b.to,-b.to,b.x1,shot.x,Math.max(contactTime,now-100),kind,shot.power,quality,contact,shot.spin,shot.depth,shot.loft,shot.fastServe,shot.serveStyle);recordStroke(m,m.slots[slot],m.last,m.ball);if(m.practice&&owner&&m.settings.drill!=='free'){const d=m.drillStats??={attempts:0,successes:0,target:1};d.attempts++;const success=trainingSuccess(m.settings.drill,m.last,m.ball,d.target);if(success){d.successes++;if(m.settings.drill==='aim')d.target*=-1;if(m.settings.drill==='variety')d.target=(d.target+1)%6;}}return {ok:true,reason:m.last.reason,quality,timing,power:shot.power,kind,stretch:reach.stretch};
}
export function swing(m,id,input,now){const b=m.ball;if(m.pausedAt!=null||m.phase!=='play'||!b||b.fault||b.letServe||input?.ball!==b.id||!id||(b.target!==id&&b.intercept?.target!==id))return {ok:false,reason:'Espera tu turno'};if(b.kind==='serve-ready'){if(now<b.start||input.style!=='toss')return {ok:false,reason:'Lanza la pelota hacia arriba'};startToss(m,now);return {ok:true,reason:'¡Ahora golpea arriba!'};}if(input.style==='toss')return {ok:false,reason:'Golpea la pelota'};const when=now-clamp(Number.isFinite(input.lag)?input.lag:0,0,graceMs),candidate=selectContact(b,id,when);if(!candidate)return {ok:false,reason:when<b.at?'Demasiado pronto':'Demasiado tarde'};return hit(m,candidate.slot,input,when,now,candidate);}
