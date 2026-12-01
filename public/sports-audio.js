// Layered procedural tennis Foley: short felt/string transients, resonances, surface
// impacts, stereo ambience and individually spaced claps. No external audio rights.
export function createTennisAudio(ctx){
 const master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();master.gain.value=.78;compressor.threshold.value=-16;compressor.ratio.value=3;master.connect(compressor);compressor.connect(ctx.destination);
 const rate=ctx.sampleRate,noise=ctx.createBuffer(1,rate*3,rate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const crowdBuffer=ctx.createBuffer(2,rate*8,rate);
 for(let c=0;c<2;c++){let a=0,b=0,d=0;const ch=crowdBuffer.getChannelData(c);for(let i=0;i<ch.length;i++){const t=i/rate,n=Math.random()*2-1;a=.984*a+.016*n;b=.91*b+.09*n;d=.70*d+.30*n;const env=.65+.13*Math.sin(t*Math.PI*.5+c)+.08*Math.sin(t*Math.PI*1.25+c*2);ch[i]=(a*2.7+(b-a)*.52+(d-b)*.12)*env;}}
 const crowd=ctx.createBufferSource(),bed=ctx.createGain();crowd.buffer=crowdBuffer;crowd.loop=true;bed.gain.value=0;crowd.connect(bed);bed.connect(master);crowd.start();
 let active=false,muted=false,tension=0;
 const volume=()=>bed.gain.setTargetAtTime(active&&!muted?.23+tension*.24:0,ctx.currentTime,.45);
 function output(node,pan){if(typeof ctx.createStereoPanner==='function'){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan||0));node.connect(p);p.connect(master);}else node.connect(master);}
 function burst(freq,level,duration,when,q=.9,pan=0){const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(level,when+.003);g.gain.exponentialRampToValueAtTime(.0001,when+duration);src.connect(f);f.connect(g);output(g,pan);src.start(when,Math.random()*1.1);src.stop(when+duration+.01);}
 function resonance(freq,level,duration,t,pan=0){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.83,t+duration);g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);output(g,pan);o.start(t);o.stop(t+duration+.01);}
 function clap(t,pan,level){burst(1050,level,.052,t,.72,pan);burst(3100,level*.50,.027,t+.003,.9,pan);}
 return {setTension(v){if(Math.abs(tension-v)>.05){tension=v;volume();}},setActive(v){if(active!==v){active=v;volume();}},setMuted(v){muted=v;master.gain.setTargetAtTime(v?0:.78,ctx.currentTime,.08);volume();},play(type,detail={}){
 if(muted||ctx.state!=='running')return;const t=ctx.currentTime,p=detail.power??.65,k=detail.kind,surface=detail.surface||'hard',pan=(detail.x||0)/7,j=.92+Math.random()*.16;
 if(type==='hit'){const snap=(.14+p*.30)*j;burst((k==='slice'?2700:k==='topspin'?2200:k==='drop'?1450:1850)*j,snap,.045,t,.75,pan);burst(650*j,snap*.52,.085,t+.002,.88,pan);burst(3800*j,snap*.32,.019,t,.8,pan);resonance((k==='serve'?220:300)*j,snap*.16,.056,t,pan);if(p>.65)burst(500,snap*.12,.16,t+.012,.45,pan);}
 else if(type==='bounce'){const f=(surface==='clay'?440:surface==='grass'?320:720)*j;burst(f,.26*p,.065,t,.8,pan);burst(f*2.1,.10*p,.026,t,.8,pan);resonance(115*j,.043*p,.048,t,pan);if(surface==='clay')burst(2500,.055*p,.09,t+.006,.55,pan);}
 else if(type==='net'){burst(650,.18,.11,t,.9,pan);burst(2200,.15,.25,t+.013,1.3,pan);}
 else if(type==='point'){burst(500,.13,1.6,t,.45);burst(1100,.11,1.9,t+.07,.6);for(let i=0;i<35;i++)clap(t+.06+Math.random()*1.55,Math.random()*1.6-.8,.052+Math.random()*.07);}
 else if(type==='toss'){burst(850,.018,.07,t,.7,pan);}
 else if(type==='legend'){resonance(110,.10,.38,t);resonance(165,.09,.38,t+.19);resonance(220,.11,.45,t+.39);burst(850,.10,.8,t+.25,.65);}
 else if(type==='ready'){resonance(620,.035,.11,t);}
 }};}
