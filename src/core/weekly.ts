import type { PomodoroSession } from '../types/workbench';

export type RecordRow = Pick<PomodoroSession,'date'|'topic'|'mode'|'duration_seconds'>;
export const weekdays = ['周一','周二','周三','周四','周五','周六','周日'];

export function localDay(d:Date) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

export function reportRange(today:string, offset:number) {
  const monday = new Date(today+'T12:00:00');
  monday.setDate(monday.getDate()-(monday.getDay()+6)%7+7*Math.min(0,offset));
  const dates = Array.from({length:14},(_,index)=>{
    const day=new Date(monday);
    day.setDate(day.getDate()+index-7);
    return localDay(day);
  });
  return {dates, start:dates[7],end:dates[13],today};
}

export function duration(seconds:number) {
  if (seconds>0 && seconds<60) return seconds+' 秒';
  const minutes=Math.round(seconds/60);
  if (minutes<60) return minutes+' 分钟';
  return Math.floor(minutes/60)+' 小时'+(minutes%60?' '+minutes%60+' 分钟':'');
}

export function summarize(range:ReturnType<typeof reportRange>, entries:RecordRow[]) {
  const topics=new Map<string,number>();
  const days=range.dates.slice(7).map((date,i)=>({
    date, day:weekdays[i], previous:range.dates[i], seconds:0, prior:0, count:0, future:date>range.today,
  }));
  let count=0, longest=0;
  for(const row of entries){
    if (row.mode!=='focus' && row.mode!=='stopwatch' || row.duration_seconds<=0) continue;
    const index=range.dates.indexOf(row.date);
    if(index<0) continue;
    const day=days[index%7];
    if(day.future) continue;
    if(index<7) {day.prior+=row.duration_seconds; continue;}
    day.seconds+=row.duration_seconds;
    day.count++;
    count++;
    longest=Math.max(longest,row.duration_seconds);
    const topic=row.topic.trim()||'自由专注';
    topics.set(topic,(topics.get(topic)||0)+row.duration_seconds);
  }
  const total=days.reduce((s,d)=>s+d.seconds,0);
  const previous=days.reduce((s,d)=>s+d.prior,0);
  const active=days.filter(d=>d.seconds>0).length;
  const diff=total-previous;
  const change=diff===0?'与上周同期持平':('比上周同期'+(diff>0?'多 ':'少 ')+duration(Math.abs(diff)));
  const ranked=[...topics].sort((a,b)=>b[1]-a[1]);
  return {...range,days,active,total,previous,count,longest,ranked,change};
}

export function reportText(report:ReturnType<typeof summarize>) {
  const {start,end,today,total,count,active,change,longest,days,ranked}=report;
  const escape=(s:string)=>s.replace(/[\r\n]+/g,' ').replace(/([\\*_\[\]<>|])/g,'\\$1');
  return [
    '# 专注周报 · '+start+' 至 '+end, '',
    '统计至 '+(today<end?today:end)+'，按专注结束日归入本地日期。','',
    '合计 '+duration(total)+'，共 '+count+' 次，专注 '+active+' 天。'+change+'。最长一次 '+duration(longest)+'。','',
    '## 每日记录','',
    ...days.filter(d=>!d.future).map(d=>'- '+d.day+' '+d.date+' · '+duration(d.seconds)+' · '+d.count+' 次'),
    '', '## 主题分布','',
    ...ranked.map(([name,seconds])=>'- '+escape(name)+' · '+duration(seconds)),
    '', '## 下周计划', '', '- [ ] ',
  ].join('\n');
}
