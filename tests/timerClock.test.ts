import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePomodoroStore } from '../src/store/usePomodoroStore';

vi.mock('../src/store/useAppStore', () => ({useAppStore:{getState:()=>({config:null})}}));

describe('timer clock', () => {
  let now = 0;
  let callback: () => void;
  const timer = () => usePomodoroStore.getState();
  beforeEach(() => {
    now = 0;
    vi.spyOn(performance,'now').mockImplementation(() => now);
    vi.stubGlobal('window', {
      setInterval(fn: () => void) { callback = fn; return 1; },
      clearInterval: vi.fn(),
    });
    timer().setMode('focus');
  });
  afterEach(() => {
    timer().reset();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it('redacts the mini timer on entry and on subsequent ticks without changing the session', () => {
    const sync = vi.fn();
    Object.assign(window, {workbenchAPI:{system:{syncPomodoroState:sync}}});
    timer().bindTodo(42, 'test draft');
    timer().start();
    timer().setPrivacy(true);
    const redacted = {boundTodoId:null,boundTodoTitle:'',topic:'隐私模式'};
    expect(sync).toHaveBeenLastCalledWith(expect.objectContaining(redacted));
    now = 3000;
    callback();
    expect(sync).toHaveBeenLastCalledWith(expect.objectContaining({...redacted,elapsedSeconds:3}));
    expect(timer().boundTodoTitle).toBe('test draft');
    timer().setPrivacy(false);
    expect(sync).toHaveBeenLastCalledWith(expect.objectContaining({boundTodoId:42,boundTodoTitle:'test draft'}));
    timer().bindTodo(null);
  });
  it('catches up after a delayed background tick', () => {
    timer().start();
    now = 8604;
    callback();
    expect(timer().elapsedSeconds).toBe(8);
    expect(timer().remainingSeconds).toBe(1492);
  });
  it('preserves partial seconds across pause and excludes time spent paused', () => {
    timer().start();
    now = 1790;
    timer().pause();
    now = 10000;
    timer().start();
    now += 210;
    callback();
    expect(timer().elapsedSeconds).toBe(2);
    expect(timer().remainingSeconds).toBe(1498);
  });
  it('resets drift and counts elapsed time in stopwatch mode', () => {
    timer().start();
    now = 999;
    timer().pause();
    timer().setMode('stopwatch');
    timer().start();
    now += 7590;
    callback();
    expect(timer().elapsedSeconds).toBe(7);
    expect(timer().remainingSeconds).toBe(0);
  });
});
