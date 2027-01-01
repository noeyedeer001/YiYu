import { LayoutGrid, ChartNoAxesColumn } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { layoutFor, tileRows, type Tile } from '../../core/desktop';
import { localDay } from '../../core/weekly';
import { LayoutEditor } from './LayoutEditor';
import { WeeklyReport } from './WeeklyReport';
import React, { useEffect, useState } from 'react';
import {
  ArrowRight, CalendarCheck, CheckCircle2, Circle, CircleCheckBig, FileText,
  Flame, GitBranch, ListChecks, Network, NotebookPen, Plus, Timer,
} from 'lucide-react';
import { playChime } from '../../core/sound';
import { useAppStore } from '../../store/useAppStore';
import { useDataStore } from '../../store/useDataStore';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { YearlyHeatmap } from '../checkin/YearlyHeatmap';
import { FocusBanner } from './FocusBanner';
import './dashboard.css';

async function snapshot() {
  const api = window.workbenchAPI;
  const [checkin, stats, todos, focus, notes, diagrams] = await Promise.all([
    api.checkin.getSummary(), api.todo.getStats(14), api.todo.list(),
    api.pomodoro.getStats(), api.notes.list(), api.diagrams.list(),
  ]);
  return { checkin, stats, tasks: todos.filter(t => t.status === 'todo'), focus, notes, diagrams };
}

