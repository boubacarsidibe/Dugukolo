/**
 * Analyses spatiales faites dans le navigateur (F6, F7, F8).
 *
 * Turf.js calcule directement à partir des coordonnées EPSG:4326, sans reprojection, en
 * assimilant la Terre à une SPHÈRE de 6 371 km de rayon (formule de « haversine »).
 * QGIS mesure sur l'ELLIPSOÏDE WGS 84 (Terre légèrement aplatie) : attendez-vous à un écart
 * de l'ordre de 0,1 à 0,3 %. C'est normal ; il faut le noter dans docs/verification.md.
 * Chaque fonction est pure (même entrée → même sortie), ce qui la rend facile à tester.
 */
import { area as turfArea } from '@turf/area';
import { booleanPointInPolygon } from '@turf/boolean-point-in-polygon';
import { circle as turfCircle } from '@turf/circle';
import { distance as turfDistance } from '@turf/distance';
import { length as turfLength } from '@turf/length';
import { lineString, point, polygon } from '@turf/helpers';
import type { Feature, FeatureCollection, MultiPolygon, Point, Polygon, Position } from 'geojson';

/** F6 — distance entre deux points, en kilomètres. */
export function distanceKm(a: Position, b: Position): number {
  return turfDistance(point(a), point(b), { units: 'kilometers' });
}

/** F6 — longueur d'une ligne brisée (plusieurs points cliqués), en kilomètres. */
export function lengthKm(coords: Position[]): number {
  if (coords.length < 2) return 0;
  return turfLength(lineString(coords), { units: 'kilometers' });
}

/** F6 — surface d'un polygone dessiné, en km². Le polygone est fermé automatiquement. */
export function areaKm2(ring: Position[]): number {
  if (ring.length < 3) return 0;
  const closed = closeRing(ring);
  return turfArea(polygon([closed])) / 1_000_000;
}

/**
 * F7 — zone tampon autour d'un point, rayon en kilomètres. Autour d'un POINT, la zone tampon
 * est un cercle : @turf/circle suffit et pèse bien moins que @turf/buffer (qui gère toutes les
 * formes grâce à la bibliothèque JSTS, ~70 Ko compressés de plus). Le cercle a 64 côtés.
 */
export function bufferAround(center: Position, radiusKm: number): Feature<Polygon> {
  if (!(radiusKm > 0)) throw new Error('Zone tampon impossible : rayon invalide');
  return turfCircle(center, radiusKm, { units: 'kilometers', steps: 64 });
}

/** F7 — objets situés à moins de `radiusKm` d'un centre, triés du plus proche au plus loin. */
export function pointsWithinRadius<P>(
  points: FeatureCollection<Point, P>,
  center: Position,
  radiusKm: number,
): Array<Feature<Point, P> & { distanceKm: number }> {
  return points.features
    .map((f) => ({ ...f, distanceKm: distanceKm(center, f.geometry.coordinates) }))
    .filter((f) => f.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/** F8 — objets dont le point tombe dans une zone (polygone dessiné ou commune). */
export function pointsInPolygon<P>(
  points: FeatureCollection<Point, P>,
  zone: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon,
): Array<Feature<Point, P>> {
  return points.features.filter((f) => booleanPointInPolygon(f.geometry.coordinates, zone));
}

/** F8 — comptage par valeur d'un attribut (ex. par type de structure). */
export function countBy<P, K extends keyof P>(features: Array<Feature<Point, P>>, key: K): Map<P[K], number> {
  const counts = new Map<P[K], number>();
  for (const f of features) {
    const value = f.properties[key];
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

/**
 * Emprise (bounding box) : le plus petit rectangle [ouest, sud, est, nord] qui contient tout.
 * Sert à cadrer la carte sur les données.
 */
export function emprise(collection: FeatureCollection): [number, number, number, number] {
  let [o, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  const parcourir = (c: unknown): void => {
    if (Array.isArray(c) && typeof c[0] === 'number') {
      const [x, y] = c as [number, number];
      [o, s, e, n] = [Math.min(o, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)];
    } else if (Array.isArray(c)) c.forEach(parcourir);
  };
  for (const f of collection.features) {
    if (f.geometry && 'coordinates' in f.geometry) parcourir(f.geometry.coordinates);
  }
  return [o, s, e, n];
}

/** Un anneau de polygone GeoJSON doit finir par son premier point. */
function closeRing(ring: Position[]): Position[] {
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (!first || !last) return ring;
  return first[0] === last[0] && first[1] === last[1] ? ring : [...ring, first];
}
