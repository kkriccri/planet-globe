import type { Aircraft, Ship, Satellite, Webcam } from '../types';
import type { FeatureCollection, Feature, Point } from 'geojson';

export type LayerId = 'aircraft' | 'ships' | 'satellites' | 'cameras';

export const SOURCE_IDS: Record<LayerId, string> = {
  aircraft: 'src-aircraft',
  ships: 'src-ships',
  satellites: 'src-satellites',
  cameras: 'src-cameras',
};

export const LAYER_IDS: Record<LayerId, string> = {
  aircraft: 'lyr-aircraft',
  ships: 'lyr-ships',
  satellites: 'lyr-satellites',
  cameras: 'lyr-cameras',
};

export function aircraftToGeoJson(list: Aircraft[]): FeatureCollection<Point> {
  const features: Feature<Point>[] = list.map((a) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [a.lon, a.lat] },
    properties: {
      id: a.icao24,
      callsign: a.callsign || a.icao24,
      country: a.country,
      altitude: a.altitude,
      velocity: a.velocity,
      heading: a.heading ?? 0,
      onGround: a.onGround,
      layer: 'aircraft',
    },
  }));
  return { type: 'FeatureCollection', features };
}

export function shipsToGeoJson(list: Ship[]): FeatureCollection<Point> {
  const features: Feature<Point>[] = list.map((s) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
    properties: {
      id: String(s.mmsi),
      mmsi: s.mmsi,
      name: s.name || `MMSI ${s.mmsi}`,
      sog: s.sog,
      cog: s.cog ?? 0,
      layer: 'ships',
    },
  }));
  return { type: 'FeatureCollection', features };
}

export function satellitesToGeoJson(list: Satellite[]): FeatureCollection<Point> {
  const features: Feature<Point>[] = list.map((s) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
    properties: {
      id: s.noradId,
      noradId: s.noradId,
      name: s.name,
      altKm: s.altKm,
      isISS: s.noradId === '25544' ? 1 : 0,
      layer: 'satellites',
    },
  }));
  return { type: 'FeatureCollection', features };
}

export function webcamsToGeoJson(list: Webcam[]): FeatureCollection<Point> {
  const features: Feature<Point>[] = list.map((w) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [w.lon, w.lat] },
    properties: {
      id: w.id,
      title: w.title,
      city: w.city,
      country: w.country,
      category: w.category,
      viewUrl: w.viewUrl,
      thumbnail: w.thumbnail,
      source: w.source,
      layer: 'cameras',
    },
  }));
  return { type: 'FeatureCollection', features };
}

// Detailed mini SVG icons — each is a recognizable silhouette at 32x32.
// Rasterized via canvas in MapView (bypasses createImageBitmap bug in Chromium/MapLibre v5).
export function makeIconDataUri(shape: 'plane' | 'ship' | 'sat' | 'cam', color: string): string {
  let body: string;
  if (shape === 'plane') {
    // Top-down airplane: fuselage + swept wings + tail fins (pointing UP for heading rotation)
    body = `
      <path d="M16 2 C16.8 2 17.2 6 17.2 11 L17.2 13 L27 18 L27 20 L17.2 17.5 L17.2 25 L20.5 27.5 L20.5 29 L16 27.5 L11.5 29 L11.5 27.5 L14.8 25 L14.8 17.5 L5 20 L5 18 L14.8 13 L14.8 11 C14.8 6 15.2 2 16 2 Z"
        fill="${color}" stroke="white" stroke-width="0.8" stroke-linejoin="round"/>
    `;
  } else if (shape === 'ship') {
    // Top-down cargo ship: hull + bridge + bow (pointing UP for COG rotation)
    body = `
      <path d="M16 3 L19.5 8 L20 20 L19 25 L16 28 L13 25 L12 20 L12.5 8 Z"
        fill="${color}" stroke="white" stroke-width="0.8" stroke-linejoin="round"/>
      <rect x="13.5" y="10" width="5" height="6" rx="0.8" fill="white" opacity="0.35"/>
      <line x1="16" y1="5" x2="16" y2="9" stroke="white" stroke-width="0.8"/>
    `;
  } else if (shape === 'sat') {
    // Satellite: central body + two solar panel wings + antenna
    body = `
      <rect x="12" y="11" width="8" height="10" rx="1.5" fill="${color}" stroke="white" stroke-width="0.8"/>
      <rect x="1" y="13" width="10" height="6" rx="1" fill="${color}" stroke="white" stroke-width="0.7"/>
      <rect x="21" y="13" width="10" height="6" rx="1" fill="${color}" stroke="white" stroke-width="0.7"/>
      <line x1="3" y1="16" x2="9" y2="16" stroke="white" stroke-width="0.5" opacity="0.5"/>
      <line x1="5" y1="14" x2="5" y2="18" stroke="white" stroke-width="0.4" opacity="0.4"/>
      <line x1="7" y1="14" x2="7" y2="18" stroke="white" stroke-width="0.4" opacity="0.4"/>
      <line x1="23" y1="16" x2="29" y2="16" stroke="white" stroke-width="0.5" opacity="0.5"/>
      <line x1="25" y1="14" x2="25" y2="18" stroke="white" stroke-width="0.4" opacity="0.4"/>
      <line x1="27" y1="14" x2="27" y2="18" stroke="white" stroke-width="0.4" opacity="0.4"/>
      <line x1="16" y1="11" x2="16" y2="6" stroke="white" stroke-width="0.8"/>
      <circle cx="16" cy="5" r="1.2" fill="white"/>
    `;
  } else {
    // Video camera: body + lens + viewfinder prism
    body = `
      <rect x="3" y="10" width="18" height="13" rx="2.5" fill="${color}" stroke="white" stroke-width="0.8"/>
      <path d="M21 13 L29 8.5 L29 24.5 L21 20 Z" fill="${color}" stroke="white" stroke-width="0.8" stroke-linejoin="round"/>
      <circle cx="12" cy="16.5" r="4.5" fill="none" stroke="white" stroke-width="1" opacity="0.7"/>
      <circle cx="12" cy="16.5" r="2" fill="white" opacity="0.5"/>
      <rect x="6" y="7" width="5" height="3.5" rx="1" fill="${color}" stroke="white" stroke-width="0.6"/>
    `;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">${body}</svg>`;
  return 'data:image/svg+xml;base64,' + btoa(svg);
}
