import { app, BrowserWindow, ipcMain, nativeImage, shell } from 'electron';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { startOpenSky, stopOpenSky } from './sources/opensky';
import { startAisStream, stopAisStream } from './sources/aisstream';
import { startCameras, stopCameras } from './sources/cameras';
import { startSatellites, stopSatellites } from './sources/satellites';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

app.name = 'Planet Project';

const iconPath = path.join(__dirname, '..', 'build', 'icon.icns');
const appIcon  = nativeImage.createFromPath(iconPath);

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: 'PLANET',
    icon: appIcon,
    backgroundColor: '#0b1220',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Pipe renderer console to main stdout so we can debug without GUI devtools
  mainWindow.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    const tag = ['DBG', 'LOG', 'WRN', 'ERR'][level] ?? 'LOG';
    console.log(`[renderer ${tag}] ${message}${line ? ` (${sourceId}:${line})` : ''}`);
  });
  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    console.error('[renderer CRASH]', details);
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5174');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  if (app.dock && !appIcon.isEmpty()) app.dock.setIcon(appIcon);
  createWindow();

  if (mainWindow) {
    startOpenSky(mainWindow);
    const aisKey = process.env.AISSTREAM_API_KEY;
    if (aisKey && aisKey.length > 0) {
      startAisStream(mainWindow, aisKey);
    } else {
      console.warn('[PLANET] AISSTREAM_API_KEY not set — ships layer disabled.');
    }
    const windyKey = process.env.WINDY_API_KEY;
    startCameras(mainWindow, windyKey);
    if (!windyKey || windyKey.length === 0) {
      console.warn('[PLANET] WINDY_API_KEY not set — cameras layer uses curated fallback (30 cams).');
    }
    startSatellites(mainWindow);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  stopOpenSky();
  stopAisStream();
  stopCameras();
  stopSatellites();
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('planet:getStatus', () => {
  return {
    opensky: 'ok',
    aisstream: process.env.AISSTREAM_API_KEY ? 'ok' : 'disabled',
    cameras: process.env.WINDY_API_KEY ? 'windy' : 'fallback',
  };
});

ipcMain.handle('planet:openExternal', async (_e, url: string) => {
  if (typeof url !== 'string') return false;
  if (!/^https?:\/\//i.test(url)) return false;
  await shell.openExternal(url);
  return true;
});
