import React, { useEffect, useMemo, useState } from 'react';
import { ChartNoAxesColumn, ChevronLeft, ChevronRight, NotebookPen } from 'lucide-react';
import { duration, reportRange, reportText, summarize } from '../../core/weekly';
import { useAppStore } from '../../store/useAppStore';
import { useDataStore } from '../../store/useDataStore';

export function WeeklyReport({today,notes}:{today:string;notes:boolean}) {
  const [offset,setOffset]=useState(0);
  const [report,show]=useState<ReturnType<typeof summarize>>();
  const [error,fail]=useState(false);
  const [busy,setBusy]=useState(false);
  const [retry,refresh]=useState(0);
  const [selected,select]=useState<number>();
  const version=useDataStore(s=>s.pomodoroVersion);
  const workspace=useAppStore(s=>s.config?.workspacePath);
  const range=useMemo(()=>reportRange(today,offset),[today,offset]);
  useEffect(()=>{
    let live=true;
    fail(false);
    select(undefined);
    show(undefined);
    window.workbenchAPI.pomodoro.getReport(range.dates[0],range.end)
      .then(entries=>{if(live)show(summarize(range,entries));})
      .catch(()=>{if(live)fail(true);});
    return ()=>{live=false;};
  },[range,version,workspace,retry]);
  const save=async()=>{
    if (!report || busy) return;
    setBusy(true);
    const app=useAppStore.getState();
    try {
      const note=await window.workbenchAPI.notes.create({
        title:'专注周报 · '+report.start+' 至 '+report.end,
        folder:'专注周报',tags:['周报','专注'],content:reportText(report),
      });
      useDataStore.getState().bumpNotes();
      app.navigateTo({module:'notes',notePath:note.path});
    } catch { app.pushToast('无法保存周报，请检查笔记目录','error'); }
    finally {setBusy(false);}
  };
  const max=Math.max(60,...(report?.days.flatMap(d=>[d.seconds,d.prior])||[]));
  const detail=selected===undefined ? null : report?.days[selected];
  const title=range.start.slice(0,4)===range.end.slice(0,4) ? range.end.slice(5) : range.end;
  return <section className="wb-card week-report p-5" aria-label="专注周报">
    <div className="sill-heading">
      <h3><ChartNoAxesColumn size={18}/>专注周报</h3>
      <div className="flex gap-2 items-center text-xs">
        {offset!==0 && <button onClick={()=>setOffset(0)}>回到本周</button>}
        <button title="上一周" onClick={()=>setOffset(offset-1)}><ChevronLeft size={16}/></button>
        <span className="text-txt-secondary tabular-nums">{range.start} — {title}</span>
        <button title="下一周" disabled={offset===0} onClick={()=>setOffset(offset+1)}><ChevronRight size={16}/></button>
        {notes && <button className="week-save" disabled={!report?.count||busy} onClick={save}><NotebookPen size={15}/>存为笔记</button>}
      </div>
    </div>
    {error ? <button className="wb-btn-outline" onClick={()=>refresh(retry+1)}>读取失败，重新加载</button> :
      !report ? <p className="sill-empty">正在汇总专注记录…</p> : <>
        <div className="week-body">
          <div className="week-total">
            <div className="text-xs text-txt-secondary">累计专注</div>
            <strong>{duration(report.total)}</strong>
            <p className="text-xs text-primary">{report.count||report.previous ? report.change : '还没有专注记录'}</p>
            <div className="text-xs text-txt-secondary mt-4">{report.count} 次　·　{report.active} 天</div>
            <div className="text-xs text-txt-secondary mt-1">最长一次　{duration(report.longest)}</div>
          </div>
          <div className="min-w-0">
            <div className="week-key"><span>所选周</span><span>上周同期</span></div>
            <div className="week-bars">
              {report.days.map((day,i)=><button key={day.date} disabled={day.future}
                title={day.date+' · '+(day.future?'尚未到达':duration(day.seconds)+' / '+day.count+' 次')}
                aria-pressed={selected===i} onClick={()=>select(i===selected?undefined:i)}>
                <span className="bar-top">{day.future?'':day.seconds>0 && day.seconds<60?'<1':Math.round(day.seconds/60)}</span>
                <span className="bar-pair">
                  <i style={{height:day.prior?Math.max(3,day.prior/max*100)+'%':0}}/>
                  <i style={{height:day.seconds?Math.max(3,day.seconds/max*100)+'%':0}}/>
                </span>
                <span className={day.date===today?'text-primary font-semibold':''}>{day.day}</span>
              </button>)}
            </div>
            <p className="text-center text-[11px] text-txt-muted mt-2">{detail ? detail.date+' · '+detail.count+' 次 · '+duration(detail.seconds)+'　上周同日 '+duration(detail.prior) : '单位为分钟，点选日期可对比上周同日'}</p>
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-medium text-txt-secondary mb-3">主要专注主题</h4>
            {!report.count && <p className="text-xs leading-6 text-txt-muted">完成一次专注或保存正计时后，这里会显示各个主题的用时。</p>}
            {report.ranked.slice(0,3).map(([name,secs])=><div key={name} className="mb-3">
              <div className="flex gap-2 justify-between text-xs mb-1.5">
                <span title={name} className="truncate">{name}</span><span className="shrink-0 text-txt-secondary">{duration(secs)}</span>
              </div>
              <div className="rounded-full h-1 bg-elevated overflow-hidden"><div className="h-full bg-primary rounded-full" style={{width:secs/report.total*100+'%'}}/></div>
            </div>)}
          </div>
        </div>
        <p className="text-[11px] text-txt-muted border-t border-border mt-4 pt-3">周一至周日，按本机的结束日期统计已保存的专注和正计时，不含休息。{offset===0?'本周对比截至今天，上周取相同的星期范围。':''}</p>
      </>}
  </section>;
}
