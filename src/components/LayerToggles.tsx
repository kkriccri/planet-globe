import type { LayerId } from '../types';

interface Props {
  visible: Record<LayerId, boolean>;
  onToggle: (id: LayerId) => void;
}

const LABELS: Record<LayerId, string> = {
  aircraft: 'Avions',
  ships: 'Bateaux',
  satellites: 'Satellites',
  cameras: 'Cameras',
};

export default function LayerToggles({ visible, onToggle }: Props) {
  const ids: LayerId[] = ['aircraft', 'ships', 'satellites', 'cameras'];
  return (
    <div className="toggle-row">
      {ids.map((id) => (
        <button
          key={id}
          className={`toggle-btn ${visible[id] ? 'active' : ''}`}
          onClick={() => onToggle(id)}
        >
          {LABELS[id]}
        </button>
      ))}
    </div>
  );
}
