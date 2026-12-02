import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sensitivityThreshold,motionSample,gesture,peakGesture,detectToss,racketPose,detectServeStrike,calibrationQuality,naturalRacketFrame,racketAxes,liveSwingPower} from '../public/sports-motion.js';
test('sensitivity and noisy calibration are bounded',()=>{assert.ok(sensitivityThreshold(0,'high')<sensitivityThreshold(0,'low'));assert.equal(sensitivityThreshold(100),24);});
test('one continuous swing produces one event, another requires quiet',()=>{const d={},strong={mag:18,rotation:190,horizontal:9},quiet={mag:0,rotation:0,horizontal:0};assert.ok(gesture(d,strong,8,100));assert.equal(gesture(d,strong,8,600),null);gesture(d,quiet,8,650);gesture(d,quiet,8,740);assert.ok(gesture(d,strong,8,900));});
test('gravity fallback ignores the first reading and invalid samples',()=>{const e={accelerationIncludingGravity:{x:1,y:2,z:9}};const first=motionSample(e);assert.equal(first.sample,null);assert.equal(motionSample(e,first.previous).sample.mag,0);assert.equal(motionSample({}).sample,null);});
test('landscape and handedness affect aim without unbounded power',()=>{const {sample}=motionSample({acceleration:{x:0,y:20,z:0}},null,90);assert.ok(sample.horizontal<0);const a=gesture({},sample,8,100,0,1),b=gesture({},sample,8,100,0,-1);assert.equal(a.dir,b.dir);assert.notEqual(a.stroke,b.stroke);assert.ok(a.power<=1);});

test('short peak sampling favors the strongest swing instead of the initial threshold',()=>{const d={},a={mag:9,rotation:120,horizontal:2,vertical:1},b={mag:22,rotation:230,horizontal:20,vertical:1};assert.equal(peakGesture(d,a,8,100),null);assert.equal(peakGesture(d,b,8,120),null);const hit=peakGesture(d,b,8,140);assert.ok(hit.power>.8);assert.ok(hit.dir>.6);assert.equal(hit.delay,20);assert.equal(peakGesture(d,b,8,180),null);});

test('calibrated gravity projection helps tilted racket interpret upward motion',()=>{const s={mag:12,rotation:100,horizontal:2,vertical:2,up:11};const a=gesture({upSign:1},s,8,100),b=gesture({},s,8,100);assert.ok(a.vertical>b.vertical);});

test('small toss works in upright, sideways and flat grips but not idle noise',()=>{for(const sample of [{mag:3.2,vertical:-3.2},{mag:3.2,forward:3.2},{mag:3.2,horizontal:3.2}])assert.equal(detectToss({},sample,8,100,.2).style,'toss');assert.equal(detectToss({},{mag:.4,rotation:0},8,100,.2),null);});
test('racket orientation is relative to calibration and wraps compass angles',()=>{const p=racketPose({alpha:5,beta:30,gamma:15},{alpha:355,beta:0,gamma:0},0,-1);assert.ok(p.pitch>.5);assert.ok(p.yaw>0&&p.yaw<.2);assert.equal(p.hand,-1);assert.equal(racketPose({alpha:null},{}),null);});

test('gentle and rotation-heavy gestures are detected without a large acceleration',()=>{const threshold=sensitivityThreshold(0);assert.ok(gesture({}, {mag:5.2,rotation:40,horizontal:4},threshold,100));assert.ok(gesture({}, {mag:1,rotation:200,horizontal:0,twist:170},threshold,100));});

test('second serve gesture recognizes a gentle flick independently of toss',()=>{const lift=detectToss({}, {mag:3.2,rotation:0},5,100,.2);assert.ok(lift);const d={};const hit=detectServeStrike(d,{mag:2.9,rotation:35,horizontal:1.2},5,700,.2);assert.ok(hit);assert.ok(hit.power>=.24);assert.equal(detectServeStrike(d,{mag:3,rotation:100},5,720,.2),null);assert.ok(detectServeStrike({}, {mag:.5,rotation:130,horizontal:0,twist:100},5,800,.2));});

test('very light serve flick registers at normal sensitivity',()=>{const s=detectServeStrike({}, {mag:2.1,rotation:30,horizontal:1},sensitivityThreshold(0),100,0);assert.ok(s);});

test('very gentle serve wrist flick is accepted while idle noise is not',()=>{assert.ok(detectServeStrike({}, {mag:.3,rotation:70,horizontal:0,twist:70},5,1000,.2));assert.equal(detectServeStrike({}, {mag:.2,rotation:3,horizontal:0},5,1000,.2),null);});

