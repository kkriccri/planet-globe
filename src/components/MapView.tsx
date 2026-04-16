import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MLMap, GeoJSONSource } from 'maplibre-gl';
import type { Aircraft, Ship, Satellite, Webcam, LayerId, SelectedObject } from '../types';
import {
  SOURCE_IDS,
  LAYER_IDS,
  aircraftToGeoJson,
  shipsToGeoJson,
  satellitesToGeoJson,
  webcamsToGeoJson,
  makeIconDataUri,
} from '../map/layers';
import { terminatorGeoJson } from '../map/terminator';

const TERMINATOR_SRC = 'src-terminator';
const TERMINATOR_LYR = 'lyr-terminator';
const TERMINATOR_REFRESH_MS = 60_000;  // recompute sun position every minute
const SPIN_DEG_PER_SEC = 3;            // auto-rotation speed (one revolution ≈ 2 min)
const SPIN_RESUME_DELAY_MS = 4000;     // resume rotation this long after user interaction

interface Props {
  aircraft: Aircraft[];
  ships: Ship[];
  satellites: Satellite[];
  webcams: Webcam[];
  visibility: Record<LayerId, boolean>;
  onSelect: (obj: SelectedObject | null) => void;
}

const EMPTY_FC = { type: 'FeatureCollection' as const, features: [] };

// Rasterize an SVG data URI via HTMLImageElement + canvas → ImageData.
// This bypasses MapLibre v5's createImageBitmap path which fails on SVG data URIs
// in recent Chromium builds ("InvalidStateError: source image could not be decoded").
function loadIcon(map: MLMap, name: string, svgDataUri: string, size = 32): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image(size, size);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no 2d context');
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size);
        if (!map.hasImage(name)) {
          map.addImage(name, data);
        }
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`icon decode failed for ${name}`));
    img.src = svgDataUri;
  });
}

