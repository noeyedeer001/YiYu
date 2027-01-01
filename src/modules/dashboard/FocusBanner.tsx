import { useScene, selectScene } from '../../store/useScene';
import { ScheduleEditor } from '../pomodoro/SceneSchedule';
import { Modal } from '../../components/common/Modal';
import React, { useState } from 'react';
import {
  Sun, Moon, SunMoon, ChevronDown, ChevronLeft, ChevronRight, Images, Maximize2, Pause,
  PictureInPicture2, Play, SlidersHorizontal, Target,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { BUILTIN_FOCUS_SCENES, getFocusSceneById } from '../../windows/focusScenes';
import type { TodoItem } from '../../types/workbench';
import { FocusScenePicker } from '../pomodoro/FocusScenePicker';

import { timerStatus } from '../../core/timerStatus';

export function FocusBanner({ tasks }: { tasks?: TodoItem[] }) {
  const [picker, setPicker] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const schedule = useScene();
  const custom = useAppStore(s => s.customWallpapers);
  const { pushToast, setActiveModule, openFocusScreen, toggleFloatingTimer } = useAppStore.getState();
  const timer = usePomodoroStore();
  const running = timer.status === 'running';
  const idle = timer.status === 'idle';
  const working = timer.mode === 'focus' || timer.mode === 'stopwatch';
  const {label, display, action} = timerStatus(timer);
  const scene = custom.find(w => w.id === schedule.id) ?? getFocusSceneById(schedule.id);
  const scenes = [...BUILTIN_FOCUS_SCENES, ...custom];
  const topic = timer.boundTodoTitle || timer.topic || '自由专注';
  const canSelect = working && idle && tasks;
  const selected = tasks?.find(t => t.id === timer.boundTodoId);
  const move = async (step: number) => {
    if (switching) return;
    const i = scenes.findIndex(w => w.id === scene.id);
    const next = scenes[(i + step + scenes.length) % scenes.length];
    setSwitching(true);
    try {
      await selectScene(next.id);
    } catch {
      pushToast('无法保存场景，请重试', 'error');
    } finally {
      setSwitching(false);
    }
  };

  return <>
    <section className="sill-scene" aria-label="快捷专注">
      {'posterUrl' in scene
        ? <img key={scene.id} alt="" src={scene.posterUrl} />
        : scene.kind === 'image'
          ? <img key={scene.id} alt="" src={scene.url} />
          : <video key={scene.id} muted playsInline preload="metadata" src={scene.url + '#t=0.1'} />}
      <div className="sill-focus">
        <label className="sill-topic" title={canSelect ? '选择待办任务' : topic}>
          <Target size={16} />
          <span className="truncate">{working ? topic : label}</span>
          {canSelect && <>
            <ChevronDown size={15} />
            <select aria-label="选择待办任务" value={timer.boundTodoId ?? ''}
              onChange={e => {
                const task = tasks.find(t => t.id === Number(e.target.value));
                timer.bindTodo(task?.id ?? null, task?.title || '自由专注');
              }}>
              <option value="">{timer.boundTodoId === null ? topic : '自由专注'}</option>
              {timer.boundTodoId !== null && !selected && <option value={timer.boundTodoId}>{topic}</option>}
              {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </>}
        </label>
        <div className="sill-clock" role="timer" aria-label={label}>
          {display}
        </div>
        <div className="flex items-center gap-2.5">
          <button className="sill-start" onClick={timer.toggle}>
            {running ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}
            {running ? '暂停' : action}
          </button>
          <button title="进入自习室，调整时长和声音" onClick={() => setActiveModule('pomodoro')}><SlidersHorizontal size={17}/></button>
          <button title="置顶计时小窗" onClick={() => toggleFloatingTimer()}><PictureInPicture2 size={17}/></button>
        </div>
      </div>
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <button className="schedule-chip" title="昼夜设置" onClick={()=>setClockOpen(true)}>
          {!schedule.plan.enabled || schedule.override ? <SunMoon size={15}/> : schedule.light ? <Sun size={15}/> : <Moon size={15}/>}
          {!schedule.plan.enabled ? '手动换景' : schedule.override ? '手动至 '+schedule.nextTime : (schedule.light?'白天':'夜间')+' · 自动'}
        </button>
        <button title="全屏预览" onClick={() => openFocusScreen()}><Maximize2 size={16}/></button>
      </div>
      <div className="sill-switch">
        <button className="sill-gallery" onClick={() => setPicker(true)} title="选择或导入场景">
          <Images size={16}/><span className="truncate">{scene.name}</span>
        </button>
        <button disabled={switching} title="上一场景" onClick={() => move(-1)}><ChevronLeft size={18}/></button>
        <button disabled={switching} title="下一场景" onClick={() => move(1)}><ChevronRight size={18}/></button>
      </div>
    </section>
    <Modal open={clockOpen} title="昼夜设置" onClose={()=>setClockOpen(false)}><ScheduleEditor onDone={()=>setClockOpen(false)}/></Modal>
    {picker && <FocusScenePicker open onClose={() => setPicker(false)}/>}
  </>;
}
