import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTournament,recordTournament,tournamentRanking} from '../public/sports-competition.js';
import {newMatch} from '../sports-tennis.js';
import {tacticalAim,matchPressure} from '../public/sports-tactics.js';
test('four-person round robin records six distinct fixtures and ignores duplicate results',()=>{const p=['a','b','c','d'].map(id=>({id})),t=createTournament(p);assert.equal(t.fixtures.length,6);assert.equal(new Set(t.fixtures.map(f=>[...f].sort().join(','))).size,6);for(const pair of t.fixtures){const m=newMatch(pair.map(id=>p.find(x=>x.id===id)),1,0);m.phase='finished';m.score=[1,0];m.tennis.total=[4,2];assert.ok(recordTournament(t,m));assert.equal(recordTournament(t,m),false);}assert.ok(t.finished);assert.equal(tournamentRanking(t)[0].wins,3);assert.ok(t.standings.every(x=>x.played===3));});
test('tactical CPU varies play when opponent is deep or near net',()=>{const b={team:1,to:1,slot:'c',contact:{x:0,z:9},kind:'drive'},m={slots:{c:{cpuStyle:'tactical'}},teams:[['a'],['c']],plans:{a:{from:{x:0,z:-10}}}};assert.equal(tacticalAim(b,m,3,.3).style,'drop');m.plans.a.from.z=-4;assert.equal(tacticalAim(b,m,3,.3).style,'lob');});
test('recognizes match points and deuce',()=>{assert.equal(matchPressure({points:[3,2],games:[0,0],goal:1,server:0}),'BOLA DE PARTIDO');assert.equal(matchPressure({points:[4,4],games:[0,0],goal:3}),'IGUALES');});

test('CPU exploits repeated late timing and changes pace against early contact',()=>{const b={team:1,to:1,slot:'c',contact:{x:0,z:9},kind:'drive'},m={slots:{c:{cpuStyle:'defensive'}},teams:[['a'],['c']],telemetry:{patterns:[{count:8,late:7},{}]}};assert.equal(tacticalAim(b,m,3,.8).style,'drive');m.telemetry.patterns[0]={count:8,early:7};assert.equal(tacticalAim(b,m,3,.8).style,'lob');});

test('best of three match point is the second game, not the third',()=>{assert.equal(matchPressure({target:2,goal:3,points:[3,2],games:[1,1],server:1}),'BOLA DE PARTIDO');});
