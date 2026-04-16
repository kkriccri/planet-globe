import { useEffect, useState } from 'react';
import type { Aircraft } from '../types';

export function useAircraft(): Aircraft[] {
  const [list, setList] = useState<Aircraft[]>([]);
  useEffect(() => {
    if (!window.planet) return;
    const unsubscribe = window.planet.onAircraftUpdate(setList);
    return unsubscribe;
  }, []);
  return list;
}
