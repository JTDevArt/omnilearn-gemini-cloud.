import {activityDay} from './learning-activity.js';
import {reviewStats} from './review-scheduler.js';
import {reviewDecks} from './study-context.js';
export function dashboardMetrics(sources = [], profile = {}, activity = {}, now = Date.now(), days = 7) {
  const items=Array.isArray(sources)?sources:[];
  const names=new Set([...(Array.isArray(profile.subjects)?profile.subjects:[]),...items.map(s=>s.subject)].filter(v=>typeof v==='string' && v.trim()));
  const events=Array.isArray(activity?.events)?activity.events.filter(event => event && typeof event === 'object'):[];
  const today=activityDay(now);
  const span = [7, 14, 30].includes(days) ? days : 7;
  const counts = new Map();
  for (const event of events) counts.set(event.day, (counts.get(event.day) || 0) + 1);
  const week=Array.from({length:span},(_,index)=>{
    const day=new Date(Date.parse(today+'T00:00:00Z')-(span-1-index)*86400000).toISOString().slice(0,10);
    return {day,count:counts.get(day) || 0};
  });
  const focusMinutes = events.reduce((total, event) =>
    total + (event.type === 'focus' && Number.isInteger(event.minutes) && event.minutes > 0 && event.minutes <= 120
      ? event.minutes : 0), 0);
  return {subjects:names.size, notes:items.filter(s=>typeof s.notes==='string' && s.notes.trim()).length,
    exams:items.reduce((n,s)=>n+(Array.isArray(s.exams)?s.exams.filter(e=>e.submittedAt).length:0),0),
    materials:items.length, focusMinutes, week,
    recent:[...events].reverse().sort((a,b)=>(Number(b.at)||0)-(Number(a.at)||0)).slice(0,5),
    reviewSourceId:items.find(source=>reviewDecks(source).some(item=>reviewStats(item.deck,item.reviews || {},now).due>0))?.id || null};
}
