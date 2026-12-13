import test from 'node:test';
import assert from 'node:assert/strict';
import {officialPacks,builtinPack} from '../community-packs.js';
import {packAPI,loadPackSelection} from '../question-packs.js';
import {selectedContest,questionFingerprint} from '../party.js';
import {difficultyIds} from '../public/difficulty.js';
import {grade,validateQuestions} from '../game.js';

const packs=[
 ['6c65616775656f666c656732','League of Legends',100],
 ['667574626f6c7175697a3031','Fútbol',150],
];
const host={id:'themed-quiz-host',guest:true};
const emptyBatchDB={prepare(){return {bind(){return this},async run(){}}},async batch(){return [{results:[]},{results:[]},{results:[]}]}};

test('both themes are in the official catalog and are discoverable by guests',async()=>{
 const result=await packAPI({DB:emptyBatchDB},host,'list');
 assert.equal(result.status,200);
 const catalog=await result.json();
 for(const [id,title,minimum] of packs){
  const entry=catalog.official.find(p=>p.id===id);
  assert.ok(entry?.builtin);
  assert.equal(entry.title,title);
  assert.ok(entry.count>=minimum);
  assert.ok(catalog.community.some(p=>p.id===id));
  assert.equal(officialPacks.filter(p=>p.id===id).length,1);
 }
});

for(const [id,title,minimum] of packs)test(title+' supports all difficulty levels and full-pack games without duplicates',async()=>{
 const pack=builtinPack(id), all=pack.questions;
 assert.ok(all.length>=minimum);
 assert.equal(pack.count,all.length);
 assert.equal(new Set(all.map(questionFingerprint)).size,all.length);
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 const positions=[0,0,0,0];
 for(const q of all){
  assert.equal(q.options.length,4);
  assert.ok(difficultyIds.includes(q.difficulty),q.prompt);
  assert.ok(grade(validateQuestions([q])[0],q.correct),q.prompt);
  positions[q.correct]++;
 }
 assert.ok(Math.max(...positions)-Math.min(...positions)<=1);
 const selection={standard:false,categories:null,packIds:[id]};
 const source=await loadPackSelection({},host,selection);
 const answerByPrompt=new Map(all.map(q=>[q.prompt,q.options[q.correct]]));
 for(const difficulty of difficultyIds){
  const round=selectedContest('classic',difficulty,source);
  assert.equal(round.length,12,difficulty);
  assert.ok(round.every(q=>q.category===title&&q.difficulty===difficulty&&q.options[q.correct]===answerByPrompt.get(q.prompt)));
 }
 const history=selectedContest('classic','Mixta',source).map(questionFingerprint);
 const rematch=selectedContest('classic','Mixta',source,history);
 assert.ok(rematch.every(q=>!history.includes(questionFingerprint(q))));
 const whole=await loadPackSelection({},host,{...selection,allQuestions:true});
 for(const kind of ['classic','party']){
  const round=selectedContest(kind,'Mixta',whole);
  assert.equal(round.length,all.length);
  assert.equal(new Set(round.map(q=>q.prompt)).size,all.length);
  assert.ok(round.every(q=>q.options[q.correct]===answerByPrompt.get(q.prompt)));
 }
});
