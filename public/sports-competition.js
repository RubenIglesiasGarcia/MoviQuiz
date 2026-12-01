// Local tournament: all participants play each other, ranked by wins then point differential.
export function createTournament(players){
 if(players.length<3||players.length>4)throw Error('El torneo individual necesita 3 o 4 jugadores.');
 const ids=players.map(p=>p.id),fixtures=[];
 for(let gap=1;gap<ids.length;gap++)for(let i=0;i<ids.length;i++){const j=(i+gap)%ids.length;if(i>=j||fixtures.some(f=>f.includes(ids[i])&&f.includes(ids[j])))continue;fixtures.push([ids[i],ids[j]]);}
 // Prefer a fixture involving the longest-rested pair.
 const ordered=[];while(fixtures.length){const last=ordered.at(-1)||[];let index=fixtures.findIndex(f=>f.every(id=>!last.includes(id)));if(index<0)index=0;ordered.push(fixtures.splice(index,1)[0]);}
 return {fixtures:ordered,index:0,results:[],standings:ids.map(id=>({id,played:0,wins:0,pointsFor:0,pointsAgainst:0})),finished:false};
}
export function recordTournament(t,match){
 if(!t||t.finished||match?.phase!=='finished'||t.results.some(r=>r.matchId===match.matchId))return false;
 const pair=t.fixtures[t.index];if(!pair||pair.some((id,i)=>match.slots[match.teams[i][0]]?.owner!==id))return false;
 const winner=match.score[0]>match.score[1]?0:1,points=match.tennis.total;
 t.results.push({matchId:match.matchId,pair:[...pair],winner:pair[winner],score:[...match.score],points:[...points]});
 pair.forEach((id,i)=>{const s=t.standings.find(s=>s.id===id);s.played++;s.wins+=Number(i===winner);s.pointsFor+=points[i];s.pointsAgainst+=points[1-i];});
 t.index++;t.finished=t.index>=t.fixtures.length;return true;
}
export function tournamentRanking(t){return [...(t?.standings||[])].sort((a,b)=>b.wins-a.wins||(b.pointsFor-b.pointsAgainst)-(a.pointsFor-a.pointsAgainst)||b.pointsFor-a.pointsFor||a.id.localeCompare(b.id));}
