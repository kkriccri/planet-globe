import { BrowserWindow } from 'electron';
import WebSocket from 'ws';
import type { Ship } from '../preload';

const URL = 'wss://stream.aisstream.io/v0/stream';
const FLUSH_MS = 2000;
const STALE_MS = 10 * 60 * 1000; // drop ships silent for >10min
const MAX_BACKOFF_MS = 60_000;

let ws: WebSocket | null = null;
let flushTimer: NodeJS.Timeout | null = null;
let reconnectTimer: NodeJS.Timeout | null = null;
let backoffMs = 2000;
let stopped = false;
const ships = new Map<number, Ship>();

function flush(win: BrowserWindow) {
  const now = Date.now();
  for (const [mmsi, s] of ships) {
    if (now - s.updatedAt > STALE_MS) ships.delete(mmsi);
  }
  if (!win.isDestroyed()) {
    win.webContents.send('ships:update', Array.from(ships.values()));
  }
}

function connect(win: BrowserWindow, apiKey: string) {
  if (stopped) return;
  ws = new WebSocket(URL);

  ws.on('open', () => {
    console.log('[AIS] connected');
    backoffMs = 2000;
    ws?.send(
      JSON.stringify({
        APIKey: apiKey,
        BoundingBoxes: [[[-90, -180], [90, 180]]],
        FilterMessageTypes: ['PositionReport'],
      })
    );
  });

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.MessageType !== 'PositionReport') return;
      const pr = msg.Message?.PositionReport;
      const meta = msg.MetaData;
      if (!pr || !meta) return;
      const mmsi: number = pr.UserID ?? meta.MMSI;
      if (typeof mmsi !== 'number') return;
      const lat: number = pr.Latitude ?? meta.latitude;
      const lon: number = pr.Longitude ?? meta.longitude;
      if (typeof lat !== 'number' || typeof lon !== 'number') return;
      ships.set(mmsi, {
        mmsi,
        name: meta.ShipName ? String(meta.ShipName).trim() : null,
        lon,
        lat,
        sog: typeof pr.Sog === 'number' ? pr.Sog : null,
        cog: typeof pr.Cog === 'number' ? pr.Cog : null,
        shipType: null,
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.error('[AIS] parse error', err);
    }
  });

  ws.on('close', () => {
    console.warn('[AIS] closed, reconnecting in', backoffMs, 'ms');
    if (stopped) return;
    reconnectTimer = setTimeout(() => connect(win, apiKey), backoffMs);
    backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
  });

  ws.on('error', (err) => {
    console.error('[AIS] error', err.message);
    ws?.close();
  });
}

export function startAisStream(win: BrowserWindow, apiKey: string) {
  stopped = false;
  connect(win, apiKey);
  flushTimer = setInterval(() => flush(win), FLUSH_MS);
}

export function stopAisStream() {
  stopped = true;
  if (flushTimer) clearInterval(flushTimer);
  if (reconnectTimer) clearTimeout(reconnectTimer);
  flushTimer = null;
  reconnectTimer = null;
  ws?.close();
  ws = null;
  ships.clear();
}
