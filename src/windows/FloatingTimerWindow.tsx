import React, { useEffect, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { PomodoroLiveState } from '../types/workbench';
import { timerStatus } from '../core/timerStatus';

export const FloatingTimerWindow: React.FC = () => {
  const [state, setState] = useState<PomodoroLiveState | null>(null);
  const api = window.workbenchAPI.system;
  useEffect(() => {
    // Subscribe first. A later snapshot must never overwrite a more recent event.
    let current = true;
    const unsubscribe = api.onPomodoroStateSync(next => {
      current = false;
      setState(next);
    });
    api.getTimerState().then(next => { if (current) setState(next); });
    return () => { current = false; unsubscribe(); };
  }, [api]);

  if (!state) return null;
  const info = timerStatus(state);
  const accent = info.paused ? '#f0c08a' : info.rest ? '#91dec5' : '#bdcaff';
  const send = (action: 'toggle' | 'reset' | 'focus-main' | 'hide-float') =>
    api.sendPomodoroCommand({ action });
  return (
    <div className="h-screen w-screen text-white bg-[#181d2d] flex flex-col justify-between select-none border border-white/10 px-3 py-2.5">
      <div className="flex items-center gap-2 app-drag">
        <img alt="" src="./icon.png" className="w-5 h-5"/>
        <strong className="text-[13px] tracking-widest">一隅</strong>
        <span className="text-xs" style={{color:accent}}>{info.description}</span>
        <div className="ml-auto flex gap-1 app-no-drag text-white/70">
          <button onClick={() => send('focus-main')} title="回到主窗口" className="p-1 hover:text-white"><Maximize2 size={13}/></button>
          <button onClick={() => send('hide-float')} title="隐藏小窗" className="p-1 hover:text-white"><X size={15}/></button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 app-drag">
          <div className="text-[34px] tabular-nums leading-none tracking-tight font-medium">{info.display}</div>
          <div className="text-xs truncate text-white/65 mt-1">{info.rest ? '放松一下' : state.boundTodoTitle || state.topic || '自由专注'}</div>
        </div>
        <button onClick={() => send('reset')} title="重置" className="p-2 rounded-full hover:bg-white/10 text-white/70"><RotateCcw size={15}/></button>
        <button onClick={() => send('toggle')} title={info.action}
          className="w-9 h-9 grid place-items-center rounded-full text-[#161e39] hover:brightness-110" style={{background:accent}}>
          {state.status === 'running' ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}
        </button>
      </div>
      <div className="h-[3px] rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{background:accent, width:(100*Math.max(0, info.progress))+'%'}}/>
      </div>
    </div>
  );
};
