import { BrowserWindow } from 'electron';
import type { Aircraft } from '../preload';

// AIRPLANES.LIVE — free, no auth, 1 req/sec, global ADS-B + MLAT data.
// Replaces OpenSky Network which caps at 400 req/day anonymous.
const URL = 'https://api.airplanes.live/v2/point/0/0/9999';
// The endpoint /v2/point/lat/lon/radius fetches aircraft within radius NM of lat/lon.
// Using radius=9999 at 0/0 is a hack to get global results. If the API doesn't
// support that, we fall back to specific zone queries.
const GLOBAL_URL = 'https://api.airplanes.live/v2/mil';  // fallback: military only
const POLL_MS = 5_000; // API allows 1/sec, we poll every 5s for comfort

let timer: NodeJS.Timeout | null = null;

interface RawAircraft {
  hex?: string;       // ICAO hex
  flight?: string;    // callsign
  r?: string;         // registration
  t?: string;         // aircraft type
  lat?: number;
  lon?: number;
  alt_baro?: number | string;
  gs?: number;        // ground speed in knots
  track?: number;     // heading
  baro_rate?: number; // vertical rate
  category?: string;
}

async function fetchStates(): Promise<Aircraft[]> {
  // Try multiple zone queries to get global coverage
  const zones = [
    { lat: 47, lon: 2, radius: 2500 },    // Europe
    { lat: 38, lon: -97, radius: 2500 },   // North America
    { lat: 25, lon: 80, radius: 2500 },    // Asia
    { lat: -20, lon: 25, radius: 2500 },   // Africa
    { lat: -30, lon: 140, radius: 2000 },  // Oceania
    { lat: 10, lon: -70, radius: 2000 },   // South America
    { lat: 60, lon: 90, radius: 2000 },    // Russia / North Asia
    { lat: 35, lon: 130, radius: 1500 },   // East Asia
  ];
  const seen = new Set<string>();
  const list: Aircraft[] = [];
  for (const z of zones) {
    try {
      const url = `https://api.airplanes.live/v2/point/${z.lat}/${z.lon}/${z.radius}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'PLANET/0.1 (desktop)' },
      });
      if (!res.ok) {
        console.warn(`[aircraft] airplanes.live zone ${z.lat},${z.lon} HTTP ${res.status}`);
        continue;
      }
      const body = (await res.json()) as { ac?: RawAircraft[] };
      for (const a of body.ac ?? []) {
        if (!a.hex || a.lat == null || a.lon == null) continue;
        if (seen.has(a.hex)) continue;
        seen.add(a.hex);
        list.push({
          icao24: a.hex,
          callsign: a.flight?.trim() ?? null,
          country: '',
          lon: a.lon,
          lat: a.lat,
          altitude: typeof a.alt_baro === 'number' ? a.alt_baro * 0.3048 : null, // ft → m
          velocity: a.gs != null ? a.gs * 0.514444 : null, // kn → m/s
          heading: a.track ?? null,
          verticalRate: a.baro_rate != null ? a.baro_rate * 0.00508 : null, // ft/min → m/s
          onGround: a.alt_baro === 'ground',
        });
      }
      // 2s delay between zone queries — API allows 1/sec but zones arriving too fast triggers 429
      await new Promise((r) => setTimeout(r, 2000));
    } catch (err) {
      console.warn(`[aircraft] zone ${z.lat},${z.lon} failed:`, (err as Error).message);
    }
  }
  return list;
}

export function startOpenSky(win: BrowserWindow) {
  const tick = async () => {
    try {
      const list = await fetchStates();
      if (!win.isDestroyed()) {
        win.webContents.send('aircraft:update', list);
      }
      console.log(`[aircraft] airplanes.live: ${list.length} aircraft`);
    } catch (err) {
      console.error('[aircraft] fetch failed', err);
    }
  };
  tick();
  // With 8 zones at 2s each, one full sweep takes ~16s. Poll every 30s.
  timer = setInterval(tick, 30_000);
}

export function stopOpenSky() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
