export interface Aircraft {
  icao24: string;
  callsign: string | null;
  country: string;
  lon: number;
  lat: number;
  altitude: number | null;
  velocity: number | null;
  heading: number | null;
  verticalRate: number | null;
  onGround: boolean;
}

export interface Ship {
  mmsi: number;
  name: string | null;
  lon: number;
  lat: number;
  sog: number | null;
  cog: number | null;
  shipType: number | null;
  updatedAt: number;
}

export interface Satellite {
  noradId: string;
  name: string;
  lon: number;
  lat: number;
  altKm: number;
}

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

export type LayerId = 'aircraft' | 'ships' | 'satellites' | 'cameras';

export interface SelectedObject {
  layer: LayerId;
  data: Aircraft | Ship | Satellite | Webcam;
}

declare global {
  interface Window {
    planet: {
      onAircraftUpdate: (cb: (list: Aircraft[]) => void) => () => void;
      onShipUpdate: (cb: (list: Ship[]) => void) => () => void;
      onCameraUpdate: (cb: (list: Webcam[]) => void) => () => void;
      onTleUpdate: (cb: (tleText: string) => void) => () => void;
      openExternal: (url: string) => Promise<boolean>;
      getStatus: () => Promise<{ opensky: string; aisstream: string; cameras: string }>;
    };
  }
}
