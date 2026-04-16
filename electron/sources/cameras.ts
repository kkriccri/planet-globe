import { BrowserWindow } from 'electron';
import { FALLBACK_WEBCAMS } from '../data/fallbackWebcams';

export interface Webcam {
  id: string;
  title: string;
  lat: number;
  lon: number;
  city: string | null;
  country: string | null;
  category: string | null;
  viewUrl: string;
  thumbnail: string | null;
  source: 'windy' | 'osm' | 'fallback';
}

const REFRESH_MS = 6 * 60 * 60 * 1000; // 6 h

// --- Windy Webcams API v3 (free tier: offset cap 1000) ---
const WINDY_BASE = 'https://api.windy.com/webcams/api/v3/webcams';
const WINDY_PAGE_SIZE = 50;
const WINDY_MAX_OFFSET = 1000; // free tier hard limit

async function fetchWindyPage(apiKey: string, offset: number): Promise<{ items: Webcam[]; total: number }> {
  const url = `${WINDY_BASE}?limit=${WINDY_PAGE_SIZE}&offset=${offset}&include=categories,urls,images,location`;
  const res = await fetch(url, {
    headers: {
      'x-windy-api-key': apiKey,
      Accept: 'application/json',
      'User-Agent': 'PLANET/0.1 (desktop; Electron)',
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Windy HTTP ${res.status}: ${body.substring(0, 200)}`);
  }
  const body = (await res.json()) as {
    total: number;
    webcams: Array<{
      webcamId: number;
      title: string;
      location?: { latitude: number; longitude: number; city?: string; country?: string };
      categories?: Array<{ id: string; name: string }>;
      images?: { current?: { preview?: string; thumbnail?: string } };
      urls?: { detail?: string; provider?: string };
    }>;
  };
  const items: Webcam[] = [];
  for (const w of body.webcams ?? []) {
    const loc = w.location;
    if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') continue;
    items.push({
      id: `windy-${w.webcamId}`,
      title: w.title,
      lat: loc.latitude,
      lon: loc.longitude,
      city: loc.city ?? null,
      country: loc.country ?? null,
      category: w.categories?.[0]?.name ?? null,
      viewUrl: w.urls?.detail ?? `https://www.windy.com/webcams/${w.webcamId}`,
      thumbnail: w.images?.current?.thumbnail ?? w.images?.current?.preview ?? null,
      source: 'windy',
    });
  }
  return { items, total: body.total ?? 0 };
}

async function fetchWindy(apiKey: string): Promise<Webcam[]> {
  const all: Webcam[] = [];
  let offset = 0;
  let total = Infinity;
  const maxPages = Math.floor(WINDY_MAX_OFFSET / WINDY_PAGE_SIZE);
  for (let p = 0; p < maxPages && offset < total && offset < WINDY_MAX_OFFSET; p++) {
    const { items, total: t } = await fetchWindyPage(apiKey, offset);
    total = t;
    all.push(...items);
    offset += WINDY_PAGE_SIZE;
    await new Promise((r) => setTimeout(r, 80));
  }
  console.log(`[cameras] Windy global: ${all.length} cams (API total: ${total})`);
  return all;
}

// --- Windy regional queries (nearby) — bypass the global 1000 offset cap ---
// Each `nearby` query gets its own 1000-offset budget.
async function fetchWindyNearby(
  apiKey: string,
  lat: number,
  lon: number,
  radiusKm: number,
  label: string
): Promise<Webcam[]> {
  const all: Webcam[] = [];
  let offset = 0;
  let total = Infinity;
  const maxPages = Math.floor(WINDY_MAX_OFFSET / WINDY_PAGE_SIZE);
  for (let p = 0; p < maxPages && offset < total && offset < WINDY_MAX_OFFSET; p++) {
    const url = `${WINDY_BASE}?limit=${WINDY_PAGE_SIZE}&offset=${offset}&nearby=${lat},${lon},${radiusKm}&include=categories,urls,images,location`;
    const res = await fetch(url, {
      headers: {
        'x-windy-api-key': apiKey,
        Accept: 'application/json',
        'User-Agent': 'PLANET/0.1 (desktop; Electron)',
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      if (res.status === 400 && body.includes('offset')) break; // hit free tier limit
      console.warn(`[cameras] Windy ${label} HTTP ${res.status}, stopping`);
      break;
    }
    const body = (await res.json()) as {
      total: number;
      webcams: Array<{
        webcamId: number;
        title: string;
        location?: { latitude: number; longitude: number; city?: string; country?: string };
        categories?: Array<{ id: string; name: string }>;
        images?: { current?: { preview?: string; thumbnail?: string } };
        urls?: { detail?: string };
      }>;
    };
    total = body.total ?? 0;
    for (const w of body.webcams ?? []) {
      const loc = w.location;
      if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') continue;
      all.push({
        id: `windy-${w.webcamId}`,
        title: w.title,
        lat: loc.latitude,
        lon: loc.longitude,
        city: loc.city ?? null,
        country: loc.country ?? null,
        category: w.categories?.[0]?.name ?? null,
        viewUrl: w.urls?.detail ?? `https://www.windy.com/webcams/${w.webcamId}`,
        thumbnail: w.images?.current?.thumbnail ?? w.images?.current?.preview ?? null,
        source: 'windy',
      });
    }
    offset += WINDY_PAGE_SIZE;
    await new Promise((r) => setTimeout(r, 80));
  }
  console.log(`[cameras] Windy ${label}: ${all.length} cams`);
  return all;
}

// --- OpenStreetMap Overpass API (free, no auth, community-tagged webcams) ---
// Try multiple mirror servers since the main one often times out.
const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
];
const OVERPASS_QUERY = `
[out:json][timeout:60];
(
  node["man_made"="surveillance"]["surveillance:type"="webcam"];
  node["man_made"="surveillance"]["camera:type"="webcam"];
  node["tourism"="webcam"];
  node["contact:webcam"];
);
out body;
`;

async function fetchOverpassWebcams(): Promise<Webcam[]> {
  let lastError: Error | null = null;
  for (const url of OVERPASS_MIRRORS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'PLANET/0.1 (desktop; Electron)',
        },
        body: `data=${encodeURIComponent(OVERPASS_QUERY)}`,
        signal: AbortSignal.timeout(90_000),
      });
      if (!res.ok) {
        lastError = new Error(`Overpass ${url.split('//')[1].split('/')[0]} HTTP ${res.status}`);
        console.warn(`[cameras] ${lastError.message}, trying next mirror`);
        continue;
      }
      const body = (await res.json()) as {
        elements: Array<{
          id: number;
          lat: number;
          lon: number;
          tags?: Record<string, string>;
        }>;
      };
      return parseOverpassElements(body.elements, url);
    } catch (err) {
      lastError = err as Error;
      console.warn(`[cameras] Overpass ${url.split('//')[1].split('/')[0]} failed:`, (err as Error).message);
    }
  }
  throw lastError ?? new Error('all Overpass mirrors failed');
}

