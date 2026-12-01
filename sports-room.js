import {DurableObject} from 'cloudflare:workers';
import {newMatch,advance,due,swing} from './sports-tennis.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const error=(message,status=400)=>json({error:message},status);
const safe=r=>({code:r.code,host:r.host,players:r.players,goal:r.goal,match:r.match,version:r.version,serverNow:Date.now()});
export class SportsRoom extends DurableObject {
 async store(r){r.version++;r.expires=Date.now()+7200000;await this.ctx.storage.put('sports',r);await this.ctx.storage.setAlarm(Math.min(r.expires,r.match?due(r.match)??r.expires:r.expires));const msg=JSON.stringify(safe(r));for(const ws of this.ctx.getWebSockets())try{ws.send(msg);}catch{}}
 async fetch(req){return this.ctx.blockConcurrencyWhile(async()=>{const p=new URL(req.url).pathname;let r=await this.ctx.storage.get('sports');
 if(p==='/create'){if(r&&r.expires>Date.now())return error('Código ocupado',409);const {u,code,data}=await req.json();if(!u)return error('Identifícate',401);const id=crypto.randomUUID();r={code,host:id,users:{[id]:u.id},players:[{id,name:u.name,avatar:u.avatar}],goal:[5,7,11].includes(data.goal)?data.goal:7,match:null,version:0};await this.store(r);return json({state:safe(r),playerId:id});}
 if(!r||r.expires<=Date.now())return error('Sala no encontrada',404);
 if(p==='/state')return json({state:safe(r)});
 if(p==='/live'){if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error('WebSocket requerido',426);if(this.ctx.getWebSockets().length>=32)return error('Demasiadas pantallas',429);const pair=new WebSocketPair(),client=pair[0],server=pair[1];this.ctx.acceptWebSocket(server);server.send(JSON.stringify(safe(r)));return new Response(null,{status:101,webSocket:client});}
 const {u,data}=await req.json();if(!u)return error('Identifícate primero',401);let id=Object.keys(r.users).find(k=>r.users[k]===u.id);
 if(p==='/join'){if(!id){if(r.match||r.players.length>=4)return error('Partida iniciada o sala completa',409);id=crypto.randomUUID();r.users[id]=u.id;r.players.push({id,name:u.name,avatar:u.avatar});await this.store(r);}return json({state:safe(r),playerId:id});}
 if(!id)return error('No perteneces a esta sala',403);
 if(p==='/start'||p==='/reset'||p==='/leave'){if(p==='/leave'){if(r.match&&r.match.phase!=='finished')return error('Termina la partida antes de salir');r.players=r.players.filter(p=>p.id!==id);delete r.users[id];if(r.host===id)r.host=r.players[0]?.id||null;if(r.match)r.match=null;await this.store(r);return json({state:safe(r)});}
 if(r.host!==id)return error('Solo el anfitrión puede hacerlo',403);if(p==='/reset'){if(r.match?.phase!=='finished')return error('La partida no ha terminado');r.match=null;}else{if(r.match)return error('La partida ya ha empezado');try{r.match=newMatch(r.players,r.goal,Date.now());}catch(e){return error(e.message);}}await this.store(r);return json({state:safe(r)});}
 if(p==='/hit'){if(!r.match)return error('Todavía no hay partido');const now=Date.now();if(advance(r.match,now))await this.store(r);const result=swing(r.match,id,data,now);if(result.ok)await this.store(r);return json({...result,state:safe(r)});}
 return error('Acción desconocida',404);
 });}
 async alarm(){await this.ctx.blockConcurrencyWhile(async()=>{const r=await this.ctx.storage.get('sports');if(!r)return;const now=Date.now();if(r.expires<=now){for(const ws of this.ctx.getWebSockets())try{ws.close(1000,'Sala caducada');}catch{}await this.ctx.storage.deleteAll();return;}if(r.match&&advance(r.match,now)){await this.store(r);return;}await this.ctx.storage.setAlarm(Math.min(r.expires,r.match?due(r.match)??r.expires:r.expires));});}
 webSocketMessage(ws){/* spectators are read-only */}
 webSocketClose(ws,code){try{ws.close(code);}catch{}}
 webSocketError(ws){try{ws.close(1011);}catch{}}
}
