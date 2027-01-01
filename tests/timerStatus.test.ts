import { describe, expect, it } from 'vitest';
import { timerStatus } from '../src/core/timerStatus';

const reading = {
  mode: 'focus', status: 'running', elapsedSeconds: 750, remainingSeconds: 750, totalSeconds: 1500,
  topic: 'private',
} as const;

describe('system and window timer state', () => {
  it('keeps user task names out of native titles', () => {
    const status = timerStatus(reading);
    expect(status.title).toBe('一隅 · 专注中 12:30');
    expect(status.progress).toBe(.5);
    expect(status.action).toBe('暂停专注');
  });
  it('removes native progress and badges when display is off', () => {
    const status = timerStatus(reading, false);
    expect(status).toMatchObject({title:'一隅', progress:-1, badge:'idle', display:'12:30'});
  });
  it('shows paused state without losing the current mode', () => {
    expect(timerStatus({...reading, status:'paused', mode:'short_break'})).toMatchObject({
      title:'一隅 · 短休息已暂停 12:30', action:'继续短休息', badge:'paused',
    });
  });
  it('shows no progress in stopwatch mode', () => {
    expect(timerStatus({...reading, mode:'stopwatch', elapsedSeconds:7201})).toMatchObject({
      title:'一隅 · 正计时 120:01', progress:-1,
    });
  });
  it('uses the correct break action and badge', () => {
    expect(timerStatus({...reading, mode:'long_break'})).toMatchObject({action:'暂停长休息',badge:'rest'});
  });
  it('clears all taskbar status on reset', () => {
    expect(timerStatus({...reading, status:'idle'})).toMatchObject({title:'一隅',progress:-1,badge:'idle'});
  });
});
