import type { CustomAudioItem, FocusMusicPlayMode } from '../types/workbench';

export interface FocusMusicTrack {
  id: string;
  code?: string;
  title: string;
  artist: string;
  genre: string;
  durationSec: number;
  url: string;
  isLocal: boolean;
  filename?: string;
}

/**
 * Local synthesized loops. IDs are stable for imported preferences.
 */
export const BUILTIN_FOCUS_MUSIC: FocusMusicTrack[] = [
  {
    id: 'serene-view',
    code: 'A2',
    title: '初霁 · 玻璃琴',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/serene-view.wav',
    isLocal: false,
  },
  {
    id: 'possible-dreams',
    code: 'B3',
    title: '行云 · 轻拨弦',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/possible-dreams.wav',
    isLocal: false,
  },
  {
    id: 'forest-mist',
    code: 'C1',
    title: '林间 · 木质钟琴',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/forest-mist.wav',
    isLocal: false,
  },
  {
    id: 'valley-sunset',
    code: 'C2',
    title: '余照 · 柔光和弦',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/valley-sunset.wav',
    isLocal: false,
  },
  {
    id: 'beautiful-dream',
    code: 'D1',
    title: '晴川 · 八音盒',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/beautiful-dream.wav',
    isLocal: false,
  },
  {
    id: 'moonlight-lounge',
    code: 'D2',
    title: '夜渡 · 低音电琴',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/moonlight-lounge.wav',
    isLocal: false,
  },
  {
    id: 'chillax',
    code: 'D3',
    title: '远岫 · 空灵泛音',
    artist: '一隅',
    genre: '合成氛围',
    durationSec: 80,
    url: 'workbench-media://music/chillax.wav',
    isLocal: false,
  },
];

export const DEFAULT_FOCUS_MUSIC_ID = BUILTIN_FOCUS_MUSIC[0].id;

export function buildLocalMusicTracks(customSounds: CustomAudioItem[]): FocusMusicTrack[] {
  return customSounds.map((item) => ({
    id: item.id,
    title: item.name,
    artist: '本地导入音频',
    genre: '本地歌单',
    durationSec: 0,
    url: item.url,
    isLocal: true,
    filename: item.filename,
  }));
}

export function getAllFocusMusicTracks(customSounds: CustomAudioItem[]): FocusMusicTrack[] {
  return [...BUILTIN_FOCUS_MUSIC, ...buildLocalMusicTracks(customSounds)];
}

export function findFocusMusicTrack(
  id: string | undefined,
  customSounds: CustomAudioItem[]
): FocusMusicTrack {
  if (id) {
    const builtin = BUILTIN_FOCUS_MUSIC.find((t) => t.id === id);
    if (builtin) return builtin;
    if (id.startsWith('custom:')) {
      const local = customSounds.find((s) => s.id === id);
      if (local) return buildLocalMusicTracks([local])[0];
    }
  }
  return BUILTIN_FOCUS_MUSIC[0];
}

export function formatTrackDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '--:--';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function shortTrackTitle(title: string): string {
  const part = title.split('·')[0]?.trim();
  return part || title;
}

export function cycleMusicPlayMode(current: FocusMusicPlayMode): FocusMusicPlayMode {
  if (current === 'list') return 'single';
  if (current === 'single') return 'shuffle';
  return 'list';
}

export function getPlayModeLabel(mode: FocusMusicPlayMode): string {
  if (mode === 'single') return '单曲循环';
  if (mode === 'shuffle') return '随机播放';
  return '列表循环';
}

export function resolveNextTrackId(
  tracks: FocusMusicTrack[],
  currentId: string,
  playMode: FocusMusicPlayMode,
  direction: 1 | -1,
  randomFn: () => number = Math.random
): string {
  if (tracks.length === 0) return DEFAULT_FOCUS_MUSIC_ID;
  if (tracks.length === 1) return tracks[0].id;

  const curIdx = Math.max(
    0,
    tracks.findIndex((t) => t.id === currentId)
  );

  if (playMode === 'shuffle') {
    let nextIdx = Math.floor(randomFn() * tracks.length);
    if (nextIdx >= tracks.length) nextIdx = tracks.length - 1;
    if (nextIdx === curIdx) {
      nextIdx = (curIdx + 1) % tracks.length;
    }
    return tracks[nextIdx].id;
  }

  // list or single manual skip advances sequentially
  const nextIdx = (curIdx + direction + tracks.length) % tracks.length;
  return tracks[nextIdx].id;
}
