import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.MQ_BASE_URL||'http://127.0.0.1:8787';
for(let i=0;i<80;i++){try{if((await fetch(base+'/api/config')).ok)break;}catch{}if(i===79)throw Error('Local Worker did not start');await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-unsafe-swiftshader']});
const errors=[];
async function request(path,token,data){const res=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});const result=await res.json();assert.ok(res.ok,JSON.stringify(result));return result;}
async function page(token,viewport){const ctx=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:'reduce'});await ctx.addInitScript(t=>{delete Object.hasOwn;if(t)localStorage.setItem('mq.token',t);localStorage.setItem('mq.voice','off');localStorage.setItem('mq.graphics','low');},token);await ctx.route('**/www.gstatic.com/**',r=>r.abort());await ctx.route('**/accounts.google.com/**',r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));return p;}
try{
 const a=await request('/api/guest',null,{name:'Browser Host'}),b=await request('/api/guest',null,{name:'Browser Player'});
 const host=await page(a.token,{width:1280,height:720}),player=await page(b.token,{width:390,height:844}),tv=await page(null,{width:1280,height:720});

 await player.goto(base);await player.locator('#create').waitFor({state:'visible',timeout:20000});
 await player.evaluate(()=>document.fonts.ready);assert.equal(await player.evaluate(()=>typeof Object.hasOwn==='function'&&Object.hasOwn({ok:1},'ok')&&!Object.hasOwn({},'toString')),true);
 for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[768,1024]]){
   await player.setViewportSize({width,height});
   const layout=await player.evaluate(()=>{
     const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
     const h=document.querySelector('.show-poster h1'),art=document.querySelector('.poster-art'),poster=document.querySelector('.show-poster');
     return {doc:document.documentElement.scrollWidth,headline:rect(h),art:rect(art),poster:rect(poster),headlineText:h.textContent,
       controls:[...document.querySelectorAll('#header button,#app.home button')].filter(n=>n.getClientRects().length).map(n=>({id:n.id,...rect(n)}))};
   });
   assert.ok(layout.doc<=width+2,JSON.stringify({width,layout}));
   assert.match(layout.headlineText,/QUE\s+EMPIECE\s+EL SHOW/);
   assert.ok(layout.headline.right<=layout.art.left+1,JSON.stringify({width,layout}));
   assert.ok(layout.headline.left>=layout.poster.left&&layout.art.right<=layout.poster.right+1,JSON.stringify({width,layout}));
   for(const control of layout.controls)assert.ok(control.left>=-1&&control.right<=width+1&&control.height>=43,JSON.stringify({width,control}));
 }
 await player.setViewportSize({width:390,height:844});
 await host.goto(base);await host.locator('#create').waitFor({state:'visible',timeout:20000});await host.locator('#create').click();await host.getByText('Elegir categorías y packs',{exact:true}).waitFor({state:'visible'});
 const question={mode:'choice',prompt:'¿Qué número resulta de sumar dos más dos?',category:'Ciencia',difficulty:'Media',options:['Cuatro','Cinco','Tres','Dos'],correct:0,seconds:120};
 const created=await request('/api/rooms',a.token,{kind:'classic',hostPlays:true,autoAdvance:false,questions:[question]});const code=created.state.code;
 await host.goto(base+'/?host='+code);await host.locator('.lobby-qr canvas').waitFor({state:'visible',timeout:20000});
 await player.goto(base+'/?join='+code);await player.locator('.code-input').waitFor();await player.getByRole('button',{name:'Entrar en la sala',exact:true}).click();await player.locator('.lobby-qr canvas').waitFor({state:'visible'});for(const width of [320,360,390]){await player.setViewportSize({width,height:720});await player.waitForTimeout(150);const size=await player.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,qr:document.querySelector('.lobby-qr canvas').getBoundingClientRect().right}));assert.ok(size.doc<=width+3&&size.qr<=width+3,JSON.stringify(size));}await player.setViewportSize({width:390,height:844});
 const tvResponse=await tv.goto(base+'/cast-screen-v6?screen='+code+'&cast=1');assert.equal(tvResponse.status(),200);assert.match(tvResponse.headers()['cache-control']||'',/no-store/);assert.equal(await tv.locator('script[src="/generated/cast-app-v6.js"]').count(),1);await tv.locator('.lobby-qr canvas').waitFor({state:'visible'});assert.equal(await tv.evaluate(()=>typeof Object.hasOwn), 'function');
 await host.getByText('Browser Player',{exact:false}).first().waitFor({state:'visible',timeout:15000});
 // Monitor all devices throughout the countdown, including the final quiet beat.
 const devices=[host,player,tv];
 for(const p of devices)await p.evaluate(prompt=>{
   const report={seen:false,leaked:false};
   const check=()=>{const intro=document.querySelector('.round-intro');if(!intro)return;report.seen=true;if(intro.textContent.includes(prompt)||intro.querySelector('.intro-preview'))report.leaked=true;};
   const observer=new MutationObserver(check);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});const timer=setInterval(check,25);
   window.mqIntroCheck=()=>{check();observer.disconnect();clearInterval(timer);return report;};
 },question.prompt);
 const startResponse=host.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/next'));
 await host.getByRole('button',{name:'Empezar concurso',exact:true}).click();
 const startSnapshot=(await (await startResponse).json()).state;
 assert.equal(startSnapshot.partyStage,'intro');assert.equal(startSnapshot.question.prompt,'');assert.equal(startSnapshot.question.introPreview,undefined);assert.equal(startSnapshot.question.options,undefined);
 await player.locator('#answers .option').first().waitFor({state:'visible',timeout:20000});
 await host.locator('#answers .option').first().waitFor({state:'visible',timeout:20000});
 await tv.getByText(question.prompt,{exact:true}).waitFor({state:'visible',timeout:20000});
 for(const p of devices)assert.deepEqual(await p.evaluate(()=>window.mqIntroCheck()),{seen:true,leaked:false});
 for(const [width,height] of [[390,844],[360,640],[844,390],[1280,720]]){await player.setViewportSize({width,height});await player.waitForTimeout(200);const layout=await player.evaluate(()=>{const rect=n=>{const b=n.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right};};return {height:innerHeight,width:innerWidth,documentHeight:document.documentElement.scrollHeight,controls:[...document.querySelectorAll('#answers .option')].map(rect),prompt:rect(document.querySelector('#round h2'))};});assert.ok(layout.controls.length>=4,JSON.stringify(layout));assert.ok(layout.documentHeight<=height+4,JSON.stringify(layout));for(const x of [...layout.controls,layout.prompt])assert.ok(x.top>=-3&&x.bottom<=height+3&&x.left>=-3&&x.right<=width+3,JSON.stringify({width,height,x}));}
 await player.locator('#answers .option').first().click();await host.locator('#answers .option').first().click();await tv.locator('.tv-scoreboard').waitFor({state:'visible',timeout:20000});assert.deepEqual(errors,[]);
 // Independent sports smoke: real room creation, main join route, TV, timed touch input.
 await host.goto(base);await host.locator('#create').click();await host.getByText('MobiSports (testing)',{exact:true}).click();
 await host.getByRole('button',{name:'Crear sala de tenis'}).click();await host.locator('.code').waitFor();
 const initialProfile=await (await fetch(base+'/api/sports/profile',{headers:{Authorization:'Bearer '+a.token}})).json();assert.equal(initialProfile.profile.played,0);const sportsCode=await host.locator('.code').textContent();assert.match(sportsCode,/^S[A-F0-9]{5}$/);
 await player.goto(base+'/?join='+sportsCode);await player.getByRole('button',{name:'Entrar en la sala',exact:true}).click();await player.locator('.code').waitFor();
 assert.equal(await host.getByRole('button',{name:'Empezar partido'}).isDisabled(),true);
 await tv.goto(base+'/sports.html?screen='+sportsCode);await tv.locator('.qr').waitFor();
 await host.locator('.person strong').filter({hasText:'Browser Player'}).first().waitFor();assert.equal(await host.getByRole('button',{name:'Empezar partido'}).isDisabled(),true);await host.bringToFront();
 await host.evaluate(()=>{if(!window.DeviceMotionEvent)window.DeviceMotionEvent=class extends Event{};Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});if(typeof window.DeviceMotionEvent.requestPermission==='function')Object.defineProperty(window.DeviceMotionEvent,'requestPermission',{configurable:true,value:async()=>'granted'});});
 await host.getByRole('button',{name:'Activar raqueta',exact:true}).click();
 await host.getByRole('button',{name:'Calibrando…',exact:true}).waitFor();
 await host.evaluate(async()=>{window.testMotion=(x=0,y=0,z=0,rotation=0)=>{const event=new Event('devicemotion');Object.defineProperties(event,{acceleration:{value:{x,y,z}},accelerationIncludingGravity:{value:{x,y:y+9.81,z}},rotationRate:{value:{alpha:rotation,beta:0,gamma:0}}});window.dispatchEvent(event);};const timer=setInterval(()=>window.testMotion(),35);await new Promise(r=>setTimeout(r,2300));clearInterval(timer);});
 await request('/api/sports/'+sportsCode+'/ready',b.token,{ready:true});const readyState=await (await fetch(base+'/api/sports/'+sportsCode+'/state')).json();assert.ok(readyState.state.players.every(p=>p.ready),JSON.stringify(readyState.state.players.map(p=>({name:p.name,ready:p.ready}))));await host.getByRole('button',{name:'Empezar partido'}).click();
 await tv.locator('.court').waitFor();await tv.locator('#tv-grip-intro').waitFor({state:'visible'});await host.bringToFront();
 assert.equal(await host.getByRole('button',{name:'GOLPEAR',exact:true}).count(),0);
 // Exercise real browser motion handling with synthetic sensor events, not direct hit requests.
 const snapshot=async()=> (await (await fetch(base+'/api/sports/'+sportsCode+'/state')).json()).state;
 let s=await snapshot(),ball=s.match.ball;
 await new Promise(r=>setTimeout(r,Math.max(0,ball.start-Date.now()+70)));
 await host.evaluate(()=>window.testMotion(0,4.2,0));
 const waitBall=async old=>{for(let i=0;i<35;i++){const s=await snapshot();if(s.match?.ball?.id!==old&&s.match?.ball)return s;await new Promise(r=>setTimeout(r,40));}throw Error('Motion did not advance ball '+old);};
 const launched=await waitBall(ball.id);ball=launched.match.ball;assert.equal(ball.kind,'toss');
 await new Promise(r=>setTimeout(r,Math.max(0,ball.at-Date.now()-550)));
 await host.evaluate(()=>window.testMotion(2.2,0,0,80));
 const returned=await waitBall(ball.id);const stroke={ok:true,state:returned};assert.equal(returned.match.ball.kind,'serve');assert.equal(returned.match.ball.fault,null);assert.equal(returned.match.ball.letServe,false);
 assert.equal(stroke.state.match.tennis.points[0],0);assert.equal(stroke.state.match.rally,1);
 // Verify authenticated controller WebSocket, not just HTTP input.
 const grant=await request('/api/sports/'+sportsCode+'/ticket',b.token,{});const wsResult=await player.evaluate(async({url,ticket,ball})=>{return new Promise((resolve,reject)=>{const ws=new WebSocket(url.replace(/^http/,'ws')+'?ticket='+ticket);const timer=setTimeout(()=>{ws.close();reject(Error('controller websocket timeout'));},4000);ws.onopen=()=>setTimeout(()=>ws.send(JSON.stringify({type:'hit',request:'ci-return',data:{ball:ball.id,power:.45,dir:0,style:'drive'}})),Math.max(0,ball.at-Date.now()));ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='hit-result'){clearTimeout(timer);ws.close();resolve(m);}};ws.onerror=()=>{clearTimeout(timer);reject(Error('controller websocket error'));};});},{url:base+'/api/sports/'+sportsCode+'/live',ticket:grant.ticket,ball:stroke.state.match.ball});assert.equal(wsResult.ok,true,JSON.stringify(wsResult));
 await tv.bringToFront();await tv.locator('.court[data-renderer="three"][data-physics="rapier"],.court[data-render-error]').waitFor({timeout:20000});assert.equal(await tv.locator('.court').getAttribute('data-render-error'),null,'Three.js renderer must not fall back due to a runtime error');assert.match(await tv.locator('.court').getAttribute('data-racket-hands'),/slot-0-0:right,slot-1-0:right/);assert.equal(await tv.locator('.court').getAttribute('data-player-meters'),'slot-0-0,slot-1-0');assert.ok(await tv.locator('.court').evaluate(c=>c.width>=c.clientWidth&&c.height>=c.clientHeight),'TV render buffer must not be smaller than its canvas');assert.equal(await tv.locator('.tv-tennis-overlay').textContent().then(s=>s.includes('RALLY')),false);assert.deepEqual(errors,[]);
 console.log('PASS: sports create, join, real Three.js frames, Rapier initialization and timed hit.');
 // Tournament integration: only two of three members play, the third sees the standings.
 const third=await request('/api/guest',null,{name:'Tournament Guest'}),cup=await request('/api/sports',a.token,{goal:1,format:'singles',tournament:true}),cupCode=cup.state.code;
 await request('/api/sports/'+cupCode+'/join',b.token,{});await request('/api/sports/'+cupCode+'/join',third.token,{});
 const spectator=await page(third.token,{width:390,height:844});await spectator.goto(base+'/sports.html?join='+cupCode);await spectator.locator('.code').waitFor();
 await tv.goto(base+'/sports.html?screen='+cupCode);await tv.locator('.qr').waitFor();
 for(const member of [a,b,third])await request('/api/sports/'+cupCode+'/ready',member.token,{ready:true,hand:1});
 const launchedCup=await request('/api/sports/'+cupCode+'/start',a.token,{});assert.equal(launchedCup.state.tournament.fixtures.length,3);assert.equal(launchedCup.state.match.settings.format,'singles');assert.equal(Object.values(launchedCup.state.match.slots).length,2);await spectator.getByText('Estás de espectador. Sigue el partido en la televisión.',{exact:true}).waitFor();await spectator.locator('.tournament-row').first().waitFor();assert.equal(await spectator.locator('.tournament-row').count(),3);assert.deepEqual(errors,[]);
 console.log('PASS: round-robin tennis tournament creation, active fixture and spectator UI.');
 // Expert-only legendary rival: verify the actual 3D character and intro, not just its name.
 const boss=await request('/api/sports',a.token,{goal:1,format:'singles',difficulty:'Experto'}),bossCode=boss.state.code;
 await tv.goto(base+'/sports.html?screen='+bossCode);await tv.locator('.qr').waitFor();
 await tv.getByText('Matt · CPU',{exact:true}).waitFor();
 await request('/api/sports/'+bossCode+'/ready',a.token,{ready:true,hand:1});
 const startedBoss=await request('/api/sports/'+bossCode+'/start',a.token,{});
 assert.equal(Object.values(startedBoss.state.match.slots).filter(s=>s.cpuStyle==='legend').length,1);
 await tv.locator('.matt-banner').waitFor({state:'visible'});
 await tv.locator('.court[data-renderer="three"][data-legend="Matt"],.court[data-render-error]').waitFor({timeout:20000});
 assert.equal(await tv.locator('.court').getAttribute('data-render-error'),null);
 assert.equal(await tv.locator('.court').getAttribute('data-legend'),'Matt');
 const poseTicket=await request('/api/sports/'+bossCode+'/ticket',a.token,{});await tv.evaluate(({url,ticket})=>{const ws=new WebSocket(url.replace(/^http/,'ws')+'?ticket='+ticket);window.poseTestSocket=ws;ws.onopen=()=>{window.poseTestTimer=setInterval(()=>ws.send(JSON.stringify({type:'pose',pose:{pitch:.5,roll:.2,yaw:.7,axis:[.5,.866,0],face:[0,0,1],swing:[.5,.3,.1],power:.85,tracked:true}})),70);};},{url:base+'/api/sports/'+bossCode+'/live',ticket:poseTicket.ticket});await tv.locator('.court[data-live-rackets*="slot-0-0"]').waitFor({timeout:5000});await tv.evaluate(()=>{clearInterval(window.poseTestTimer);window.poseTestSocket.close();});
 assert.deepEqual(errors,[]);
 console.log('PASS: expert legendary Matt avatar and TV introduction.');
 console.log('PASS: mobile home (5 sizes), lobby, 2 players, browser TV, 4 viewport sizes, real answer/reveal flow.');
}finally{await browser.close();}