export const DashboardView: React.FC = () => {
  const go = useAppStore(s => s.navigateTo);
  const config = useAppStore(s => s.config);
  const toast = useAppStore(s => s.pushToast);
  const version = useDataStore(s => s.version);
  const [data, setData] = useState<Awaited<ReturnType<typeof snapshot>>>();
  const [now, setNow] = useState(() => new Date());
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const today = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  const hour = now.getHours();
  const greeting = hour < 5 ? '夜深了' : hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    let active = true;
    snapshot().then(result => {
      if (active) setData(result);
    }).catch(() => { if (active) toast('读取工作台数据失败', 'error'); });
    return () => { active = false; };
  }, [version, today, toast]);

  const enabled = new Set(config?.enabledModules);
  const checkin = enabled.has('checkin');
  const focus = enabled.has('pomodoro');
  const tasks = enabled.has('todos');
  const notes = enabled.has('notes');
  const charts = enabled.has('mindmap') || enabled.has('flowchart');
  const checked = data?.checkin.checkedInToday;
  const recentCharts = data?.diagrams.filter(d => enabled.has(d.kind)).slice(0, 4);
  const metrics = [
    { id: 'pomodoro', name: '今日专注', value: data?.focus.todayMinutes, unit: '分钟', Icon: Timer },
    { id: 'todos', name: '今日完成', value: data?.stats.today.done, unit: '/ ' + (data?.stats.today.total ?? 0) + ' 项', Icon: CircleCheckBig },
    { id: 'checkin', name: '连续签到', value: data?.checkin.currentStreak, unit: '天', Icon: Flame },
    { id: 'notes', name: '知识笔记', value: data?.notes.length, unit: '篇', Icon: NotebookPen },
  ] as const;

  async function signIn() {
    if (checked) return go({ module: 'checkin' });
    try {
      await window.workbenchAPI.checkin.checkIn({ mood: 'good', note: '' });
      useDataStore.getState().bumpCheckin();
      playChime('checkin');
      toast('今天已签到', 'success');
    } catch { toast('签到失败，请重试', 'error'); }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || saving) return;
    setSaving(true);
    try {
      await window.workbenchAPI.todo.create({ title: draft.trim() });
      setDraft('');
      useDataStore.getState().bumpTodos();
    } catch { toast('创建待办失败', 'error'); }
    finally { setSaving(false); }
  }

  async function complete(id: number) {
    try {
      await window.workbenchAPI.todo.update(id, { status: 'done' });
      const timer = usePomodoroStore.getState();
      if (timer.status === 'idle' && timer.boundTodoId === id) timer.bindTodo(null);
      useDataStore.getState().bumpTodos();
    } catch { toast('未能更新待办', 'error'); }
  }

  const [editing,setEditing]=useState(false);
  const [showReport,setReport]=useState(false);
  const available={scene:focus,stats:focus||tasks||checkin||notes,tasks,notes,charts,heat:checkin,week:focus};
  const rows=tileRows(layoutFor(config?.desktopLayout),available);
  const day=localDay(now);
  const content: Record<Tile,React.ReactNode>={
    scene:<div className="wb-card overflow-hidden"><FocusBanner tasks={tasks?data?.tasks:undefined}/></div>,
    stats:<div className="wb-card"><div className="sill-stats">
          {metrics.map(({ id, name, value, unit, Icon }) => enabled.has(id) &&
            <button key={id} onClick={() => go({ module: id })}>
              <span className="sill-symbol"><Icon size={21}/></span>
              <span><span className="text-xs text-txt-secondary">{name}</span>
                <span className="block text-xs text-txt-secondary">
                  <b className="text-xl font-semibold text-txt tabular-nums">{value ?? '–'}</b> {unit}
                </span>
              </span>
            </button>)}
        </div></div>,
    tasks:<section className="wb-card p-5">
          <div className="sill-heading">
            <h3><ListChecks size={18}/> 待办清单 <small>{data?.tasks.length}</small></h3>
            <button onClick={() => go({ module: 'todos' })}>查看全部 <ArrowRight size={14}/></button>
          </div>
          <form className="sill-quick" onSubmit={addTask}>
            <Plus size={16}/>
            <input value={draft} onChange={e => setDraft(e.target.value)} readOnly={saving}
              placeholder="添加待办，按回车保存" aria-label="添加待办" maxLength={200}/>
            {draft.trim() && <button disabled={saving} className="text-primary">添加</button>}
          </form>
          {data?.tasks.slice(0, 5).map(t => <div className="sill-row" key={t.id}>
            <button className="text-txt-muted hover:text-success" onClick={() => complete(t.id)}
              aria-label={'完成' + t.title}><Circle size={17}/></button>
            <button className="truncate flex-1 text-left hover:text-primary" onClick={() => go({ module: 'todos', todoId: t.id })}>{t.title}</button>
            {!!t.subtasks.length && <span className="sill-progress" title={'进度 ' + t.progress + '%'}>
              <span style={{ width: t.progress + '%' }}/>
            </span>}
            <span className="text-xs text-txt-muted flex items-center gap-1" title="已完成 / 预计番茄钟">
              <Timer size={13}/>{t.actual_pomodoros} / {t.estimated_pomodoros}
            </span>
          </div>)}
          {data?.tasks.length === 0 && <p className="sill-empty">待办已全部完成</p>}
        </section>,
    notes:<section className="wb-card p-5">
          <div className="sill-heading">
            <h3><FileText size={18}/> 最近笔记</h3>
            <button onClick={() => go({ module: 'notes' })}>查看全部 <ArrowRight size={14}/></button>
          </div>
          {data?.notes.slice(0, 4).map(n => <button key={n.path} className="sill-note"
            onClick={() => go({ module: 'notes', notePath: n.path })}>
            <span className="sill-symbol text-primary"><FileText size={18}/></span>
            <span className="min-w-0">
              <span className="truncate block">{n.title}</span>
              <span className="text-xs text-txt-muted block truncate mt-1">{n.folder || '未分类'} · {n.word_count} 字</span>
            </span>
          </button>)}
          {data?.notes.length === 0 && <p className="sill-empty">新建笔记后，可以在这里继续编辑</p>}
        </section>,
    week:<WeeklyReport today={day} notes={notes}/>,
    charts:<section className="wb-card p-5">
        <div className="sill-heading">
          <h3><Network size={18}/> 最近图表</h3>
          <div className="flex gap-4">
            {enabled.has('mindmap') && <button onClick={() => go({ module: 'mindmap' })}>思维导图 <ArrowRight size={14}/></button>}
            {enabled.has('flowchart') && <button onClick={() => go({ module: 'flowchart' })}>流程图 <ArrowRight size={14}/></button>}
          </div>
        </div>
        <div className="sill-pair flex-wrap">
          {recentCharts?.map(d => <button key={d.kind + d.id} className="sill-note bg-elevated px-3"
            onClick={() => go({ module: d.kind, diagramId: d.id })}>
            {d.kind === 'mindmap' ? <Network size={18} className="text-indigo-500"/> : <GitBranch size={18} className="text-amber-500"/>}
            <span className="truncate flex-1">{d.title}</span>
            <span className="text-xs text-txt-muted">{d.item_count} 个节点</span>
          </button>)}
        </div>
        {recentCharts?.length === 0 && <p className="sill-empty">还没有图表</p>}
      </section>,
    heat:data && <section className="wb-card p-5">
        <div className="sill-heading">
          <h3><CalendarCheck size={18}/> 年度学习记录</h3>
          <button onClick={() => go({ module: 'checkin' })}>查看签到 <ArrowRight size={14}/></button>
        </div>
        <YearlyHeatmap heatmap={data.checkin.heatmap} compact onSelectDate={() => go({ module: 'checkin' })}/>
      </section>,
  };

  return <div className="sill-home h-full overflow-y-auto">
    <div className="mx-auto max-w-[1280px] sill-panels">
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-4 items-baseline">
          <h2 className="yiyu-greeting text-2xl font-semibold">{greeting}</h2>
          <span className="text-sm text-txt-secondary">{today}</span>
        </div>
        <div className="flex gap-2">
          <button className="wb-btn-outline" title="自定义布局" onClick={()=>setEditing(true)}><LayoutGrid size={15}/>布局</button>
          {focus && <button className="wb-btn-outline" title="查看专注周报" onClick={()=>setReport(true)}><ChartNoAxesColumn size={16}/>周报</button>}
          {notes && <button className="wb-btn-outline" onClick={() => go({ module: 'notes', action: 'new-note' })}>
            <Plus size={16}/> 新建笔记
          </button>}
          {checkin && <button className={checked ? 'wb-btn-outline' : 'wb-btn-primary'} disabled={!data} onClick={signIn}>
            {checked ? <CheckCircle2 size={16}/> : <CalendarCheck size={16}/>} {checked ? '已签到' : '今日签到'}
          </button>}
        </div>
      </div>

      {rows.map(row=><div key={row.join('-')} data-row={row.join('-')} className={row.length>1?'sill-pair':''}>
        {row.map(id=><React.Fragment key={id}>{content[id]}</React.Fragment>)}
      </div>)}
      {!rows.length && <button className="wb-btn-outline" onClick={()=>enabled.size?setEditing(true):go({module:'plugins'})}>
        {enabled.size?'选择首页卡片':'在插件中心启用模块'} <ArrowRight size={16}/>
      </button>}
    </div>
    {editing && <LayoutEditor available={available} close={()=>setEditing(false)}/>}
    <Modal open={showReport} onClose={()=>setReport(false)} title="每周回顾" maxWidthClass="max-w-[920px]">
      <WeeklyReport today={day} notes={notes}/>
    </Modal>
  </div>;
};
