import React, { useState } from 'react';
import { Moon, Sun, SunMoon } from 'lucide-react';
import { readClock, type SceneSchedule } from '../../core/sceneClock';
import { useScene } from '../../store/useScene';
import { useAppStore } from '../../store/useAppStore';
import { BUILTIN_FOCUS_SCENES } from '../../windows/focusScenes';

export function ScheduleEditor({onDone}: {onDone?:()=>void}) {
  const {plan, id} = useScene();
  const [draft,set] = useState<SceneSchedule>(() => ({...plan}));
  const wallpapers = useAppStore(s => s.customWallpapers);
  const toast = useAppStore(s => s.pushToast);
  const [busy, setBusy] = useState(false);
  const scenes = [...BUILTIN_FOCUS_SCENES, ...wallpapers];
  const valid = readClock(draft) === draft;
  const save = async () => {
    const {config,updateConfig} = useAppStore.getState();
    if (!config || !valid) return;
    setBusy(true);
    try {
      await updateConfig({
        sceneSchedule: {...draft, manualUntil:undefined},
        ...(!draft.enabled && {focusScreen:{...config.focusScreen,sceneId:id}}),
      });
      toast(draft.enabled ? '已按本机时间切换场景' : '已固定当前场景', 'success');
      onDone?.();
    } catch { toast('未能保存昼夜设置', 'error'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-4">
    <label className="flex items-center justify-between cursor-pointer text-sm font-medium">
      <span className="flex items-center gap-2"><SunMoon size={17}/>昼夜自动换景</span>
      <input type="checkbox" aria-label="昼夜自动换景" checked={draft.enabled} onChange={e=>set({...draft,enabled:e.target.checked})} className="w-4 h-4 accent-primary"/>
    </label>
    <div className="grid grid-cols-2 gap-3">
      {(['day','night'] as const).map(period=>{
        const day=period==='day', name=day?'白天':'夜间', key=day?'dayAt':'nightAt';
        const scene=scenes.find(s=>s.id===draft[period]);
        return <div key={period} className="space-y-2 min-w-0">
          <div className="rounded-xl overflow-hidden aspect-[2.4] bg-black/20">
            {scene ? 'posterUrl' in scene || scene.kind==='image' ?
              <img src={'posterUrl' in scene ? scene.posterUrl : scene.url} alt="" className="w-full h-full object-cover"/>
              : <video muted preload="metadata" src={scene.url} className="w-full h-full object-cover"/>
              : <p className="p-3 text-xs">原壁纸已移除，将使用内置场景</p>}
          </div>
          <label className="flex justify-between gap-1 items-center text-xs">
            <span className="flex items-center gap-1">{day?<Sun size={15}/>:<Moon size={15}/>}{name}</span>
            <input type="time" aria-label={name+'开始时间'} value={draft[key]} className="rounded-lg px-2 py-1 bg-card text-txt border border-border"
              onChange={e=>set({...draft,[key]:e.target.value})}/>
          </label>
          <select aria-label={name+'场景'} className="w-full rounded-lg px-2 py-2 bg-card text-txt border border-border text-sm"
            value={draft[period]} onChange={e=>set({...draft,[period]:e.target.value})}>
            {!scene && <option value={draft[period]}>已移除</option>}
            {scenes.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>;
      })}
    </div>
    <div className="flex items-center justify-between gap-4">
      <p className="text-xs opacity-75 leading-5">{!valid ? '请选择两个不同的切换时间。' : draft.enabled
        ? '按本机时间切换。手动换景会保留到下个时段，保存设置可立即恢复自动换景。' : '关闭后将保留当前画面，可随时手动切换。'}</p>
      <button className="wb-btn-primary shrink-0" disabled={!valid||busy} onClick={save}>保存设置</button>
    </div>
  </div>;
}
