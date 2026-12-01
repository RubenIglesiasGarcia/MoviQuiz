import {DurableObject} from 'cloudflare:workers';
import {newMatch,advance,due,swing,normalizeSettings,defaultLineup,validLineup,pauseMatch,resumeMatch} from './sports-tennis.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const error=(message,status=400)=>json({error:message},status);
export class SportsRoom extends DurableObject {
 screens(excluded=null){return this.ctx.getWebSockets('screen').filter(w=>w!==excluded&&w.readyState===1).length;}
 snapshot(r,excluded=null){return {code:r.code,host:r.host,players:r.players,goal:r.goal,settings:r.settings,lineup:r.lineup,match:r.match,screenCount:this.screens(excluded),version:r.version,serverNow:Date.now()};}
 async store(r,excluded=null){r.version++;r.expires=Date.now()+7200000;await this.ctx.storage.put('sports',r);await this.ctx.storage.setAlarm(Math.min(r.expires,r.match?due(r.match)??r.expires:r.expires));const msg=JSON.stringify(this.snapshot(r,excluded));for(const ws of this.ctx.getWebSockets())if(ws!==excluded)try{ws.send(msg);}catch{}}
 async fetch(req){return this.ctx.blockConcurrencyWhile(async()=>{const url=new URL(req.url),p=url.pathname;let r=await this.ctx.storage.get('sports');
 if(p==='/create'){if(r&&r.expires>Date.now())return error('Código ocupado',409);const {u,code,data}=await req.json();if(!u)return error('Identifícate',401);const id=crypto.randomUUID(),players=[{id,name:u.name,avatar:u.avatar}],settings=normalizeSettings(data);r={code,host:id,users:{[id]:u.id},players,settings,lineup:defaultLineup(players,settings.format),goal:[1,3,6].includes(data.goal)?data.goal:3,match:null,version:0};await this.store(r);return json({state:this.snapshot(r),playerId:id});}
 if(!r||r.expires<=Date.now())return error('Sala no encontrada',404);
 // Upgrade experimental rooms from the previous engine without affecting quiz rooms.
 if(r.match&&!r.match.tennis){r.match=null;await this.store(r);}if(![1,3,6].includes(r.goal))r.goal=3;
 if(!r.settings){r.settings=normalizeSettings({format:r.players.length>2?'doubles':'singles'});r.lineup=defaultLineup(r.players,r.settings.format);r.match=null;await this.store(r);}
 if(p==='/state')return json({state:this.snapshot(r)});
 if(p==='/live'){if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error('WebSocket requerido',426);if(this.ctx.getWebSockets().length>=32)return error('Demasiadas pantallas',429);const pair=new WebSocketPair(),client=pair[0],server=pair[1];const display=url.searchParams.get('view')==='screen';this.ctx.acceptWebSocket(server,display?['screen']:['controller']);server.serializeAttachment({screen:display});if(display){resumeMatch(r.match,Date.now());await this.store(r);}else server.send(JSON.stringify(this.snapshot(r)));return new Response(null,{status:101,webSocket:client});}
 const {u,data}=await req.json();if(!u)return error('Identifícate primero',401);let id=Object.keys(r.users).find(k=>r.users[k]===u.id);
 if(p==='/join'){if(!id){if(r.match||r.players.length>=4)return error('Partida iniciada o sala completa',409);id=crypto.randomUUID();r.users[id]=u.id;r.players.push({id,name:u.name,avatar:u.avatar});if(r.players.length>2)r.settings.format='doubles';r.lineup=defaultLineup(r.players,r.settings.format);await this.store(r);}return json({state:this.snapshot(r),playerId:id});}
 if(!id)return error('No perteneces a esta sala',403);
 if(p==='/leave'){r.players=r.players.filter(p=>p.id!==id);delete r.users[id];if(r.host===id)r.host=r.players[0]?.id||null;r.match=null;r.lineup=defaultLineup(r.players,r.settings.format);await this.store(r);return json({state:this.snapshot(r)});}
 if(p==='/configure'){if(r.host!==id||r.match)return error('Solo el anfitrión puede configurar la sala',403);const settings=normalizeSettings({...r.settings,...data});if(settings.format==='singles'&&r.players.length>2)return error('Con tres o cuatro jugadores debes jugar dobles.');const lineup=data.lineup??(settings.format===r.settings.format?r.lineup:defaultLineup(r.players,settings.format));if(!validLineup(r.players,settings,lineup))return error('Cada jugador debe controlar al menos un personaje y no puede jugar en ambos equipos.');r.settings=settings;r.lineup=lineup;await this.store(r);return json({state:this.snapshot(r)});}
 if(p==='/start'||p==='/reset'){if(r.host!==id)return error('Solo el anfitrión puede hacerlo',403);if(p==='/reset'){if(!r.match)return error('No hay partido');r.match=null;}else{if(r.match)return error('La partida ya ha empezado');if(!this.screens())return error('Conecta una pantalla TV antes de empezar.');try{r.match=newMatch(r.players,r.goal,Date.now(),{...r.settings,lineup:r.lineup});}catch(e){return error(e.message);}}await this.store(r);return json({state:this.snapshot(r)});}
 if(p==='/hit'){if(!r.match)return error('Todavía no hay partido');const now=Date.now();if(advance(r.match,now))await this.store(r);const result=swing(r.match,id,data,now);if(result.ok)await this.store(r);return json({...result,state:this.snapshot(r)});}
 return error('Acción desconocida',404);
 });}
 async alarm(){await this.ctx.blockConcurrencyWhile(async()=>{const r=await this.ctx.storage.get('sports');if(!r)return;const now=Date.now();if(r.expires<=now){for(const ws of this.ctx.getWebSockets())try{ws.close(1000,'Sala caducada');}catch{}await this.ctx.storage.deleteAll();return;}if(r.match&&(!r.match.slots||!r.match.tennis)){r.match=null;await this.store(r);return;}if(r.match&&advance(r.match,now)){await this.store(r);return;}await this.ctx.storage.setAlarm(Math.min(r.expires,r.match?due(r.match)??r.expires:r.expires));});}
 webSocketMessage(ws){/* spectators are read-only */}
 async webSocketClose(ws,code){const display=ws.deserializeAttachment()?.screen;try{ws.close(code);}catch{}if(display)await this.ctx.blockConcurrencyWhile(async()=>{const r=await this.ctx.storage.get('sports');if(r){if(!this.screens(ws))pauseMatch(r.match,Date.now());await this.store(r,ws);}});}
 async webSocketError(ws){await this.webSocketClose(ws,1011);}
}
