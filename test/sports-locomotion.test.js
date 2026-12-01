import {test} from 'node:test';
import assert from 'node:assert/strict';
import {playerPosition} from '../public/sports-locomotion.js';
test('player cannot teleport and accelerates gradually',()=>{const p={from:{x:0,z:0},to:{x:10,z:0},start:0,speed:6};assert.deepEqual(playerPosition(p,0),p.from);assert.ok(playerPosition(p,500).x<3);assert.ok(playerPosition(p,1000).x<6);assert.deepEqual(playerPosition(p,3000),p.to);});