test('calibration rejects unstable samples and accepts a still device',()=>{assert.equal(calibrationQuality([0,0]).ready,false);assert.equal(calibrationQuality(Array(20).fill(.25)).ready,true);assert.equal(calibrationQuality(Array(20).fill(5)).ready,false);});

test('upright racket recognizes horizontal swings without rolling the phone flat',()=>{const baseline={alpha:0,beta:90,gamma:0},s=motionSample({acceleration:{x:10,y:0,z:0},rotationRate:{alpha:0,beta:0,gamma:100}}).sample,f=naturalRacketFrame(s,baseline,baseline);assert.ok(f.horizontal>9);assert.ok(Math.abs(f.vertical)<.01);assert.ok(f.twist>90);assert.equal(f.natural,true);const hit=gesture({},f,4.5,100);assert.ok(hit.dir>.9);assert.ok(Math.abs(hit.vertical)<.01);const turned=naturalRacketFrame({...s,device:{x:0,y:0,z:-10}}, {alpha:90,beta:90,gamma:0},baseline);assert.ok(turned.horizontal< -9);const opposite=naturalRacketFrame({...s,device:{x:0,y:0,z:10}}, {alpha:90,beta:90,gamma:0},baseline);assert.ok(opposite.horizontal>9);});

test('racket face and long axis follow calibrated upright grip and full wrist turn',()=>{const upright={alpha:0,beta:90,gamma:0},a=racketAxes(upright,upright),b=racketAxes({alpha:90,beta:90,gamma:0},upright);assert.ok(a.axis[1]>.99);assert.ok(Math.abs(a.face[2])>.99);assert.ok(Math.abs(b.face[0])>.99);assert.ok(b.axis[1]>.99);assert.ok(liveSwingPower({mag:15,rotation:200})>.8);});


test('natural swing directions and anatomical forehand/backhand mirror for either hand',()=>{
 const base={alpha:0,beta:90,gamma:0};
 for(const sign of [-1,1]){
  const raw=motionSample({acceleration:{x:sign*12,y:0,z:0},rotationRate:{alpha:0,beta:0,gamma:0}}).sample;
  const s=naturalRacketFrame(raw,base,base);
  const a=gesture({},s,4.5,100,0,1),b=gesture({},s,4.5,100,0,-1);
  assert.equal(Math.sign(a.dir),sign);assert.equal(a.dir,b.dir);
  assert.equal(a.stroke,sign<0?'forehand':'backhand');assert.equal(b.stroke,sign>0?'forehand':'backhand');
 }
});
test('braking acceleration and opposite wrist twist do not reverse the initial natural swing',()=>{
 for(const sign of [-1,1]){
  const d={},sample=(horizontal,mag,twist)=>({natural:true,horizontal,mag,rotation:130,vertical:0,twist,tipHorizontal:0});
  assert.equal(peakGesture(d,sample(sign*3,3,0),5,80),null);
  assert.equal(peakGesture(d,sample(sign*9,9,-sign*130),5,100),null);
  assert.equal(peakGesture(d,sample(sign*14,14,-sign*130),5,120),null);
  const hit=peakGesture(d,sample(-sign*22,22,-sign*130),5,155);
  assert.ok(hit);assert.equal(Math.sign(hit.dir),sign);assert.equal(hit.stroke,sign<0?'forehand':'backhand');
 }
});
test('upright wrist rotation around the shaft does not aim the ball sideways; actual tip motion can',()=>{
 const base={alpha:0,beta:90,gamma:0};
 const sample=rate=>naturalRacketFrame(motionSample({acceleration:{x:0,y:0,z:0},rotationRate:rate}).sample,base,base);
 const yaw=sample({alpha:0,beta:0,gamma:250}),tip=sample({alpha:250,beta:0,gamma:0});
 assert.ok(Math.abs(yaw.tipHorizontal)<.01);assert.equal(gesture({},yaw,4.5,100).dir,0);
 assert.ok(gesture({},tip,4.5,100).dir<-.5);
});
test('court forward is away from the screen-facing player and gravity-only rotation is not lateral acceleration',()=>{
 const base={alpha:0,beta:90,gamma:0};
 const forward=naturalRacketFrame(motionSample({acceleration:{x:0,y:0,z:-8}}).sample,base,base);
 assert.ok(forward.forward>7.9);
 const gravity=motionSample({accelerationIncludingGravity:{x:0,y:9.81,z:0}},{x:0,y:0,z:9.81}).sample;
 const world=naturalRacketFrame(gravity,base,base);assert.ok(world.mag<.01);assert.ok(Math.abs(world.horizontal)<.01);
});
