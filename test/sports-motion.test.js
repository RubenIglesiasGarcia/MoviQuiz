import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sensitivityThreshold,motionSample,gesture} from '../public/sports-motion.js';
test('sensitivity and noisy calibration are bounded',()=>{assert.ok(sensitivityThreshold(0,'high')<sensitivityThreshold(0,'low'));assert.equal(sensitivityThreshold(100),24);});
test('one continuous swing produces one event, another requires quiet',()=>{const d={},strong={mag:18,rotation:190,horizontal:9},quiet={mag:0,rotation:0,horizontal:0};assert.ok(gesture(d,strong,8,100));assert.equal(gesture(d,strong,8,600),null);gesture(d,quiet,8,650);gesture(d,quiet,8,740);assert.ok(gesture(d,strong,8,900));});
test('gravity fallback ignores the first reading and invalid samples',()=>{const e={accelerationIncludingGravity:{x:1,y:2,z:9}};const first=motionSample(e);assert.equal(first.sample,null);assert.equal(motionSample(e,first.previous).sample.mag,0);assert.equal(motionSample({}).sample,null);});
test('landscape and handedness affect aim without unbounded power',()=>{const {sample}=motionSample({acceleration:{x:0,y:20,z:0}},null,90);assert.ok(sample.horizontal<0);const a=gesture({},sample,8,100,0,1),b=gesture({},sample,8,100,0,-1);assert.equal(a.dir,b.dir);assert.notEqual(a.stroke,b.stroke);assert.ok(a.power<=1);});
