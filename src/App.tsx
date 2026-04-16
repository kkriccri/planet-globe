import { useState } from 'react';
import MapView from './components/MapView';
import LayerToggles from './components/LayerToggles';
import StatsPanel from './components/StatsPanel';
import InfoPopup from './components/InfoPopup';
import { useAircraft } from './hooks/useAircraft';
import { useShips } from './hooks/useShips';
import { useSatellites } from './hooks/useSatellites';
import { useWebcams } from './hooks/useWebcams';
import type { LayerId, SelectedObject } from './types';

export default function App() {
  const aircraft = useAircraft();
  const ships = useShips();
  const satellites = useSatellites();
  const webcams = useWebcams();

  const [visible, setVisible] = useState<Record<LayerId, boolean>>({
    aircraft: true,
    ships: true,
    satellites: true,
    cameras: true,
  });
  const [selected, setSelected] = useState<SelectedObject | null>(null);

  const toggle = (id: LayerId) =>
    setVisible((v) => ({ ...v, [id]: !v[id] }));

  return (
    <div className="map-root">
      <MapView
        aircraft={aircraft}
        ships={ships}
        satellites={satellites}
        webcams={webcams}
        visibility={visible}
        onSelect={setSelected}
      />
      <div className="ui-panel ui-top-left">
        <h1>PLANET</h1>
        <LayerToggles visible={visible} onToggle={toggle} />
      </div>
      <div className="ui-panel ui-top-right">
        <StatsPanel
          aircraftCount={aircraft.length}
          shipsCount={ships.length}
          satellitesCount={satellites.length}
          camerasCount={webcams.length}
        />
      </div>
      {selected && (
        <InfoPopup selected={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
