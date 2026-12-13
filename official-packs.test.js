import test from 'node:test';
import assert from 'node:assert/strict';
import {officialPacks,builtinPack,memePack} from './community-packs.js';
import {loadPackSelection,packAPI} from './question-packs.js';
import {validateQuestions} from './game.js';
import {selectedContest} from './party.js';

const levels=['Muy fácil','Fácil','Media','Difícil','Muy difícil'];
const user={id:'tester',guest:true};
const env={DB:null};

test('built-in packs have distinct IDs and playable content at their supported difficulties',()=>{
 assert.ok(officialPacks.length>=11);
 assert.equal(new Set(officialPacks.map(p=>p.id)).size,officialPacks.length);
 assert.ok(officialPacks.reduce((n,p)=>n+p.count,0)>=300);
 for(const meta of officialPacks){
  assert.match(meta.id,/^[a-f0-9]{24}$/);
  assert.equal(meta.builtin,true);
  const pack=builtinPack(meta.id);
  assert.equal(meta.count,pack.questions.length);
  assert.equal(new Set(pack.questions.map(q=>q.id)).size,pack.questions.length);
  assert.equal(new Set(pack.questions.map(q=>q.prompt)).size,pack.questions.length);
  for(const q of pack.questions)validateQuestions([q]);
  for(const level of levels){
   const source={standard:false,categories:null,questions:pack.questions};
   const count=pack.questions.filter(q=>q.difficulty===level).length;
   if(meta.id==='6372697374696e6132303236'&&level!=='Media'){assert.equal(count,0);assert.throws(()=>selectedContest('classic',level,source),/No hay suficientes preguntas/);continue;}
   assert.ok(count>=3);
   for(const kind of ['classic','party']){
    const round=selectedContest(kind,level,source);
    assert.ok(round.length>=3);
    assert.ok(round.every(q=>q.difficulty===level));
   }
  }
 }
 assert.equal(memePack.id,'6d656d657332303236313131');
 assert.equal(builtinPack('000000000000000000000000'),null);
});

test('official packs can be combined without D1 reads',async()=>{
 for(let offset=0;offset<officialPacks.length;offset+=10){
  const batch=officialPacks.slice(offset,offset+10);
  const source=await loadPackSelection(env,user,{standard:false,categories:null,packIds:batch.map(p=>p.id)});
  assert.equal(source.questions.length,batch.reduce((n,p)=>n+p.count,0));
  assert.equal(source.standard,false);
 }
});

test('lookup exposes only correct pack metadata and rejects editing official packs',async()=>{
 for(const meta of officialPacks){
  const response=await packAPI(env,user,'lookup',{id:meta.id});
  assert.equal(response.status,200);
  const {pack}=await response.json();
  assert.equal(pack.id,meta.id);
  assert.equal(pack.count,meta.count);
  assert.equal('questions' in pack,false);
  const edit=await packAPI(env,user,'edit',{id:meta.id});
  assert.equal(edit.status,403);
 }
});
