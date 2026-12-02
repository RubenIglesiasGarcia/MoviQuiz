import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.MQ_BASE_URL||'http://127.0.0.1:8787';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,description,limit=20000){const until=Date.now()+limit;while(Date.now()<until){if(await fn())return;await sleep(100);}throw Error('Timeout: '+description);}
await waitFor(async()=>{try{return (await fetch(base+'/api/config')).ok;}catch{return false;}},'Local Worker',40000);
async function request(path,token,data){const res=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});const result=await res.json();assert.ok(res.ok,JSON.stringify(result));return result;}
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
const sockets=[];
try{
 const users=await Promise.all(Array.from({length:15},(_,i)=>request('/api/guest',null,{name:'Concursante '+(i+1)})));
 const host=users[0],question={mode:'choice',prompt:'¿Cuánto es dos más dos?',category:'Ciencia',difficulty:'Media',options:['Cuatro','Cinco','Tres','Dos'],correct:0,seconds:60,media:{type:'image',url:'/cristina-photos/q19.webp'}};
 const created=await request('/api/rooms',host.token,{kind:'classic',hostPlays:true,autoAdvance:false,questions:[question]});const code=created.state.code,room='/api/rooms/'+code;
 const joined=await Promise.all(users.slice(1).map(u=>request(room+'/join',u.token,{role:'player'})));assert.equal(Math.max(...joined.map(j=>j.state.players.length)),15);
 let latest=created.state;
 function connect(u){return new Promise((resolve,reject)=>{const ws=new WebSocket(base.replace(/^http/,'ws')+room+'/live');sockets.push(ws);const timeout=setTimeout(()=>reject(Error('WebSocket timeout')),15000);ws.addEventListener('open',()=>ws.send(JSON.stringify({type:'player-presence',token:u.token})));ws.addEventListener('message',e=>{const s=JSON.parse(e.data);if(s.code===code&&s.version>=latest.version)latest=s;if(s.code===code){clearTimeout(timeout);resolve(ws);}});ws.addEventListener('error',()=>{clearTimeout(timeout);reject(Error('WebSocket failed'));});});}
 await Promise.all(users.map(connect));
 await waitFor(()=>latest.players.length===15&&latest.players.every(p=>p.connected),'15 connected players');
 const ctx=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block',reducedMotion:'reduce'});await ctx.addInitScript(()=>{localStorage.setItem('mq.voice','off');localStorage.setItem('mq.graphics','low');});await ctx.route('**/www.gstatic.com/**',r=>r.abort());await ctx.route('**/accounts.google.com/**',r=>r.abort());const tv=await ctx.newPage(),errors=[];tv.on('pageerror',e=>errors.push(e.message));await tv.goto(base+'/cast-screen-v6?screen='+code+'&cast=1');await tv.locator('.lobby-qr canvas').waitFor({timeout:20000});
 const next=await request(room+'/next',host.token,{matchId:created.state.matchId,roundIndex:-1});assert.equal(next.state.partyStage,'intro');
 await waitFor(()=>latest.phase==='question'&&latest.partyStage==='answer','question visible');
 const photo=tv.locator('img[alt="Imagen de la pregunta"]').first();await photo.waitFor({state:'visible',timeout:15000});await waitFor(()=>photo.evaluate(img=>img.complete&&img.naturalWidth>0),'image loaded');
 const q=latest.question.id,index=latest.index;
 const results=await Promise.all(users.map(u=>request(room+'/answer',u.token,{matchId:latest.matchId,roundIndex:index,questionId:q,answer:0})));
 const reveal=results.find(r=>r.state.phase==='reveal')?.state;assert.ok(reveal);assert.equal(reveal.players.length,15);assert.equal(reveal.answered,15);
 await tv.locator('.tv-scoreboard[data-columns="2"]').waitFor({timeout:15000});assert.equal(await tv.locator('.tv-score-row').count(),15);const solution=tv.locator('.tv-score-solution[data-answer="true"]');await solution.waitFor({state:'visible'});assert.match(await solution.innerText(),/Respuesta correcta/i);assert.equal(await solution.locator('.tv-solution-value').innerText(),'Cuatro');
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){await tv.setViewportSize(viewport);await sleep(160);const layout=await tv.locator('.tv-score-list').evaluate(list=>({height:list.clientHeight,scroll:list.scrollHeight,width:list.clientWidth,scrollWidth:list.scrollWidth,columns:new Set([...list.children].map(n=>Math.round(n.getBoundingClientRect().left))).size}));const answerLayout=await solution.evaluate(n=>{const value=n.querySelector('.tv-solution-value'),label=n.querySelector('.tv-solution-label'),rect=n.getBoundingClientRect();return {value:parseFloat(getComputedStyle(value).fontSize),label:parseFloat(getComputedStyle(label).fontSize),visible:rect.top>=0&&rect.bottom<=innerHeight&&rect.left>=0&&rect.right<=innerWidth};});assert.ok(answerLayout.visible&&answerLayout.value>answerLayout.label,JSON.stringify(answerLayout));assert.equal(layout.columns,2,JSON.stringify(layout));assert.ok(layout.scroll<=layout.height+2&&layout.scrollWidth<=layout.width+2,JSON.stringify(layout));}
 assert.deepEqual(errors,[]);console.log('15 concurrent guests, 15 answers, loaded image, 2-column TV standings at 720p and 1080p');
}finally{for(const ws of sockets)ws.close();await browser.close();}
