import { useEffect, useState } from 'react';
import type { Ship } from '../types';

export function useShips(): Ship[] {
  const [list, setList] = useState<Ship[]>([]);
  useEffect(() => {
    if (!window.planet) return;
    const unsubscribe = window.planet.onShipUpdate(setList);
    return unsubscribe;
  }, []);
  return list;
}
