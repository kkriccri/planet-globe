interface Props {
  aircraftCount: number;
  shipsCount: number;
  satellitesCount: number;
  camerasCount: number;
}

export default function StatsPanel({
  aircraftCount,
  shipsCount,
  satellitesCount,
  camerasCount,
}: Props) {
  return (
    <div>
      <h2>Live</h2>
      <div className="stat-row">
        <span className="label">Avions</span>
        <span className="value">{aircraftCount.toLocaleString('fr-FR')}</span>
      </div>
      <div className="stat-row">
        <span className="label">Bateaux</span>
        <span className="value">{shipsCount.toLocaleString('fr-FR')}</span>
      </div>
      <div className="stat-row">
        <span className="label">Satellites</span>
        <span className="value">{satellitesCount.toLocaleString('fr-FR')}</span>
      </div>
      <div className="stat-row">
        <span className="label">Cameras</span>
        <span className="value">{camerasCount.toLocaleString('fr-FR')}</span>
      </div>
    </div>
  );
}
