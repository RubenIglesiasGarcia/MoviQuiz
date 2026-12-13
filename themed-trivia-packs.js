import {difficultyIds} from './public/difficulty.js';
import leagueRows from './trivia/league-of-legends.json' with {type:'json'};
import footballRows from './trivia/football.json' with {type:'json'};

// Each row is [prompt, answer, distractor, distractor, distractor, difficulty, explanation?].
function themedPack({id,slug,title,description,art,rows}){
 const questions=rows.map(([prompt,answer,...rest],i)=>{
  const [a,b,c,level,explanation]=rest;
  const difficulty=typeof level==='number'?difficultyIds[level-1]:level;
  const options=[a,b,c],correct=i%4;
  options.splice(correct,0,answer);
  return {id:slug+'-'+(i+1),category:title,mode:'choice',difficulty,prompt,options,correct,seconds:25,
    ...(explanation?{explanation}:{}),illustration:'/question-art/'+art+'.svg'};
 });
 return {id,title,description,art,questions,updated:Date.UTC(2026,11,13)};
}

export const themedTriviaPacks=[
 themedPack({id:'6c65616775656f666c656732',slug:'league-of-legends',title:'League of Legends',description:'Campeones, habilidades, Runaterra, la Grieta y la historia competitiva de LoL.',art:'gaming',rows:leagueRows}),
 themedPack({id:'667574626f6c7175697a3031',slug:'football',title:'Fútbol',description:'Mundiales, clubes, selecciones, estrellas, goles históricos y reglas del juego.',art:'sport',rows:footballRows}),
];
