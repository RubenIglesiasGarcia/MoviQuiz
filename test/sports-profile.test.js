import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyProfile,rank,arenaUnlock,recordResult} from '../public/sports-profile.js';
test('progression is bounded and repeated result cannot award experience twice',()=>{let p=emptyProfile();const e={id:'match-1',won:true,hits:20,perfect:10,fastServes:2,record:10};p=recordResult(p,e);assert.equal(p.played,1);assert.equal(p.wins,1);assert.equal(recordResult(p,e).xp,p.xp);assert.equal(arenaUnlock(p,'night'),false);for(let i=2;i<12;i++)p=recordResult(p,{...e,id:'match-'+i});assert.ok(rank(p)>=3);assert.ok(arenaUnlock(p,'night'));});

test('defeating Matt grants bonus XP and persistent achievement once per match',()=>{const event={id:'boss',won:true,beatMatt:true},p=recordResult(emptyProfile(),event);assert.equal(p.mattWins,1);assert.equal(p.xp,165);assert.equal(recordResult(p,event).mattWins,1);assert.equal(recordResult(emptyProfile(),{...event,won:false}).mattWins,0);});
