// Tennis scoring: love, 15, 30, 40, advantage and best-of games; old active sets retain their original rules.
export function matchLength(goal=3){return goal===6?7:[1,3,5,7].includes(goal)?goal:3;}
export function gamesToWin(goal){return Math.floor(matchLength(goal)/2)+1;}
export function newScore(goal=3){goal=matchLength(goal);return {goal,target:gamesToWin(goal),points:[0,0],games:[0,0],total:[0,0],tieBreak:false,server:0,serveSlot:0,finished:false};}
export function displayPoints(s){if(s.tieBreak)return s.points.map(String);const [a,b]=s.points;if(a>=3&&b>=3)return a===b?['40','40']:a>b?['AD','40']:['40','AD'];return s.points.map(p=>['0','15','30','40'][Math.min(3,p)]);}
export function awardPoint(s,team){
 s.total[team]++;s.points[team]++;const p=s.points,other=1-team;
 if(s.tieBreak){if(p[team]>=7&&p[team]-p[other]>=2){s.games[team]++;s.finished=true;return 'match';}const n=p[0]+p[1];if(n%2===1){s.server=1-s.server;s.serveSlot++;}return 'point';}
 if(p[team]<4||p[team]-p[other]<2)return 'point';
 s.games[team]++;s.points=[0,0];s.serveSlot++;s.server=1-s.server;
 if(s.target!=null?s.games[team]>=s.target:s.goal===1||s.games[team]>=s.goal&&s.games[team]-s.games[other]>=2){s.finished=true;return 'match';}
 if(s.target==null&&s.games[0]===s.goal&&s.games[1]===s.goal)s.tieBreak=true;
 return 'game';
}
