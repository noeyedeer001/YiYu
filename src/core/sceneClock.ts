export interface SceneSchedule {
  enabled: boolean;
  day: string;
  night: string;
  dayAt: string;
  nightAt: string;
  manualUntil?: number;
}

export const defaultClock: SceneSchedule = {
  enabled: true, dayAt: '07:00', nightAt: '19:00', day: 'study-snow', night: 'study-anime-night',
};

export function readClock(config?: SceneSchedule, manual = defaultClock.day): SceneSchedule {
  if (!config) return {...defaultClock, day: manual, enabled: manual === defaultClock.day};
  const valid = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  if (!valid(config.dayAt) || !valid(config.nightAt) || config.dayAt === config.nightAt) {
    return {...defaultClock, enabled:false};
  }
  return config;
}

export function sceneAt(plan: SceneSchedule, manual: string, now: Date) {
  const minutes = (time: string) => Number(time.slice(0,2))*60 + Number(time.slice(3));
  const day = minutes(plan.dayAt), night = minutes(plan.nightAt);
  const t = now.getHours()*60 + now.getMinutes();
  const light = day < night ? t >= day && t < night : t >= day || t < night;
  const nextTime = light ? plan.nightAt : plan.dayAt;
  const next = new Date(now);
  const m = minutes(nextTime);
  if (m <= t) next.setDate(next.getDate()+1);
  next.setHours(Math.floor(m/60), m%60, 0, 0);
  const override = plan.enabled && (plan.manualUntil || 0) > now.getTime();
  const id = !plan.enabled || override ? manual : light ? plan.day : plan.night;
  return {id, light, override, nextTime, next:next.getTime()};
}
