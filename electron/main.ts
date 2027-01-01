import fs from 'node:fs';
import { APP_NAME, timerStatus } from '../src/core/timerStatus';
import type { PomodoroLiveState } from '../src/types/workbench';
import { trayMark } from './trayStatus';
import path from 'node:path';
import { app, BrowserWindow, Menu, net, protocol, screen, Tray } from 'electron';
import { pathToFileURL } from 'node:url';
import { loadConfig, type AccentPreset, type FocusScreenSettings } from './config';
import { closeDatabase, initDatabase } from './db/database';
import { registerAllIpc } from './ipc';
import { seedExamplePluginsIfNeeded } from './plugins/builtinExamples';
import {
  getPluginSdkScript,
  injectPluginHtmlHead,
  isPluginAccentPreset,
} from './plugins/sdkRuntime';
import { DndManager } from './services/dndManager';
import { initializeWorkspaceData, resolveSafeSubPath } from './workspace';

// Portable builds keep browser state and preferences separate from study files.
if (process.env.PORTABLE_EXECUTABLE_DIR) {
  const profile = path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'SillProfile');
  fs.mkdirSync(profile, { recursive: true });
  app.setPath('userData', profile);
  app.setPath('sessionData', profile);
}

// Allow autoplay of ambient audio and live wallpaper videos without requiring a user gesture
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Register custom asset & plugin schemes before app ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'workbench-asset',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
  {
    scheme: 'workbench-plugin',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
  {
    scheme: 'workbench-media',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

let mainWindow: BrowserWindow | null = null;
let floatingWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let currentWindowIsDark = false;
let dndQuitCleaned = false;
let dndManager: DndManager | null = null;
let isAppReady = false;
let pendingFocusOnReady = false;
let isImmersive = false;
let immersiveTransitionGuardUntil = 0;
let preImmersiveState: { wasMaximized: boolean; bounds: Electron.Rectangle } | null = null;
let mainFrontTimer: NodeJS.Timeout | null = null;
let mainShowFallbackTimer: NodeJS.Timeout | null = null;
let focusKioskCheckTimer: NodeJS.Timeout | null = null;
let currentWorkspacePath = '';
let lastPomodoroState: PomodoroLiveState | null = null;
let showTimerInSystem = true;
let hasTimer = true;
let hasCheckin = true;
let previousBadge = '';
let previousMenu = '';
let previousTitle = '';
let previousProgress = '';


function resolveIconPath(): string {
  const candidates =
    process.platform === 'darwin'
      ? [
          path.join(__dirname, '..', 'build', 'icon.png'),
          path.join(process.cwd(), 'build', 'icon.png'),
        ]
      : [
          path.join(__dirname, '..', 'build', 'icon.ico'),
          path.join(__dirname, '..', 'build', 'icon.png'),
          path.join(process.cwd(), 'build', 'icon.png'),
        ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return '';
}

function setupMacApplicationMenu(): void {
  if (process.platform !== 'darwin') return;
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: app.name || '一隅',
      submenu: [
        { role: 'about', label: '关于 一隅' },
        { type: 'separator' },
        { role: 'services', label: '服务' },
        { type: 'separator' },
        { role: 'hide', label: '隐藏 一隅' },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '全部显示' },
        { type: 'separator' },
        {
          label: '退出 一隅',
          accelerator: 'Command+Q',
          click: () => {
            isQuitting = true;
            app.quit();
          },
        },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '拷贝' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'zoom', label: '缩放' },
        { type: 'separator' },
        { role: 'front', label: '前置全部窗口' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function getAppUrl(hash = ''): string {
  const devUrl = !app.isPackaged && process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    return hash ? `${devUrl}/#${hash}` : devUrl;
  }
  const indexHtml = path.join(__dirname, '..', 'dist', 'index.html');
  const fileUrl = pathToFileURL(indexHtml).toString();
  return hash ? `${fileUrl}#${hash}` : fileUrl;
}

function navigateFromTray(action: string) {
  if (isImmersive) closeFocusScreen();
  focusMainWindow();
  mainWindow?.webContents.send('tray:action', action);
}

function refreshTrayTooltipAndMenu(): void {
  if (!tray) return;
  const state = lastPomodoroState ?? {
    status: 'idle', mode: 'focus', remainingSeconds: 0, elapsedSeconds: 0, totalSeconds: 0,
  };
  const info = timerStatus(state, showTimerInSystem);
  if (previousTitle !== info.title) {
    tray.setToolTip(info.title);
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setTitle(info.title);
    previousTitle = info.title;
  }
  if (previousBadge !== info.badge) {
    tray.setImage(trayMark(info.badge));
    previousBadge = info.badge;
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    const progress = [info.progress, info.paused].join('/');
    if (progress !== previousProgress) {
      mainWindow.setProgressBar(info.progress, { mode: info.progress < 0 ? 'none' : info.paused ? 'paused' : 'normal' });
      previousProgress = progress;
    }
  }
  const floating = Boolean(floatingWindow && !floatingWindow.isDestroyed() && floatingWindow.isVisible());
  const menuKey = [info.action, isImmersive, floating, hasTimer, hasCheckin, info.active].join('/');
  if (previousMenu === menuKey) return;
  const items: Electron.MenuItemConstructorOptions[] = [
    {label: '打开一隅', click: () => focusMainWindow()},
  ];
  if (hasTimer || info.active) {
    items.push(
      {type:'separator'},
      {label: info.action, click: () => mainWindow?.webContents.send('pomodoro:command', {action:'toggle'})},
      {label: floating ? '隐藏计时小窗' : '显示计时小窗', click: () => toggleFloatingTimer()},
      {label: isImmersive ? '退出沉浸模式' : '进入沉浸模式',
        click: () => { if (isImmersive) closeFocusScreen(); else openFocusScreen(); }},
    );
  }
  if (hasCheckin) items.push({label: '打开签到页', click: () => navigateFromTray('checkin')});
  items.push(
    {type:'separator'},
    {label: '设置与备份', click: () => navigateFromTray('settings')},
    {label: '退出一隅', click: () => app.quit()},
  );
  tray.setContextMenu(Menu.buildFromTemplate(items));
  previousMenu = menuKey;
}

function createTray(): void {
  if (tray) return;
  tray = new Tray(trayMark('idle'));
  tray.on('click', () => focusMainWindow());
  refreshTrayTooltipAndMenu();
}

function bringWindowToFront(win: BrowserWindow): void {
  if (win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (mainFrontTimer) {
    clearTimeout(mainFrontTimer);
    mainFrontTimer = null;
  }
  const keepScreenSaverTop = win === mainWindow && isImmersive;
  win.setAlwaysOnTop(true, keepScreenSaverTop ? 'screen-saver' : 'pop-up-menu', keepScreenSaverTop ? 1 : 0);
  win.show();
  win.moveTop();
  win.focus();
  win.webContents.focus();
  if (!keepScreenSaverTop) {
    mainFrontTimer = setTimeout(() => {
      mainFrontTimer = null;
      if (!win.isDestroyed() && !(win === mainWindow && isImmersive)) {
        win.setAlwaysOnTop(false);
        win.focus();
      }
    }, 150);
  }
}

function createMainWindow(): BrowserWindow {
  const config = loadConfig();
  const isDark = config.theme === 'dark';
  const iconPath = resolveIconPath();

  const win = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 980,
    minHeight: 640,
    center: true,
    title: APP_NAME,
    icon: iconPath || undefined,
    backgroundColor: isDark ? '#0F1117' : '#F7F8FA',
    show: false,
    frame: false,
    fullscreenable: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  previousTitle = previousProgress = '';
  win.on('page-title-updated', event => event.preventDefault());
  win.loadURL(getAppUrl());

  let shown = false;
  const showOnce = () => {
    if (shown || win.isDestroyed()) return;
    shown = true;
    if (mainShowFallbackTimer) {
      clearTimeout(mainShowFallbackTimer);
      mainShowFallbackTimer = null;
    }
    bringWindowToFront(win);
  };

  win.once('ready-to-show', showOnce);
  win.webContents.once('did-finish-load', showOnce);
  mainShowFallbackTimer = setTimeout(showOnce, 1500);

  win.on('maximize', () => {
    if (!win.isDestroyed()) win.webContents.send('window:maximized-changed', true);
  });

  win.on('unmaximize', () => {
    if (!win.isDestroyed()) win.webContents.send('window:maximized-changed', false);
  });

  win.on('leave-full-screen', () => {
    if (!isImmersive || Date.now() < immersiveTransitionGuardUntil) return;
    if (!win.isDestroyed() && win.isKiosk()) return;
    clearFocusTimers();
    isImmersive = false;
    if (!win.isDestroyed()) {
      win.setAlwaysOnTop(false);
      restorePreImmersiveWindowState(win);
      win.webContents.send('focus:immersive-changed', false);
      win.webContents.send('focus:closed');
    }
    refreshTrayTooltipAndMenu();
  });

  win.on('close', (event) => {
    const cfg = loadConfig();
    if (!isQuitting && cfg.closeToTray) {
      event.preventDefault();
      if (isImmersive) {
        closeFocusScreen();
      }
      win.hide();
    } else if (!isQuitting && !cfg.closeToTray && process.platform !== 'darwin') {
      event.preventDefault();
      app.quit();
    }
  });

  win.on('closed', () => {
    clearFocusTimers();
    isImmersive = false;
    preImmersiveState = null;
    if (mainShowFallbackTimer) {
      clearTimeout(mainShowFallbackTimer);
      mainShowFallbackTimer = null;
    }
    if (mainFrontTimer) {
      clearTimeout(mainFrontTimer);
      mainFrontTimer = null;
    }
    mainWindow = null;
  });

  return win;
}

function focusMainWindow(): void {
  if (!isAppReady) {
    pendingFocusOnReady = true;
    return;
  }
  if (!mainWindow || mainWindow.isDestroyed()) {
    mainWindow = createMainWindow();
  }
  bringWindowToFront(mainWindow);
}

function createFloatingWindow(): BrowserWindow {
  const display = mainWindow ? screen.getDisplayMatching(mainWindow.getBounds()) : screen.getPrimaryDisplay();
  const { x, y, width, height } = display.workArea;
  const winW = 286;
  const winH = 126;

  const win = new BrowserWindow({
    width: winW,
    height: winH,
    x: x + width - winW - 28,
    y: y + height - winH - 28,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    show: false,
    skipTaskbar: true,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    backgroundColor: '#181d2d',
    title: '一隅 · 计时',
    icon: resolveIconPath() || undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.setAlwaysOnTop(true, 'floating');
  win.on('page-title-updated', e => e.preventDefault());
  const syncVisibility = () => {
    mainWindow?.webContents.send('float:visibility', !win.isDestroyed() && win.isVisible());
    refreshTrayTooltipAndMenu();
  };
  win.on('show', syncVisibility);
  win.on('hide', syncVisibility);
  win.loadURL(getAppUrl('/floating-timer'));
  win.webContents.once('did-finish-load', () => {
    if (lastPomodoroState) {
      win.webContents.send('pomodoro:state-sync', lastPomodoroState);
    }
  });

  win.on('closed', () => {
    floatingWindow = null;
    syncVisibility();
  });

  return win;
}

function toggleFloatingTimer(show?: boolean): boolean {
  const isVisible = Boolean(
    floatingWindow && !floatingWindow.isDestroyed() && floatingWindow.isVisible()
  );
  const target = show === undefined ? !isVisible : show;

  if (target) {
    if (!floatingWindow || floatingWindow.isDestroyed()) {
      floatingWindow = createFloatingWindow();
      floatingWindow.showInactive();
    } else {
      floatingWindow.show();
    }
    floatingWindow.setAlwaysOnTop(true, 'floating');
    if (lastPomodoroState) {
      floatingWindow.webContents.send('pomodoro:state-sync', lastPomodoroState);
    }
    refreshTrayTooltipAndMenu();
    return true;
  } else {
    if (floatingWindow && !floatingWindow.isDestroyed()) {
      floatingWindow.hide();
    }
    refreshTrayTooltipAndMenu();
    return false;
  }
}

function clearFocusTimers(): void {
  if (focusKioskCheckTimer) {
    clearTimeout(focusKioskCheckTimer);
    focusKioskCheckTimer = null;
  }
}

function restorePreImmersiveWindowState(win: BrowserWindow): void {
  const saved = preImmersiveState;
  preImmersiveState = null;
  if (!saved || win.isDestroyed()) return;
  if (saved.wasMaximized) {
    win.maximize();
  } else if (saved.bounds) {
    win.setBounds(saved.bounds);
  }
}

function applyImmersiveFullscreen(win: BrowserWindow, display: Electron.Display): void {
  if (win.isDestroyed()) return;
  if (mainFrontTimer) {
    clearTimeout(mainFrontTimer);
    mainFrontTimer = null;
  }
  win.show();

  if (process.platform === 'darwin') {
    // macOS simple fullscreen avoids slow Spaces transition and keeps instant mouse-move exit crisp
    win.setSimpleFullScreen(true);
    win.setAlwaysOnTop(true, 'screen-saver', 1);
    win.focus();
    win.webContents.focus();
    clearFocusTimers();
    return;
  }

  win.setMenuBarVisibility(false);
  win.setFullScreen(true);
  win.setAlwaysOnTop(true, 'screen-saver', 1);
  win.setBounds(display.bounds);
  win.moveTop();
  win.focus();
  win.webContents.focus();

  clearFocusTimers();
  focusKioskCheckTimer = setTimeout(() => {
    focusKioskCheckTimer = null;
    if (!isImmersive || win.isDestroyed()) return;
    const b = win.getBounds();
    if (!win.isFullScreen() || b.height < display.bounds.height || b.width < display.bounds.width) {
      win.setKiosk(true);
      win.setBounds(display.bounds);
      win.setAlwaysOnTop(true, 'screen-saver', 1);
      win.moveTop();
      win.focus();
    }
  }, 120);
}

function openFocusScreen(): boolean {
  if (!isAppReady) {
    pendingFocusOnReady = true;
    return false;
  }
  if (!mainWindow || mainWindow.isDestroyed()) {
    mainWindow = createMainWindow();
  }
  const win = mainWindow;
  if (win.isMinimized()) win.restore();

  const display = screen.getDisplayMatching(win.getBounds());
  const cfg = loadConfig();

  if (!isImmersive) {
    preImmersiveState = {
      wasMaximized: win.isMaximized(),
      bounds: win.getNormalBounds(),
    };
  }

  isImmersive = true;
  immersiveTransitionGuardUntil = Date.now() + 300;

  if (lastPomodoroState) {
    win.webContents.send('pomodoro:state-sync', lastPomodoroState);
  }
  win.webContents.send('focus:config-sync', cfg.focusScreen);
  win.webContents.send('focus:immersive-changed', true);

  applyImmersiveFullscreen(win, display);
  refreshTrayTooltipAndMenu();
  return true;
}

function closeFocusScreen(): void {
  clearFocusTimers();
  const wasImmersive = isImmersive;
  isImmersive = false;
  if (mainWindow && !mainWindow.isDestroyed()) {
    const win = mainWindow;
    if (process.platform === 'darwin') {
      if (win.isSimpleFullScreen()) win.setSimpleFullScreen(false);
      win.setAlwaysOnTop(false);
      if (win.isFullScreen()) win.setFullScreen(false);
    } else {
      if (win.isKiosk()) win.setKiosk(false);
      win.setAlwaysOnTop(false);
      if (win.isFullScreen()) win.setFullScreen(false);
    }
    restorePreImmersiveWindowState(win);
    win.focus();
    if (wasImmersive) {
      win.webContents.send('focus:immersive-changed', false);
      win.webContents.send('focus:closed');
    }
  } else {
    preImmersiveState = null;
  }
  refreshTrayTooltipAndMenu();
}

const MEDIA_MIME_MAP: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function createSafeFileReadableStream(
  fullPath: string,
  options?: { start: number; end: number }
): ReadableStream<Uint8Array> {
  const nodeStream = fs.createReadStream(fullPath, options);
  let closed = false;
  let pausedForBackpressure = false;

  const destroyNodeStream = () => {
    nodeStream.removeAllListeners('data');
    nodeStream.removeAllListeners('end');
    nodeStream.removeAllListeners('error');
    if (!nodeStream.destroyed) {
      nodeStream.destroy();
    }
  };

  return new ReadableStream<Uint8Array>({
    start(controller) {
      nodeStream.on('data', (chunk: string | Buffer) => {
        if (closed) return;
        try {
          const bytes =
            typeof chunk === 'string'
              ? new TextEncoder().encode(chunk)
              : new Uint8Array(chunk);
          controller.enqueue(bytes);
          if ((controller.desiredSize ?? 1) <= 0 && !nodeStream.destroyed) {
            pausedForBackpressure = true;
            nodeStream.pause();
          }
        } catch {
          closed = true;
          destroyNodeStream();
        }
      });

      nodeStream.on('end', () => {
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed or cancelled
          }
        }
        destroyNodeStream();
      });

      nodeStream.on('error', (err) => {
        if (!closed) {
          closed = true;
          try {
            controller.error(err);
          } catch {
            // Stream already closed or cancelled
          }
        }
        destroyNodeStream();
      });
    },
    pull() {
      if (!closed && pausedForBackpressure && !nodeStream.destroyed) {
        pausedForBackpressure = false;
        nodeStream.resume();
      }
    },
    cancel() {
      if (closed) return;
      closed = true;
      destroyNodeStream();
    },
  });
}

function serveMediaFile(fullPath: string, req: Request): Response {
  const stat = fs.statSync(fullPath);
  const total = stat.size;
  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MEDIA_MIME_MAP[ext] || 'application/octet-stream';
  const isHead = (req.method || 'GET').toUpperCase() === 'HEAD';
  const rangeHeader = req.headers.get('range');

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (match && (match[1] !== '' || match[2] !== '')) {
      if (total === 0) {
        return new Response(null, {
          status: 416,
          headers: {
            'Accept-Ranges': 'bytes',
            'Content-Range': 'bytes */0',
          },
        });
      }

      let start: number;
      let end: number;
      if (match[1] === '' && match[2] !== '') {
        // Suffix byte range: bytes=-N
        const suffixLength = Number(match[2]);
        if (Number.isNaN(suffixLength) || suffixLength <= 0) {
          return new Response(null, {
            status: 416,
            headers: {
              'Accept-Ranges': 'bytes',
              'Content-Range': `bytes */${total}`,
            },
          });
        }
        start = Math.max(0, total - suffixLength);
        end = total - 1;
      } else {
        start = match[1] !== '' ? Number(match[1]) : 0;
        end = match[2] !== '' ? Math.min(Number(match[2]), total - 1) : total - 1;
      }

      if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start > end || start >= total) {
        return new Response(null, {
          status: 416,
          headers: {
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes */${total}`,
          },
        });
      }

      const chunkSize = end - start + 1;
      const headers = {
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': String(chunkSize),
        'Cache-Control': 'public, max-age=86400',
      };
      return new Response(isHead ? null : createSafeFileReadableStream(fullPath, { start, end }), {
        status: 206,
        headers,
      });
    }
  }

  const headers = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Content-Length': String(total),
    'Cache-Control': 'public, max-age=86400',
  };
  return new Response(isHead ? null : createSafeFileReadableStream(fullPath), {
    status: 200,
    headers,
  });
}

function getBuiltinMediaRoot(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'media');
  }
  return path.join(__dirname, '..', 'resources', 'media');
}

function setupAssetProtocol(): void {
  protocol.handle('workbench-asset', (req) => {
    try {
      const url = new URL(req.url);
      // workbench-asset://assets/<file>, wallpapers/<file>, or sounds/<file>
      const filePart = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
      const baseFolder =
        url.hostname === 'wallpapers'
          ? 'wallpapers'
          : url.hostname === 'sounds'
            ? 'sounds'
            : 'assets';
      const targetDir = path.join(currentWorkspacePath, baseFolder);
      const fullPath = resolveSafeSubPath(targetDir, filePart);
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        return new Response('Not found', { status: 404 });
      }
      return serveMediaFile(fullPath, req);
    } catch {
      return new Response('Bad request', { status: 400 });
    }
  });
}

function setupMediaProtocol(): void {
  protocol.handle('workbench-media', (req) => {
    try {
      const url = new URL(req.url);
      const category =
        url.hostname === 'sounds'
          ? 'sounds'
          : url.hostname === 'music'
            ? 'music'
            : 'wallpapers';
      const filePart = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
      const baseDir = path.join(getBuiltinMediaRoot(), category);
      const fullPath = resolveSafeSubPath(baseDir, filePart);
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        return new Response('Media not found', { status: 404 });
      }
      return serveMediaFile(fullPath, req);
    } catch {
      return new Response('Bad media request', { status: 400 });
    }
  });
}

function setupPluginProtocol(): void {
  const PLUGIN_ID_RE = /^[a-z0-9][a-z0-9-_]{1,48}$/;
  protocol.handle('workbench-plugin', (req) => {
    try {
      const url = new URL(req.url);
      if (url.hostname === '__sdk' && url.pathname === '/sdk.js') {
        return new Response(getPluginSdkScript(), {
          status: 200,
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      }

      const pluginId = url.hostname;
      if (!PLUGIN_ID_RE.test(pluginId)) {
        return new Response('Invalid plugin id', { status: 400 });
      }
      let relPath = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
      if (!relPath) relPath = 'index.html';

      const pluginDir = resolveSafeSubPath(path.join(currentWorkspacePath, 'plugins'), pluginId);
      const fullPath = resolveSafeSubPath(pluginDir, relPath);
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        return new Response('Plugin file not found', { status: 404 });
      }

      if (fullPath.toLowerCase().endsWith('.html')) {
        let html = fs.readFileSync(fullPath, 'utf-8');
        const themeParam = url.searchParams.get('_t');
        const isDark =
          themeParam === 'dark' ? true : themeParam === 'light' ? false : currentWindowIsDark;
        const accentParam = url.searchParams.get('_a');
        const validAccent: AccentPreset = isPluginAccentPreset(accentParam)
          ? accentParam
          : loadConfig().accentColor || 'sky';
        html = injectPluginHtmlHead(html, isDark, validAccent);
        return new Response(html, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      }

      return net.fetch(pathToFileURL(fullPath).toString());
    } catch {
      return new Response('Bad plugin request', { status: 400 });
    }
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    focusMainWindow();
  });

  app.whenReady().then(async () => {
    if (process.platform === 'win32') {
      app.setAppUserModelId('local.yiyu.workbench');
    }
    setupMacApplicationMenu();
    const config = loadConfig();
    showTimerInSystem = config.showTimerInSystem !== false;
    hasTimer = config.enabledModules.includes('pomodoro');
    hasCheckin = config.enabledModules.includes('checkin');
    currentWorkspacePath = config.workspacePath;
    currentWindowIsDark = config.theme === 'dark';

    await initDatabase(currentWorkspacePath);
    initializeWorkspaceData(currentWorkspacePath);
    seedExamplePluginsIfNeeded(currentWorkspacePath);
    setupAssetProtocol();
    setupMediaProtocol();
    setupPluginProtocol();

    dndManager = new DndManager({
      recoveryFilePath: path.join(app.getPath('userData'), 'dnd-recovery.json'),
      getExcludePids: () => {
        const pids = [process.pid];
        try {
          for (const metric of app.getAppMetrics()) {
            if (metric.pid) pids.push(metric.pid);
          }
        } catch {
          // ignore
        }
        return pids;
      },
      onStatusChanged: (status) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('system:dnd-changed', status);
        }
      },
    });
    dndManager.recoverStaleSessions().catch(() => {});

    registerAllIpc({
      getWorkspacePath: () => currentWorkspacePath,
      setWorkspacePath: (nextPath) => {
        currentWorkspacePath = nextPath;
      },
      toggleFloatingTimer,
      isFloatingTimerOpen: () =>
        Boolean(floatingWindow && !floatingWindow.isDestroyed() && floatingWindow.isVisible()),
      openFocusScreen,
      closeFocusScreen,
      isFocusScreenOpen: () =>
        Boolean(isImmersive && mainWindow && !mainWindow.isDestroyed()),
      getDndStatus: () =>
        dndManager
          ? dndManager.getStatus()
          : {
              enabled: false,
              supported: process.platform === 'win32',
              platform: process.platform,
              mutedApps: [],
            },
      setDndEnabled: async (enabled: boolean) => {
        if (!dndManager) {
          return {
            enabled: false,
            supported: process.platform === 'win32',
            platform: process.platform,
            mutedApps: [],
          };
        }
        return dndManager.setEnabled(enabled);
      },
      notifyFocusConfigChanged: (cfg: FocusScreenSettings) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('focus:config-sync', cfg);
        }
      },
      onDisplayConfigChanged: (next) => {
        showTimerInSystem = next.showTimerInSystem !== false;
        hasTimer = next.enabledModules.includes('pomodoro');
        hasCheckin = next.enabledModules.includes('checkin');
        refreshTrayTooltipAndMenu();
      },
      getTimerState: () => lastPomodoroState,
      syncPomodoroState: (state) => {
        lastPomodoroState = state as PomodoroLiveState;
        if (floatingWindow && !floatingWindow.isDestroyed()) {
          floatingWindow.webContents.send('pomodoro:state-sync', state);
        }
        refreshTrayTooltipAndMenu();
      },
      sendPomodoroCommand: (cmd) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('pomodoro:command', cmd);
        }
      },
      updateWindowTheme: (isDark) => {
        currentWindowIsDark = Boolean(isDark);
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setBackgroundColor(isDark ? '#0F1117' : '#F7F8FA');
        }
      },
      focusMainWindow,
      windowMinimize: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.minimize();
        }
      },
      windowToggleMaximize: () => {
        if (!mainWindow || mainWindow.isDestroyed()) return false;
        if (mainWindow.isMaximized()) {
          mainWindow.unmaximize();
          return false;
        }
        mainWindow.maximize();
        return true;
      },
      windowClose: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.close();
        }
      },
      windowIsMaximized: () =>
        Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isMaximized()),
    });

    isAppReady = true;
    mainWindow = createMainWindow();
    createTray();
    if (pendingFocusOnReady) {
      pendingFocusOnReady = false;
      focusMainWindow();
    }
  });

  app.on('activate', () => {
    focusMainWindow();
  });

  app.on('before-quit', (event) => {
    isQuitting = true;
    if (dndManager && dndManager.isActive() && !dndQuitCleaned) {
      event.preventDefault();
      dndQuitCleaned = true;
      const cleanup = dndManager.dispose().catch(() => {});
      const guard = new Promise<void>((resolve) => setTimeout(resolve, 1500));
      Promise.race([cleanup, guard]).finally(() => {
        closeDatabase();
        app.quit();
      });
      return;
    }
    dndManager?.dispose().catch(() => {});
    closeDatabase();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && isQuitting) {
      app.quit();
    }
  });
}
