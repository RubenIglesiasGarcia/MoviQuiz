// Shared reveal presentation for the TV, standalone browser and mobile controller.
// The player's actual answer outcome is independent of point transfers and rank movement.
export function solutionParts(caption='¡Prueba terminada!'){
 const match=String(caption).match(/^(Respuesta|La respuesta era|La palabra era|La cifra real):\s*(.+)$/s);
 return match?{label:match[1]==='La palabra era'?'PALABRA CORRECTA':match[1]==='La cifra real'?'CIFRA REAL':'RESPUESTA CORRECTA',value:match[2],known:true}:{label:'',value:String(caption),known:false};
}
export function answerOutcome(state,player){
 if(!player||state.excluded?.includes(player.id))return {key:'neutral',label:'— Sin turno'};
 if(state.kind==='arcade'||state.arcade?.plan?.kind)return {key:'neutral',label:'— Prueba'};
 if(state.question?.party==='estimate'&&Number.isFinite(player.guess))return {key:'estimate',label:'≈ Estimación'};
 if(player.reaction==='correct')return {key:'correct',label:'✓ Acierto'};
 if(player.reaction==='wrong')return {key:'wrong',label:'✕ Fallo'};
 if(player.reaction==='timeout')return {key:'timeout',label:'◷ Sin respuesta'};
 return {key:'neutral',label:'— Sin turno'};
}
export function outcomeCounts(state){
 const counts={correct:0,wrong:0,timeout:0,neutral:0,estimate:0};
 for(const p of state.players||[])counts[answerOutcome(state,p).key]++;
 return counts;
}
function node(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text!==undefined)el.textContent=text;return el;}
export function resultSolution(caption){
 const part=solutionParts(caption),el=node('div','result-solution');el.dataset.known=String(part.known);
 if(part.known)el.append(node('span','result-solution-label','✓ '+part.label));
 el.append(node('strong','result-solution-value',part.value));return el;
}
export function outcomeLabel(state,p){const result=answerOutcome(state,p),el=node('span','result-outcome-label',result.label);el.dataset.outcome=result.key;return el;}
export function outcomeSummary(state){
 const counts=outcomeCounts(state),el=node('div','result-outcome-summary');
 for(const [key,label] of [['correct','aciertos'],['wrong','fallos'],['timeout','sin respuesta']]){
  const item=node('span','result-outcome-label',({correct:'✓',wrong:'✕',timeout:'◷'})[key]+' '+counts[key]+' '+label);item.dataset.outcome=key;el.append(item);
 }
 return el;
}
export function compactOutcomes(state){
 const el=node('div','controller-outcomes');
 for(const p of state.players||[]){
  const row=node('div','controller-outcome-row');row.dataset.outcome=answerOutcome(state,p).key;
  row.append(node('span','controller-outcome-name',p.name),outcomeLabel(state,p));el.append(row);
 }
 return el;
}
