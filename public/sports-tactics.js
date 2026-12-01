import {gamesToWin} from './sports-score.js';
// Bounded shot telemetry and opponent modelling; no extra per-frame state writes.
import {clamp,segmentVelocity} from './sports-physics.js';
export const rivals=[{name:'Álex · Ataque',style:'aggressive',avatar:{look:'classic',shirt:'red',personality:'competitive'}},{name:'Vega · Muro',style:'defensive',avatar:{look:'classic',shirt:'blue',personality:'calm'}},{name:'Nico · Estratega',style:'tactical',avatar:{look:'classic',shirt:'green',personality:'balanced'}},{name:'Noa · Red',style:'net',avatar:{look:'classic',shirt:'violet',personality:'energetic'}}];
export const matt={name:'Matt',style:'legend',avatar:{look:'classic',shirt:'arcade',hat:'none',personality:'competitive',sportsLegend:'matt'}};
export function rivalForSlot(settings,lineup,team,index){
 if(settings.difficulty==='Experto'&&lineup?.[team]?.[index]==null){
  const firstHuman=lineup.findIndex(side=>side.some(Boolean)),empty=[];
  for(const t of [1-Math.max(0,firstHuman),Math.max(0,firstHuman)])for(let i=lineup[t].length-1;i>=0;i--)if(lineup[t][i]===null)empty.push([t,i]);
  if(empty[0]?.[0]===team&&empty[0]?.[1]===index)return matt;
 }
 return settings.cpuStyle==='balanced'?rivals[team*2+index]:rivals.find(r=>r.style===settings.cpuStyle)||rivals[team*2+index];
}
export function recordStroke(m,slot,stroke,ball){
 m.telemetry??={shots:[[],[]],patterns:[{},{}],longest:0};const t=m.telemetry,team=slot.team,kind=stroke.kind,p=t.patterns[team]??={};
 p.count=(p.count||0)+1;p.left=(p.left||0)+Number((ball.bounce?.x??0)<-1);p.right=(p.right||0)+Number((ball.bounce?.x??0)>1);p.short=(p.short||0)+Number(Math.abs(ball.bounce?.z??10)<5);p.deep=(p.deep||0)+Number(Math.abs(ball.bounce?.z??0)>8);p[kind]=(p[kind]||0)+1;p.early=(p.early||0)+Number(stroke.timingError< -220);p.late=(p.late||0)+Number(stroke.timingError>220);
 const f=ball.path?.[0],v=f?segmentVelocity(f,0):null,speed=v?Math.round(Math.hypot(v.x,v.y,v.z)*3.6):0;stroke.kmh=speed;stroke.bounce=ball.bounce??f?.b??null;stroke.rescue=stroke.stretch>.72;
 t.longest=Math.max(t.longest,m.rally);const arr=t.shots[team];arr.push({kind,x:stroke.bounce?.x??0,z:stroke.bounce?.z??0,quality:stroke.quality,kmh:speed,legal:!ball.fault,spin:stroke.spin||0,slot:slot.id,rescue:stroke.rescue});if(arr.length>96)arr.shift();
 const stats=m.stats[team];stats.hits=(stats.hits||0)+1;stats.rescues=(stats.rescues||0)+Number(stroke.rescue);stats.maxSpeed=Math.max(stats.maxSpeed||0,speed);stats.serveSpeed=Math.max(stats.serveSpeed||0,kind==='serve'?speed:0);stats.types??={};stats.types[kind]=(stats.types[kind]||0)+1;
}
export function tacticalAim(ball,match,level,n,slot=ball.slot){
 const s=match.slots[slot],style=s?.cpuStyle||'balanced',op=1-ball.team,p=match.telemetry?.patterns?.[op]||{},count=p.count||0,others=match.teams[op].map(id=>{const plan=match.plans?.[id];if(!plan?.from||!plan.to||!Number.isFinite(ball.at))return plan?.from;const t=Math.max(0,(ball.at-plan.start)/1000),distance=Math.hypot(plan.to.x-plan.from.x,plan.to.z-plan.from.z);const f=distance>.001?clamp((plan.speed||7)*Math.max(0,t-.11)/distance,0,1):1;return {x:plan.from.x+(plan.to.x-plan.from.x)*f,z:plan.from.z+(plan.to.z-plan.from.z)*f};}).filter(Boolean);
 const x=others.length?others.reduce((sum,o)=>sum+o.x,0)/others.length:0,z=others.length?others.reduce((sum,o)=>sum+Math.abs(o.z),0)/others.length:9;
 const tendency=count>=3?((p.right||0)-(p.left||0))/count:0,adapt=level>=2?clamp(tendency*.65,-.5,.5):0,open=x>.5?-1:x<-.5?1:adapt>.1?-1:adapt<-.1?1:n>.5?1:-1;
 const legend=style==='legend',precision=legend?.98:([.35,.48,.60,.77,.91][level]??.6);
 const direction=level<2?(n-.5)*1.3:open*precision*(n>.15?1:-.55);
 let kind='drive',depth=.7,power=.40+level*.095;
 if(style==='defensive'){kind=n>.60?'lob':n<.28?'slice':'topspin';power-=.10;depth=.84;}
 else if(style==='tactical'){kind=z>8&&n<.46?'drop':z<5.5?'lob':n<.22?'slice':'topspin';depth=kind==='drop'?.20:.72;}
 else if(style==='legend'){kind=z<5.5?'lob':z>8.5&&n<.34?'drop':Math.abs(ball.contact?.z||9)<5.4?'volley':ball.kind==='lob'&&n>.55?'smash':n<.28?'slice':n>.53?'topspin':'drive';depth=kind==='drop'?.18:.94;power=kind==='drop'?.38:.94;}
 else if(style==='net'){kind=Math.abs(ball.contact?.z||9)<5.5?'volley':n>.70?'slice':'drive';depth=.69;}
 else {kind=n<.17?'slice':n>.86?'lob':n>.60?'topspin':'drive';power+=.12;depth=.89;}
 if(level>=2&&count>=4&&((p.short||0)/count>.55)&&n>.30){kind='lob';depth=.92;}
 if(level>=3&&Math.abs(x)>2.5&&n<.42){kind=z>7?'drop':'drive';depth=kind==='drop'?.18:.90;}
 if(level>=2&&count>=4&&n>.35){if((p.late||0)/count>.55){kind='drive';power+=.12;depth=.92;}else if((p.early||0)/count>.55){kind=n>.65?'lob':'slice';power-=.06;}}if(ball.kind==='toss'){kind='drive';depth=legend?.94:.68;power=legend?.98:Math.max(.46,power);}
 return {power:clamp(power,.25,.96),dir:-direction,style:kind,depth,spin:(n-.5)*precision*(kind==='slice'?1.5:1),loft:kind==='lob'?.7:kind==='slice'?-.5:kind==='topspin'?.35:0};
}
export function trainingSuccess(drill,stroke,ball,target){
 if(ball.fault)return false;
 if(drill==='aim')return Math.sign(ball.path[0].b.x)===target&&Math.abs(ball.path[0].b.x)>1.65;
 if(drill==='power')return stroke.power>.75;
 if(drill==='serve')return stroke.kind==='serve'&&stroke.quality>.7;
 if(drill==='timing')return stroke.quality>=.88;
 if(drill==='variety')return stroke.kind===['drive','topspin','slice','lob','drop','volley'][Math.max(0,target)%6];
 return true;
}
export function matchPressure(score){if(!score||score.finished)return '';const [a,b]=score.points,side=a>b?0:b>a?1:-1;if(side<0)return a>=3&&!score.tieBreak?'IGUALES':'';const p=score.points[side],o=score.points[1-side],g=score.games[side];if(score.tieBreak)return p>=6&&p-o>=1?'BOLA DE PARTIDO':'';if(p>=3&&p-o>=1)return g+1>=(score.target??gamesToWin(score.goal))?'BOLA DE PARTIDO':score.server!==side?'BOLA DE BREAK':'BOLA DE JUEGO';return '';}
