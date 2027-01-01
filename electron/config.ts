import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

export type BuiltinToggleableModuleId =
  | 'checkin'
  | 'pomodoro'
  | 'todos'
  | 'notes'
  | 'mindmap'
  | 'flowchart';

export type AccentPreset = 'ink' | 'indigo' | 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';

export type AmbientSoundType =
  | 'auto'
  | 'none'
  | 'ocean'
  | 'rain'
  | 'stream'
  | 'forest'
  | 'campfire'
  | 'night'
  | string;

export type WallpaperScope = 'study_only';

export type FocusHudPosition = 'bottom-left' | 'top-left' | 'bottom-center';

export type FocusMusicPlayMode = 'list' | 'single' | 'shuffle';

export interface FocusScreenSettings {
  autoEnterOnFocus: boolean;
  sceneId: string;
  wallpaperScope: WallpaperScope;
  showClock: boolean;
  showCountdown: boolean;
  showTopic: boolean;
  hudPosition: FocusHudPosition;
  ambientSound: AmbientSoundType;
  ambientVolume: number;
  useCustomVideoAudio: boolean;
  mouseExitSensitivity: 'low' | 'medium' | 'high';
  overlayDim: number;
  dndAutoOnFocus?: boolean;
  musicTrackId?: string;
  musicVolume?: number;
  musicPlayMode?: FocusMusicPlayMode;
  focusUiVersion?: number;
}

export const FOCUS_UI_VERSION = 2;
export const DEFAULT_STUDY_SCENE_ID = 'study-snow';

export const DEFAULT_ENABLED_MODULES: BuiltinToggleableModuleId[] = [
  'checkin',
  'pomodoro',
  'todos',
  'notes',
  'mindmap',
  'flowchart',
];

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  notificationEnabled: boolean;
}

export interface AppConfig {
  workspacePath: string;
  theme: 'light' | 'dark' | 'system';
  closeToTray: boolean;
  showTimerInSystem?: boolean;
  appearanceVersion?: number;
  desktopLayout?: import('../src/core/desktop').DesktopLayout;
  sceneSchedule?: import('../src/core/sceneClock').SceneSchedule;
  pomodoro: PomodoroSettings;
  accentColor: AccentPreset;
  enabledModules: BuiltinToggleableModuleId[];
  disabledPlugins: string[];
  focusScreen: FocusScreenSettings;
}

export function isPortableMode(): boolean {
  return Boolean(process.env.PORTABLE_EXECUTABLE_DIR);
}

export function getDefaultWorkspacePath(): string {
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    return path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'SillData');
  }
  try {
    const docs = app.getPath('documents');
    return path.join(docs, 'SillWorkspace');
  } catch {
    return path.join(process.cwd(), 'SillData');
  }
}

export function getDefaultConfig(): AppConfig {
  return {
    workspacePath: getDefaultWorkspacePath(),
    theme: 'light',
    closeToTray: true,
    accentColor: 'ink',
    appearanceVersion: 1,
    showTimerInSystem: true,
    enabledModules: [...DEFAULT_ENABLED_MODULES],
    disabledPlugins: [],
    pomodoro: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      longBreakInterval: 4,
      autoStartBreak: false,
      autoStartFocus: false,
      soundEnabled: true,
      notificationEnabled: true,
    },
    focusScreen: {
      autoEnterOnFocus: true,
      sceneId: DEFAULT_STUDY_SCENE_ID,
      wallpaperScope: 'study_only',
      showClock: false,
      showCountdown: true,
      showTopic: true,
      hudPosition: 'bottom-left',
      ambientSound: 'none',
      ambientVolume: 0.45,
      useCustomVideoAudio: true,
      mouseExitSensitivity: 'medium',
      overlayDim: 0.05,
      dndAutoOnFocus: false,
      musicTrackId: 'serene-view',
      musicVolume: 0.72,
      musicPlayMode: 'list',
      focusUiVersion: FOCUS_UI_VERSION,
    },
  };
}

function getConfigFilePath(): string {
  const userDataDir = app.getPath('userData');
  fs.mkdirSync(userDataDir, { recursive: true });
  return path.join(userDataDir, 'config.json');
}

const VALID_MODULES = new Set<string>(DEFAULT_ENABLED_MODULES);

function sanitizeEnabledModules(input: unknown): BuiltinToggleableModuleId[] {
  if (!Array.isArray(input)) return [...DEFAULT_ENABLED_MODULES];
  const seen = new Set<string>();
  const out: BuiltinToggleableModuleId[] = [];
  for (const item of input) {
    if (typeof item === 'string' && VALID_MODULES.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item as BuiltinToggleableModuleId);
    }
  }
  return out;
}

const VALID_HUD_POSITIONS = new Set<FocusHudPosition>([
  'bottom-left',
  'top-left',
  'bottom-center',
]);

