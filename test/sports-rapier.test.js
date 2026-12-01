import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeCourtPhysics} from '../src/sports-rapier.js';
test('Rapier court CCD keeps a fast loose ball from tunnelling through the floor',async()=>{const court=await makeCourtPhysics('hard');try{const e={key:1,at:0,p:{x:1,y:2,z:5},v:{x:1,y:-22,z:0}};let p;for(let t=0;t<=500;t+=16){p=court.sample(e,t);assert.ok(p&&Number.isFinite(p.y));assert.ok(p.y>=-.1,JSON.stringify(p));}assert.ok(p.x>1);}finally{court.dispose();}});
