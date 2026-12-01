import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sensitivityThreshold,motionSample,gesture,peakGesture} from '../public/sports-motion.js';
test('sensitivity and noisy calibration are bounded',()=>{assert.ok(sensitivityThreshold(0,'high')<sensitivityThreshold(0,'low'));assert.equal(sensitivityThreshold(100),24);});
test('one continuous swing produces one event, another requires quiet',()=>{const d={},strong={mag:18,rotation:190,horizontal:9},quiet={mag:0,rotation:0,horizontal:0};assert.ok(gesture(d,strong,8,100));assert.equal(gesture(d,strong,8,600),null);gesture(d,quiet,8,650);gesture(d,quiet,8,740);assert.ok(gesture(d,strong,8,900));});
test('gravity fallback ignores the first reading and invalid samples',()=>{const e={accelerationIncludingGravity:{x:1,y:2,z:9}};const first=motionSample(e);assert.equal(first.sample,null);assert.equal(motionSample(e,first.previous).sample.mag,0);assert.equal(motionSample({}).sample,null);});
test('landscape and handedness affect aim without unbounded power',()=>{const {sample}=motionSample({acceleration:{x:0,y:20,z:0}},null,90);assert.ok(sample.horizontal<0);const a=gesture({},sample,8,100,0,1),b=gesture({},sample,8,100,0,-1);assert.equal(a.dir,b.dir);assert.notEqual(a.stroke,b.stroke);assert.ok(a.power<=1);});

test('short peak sampling favors the strongest swing instead of the initial threshold',()=>{const d={},a={mag:9,rotation:120,horizontal:2,vertical:1},b={mag:22,rotation:230,horizontal:20,vertical:1};assert.equal(peakGesture(d,a,8,100),null);assert.equal(peakGesture(d,b,8,120),null);const hit=peakGesture(d,b,8,140);assert.ok(hit.power>.8);assert.ok(hit.dir>.6);assert.equal(hit.delay,40);assert.equal(peakGesture(d,b,8,180),null);});

test('calibrated gravity projection helps tilted racket interpret upward motion',()=>{const s={mag:12,rotation:100,horizontal:2,vertical:2,up:11};const a=gesture({upSign:1},s,8,100),b=gesture({},s,8,100);assert.ok(a.vertical>b.vertical);});
