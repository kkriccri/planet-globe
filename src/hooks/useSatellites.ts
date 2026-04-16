import { useEffect, useState } from 'react';
import * as satjs from 'satellite.js';
import type { Satellite } from '../types';

const MAX_SATS = 5000;
const PROPAGATE_HZ = 1;

// Curated list of interesting NORAD names. Other slots get filled from the top of the
// active list (typically newest launches / Starlink batches).
const CURATED_NAMES = [
  'ISS (ZARYA)',
  'HST',
  'TIANGONG',
  'NOAA 19',
  'NOAA 20',
  'GOES 16',
  'GOES 18',
  'LANDSAT 8',
  'LANDSAT 9',
  'METOP-B',
  'METOP-C',
  'TERRA',
  'AQUA',
];

interface TleRecord {
  name: string;
  line1: string;
  line2: string;
}

function parseTle(text: string): TleRecord[] {
  const lines = text.split('\n').map((l) => l.trim());
  const out: TleRecord[] = [];
  for (let i = 0; i + 2 < lines.length; i += 3) {
    const name = lines[i];
    const l1 = lines[i + 1];
    const l2 = lines[i + 2];
    if (!name || !l1.startsWith('1 ') || !l2.startsWith('2 ')) continue;
    out.push({ name, line1: l1, line2: l2 });
  }
  return out;
}

function selectSats(all: TleRecord[]): TleRecord[] {
  const picked: TleRecord[] = [];
  const seen = new Set<string>();
  for (const rec of all) {
    if (CURATED_NAMES.some((n) => rec.name.toUpperCase().includes(n))) {
      picked.push(rec);
      seen.add(rec.name);
    }
  }
  for (const rec of all) {
    if (picked.length >= MAX_SATS) break;
    if (!seen.has(rec.name)) {
      picked.push(rec);
      seen.add(rec.name);
    }
  }
  return picked.slice(0, MAX_SATS);
}

export function useSatellites(): Satellite[] {
  const [list, setList] = useState<Satellite[]>([]);

  useEffect(() => {
    if (!window.planet) return;
    let propagateInterval: ReturnType<typeof setInterval> | null = null;
    let records: Array<{ name: string; noradId: string; satrec: ReturnType<typeof satjs.twoline2satrec> }> = [];

    const propagate = () => {
      const now = new Date();
      const gmst = satjs.gstime(now);
      const out: Satellite[] = [];
      for (const r of records) {
        const pv = satjs.propagate(r.satrec, now);
        if (!pv.position || typeof pv.position === 'boolean') continue;
        const geo = satjs.eciToGeodetic(pv.position, gmst);
        const lon = satjs.degreesLong(geo.longitude);
        const lat = satjs.degreesLat(geo.latitude);
        if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
        out.push({
          noradId: r.noradId,
          name: r.name,
          lon,
          lat,
          altKm: geo.height,
        });
      }
      setList(out);
    };

    const unsubscribe = window.planet.onTleUpdate((text) => {
      try {
        const all = parseTle(text);
        const selected = selectSats(all);
        records = selected.map((rec) => ({
          name: rec.name,
          noradId: rec.line1.substring(2, 7).trim(),
          satrec: satjs.twoline2satrec(rec.line1, rec.line2),
        }));
        console.log(`[satellites] parsed TLE → ${records.length} sats selected out of ${all.length}`);

        // Start propagation loop on first successful parse
        if (!propagateInterval) {
          propagate();
          propagateInterval = setInterval(propagate, 1000 / PROPAGATE_HZ);
        } else {
          // Refresh immediately with new elements
          propagate();
        }
      } catch (err) {
        console.error('[satellites] TLE parse failed', err);
      }
    });

    return () => {
      unsubscribe();
      if (propagateInterval) clearInterval(propagateInterval);
    };
  }, []);

  return list;
}
