export const HISTORY_WINDOWS=Object.freeze([7,14,30]);
export const HISTORY_KEYS=Object.freeze(['players','play_ticks','player_kills','mob_kills','blocks_mined','blocks_placed','deaths']);
export const UTC_DAY_MS=86400000;
const whole=n=>Number.isSafeInteger(n)&&n>=0;
export const utcDate=day=>new Date(day*UTC_DAY_MS).toISOString().slice(0,10);
// Only the requested UTC window, one observation per date. Missing dates remain missing.
export function historyView(history,key,days,today=Math.floor(Date.now()/UTC_DAY_MS)){
 if(!HISTORY_WINDOWS.includes(days)||!HISTORY_KEYS.includes(key)||!whole(today)||today>100000||!Array.isArray(history)||history.length>30)throw new TypeError('Invalid history request');
 const start=Math.max(0,today-days+1),unique=new Set(),rows=[];
 for(const p of history){
  if(!p||!whole(p.day)||p.day>100000||!whole(p[key])||!whole(p.players)||unique.has(p.day))throw new TypeError('Invalid snapshot');
  unique.add(p.day);
  if(p.day>=start&&p.day<=today)rows.push({day:p.day,value:p[key],players:p.players});
 }
 rows.sort((a,b)=>a.day-b.day);
 const segments=[];
 for(const r of rows){
  if(!segments.length||r.day!==segments.at(-1).at(-1).day+1)segments.push([]);
  segments.at(-1).push(r);
 }
 const first=rows[0]??null,last=rows.at(-1)??null;
 return {start,end:today,days,rows,segments,first,last,coverage:rows.length,missing:days-rows.length,
  min:rows.length?Math.min(...rows.map(r=>r.value)):null,max:rows.length?Math.max(...rows.map(r=>r.value)):null,
  difference:rows.length>1?last.value-first.value:null};
}