export function migrateFocusScreenSettings(
  rawFocus: Partial<FocusScreenSettings> | undefined,
  defaults: FocusScreenSettings
): { focusScreen: FocusScreenSettings; migrated: boolean } {
  const version = rawFocus?.focusUiVersion;
  if (!version || version < FOCUS_UI_VERSION) {
    const rawScene = typeof rawFocus?.sceneId === 'string' ? rawFocus.sceneId : '';
    const nextSceneId = rawScene.startsWith('custom:') ? rawScene : DEFAULT_STUDY_SCENE_ID;
    return {
      migrated: true,
      focusScreen: {
        autoEnterOnFocus:
          typeof rawFocus?.autoEnterOnFocus === 'boolean'
            ? rawFocus.autoEnterOnFocus
            : defaults.autoEnterOnFocus,
        sceneId: nextSceneId,
        wallpaperScope: 'study_only',
        showClock: false,
        showCountdown:
          typeof rawFocus?.showCountdown === 'boolean'
            ? rawFocus.showCountdown
            : defaults.showCountdown,
        showTopic:
          typeof rawFocus?.showTopic === 'boolean' ? rawFocus.showTopic : defaults.showTopic,
        hudPosition: 'bottom-left',
        ambientSound:
          typeof rawFocus?.ambientSound === 'string' && rawFocus.ambientSound
            ? rawFocus.ambientSound
            : defaults.ambientSound,
        ambientVolume:
          typeof rawFocus?.ambientVolume === 'number' && Number.isFinite(rawFocus.ambientVolume)
            ? Math.max(0, Math.min(1, rawFocus.ambientVolume))
            : defaults.ambientVolume,
        useCustomVideoAudio:
          typeof rawFocus?.useCustomVideoAudio === 'boolean'
            ? rawFocus.useCustomVideoAudio
            : defaults.useCustomVideoAudio,
        mouseExitSensitivity:
          rawFocus?.mouseExitSensitivity === 'low' ||
          rawFocus?.mouseExitSensitivity === 'medium' ||
          rawFocus?.mouseExitSensitivity === 'high'
            ? rawFocus.mouseExitSensitivity
            : defaults.mouseExitSensitivity,
        overlayDim: 0.05,
        dndAutoOnFocus:
          typeof rawFocus?.dndAutoOnFocus === 'boolean'
            ? rawFocus.dndAutoOnFocus
            : defaults.dndAutoOnFocus,
        musicTrackId:
          typeof rawFocus?.musicTrackId === 'string' && rawFocus.musicTrackId
            ? rawFocus.musicTrackId
            : defaults.musicTrackId,
        musicVolume:
          typeof rawFocus?.musicVolume === 'number' && Number.isFinite(rawFocus.musicVolume)
            ? Math.max(0, Math.min(1, rawFocus.musicVolume))
            : defaults.musicVolume,
        musicPlayMode:
          rawFocus?.musicPlayMode === 'single' ||
          rawFocus?.musicPlayMode === 'shuffle' ||
          rawFocus?.musicPlayMode === 'list'
            ? rawFocus.musicPlayMode
            : defaults.musicPlayMode,
        focusUiVersion: FOCUS_UI_VERSION,
      },
    };
  }

  const rawScope = rawFocus?.wallpaperScope;
  const hud = rawFocus?.hudPosition;
  return {
    migrated: rawScope !== 'study_only',
    focusScreen: {
      ...defaults,
      ...rawFocus,
      wallpaperScope: 'study_only',
      hudPosition: hud && VALID_HUD_POSITIONS.has(hud) ? hud : defaults.hudPosition,
      focusUiVersion: FOCUS_UI_VERSION,
    },
  };
}

export function loadConfig(): AppConfig {
  const defaults = getDefaultConfig();
  const cfgPath = getConfigFilePath();
  if (!fs.existsSync(cfgPath)) {
    saveConfig(defaults);
    return defaults;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as Partial<AppConfig>;
    const { focusScreen, migrated } = migrateFocusScreenSettings(
      raw.focusScreen,
      defaults.focusScreen
    );
    const merged: AppConfig = {
      ...defaults,
      ...raw,
      // Only the former default changes. Later choices, including sky, remain intact.
      accentColor: !raw.appearanceVersion && raw.accentColor === 'sky' ? 'ink' : raw.accentColor || defaults.accentColor,
      appearanceVersion: 1,
      enabledModules: Array.isArray(raw.enabledModules)
        ? sanitizeEnabledModules(raw.enabledModules)
        : [...defaults.enabledModules],
      disabledPlugins: Array.isArray(raw.disabledPlugins)
        ? raw.disabledPlugins.filter((id): id is string => typeof id === 'string')
        : [],
      pomodoro: {
        ...defaults.pomodoro,
        ...(raw.pomodoro || {}),
      },
      focusScreen,
    };
    if (!merged.workspacePath || typeof merged.workspacePath !== 'string') {
      merged.workspacePath = defaults.workspacePath;
    }
    if (migrated || !raw.appearanceVersion) {
      saveConfig(merged);
    }
    return merged;
  } catch {
    saveConfig(defaults);
    return defaults;
  }
}

export function saveConfig(config: AppConfig): void {
  const cfgPath = getConfigFilePath();
  // Resolve the default workspace against the current executable after a move.
  const portableDefault = isPortableMode() && config.workspacePath === getDefaultWorkspacePath();
  const payload = JSON.stringify(portableDefault ? { ...config, workspacePath: null } : config, null, 2);
  const tmpPath = `${cfgPath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  try {
    fs.writeFileSync(tmpPath, payload, 'utf-8');
    try {
      fs.renameSync(tmpPath, cfgPath);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EPERM' || code === 'EBUSY' || code === 'EACCES') {
        fs.writeFileSync(cfgPath, payload, 'utf-8');
      } else {
        throw err;
      }
    }
  } finally {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore temp cleanup failure
    }
  }
}

export function updateConfig(patch: Partial<AppConfig>): AppConfig {
  const current = loadConfig();
  const next: AppConfig = {
    ...current,
    ...patch,
    enabledModules: patch.enabledModules !== undefined
      ? sanitizeEnabledModules(patch.enabledModules)
      : current.enabledModules,
    disabledPlugins: patch.disabledPlugins !== undefined
      ? patch.disabledPlugins.filter((id): id is string => typeof id === 'string')
      : current.disabledPlugins,
    pomodoro: {
      ...current.pomodoro,
      ...(patch.pomodoro || {}),
    },
    focusScreen: {
      ...current.focusScreen,
      ...(patch.focusScreen || {}),
    },
  };
  saveConfig(next);
  return next;
}
