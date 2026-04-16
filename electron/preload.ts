import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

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

contextBridge.exposeInMainWorld('planet', {
  onAircraftUpdate: (cb: (list: Aircraft[]) => void) => {
    const listener = (_e: IpcRendererEvent, list: Aircraft[]) => cb(list);
    ipcRenderer.on('aircraft:update', listener);
    return () => ipcRenderer.removeListener('aircraft:update', listener);
  },
  onShipUpdate: (cb: (list: Ship[]) => void) => {
    const listener = (_e: IpcRendererEvent, list: Ship[]) => cb(list);
    ipcRenderer.on('ships:update', listener);
    return () => ipcRenderer.removeListener('ships:update', listener);
  },
  onCameraUpdate: (cb: (list: Webcam[]) => void) => {
    const listener = (_e: IpcRendererEvent, list: Webcam[]) => cb(list);
    ipcRenderer.on('cameras:update', listener);
    return () => ipcRenderer.removeListener('cameras:update', listener);
  },
  onTleUpdate: (cb: (tleText: string) => void) => {
    const listener = (_e: IpcRendererEvent, text: string) => cb(text);
    ipcRenderer.on('tle:update', listener);
    return () => ipcRenderer.removeListener('tle:update', listener);
  },
  openExternal: (url: string) => ipcRenderer.invoke('planet:openExternal', url),
  getStatus: () => ipcRenderer.invoke('planet:getStatus'),
});
