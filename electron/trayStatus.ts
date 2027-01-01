import path from 'node:path';
import { nativeImage } from 'electron';
import { timerStatus } from '../src/core/timerStatus';

type Badge = ReturnType<typeof timerStatus>['badge'];
const cache = new Map<Badge, Electron.NativeImage>();

export function trayMark(badge: Badge) {
  let img = cache.get(badge);
  if (!img) {
    img = nativeImage.createFromPath(path.join(__dirname, '..', 'build', 'tray-' + badge + '.png'));
    if (process.platform === 'darwin') img = img.resize({width:18, height:18});
    cache.set(badge, img);
  }
  return img;
}
