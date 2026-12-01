// Small procedural stadium soundscape, no downloads or third-party audio assets.
export function createTennisAudio(ctx){
 const master=ctx.createGain();master.gain.value=.78;master.connect(ctx.destination);
 const rate=ctx.sampleRate,noise=ctx.createBuffer(1,rate*3,rate),data=noise.getChannelData(0);let brown=0;
 for(let i=0;i<data.length;i++){brown=(brown+Math.random()*.045-.0225)/1.024;data[i]=brown*3.1+(Math.random()*2-1)*.26;}
 const crowd=ctx.createBufferSource(),room=ctx.createBiquadFilter(),bed=ctx.createGain();crowd.buffer=noise;crowd.loop=true;room.type='bandpass';room.frequency.value=720;room.Q.value=.55;bed.gain.value=0;crowd.connect(room);room.connect(bed);bed.connect(master);crowd.start();
 let active=false,muted=false,tension=0;
 const volume=()=>bed.gain.setTargetAtTime(active&&!muted?.045+tension*.085:0,ctx.currentTime,.35);
 function burst(freq,level,duration,when=ctx.currentTime,q=.9){const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(level,when+.009);g.gain.exponentialRampToValueAtTime(.0001,when+duration);src.connect(f);f.connect(g);g.connect(master);src.start(when,Math.random()*1.1);src.stop(when+duration+.03);}
 function tone(freq,level,duration,t=ctx.currentTime){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.58,t+duration);g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.01);}
 return {setTension(v){if(Math.abs(tension-v)>.05){tension=v;volume();}},setActive(v){if(active!==v){active=v;volume();}},setMuted(v){muted=v;master.gain.setTargetAtTime(v?0:.78,ctx.currentTime,.08);volume();},play(type,detail={}){
 if(muted||ctx.state!=='running')return;const t=ctx.currentTime,p=detail.power??.5,k=detail.kind,surface=detail.surface||'hard';
 if(type==='hit'){burst(k==='slice'?1900:k==='topspin'?1450:k==='drop'?850:k==='volley'?1550:1050,.13+p*.22,.08+p*.05,t,1.0);tone(k==='serve'||k==='smash'?210:290,.10+p*.09,.085,t);if(p>.65)burst(720,.09,.19,t-.0);}
 else if(type==='bounce'){burst(surface==='clay'?450:surface==='grass'?280:650,.14,.085,t);tone(surface==='grass'?100:165,.075,.09,t);}
 else if(type==='net'){burst(1800,.13,.22,t,1.6);tone(100,.05,.1,t);}
 else if(type==='point'){burst(870,.14,.95,t,.55);burst(1500,.13,1.25,t+.12,.5);for(let i=0;i<14;i++)burst(1400+i%3*450,.045,.045,t+.12+i*.07+Math.random()*.06,1.2);}
 else if(type==='toss'){burst(1200,.035,.15,t);}
 else if(type==='legend'){tone(110,.10,.38,t);tone(165,.09,.38,t+.19);tone(220,.11,.45,t+.39);burst(850,.10,.8,t+.25,.65);}
 else if(type==='ready'){tone(620,.035,.11,t);}
 }};}
