// Each accepted control is persisted. Only redundant full-room broadcasts are capped.
// Phase changes, joins, answers and reconnect snapshots remain immediate.
export const LARGE_ROOM=12, CONTINUOUS_BROADCAST_MS=80;
export function shouldBroadcastRoom(continuous,count,last,now){return !continuous||count<=LARGE_ROOM||!Number.isFinite(last)||now-last>=CONTINUOUS_BROADCAST_MS;}
