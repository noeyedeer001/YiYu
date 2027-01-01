import { useEffect, useState } from 'react';
import { getFocusSceneById } from '../windows/focusScenes';
import { readClock, sceneAt } from '../core/sceneClock';
import { useAppStore } from './useAppStore';

export function useScene() {
  const config = useAppStore(s => s.config);
  const wallpapers = useAppStore(s => s.customWallpapers);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let handle: number;
    function refresh() {
      const time = new Date();
      setNow(time);
      clearTimeout(handle);
      handle = window.setTimeout(refresh, 60020 - time.getTime() % 60000);
    }
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(handle);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const manual = config?.focusScreen.sceneId || 'study-snow';
  const plan = readClock(config?.sceneSchedule, manual);
  const result = sceneAt(plan, manual, now);
  const id = result.id.startsWith('custom:')
    ? wallpapers.some(w => w.id === result.id) ? result.id : result.light ? 'study-snow' : 'study-anime-night'
    : getFocusSceneById(result.id).id;
  return {...result, id, plan};
}

export async function selectScene(sceneId: string) {
  const {config,updateConfig} = useAppStore.getState();
  if (!config) return;
  const plan = readClock(config.sceneSchedule, config.focusScreen.sceneId);
  const active = sceneAt(plan, sceneId, new Date());
  await updateConfig({
    focusScreen: {...config.focusScreen, sceneId},
    sceneSchedule: {...plan, manualUntil: plan.enabled ? active.next : undefined},
  });
}
