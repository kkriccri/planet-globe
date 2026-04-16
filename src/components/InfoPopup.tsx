import type { SelectedObject } from '../types';

interface Props {
  selected: SelectedObject;
  onClose: () => void;
}

function fmt(value: unknown, suffix = ''): string {
  if (value == null || value === '') return '—';
  if (typeof value === 'number') return value.toLocaleString('fr-FR') + suffix;
  return String(value);
}

export default function InfoPopup({ selected, onClose }: Props) {
  const { layer, data } = selected;
  const d = data as Record<string, unknown>;

  return (
    <div className="ui-panel ui-bottom-left info-popup">
      <button className="close" onClick={onClose}>×</button>
      {layer === 'aircraft' && (
        <>
          <h2>Avion</h2>
          <dt>Callsign</dt>
          <dd>{fmt(d.callsign)}</dd>
          <dt>Pays</dt>
          <dd>{fmt(d.country)}</dd>
          <dt>Altitude</dt>
          <dd>{fmt(d.altitude, ' m')}</dd>
          <dt>Vitesse</dt>
          <dd>{fmt(d.velocity, ' m/s')}</dd>
          <dt>Cap</dt>
          <dd>{fmt(d.heading, ' °')}</dd>
        </>
      )}
      {layer === 'ships' && (
        <>
          <h2>Bateau</h2>
          <dt>Nom</dt>
          <dd>{fmt(d.name)}</dd>
          <dt>MMSI</dt>
          <dd>{fmt(d.mmsi)}</dd>
          <dt>Vitesse (SOG)</dt>
          <dd>{fmt(d.sog, ' kn')}</dd>
          <dt>Cap (COG)</dt>
          <dd>{fmt(d.cog, ' °')}</dd>
        </>
      )}
      {layer === 'satellites' && (
        <>
          <h2>Satellite</h2>
          <dt>Nom</dt>
          <dd>{fmt(d.name)}</dd>
          <dt>NORAD ID</dt>
          <dd>{fmt(d.noradId)}</dd>
          <dt>Altitude</dt>
          <dd>
            {typeof d.altKm === 'number' ? d.altKm.toFixed(0) + ' km' : '—'}
          </dd>
        </>
      )}
      {layer === 'cameras' && (
        <>
          <h2>Camera</h2>
          <dt>Nom</dt>
          <dd>{fmt(d.title)}</dd>
          <dt>Lieu</dt>
          <dd>
            {[d.city, d.country].filter((x) => x != null && x !== '').join(', ') || '—'}
          </dd>
          {d.category && (
            <>
              <dt>Categorie</dt>
              <dd>{fmt(d.category)}</dd>
            </>
          )}
          {typeof d.viewUrl === 'string' && d.viewUrl && (
            <>
              <dt>Voir en direct</dt>
              <dd>
                <button
                  className="toggle-btn"
                  style={{ marginTop: 4 }}
                  onClick={() => window.planet?.openExternal(String(d.viewUrl))}
                >
                  Ouvrir la webcam
                </button>
              </dd>
            </>
          )}
          <dd style={{ marginTop: 6, fontSize: 11, color: '#9fb0d0' }}>
            Source : {String(d.source) === 'windy' ? 'Windy Webcams' : String(d.source) === 'osm' ? 'OpenStreetMap' : 'Liste curee'}
          </dd>
        </>
      )}
    </div>
  );
}
