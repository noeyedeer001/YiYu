import type { PomodoroLiveState } from '../types/workbench';

export const APP_NAME = '一隅';
export const modeLabels = {
  focus: '专注', stopwatch: '正计时', short_break: '短休息', long_break: '长休息',
};

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
}

type TimerReading = Pick<PomodoroLiveState,
  'mode' | 'status' | 'elapsedSeconds' | 'remainingSeconds' | 'totalSeconds'>;

// The system surfaces never need task titles, even for a linked task.
export function timerStatus(timer: TimerReading, visible = true) {
  const { mode, status, remainingSeconds, elapsedSeconds, totalSeconds } = timer;
  const active = status !== 'idle';
  const paused = status === 'paused';
  const rest = mode === 'short_break' || mode === 'long_break';
  const label = modeLabels[mode];
  const display = formatTime(mode === 'stopwatch' ? elapsedSeconds : remainingSeconds);
  const description = paused ? label + '已暂停' : status === 'running' && mode === 'focus' ? '专注中' : label;
  const action = !active ? '开始' + label : paused ? '继续' + label : '暂停' + label;
  const progress = active && mode !== 'stopwatch' && totalSeconds > 0
    ? Math.max(0, Math.min(1, (totalSeconds - remainingSeconds) / totalSeconds)) : -1;
  const badge = !active || !visible ? 'idle' : paused ? 'paused' : rest ? 'rest' : 'focus';
  const title = visible && active ? [APP_NAME, description + ' ' + display].join(' · ') : APP_NAME;
  return {label, display, description, action, paused, active, rest, title, badge,
    progress: visible ? progress : -1};
}
