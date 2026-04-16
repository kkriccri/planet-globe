import { useEffect, useState } from 'react';
import type { Webcam } from '../types';

export function useWebcams(): Webcam[] {
  const [list, setList] = useState<Webcam[]>([]);
  useEffect(() => {
    if (!window.planet) return;
    const unsubscribe = window.planet.onCameraUpdate(setList);
    return unsubscribe;
  }, []);
  return list;
}