export default function MapView({ aircraft, ships, satellites, webcams, visibility, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);

  // init
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
        sources: {
          'esri-satellite': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 19,
            attribution:
              'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
          },
          'esri-reference': {
            type: 'raster',
            tiles: [
              'https://services.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 13,
          },
        },
        layers: [
          {
            id: 'esri-satellite-layer',
            type: 'raster',
            source: 'esri-satellite',
            minzoom: 0,
            maxzoom: 22,
          },
          {
            id: 'esri-reference-layer',
            type: 'raster',
            source: 'esri-reference',
            minzoom: 0,
            maxzoom: 22,
            paint: { 'raster-opacity': 0.75 },
          },
        ],
      },
      center: [10, 20],
      zoom: 1.5,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    map.on('load', async () => {
      // Sources
      map.addSource(SOURCE_IDS.aircraft, { type: 'geojson', data: EMPTY_FC });
      map.addSource(SOURCE_IDS.ships, { type: 'geojson', data: EMPTY_FC });
      map.addSource(SOURCE_IDS.satellites, { type: 'geojson', data: EMPTY_FC });
      map.addSource(SOURCE_IDS.cameras, { type: 'geojson', data: EMPTY_FC });

      // Circle layers first — always visible, guaranteed rendering, no icon loading needed.
      map.addLayer({
        id: LAYER_IDS.ships + '-dot',
        type: 'circle',
        source: SOURCE_IDS.ships,
        paint: {
          'circle-radius': 3,
          'circle-color': '#2ecc71',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 0.8,
        },
      });
      map.addLayer({
        id: LAYER_IDS.aircraft + '-dot',
        type: 'circle',
        source: SOURCE_IDS.aircraft,
        paint: {
          'circle-radius': 3.5,
          'circle-color': '#4da6ff',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 0.8,
        },
      });
      map.addLayer({
        id: LAYER_IDS.cameras + '-dot',
        type: 'circle',
        source: SOURCE_IDS.cameras,
        paint: {
          'circle-radius': 5,
          'circle-color': '#e74c8b',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.2,
        },
      });
      map.addLayer({
        id: LAYER_IDS.satellites + '-dot',
        type: 'circle',
        source: SOURCE_IDS.satellites,
        paint: {
          'circle-radius': 4,
          'circle-color': '#f39c12',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1,
        },
      });

      // ISS blinking red halo — two concentric circles that alternate opacity
      map.addLayer({
        id: 'iss-halo-outer',
        type: 'circle',
        source: SOURCE_IDS.satellites,
        filter: ['==', ['get', 'isISS'], 1],
        paint: {
          'circle-radius': 18,
          'circle-color': '#ff0000',
          'circle-opacity': 0.3,
          'circle-stroke-color': '#ff0000',
          'circle-stroke-width': 2,
          'circle-stroke-opacity': 0.6,
        },
      });
      map.addLayer({
        id: 'iss-halo-inner',
        type: 'circle',
        source: SOURCE_IDS.satellites,
        filter: ['==', ['get', 'isISS'], 1],
        paint: {
          'circle-radius': 10,
          'circle-color': '#ff0000',
          'circle-opacity': 0.5,
        },
      });

      // Try to load SVG icons (nicer visuals). If any fails, the circles below still show.
      const iconResults = await Promise.allSettled([
        loadIcon(map, 'icon-plane', makeIconDataUri('plane', '#4da6ff'), 48),  // bleu vif
        loadIcon(map, 'icon-ship', makeIconDataUri('ship', '#2ecc71'), 48),  // vert emeraude
        loadIcon(map, 'icon-sat', makeIconDataUri('sat', '#f39c12'), 48),    // orange ambre
        loadIcon(map, 'icon-cam', makeIconDataUri('cam', '#e74c8b'), 48),    // rose vif
        loadIcon(map, 'icon-iss', makeIconDataUri('sat', '#ff0000'), 64),    // ISS rouge, plus grand
      ]);
      const iconsOk = iconResults.every((r) => r.status === 'fulfilled');
      console.log(
        `[MapView] icons loaded: plane=${iconResults[0].status} ship=${iconResults[1].status} sat=${iconResults[2].status} cam=${iconResults[3].status}`
      );

      if (iconsOk) {
        // Symbol layers on top of circles — icons visible at all zoom levels, heading rotation for planes/ships.
        map.addLayer({
          id: LAYER_IDS.ships,
          type: 'symbol',
          source: SOURCE_IDS.ships,
          layout: {
            'icon-image': 'icon-ship',
            'icon-size': 0.55,
            'icon-rotate': ['coalesce', ['get', 'cog'], 0],
            'icon-allow-overlap': true,
            'icon-rotation-alignment': 'map',
          },
          minzoom: 3,
        });

        map.addLayer({
          id: LAYER_IDS.aircraft,
          type: 'symbol',
          source: SOURCE_IDS.aircraft,
          layout: {
            'icon-image': 'icon-plane',
            'icon-size': 0.65,
            'icon-rotate': ['coalesce', ['get', 'heading'], 0],
            'icon-allow-overlap': true,
            'icon-rotation-alignment': 'map',
          },
          minzoom: 2,
        });

        map.addLayer({
          id: LAYER_IDS.cameras,
          type: 'symbol',
          source: SOURCE_IDS.cameras,
          layout: {
            'icon-image': 'icon-cam',
            'icon-size': 0.7,
            'icon-allow-overlap': true,
          },
          minzoom: 2,
        });

        map.addLayer({
          id: LAYER_IDS.satellites,
          type: 'symbol',
          source: SOURCE_IDS.satellites,
          filter: ['!=', ['get', 'isISS'], 1],
          layout: {
            'icon-image': 'icon-sat',
            'icon-size': 0.75,
            'icon-allow-overlap': true,
          },
          minzoom: 2,
        });

        // ISS gets its own red icon, larger, always visible (no minzoom)
        map.addLayer({
          id: 'iss-icon',
          type: 'symbol',
          source: SOURCE_IDS.satellites,
          filter: ['==', ['get', 'isISS'], 1],
          layout: {
            'icon-image': 'icon-iss',
            'icon-size': 1.0,
            'icon-allow-overlap': true,
            'text-field': 'ISS',
            'text-font': ['Open Sans Semibold'],
            'text-size': 11,
            'text-offset': [0, 1.8],
            'text-anchor': 'top',
          },
          paint: {
            'text-color': '#ff4444',
            'text-halo-color': '#000000',
            'text-halo-width': 1.5,
          },
        });
      }

      // Day/night terminator overlay — added BEFORE the data layers so markers render on top of it.
      map.addSource(TERMINATOR_SRC, { type: 'geojson', data: terminatorGeoJson() });
      // Insert BELOW the data layers we just added (they're on top) but ABOVE the base rasters.
      const firstDataLayer = LAYER_IDS.ships + '-dot';
      map.addLayer(
        {
          id: TERMINATOR_LYR,
          type: 'fill',
          source: TERMINATOR_SRC,
          paint: {
            'fill-color': '#000814',
            'fill-opacity': 0.45,
            'fill-antialias': true,
          },
        },
        firstDataLayer
      );

      // Register click handlers on BOTH circle and symbol layers (symbols may not exist if icons failed).
      const clickableLayerIds: string[] = [];
      for (const key of Object.keys(LAYER_IDS) as LayerId[]) {
        clickableLayerIds.push(LAYER_IDS[key] + '-dot');
        if (iconsOk) clickableLayerIds.push(LAYER_IDS[key]);
      }
      // ISS-specific layers
      clickableLayerIds.push('iss-halo-outer', 'iss-halo-inner');
      if (iconsOk) clickableLayerIds.push('iss-icon');
      for (const layer of clickableLayerIds) {
        map.on('click', layer, (e) => {
          const f = e.features?.[0];
          if (!f) return;
          const props = f.properties as Record<string, unknown>;
          const layerKey = props.layer as LayerId;
          onSelect({ layer: layerKey, data: props as never });
        });
        map.on('mouseenter', layer, () => {
          map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', layer, () => {
          map.getCanvas().style.cursor = '';
        });
      }

      // Force globe projection
      try {
        (map as any).setProjection({ type: 'globe' });
        console.log('[MapView] globe projection set');
      } catch {
        try {
          (map as any).setProjection('globe');
          console.log('[MapView] globe projection set (string fallback)');
        } catch (e2) {
          console.warn('[MapView] globe projection failed:', e2);
        }
      }

      setReady(true);

      // --- ISS blinking halo (toggles opacity every 600ms) ---
      let issBlinkOn = true;
      const issBlinkTimer = window.setInterval(() => {
        issBlinkOn = !issBlinkOn;
        if (map.getLayer('iss-halo-outer')) {
          map.setPaintProperty('iss-halo-outer', 'circle-opacity', issBlinkOn ? 0.35 : 0.08);
          map.setPaintProperty('iss-halo-outer', 'circle-stroke-opacity', issBlinkOn ? 0.7 : 0.15);
        }
        if (map.getLayer('iss-halo-inner')) {
          map.setPaintProperty('iss-halo-inner', 'circle-opacity', issBlinkOn ? 0.6 : 0.15);
        }
      }, 600);
      (map as unknown as { _issBlinkTimer: number })._issBlinkTimer = issBlinkTimer;

      // --- Terminator refresh (every minute) ---
      const terminatorTimer = window.setInterval(() => {
        const src = map.getSource(TERMINATOR_SRC) as GeoJSONSource | undefined;
        src?.setData(terminatorGeoJson());
      }, TERMINATOR_REFRESH_MS);
      (map as unknown as { _terminatorTimer: number })._terminatorTimer = terminatorTimer;

      // --- Auto-rotation ---
      let lastFrame = performance.now();
      let paused = false;
      let resumeTimer: number | null = null;
      const onInteract = () => {
        paused = true;
        if (resumeTimer != null) window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(() => {
          paused = false;
          lastFrame = performance.now();
        }, SPIN_RESUME_DELAY_MS);
      };
      map.on('mousedown', onInteract);
      map.on('touchstart', onInteract);
      map.on('wheel', onInteract);

      const spin = (t: number) => {
        if (!mapRef.current) return;
        const dt = (t - lastFrame) / 1000;
        lastFrame = t;
        if (!paused) {
          const c = map.getCenter();
          let lng = c.lng - SPIN_DEG_PER_SEC * dt;
          if (lng < -180) lng += 360;
          map.jumpTo({ center: [lng, c.lat] });
        }
        (map as unknown as { _spinRaf: number })._spinRaf = requestAnimationFrame(spin);
      };
      (map as unknown as { _spinRaf: number })._spinRaf = requestAnimationFrame(spin);
    });

    return () => {
      const mm = mapRef.current as unknown as { _spinRaf?: number; _terminatorTimer?: number; _issBlinkTimer?: number } | null;
      if (mm?._spinRaf) cancelAnimationFrame(mm._spinRaf);
      if (mm?._terminatorTimer) window.clearInterval(mm._terminatorTimer);
      if (mm?._issBlinkTimer) window.clearInterval(mm._issBlinkTimer);
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [onSelect]);

  // data updates — re-run on both data changes AND when map becomes ready
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource(SOURCE_IDS.aircraft) as GeoJSONSource | undefined;
    src?.setData(aircraftToGeoJson(aircraft));
    console.log(`[MapView] pushed ${aircraft.length} aircraft to map`);
  }, [aircraft, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource(SOURCE_IDS.ships) as GeoJSONSource | undefined;
    src?.setData(shipsToGeoJson(ships));
  }, [ships, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource(SOURCE_IDS.satellites) as GeoJSONSource | undefined;
    src?.setData(satellitesToGeoJson(satellites));
    console.log(`[MapView] pushed ${satellites.length} satellites to map`);
  }, [satellites, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const src = map.getSource(SOURCE_IDS.cameras) as GeoJSONSource | undefined;
    src?.setData(webcamsToGeoJson(webcams));
    console.log(`[MapView] pushed ${webcams.length} webcams to map`);
  }, [webcams, ready]);

  // visibility toggles — apply to BOTH circle and symbol variants + ISS layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      for (const key of Object.keys(LAYER_IDS) as LayerId[]) {
        const base = LAYER_IDS[key];
        for (const id of [base + '-dot', base]) {
          if (!map.getLayer(id)) continue;
          map.setLayoutProperty(id, 'visibility', visibility[key] ? 'visible' : 'none');
        }
      }
      // ISS layers follow the satellites toggle
      for (const id of ['iss-halo-outer', 'iss-halo-inner', 'iss-icon']) {
        if (!map.getLayer(id)) continue;
        map.setLayoutProperty(id, 'visibility', visibility.satellites ? 'visible' : 'none');
      }
    };
    if (ready) apply();
    else map.once('idle', apply);
  }, [visibility, ready]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
}
