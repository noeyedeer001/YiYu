import type { AmbientParticlePreset } from '../components/layout/AmbientParticles';
import type { CustomAudioItem } from '../types/workbench';

export type FocusSceneKind = 'image' | 'video';

export interface FocusSceneDescriptor {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  kind: FocusSceneKind;
  imageUrl?: string;
  videoUrl?: string;
  posterUrl: string;
  defaultSoundId: string;
  particlePreset?: AmbientParticlePreset;
  playbackRate?: number;
}

export interface AmbientSoundDescriptor {
  id: string;
  label: string;
  subtitle: string;
  emoji: string;
  audioUrl: string;
}

/**
 * A 组：6 款 4K（3840×2160）高审美静谧书房第一人称窗景壁纸 + 轻柔实时氛围微粒。
 */
export const STATIC_STUDY_SCENES: FocusSceneDescriptor[] = [
  {
    id: 'study-snow',
    name: '雪山书房',
    subtitle: '雪峰湖光与木屋暖茶 · 雪雾漂浮',
    tag: '雪山',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-snow.jpg',
    posterUrl: 'workbench-media://wallpapers/study-snow.jpg',
    defaultSoundId: 'forest',
    particlePreset: 'snow',
  },
  {
    id: 'study-sakura',
    name: '京都樱庭',
    subtitle: '春日樱林与池庭抹茶 · 樱瓣轻落',
    tag: '樱庭',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-sakura.jpg',
    posterUrl: 'workbench-media://wallpapers/study-sakura.jpg',
    defaultSoundId: 'stream',
    particlePreset: 'sakura',
  },
  {
    id: 'study-rain',
    name: '雨山暖灯',
    subtitle: '山谷烟雨与黄铜台灯 · 细雨轻飘',
    tag: '雨景',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-rain.jpg',
    posterUrl: 'workbench-media://wallpapers/study-rain.jpg',
    defaultSoundId: 'rain',
    particlePreset: 'rain',
  },
  {
    id: 'study-forest',
    name: '晨雾林屋',
    subtitle: '杉林晨光与木桌手冲 · 光尘浮游',
    tag: '森系',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-forest.jpg',
    posterUrl: 'workbench-media://wallpapers/study-forest.jpg',
    defaultSoundId: 'forest',
    particlePreset: 'sunmotes',
  },
  {
    id: 'study-anime-summer',
    name: '晴夏海窗',
    subtitle: '海滨电车与盛夏流云 · 日光微粒',
    tag: '动漫',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-anime-summer.jpg',
    posterUrl: 'workbench-media://wallpapers/study-anime-summer.jpg',
    defaultSoundId: 'ocean',
    particlePreset: 'sunmotes',
  },
  {
    id: 'study-anime-night',
    name: '星夜阁楼',
    subtitle: '暮蓝海港与窗台暖猫 · 星芒微闪',
    tag: '夜景',
    kind: 'image',
    imageUrl: 'workbench-media://wallpapers/study-anime-night.jpg',
    posterUrl: 'workbench-media://wallpapers/study-anime-night.jpg',
    defaultSoundId: 'night',
    particlePreset: 'stars',
  },
];

export const BUILTIN_FOCUS_SCENES = STATIC_STUDY_SCENES;

// Offline soundscapes generated at build time.
export const BUILTIN_AMBIENT_SOUNDS: AmbientSoundDescriptor[] = [
  {
    id: 'ocean',
    label: '海浪拍岸',
    subtitle: '缓慢起伏的潮汐底噪',
    emoji: '🌊',
    audioUrl: 'workbench-media://sounds/ocean.wav',
  },
  {
    id: 'rain',
    label: '窗外细雨',
    subtitle: '轻柔的雨幕与水滴',
    emoji: '🌧️',
    audioUrl: 'workbench-media://sounds/rain.wav',
  },
  {
    id: 'stream',
    label: '山涧清泉',
    subtitle: '潺潺溪水自然白噪音',
    emoji: '🏞️',
    audioUrl: 'workbench-media://sounds/stream.wav',
  },
  {
    id: 'forest',
    label: '林间微风',
    subtitle: '风拂松林的宁静底噪',
    emoji: '🌲',
    audioUrl: 'workbench-media://sounds/forest.wav',
  },
  {
    id: 'campfire',
    label: '篝火噼啪',
    subtitle: '温暖的低频与火星轻响',
    emoji: '🔥',
    audioUrl: 'workbench-media://sounds/campfire.wav',
  },
  {
    id: 'night',
    label: '夏夜虫鸣',
    subtitle: '草丛里起落的虫鸣',
    emoji: '🌙',
    audioUrl: 'workbench-media://sounds/night.wav',
  },
];

export const LEGACY_SCENE_MAP: Record<string, string> = {
  'live-ocean': 'study-anime-summer',
  'live-fuji': 'study-sakura',
  'live-autumn': 'study-sakura',
  'live-meadow': 'study-forest',
  ocean: 'study-anime-summer',
  lake: 'study-sakura',
  forest: 'study-forest',
  alpine: 'study-snow',
  rain: 'study-rain',
  sakura: 'study-sakura',
  starry: 'study-anime-night',
  campfire: 'study-anime-night',
  sunset: 'study-anime-summer',
  zen: 'study-sakura',
  'study-sunset': 'study-anime-night',
  'study-ocean': 'study-anime-summer',
  'study-autumn': 'study-forest',
  'live-stream': 'study-sakura',
  'live-goldwave': 'study-anime-summer',
  'live-leaves': 'study-forest',
  'live-sakura': 'study-sakura',
  'live-rain': 'study-rain',
  'live-starry': 'study-anime-night',
  'live-fire': 'study-anime-night',
};

export function getFocusSceneById(id?: string): FocusSceneDescriptor {
  const mapped = id && LEGACY_SCENE_MAP[id] ? LEGACY_SCENE_MAP[id] : id;
  return BUILTIN_FOCUS_SCENES.find((s) => s.id === mapped) || BUILTIN_FOCUS_SCENES[0];
}

export function getBuiltinSoundById(id?: string): AmbientSoundDescriptor | undefined {
  return BUILTIN_AMBIENT_SOUNDS.find((s) => s.id === id);
}

/**
 * 解析当前设置对应的真实音频 URL（支持 auto 自动匹配、builtin 6 款、custom 用户导入音频、none 静音）。
 */
export function resolveEffectiveSoundUrl(
  ambientSound: string | undefined,
  sceneId: string | undefined,
  customSounds: CustomAudioItem[]
): { url: string | null; label: string } {
  const soundSetting = ambientSound || 'auto';
  if (soundSetting === 'none') {
    return { url: null, label: '静音' };
  }
  if (soundSetting === 'auto' || soundSetting === 'white') {
    if (sceneId?.startsWith('custom:')) {
      return { url: null, label: '视频原声 / 静音' };
    }
    const scene = getFocusSceneById(sceneId);
    const matched = getBuiltinSoundById(scene.defaultSoundId) || BUILTIN_AMBIENT_SOUNDS[0];
    return { url: matched.audioUrl, label: matched.label };
  }
  if (soundSetting.startsWith('custom:')) {
    const found = customSounds.find((s) => s.id === soundSetting);
    if (found) return { url: found.url, label: found.name };
    return { url: null, label: '音频文件缺失' };
  }
  const builtin = getBuiltinSoundById(soundSetting);
  if (builtin) return { url: builtin.audioUrl, label: builtin.label };
  return { url: null, label: '静音' };
}
