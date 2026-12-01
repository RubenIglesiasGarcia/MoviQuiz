import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,swing,advance,due,windowMs} from '../sports-tennis.js';
const players=[{id:'a'},{id:'b'},{id:'c'},{id:'d'}];
test('sports accepts only singles or doubles, assigns alternating teams',()=>{assert.throws(()=>newMatch(players.slice(0,3)));assert.deepEqual(newMatch(players,7,0).teams,[['a','c'],['b','d']]);});
test('server accepts only the intended player, current ball and timing window',()=>{const m=newMatch(players.slice(0,2),7,1000),b=m.ball;assert.equal(swing(m,'b',{ball:b.id},b.at).ok,false);assert.equal(swing(m,'a',{ball:b.id},b.at-windowMs-1).ok,false);assert.equal(swing(m,'a',{ball:b.id+1},b.at).ok,false);assert.equal(swing(m,'a',{ball:b.id,dir:1,power:1},b.at).ok,true);assert.equal(m.ball.target,'b');assert.equal(m.rally,1);assert.equal(swing(m,'a',{ball:b.id},b.at).ok,false);});
test('missed shot scores once; next serve is scheduled',()=>{const m=newMatch(players.slice(0,2),7,1000);assert.equal(advance(m,due(m)),true);assert.deepEqual(m.score,[0,1]);assert.equal(advance(m,m.next-1),false);assert.equal(advance(m,m.next),true);assert.equal(m.phase,'play');});
test('two point margin and hard cap finish a match',()=>{const m=newMatch(players.slice(0,2),5,0);m.score=[4,4];advance(m,due(m));assert.equal(m.phase,'point');m.score=[8,9];advance(m,m.next);m.ball.team=0;advance(m,due(m));assert.equal(m.phase,'finished');assert.equal(due(m),null);});
test('latency compensation is bounded and malformed motion is harmless',()=>{const m=newMatch(players.slice(0,2),7,0),b=m.ball;assert.equal(swing(m,b.target,{ball:b.id,lag:999999},b.at+900).ok,false);assert.equal(swing(m,b.target,{ball:b.id,lag:0,power:NaN,dir:Infinity},b.at).ok,true);assert.ok(Number.isFinite(m.ball.at));});

test('doubles serve rotates through all four players after pairs of points',()=>{const m=newMatch(players,11,0),servers=[];for(let i=0;i<8;i++){servers.push(m.ball.target);advance(m,due(m));advance(m,m.next);}assert.deepEqual(servers,['a','a','b','b','c','c','d','d']);});
