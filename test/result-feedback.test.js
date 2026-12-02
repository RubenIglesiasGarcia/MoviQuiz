import test from 'node:test';
import assert from 'node:assert/strict';
import {solutionParts,answerOutcome,outcomeCounts} from '../public/result-feedback.js';
test('revealed answers remain distinct from the round title and preserve long ordering answers',()=>{
 assert.deepEqual(solutionParts('Respuesta: David Guetta'),{label:'RESPUESTA CORRECTA',value:'David Guetta',known:true});
 assert.equal(solutionParts('Respuesta: A → B → C').value,'A → B → C');
 assert.equal(solutionParts('La cifra real: 1.234').label,'CIFRA REAL');
 assert.equal(solutionParts('¡Prueba terminada!').known,false);
});
test('correctness is independent of steals, points, and the rank spotlight',()=>{
 const state={kind:'party',players:[{id:'a',reaction:'correct',last:-100,lost:300},{id:'b',reaction:'wrong',last:200,eventBonus:200},{id:'c',reaction:'timeout'},{id:'d',reaction:'wrong'}],excluded:['d']};
 assert.deepEqual(outcomeCounts(state),{correct:1,wrong:1,timeout:1,neutral:1,estimate:0});
 assert.equal(answerOutcome({...state,question:{party:'estimate'}},{id:'b',reaction:'wrong',guess:5}).key,'estimate');
 assert.equal(answerOutcome({...state,kind:'arcade'},state.players[0]).key,'neutral');
});
