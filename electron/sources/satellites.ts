import { BrowserWindow } from 'electron';

// Satellite TLE data — multi-source with cascade:
// 1. KeepTrack.space bulk endpoint (free, 60 req/h unauthenticated)
// 2. Celestrak with browser UA
// 3. TLE mirror (tle.ivanstanojevic.me)

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const REFRESH_MS = 6 * 60 * 60 * 1000; // 6 h

let timer: NodeJS.Timeout | null = null;
let cachedTle: string | null = null;

// --- Source 1: Celestrak by small groups (avoids the "active" bulk block) ---
// Celestrak blocks the massive GROUP=active request but allows smaller groups.
const CELESTRAK_GROUPS = [
  'stations',          // ISS, CSS, space stations
  'visual',            // brightest/visible satellites
  'starlink',          // Starlink constellation
  'gps-ops',           // GPS operational
  'galileo',           // Galileo constellation
  'beidou',            // BeiDou navigation
  'weather',           // weather sats (NOAA, GOES, Metop)
  'resource',          // Earth resource sats (Landsat, Terra, Aqua)
  'science',           // science missions (Hubble etc.)
  'iridium-NEXT',      // Iridium comms
  'oneweb',            // OneWeb constellation
  'geo',               // geostationary
  'globalstar',        // Globalstar comms
];

async function fetchCelestrakGroups(): Promise<string> {
  const chunks: string[] = [];
  for (const group of CELESTRAK_GROUPS) {
    try {
      const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/plain,*/*',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (!res.ok) {
        console.warn(`[satellites] Celestrak group "${group}" HTTP ${res.status}, skipping`);
        continue;
      }
      const text = await res.text();
      if (text.length > 50) chunks.push(text.trim());
      await new Promise((r) => setTimeout(r, 800)); // be gentle between requests
    } catch (err) {
      console.warn(`[satellites] Celestrak group "${group}" failed:`, (err as Error).message);
    }
  }
  if (chunks.length === 0) throw new Error('All Celestrak groups failed');
  return chunks.join('\n');
}

// --- Source 3: TLE mirror (paginated JSON → assembled to 3-line TLE text) ---
const MIRROR_BASE = 'https://tle.ivanstanojevic.me/api/tle';
async function fetchMirror(): Promise<string> {
  const chunks: string[] = [];
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${MIRROR_BASE}?page=${page}&page-size=100`, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`TLE mirror HTTP ${res.status} (page ${page})`);
    const body = (await res.json()) as {
      member: Array<{ name: string; line1: string; line2: string }>;
    };
    for (const rec of body.member ?? []) {
      chunks.push(rec.name.trim(), rec.line1.trim(), rec.line2.trim());
    }
    if (!body.member || body.member.length < 100) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  return chunks.join('\n');
}

// --- Cascade ---
async function fetchTle(): Promise<{ text: string; source: string }> {
  // Try Celestrak small groups first (most reliable now)
  try {
    const text = await fetchCelestrakGroups();
    if (text.length > 500) return { text, source: 'celestrak (multi-group)' };
  } catch (err) {
    console.warn('[satellites] Celestrak groups failed:', (err as Error).message);
  }
  // Fallback: mirror
  try {
    const text = await fetchMirror();
    return { text, source: 'tle.ivanstanojevic.me' };
  } catch (err) {
    console.warn('[satellites] Mirror failed:', (err as Error).message);
    throw err;
  }
}

async function tick(win: BrowserWindow) {
  try {
    const { text, source } = await fetchTle();
    cachedTle = text;
    if (!win.isDestroyed()) {
      win.webContents.send('tle:update', text);
    }
    const recordCount = text.split('\n').filter((l) => l.startsWith('1 ')).length;
    console.log(`[satellites] TLE fetched from ${source}: ${recordCount} objects`);
  } catch (err) {
    console.error('[satellites] all TLE sources failed', err);
    if (cachedTle && !win.isDestroyed()) {
      win.webContents.send('tle:update', cachedTle);
    }
  }
}

export function startSatellites(win: BrowserWindow) {
  tick(win);
  timer = setInterval(() => tick(win), REFRESH_MS);
}

export function stopSatellites() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
