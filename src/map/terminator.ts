// Real-time day/night terminator — computes the subsolar point from the current UTC
// and builds a GeoJSON polygon covering the night hemisphere.
// Formulas: "Astronomical Algorithms" (Meeus) simplified — accurate to <1° which is
// visually indistinguishable at globe scale.

import type { FeatureCollection, Polygon } from 'geojson';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

interface Subsolar {
  lat: number; // declination, degrees
  lon: number; // hour angle → longitude, degrees in [-180, 180]
}

function subsolarPoint(date: Date): Subsolar {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;

  // Mean longitude of the Sun (deg)
  const Ldeg = (280.460 + 0.9856474 * n) % 360;
  // Mean anomaly (rad)
  const g = (((357.528 + 0.9856003 * n) % 360) + 360) % 360;
  const gRad = g * RAD;

  // Ecliptic longitude (rad)
  const lambda =
    (Ldeg + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad)) * RAD;

  // Obliquity of the ecliptic (rad)
  const epsilon = 23.439 * RAD;

  // Declination (rad) and right ascension (rad)
  const delta = Math.asin(Math.sin(epsilon) * Math.sin(lambda));
  const alpha = Math.atan2(
    Math.cos(epsilon) * Math.sin(lambda),
    Math.cos(lambda)
  );

  // Greenwich Mean Sidereal Time in hours
  const gmstHours =
    (18.697374558 + 24.06570982441908 * n) % 24;
  const gmstRad = (((gmstHours + 24) % 24) * 15) * RAD;

  // Subsolar longitude (where sun is overhead right now)
  let lonRad = alpha - gmstRad;
  let lonDeg = lonRad * DEG;
  lonDeg = (((lonDeg + 540) % 360) + 360) % 360 - 180;

  return { lat: delta * DEG, lon: lonDeg };
}

export function terminatorGeoJson(date: Date = new Date()): FeatureCollection<Polygon> {
  const { lat: solarLat, lon: solarLon } = subsolarPoint(date);

  // Avoid the degenerate equinox case (tan(delta) → 0) by clamping |delta| to at least 0.5°
  const deltaDeg = Math.abs(solarLat) < 0.5
    ? (solarLat >= 0 ? 0.5 : -0.5)
    : solarLat;
  const delta = deltaDeg * RAD;

  // Sample terminator latitude for each longitude step.
  const step = 1;
  const coords: Array<[number, number]> = [];
  for (let L = -180; L <= 180; L += step) {
    const hourAngle = (L - solarLon) * RAD;
    const termLat = Math.atan(-Math.cos(hourAngle) / Math.tan(delta)) * DEG;
    coords.push([L, termLat]);
  }

  // Close the polygon via the "dark" pole.
  // Northern summer (solarLat > 0) → south pole is dark → close via -90.
  // Otherwise → north pole is dark → close via +90.
  const darkPole = solarLat >= 0 ? -90 : 90;
  coords.push([180, darkPole]);
  coords.push([-180, darkPole]);
  coords.push(coords[0]); // close ring

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [coords] },
        properties: { subsolarLat: solarLat, subsolarLon: solarLon },
      },
    ],
  };
}