function parseOverpassElements(
  elements: Array<{ id: number; lat: number; lon: number; tags?: Record<string, string> }>,
  mirrorUrl: string
): Webcam[] {
  const out: Webcam[] = [];
  for (const el of elements ?? []) {
    if (typeof el.lat !== 'number' || typeof el.lon !== 'number') continue;
    const tags = el.tags ?? {};
    const webcamUrl = tags['contact:webcam'] || tags['url'] || tags['website'] || tags['image'] || null;
    out.push({
      id: `osm-${el.id}`,
      title: tags['name'] || tags['description'] || tags['operator'] || `Webcam OSM #${el.id}`,
      lat: el.lat,
      lon: el.lon,
      city: null,
      country: null,
      category: tags['surveillance'] || tags['camera:type'] || 'webcam',
      viewUrl: webcamUrl || `https://www.openstreetmap.org/node/${el.id}`,
      thumbnail: null,
      source: 'osm',
    });
  }
  const host = mirrorUrl.split('//')[1].split('/')[0];
  console.log(`[cameras] Overpass OSM (${host}): ${out.length} webcams`);
  return out;
}

// --- Fallback curated list ---
function getFallbackList(): Webcam[] {
  return FALLBACK_WEBCAMS.map((w) => ({
    id: w.id,
    title: w.title,
    lat: w.lat,
    lon: w.lon,
    city: w.city,
    country: w.country,
    category: w.category,
    viewUrl: w.viewUrl,
    thumbnail: null,
    source: 'fallback' as const,
  }));
}

// --- Merge all sources ---
let timer: NodeJS.Timeout | null = null;

async function fetchAll(win: BrowserWindow, windyKey: string | undefined) {
  const results: Webcam[] = [];

  // Always include fallback list (curated landmarks + Gravelines + others)
  results.push(...getFallbackList());
  console.log(`[cameras] curated fallback: ${getFallbackList().length}`);

  // Windy (if key set) — global + regional queries to bypass the 1000 offset cap.
  // Each 'nearby' query has its own 1000-offset budget, so we can get way more than 1000 total.
  if (windyKey && windyKey.length > 0) {
    const windyRegions: Array<[number, number, number, string]> = [
      [0, 0, 0, 'global'], // 0 radius = sentinel for global call
      [50.5, 2.5, 200, 'Nord France'],       // Nord / Pas-de-Calais / Cote d'Opale
      [48.5, 2.5, 400, 'France'],             // France metropolitaine
      [47, 15, 800, 'Europe']                 // wider Europe
    ];
    const seenIds = new Set<string>();
    for (const [lat, lon, r, label] of windyRegions) {
      try {
        const batch = r === 0
          ? await fetchWindy(windyKey)
          : await fetchWindyNearby(windyKey, lat, lon, r, label);
        for (const w of batch) {
          if (seenIds.has(w.id)) continue;
          seenIds.add(w.id);
          results.push(w);
        }
      } catch (err) {
        console.error(`[cameras] Windy ${label} failed:`, (err as Error).message);
      }
    }
  }

  // Overpass OSM (always free, no key)
  try {
    const osm = await fetchOverpassWebcams();
    results.push(...osm);
  } catch (err) {
    console.error('[cameras] Overpass fetch failed:', (err as Error).message);
  }

  console.log(`[cameras] TOTAL: ${results.length} webcams (windy + osm + fallback merged)`);

  if (!win.isDestroyed()) {
    win.webContents.send('cameras:update', results);
  }
}

export function startCameras(win: BrowserWindow, apiKey: string | undefined) {
  const tick = () => fetchAll(win, apiKey);
  tick();
  timer = setInterval(tick, REFRESH_MS);
}

export function stopCameras() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
