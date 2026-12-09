/**
 * Outils d'analyse (E7) : ce que chaque outil calcule à partir des points cliqués.
 * Fonctions pures (testées dans outils.test.ts) ; le dessin sur la carte est dans outils-ui.ts.
 *
 * - Distance (F6) : longueur de la ligne brisée cliquée.
 * - Surface (F6, F8) : aire du polygone cliqué + structures qui sont dedans.
 * - Zone tampon (F7, F8) : cercle de rayon R autour du point cliqué + structures dedans.
 *   Une « zone tampon » (buffer) est la zone à moins d'une certaine distance d'un objet :
 *   c'est l'analyse SIG de base pour parler d'accès (« à moins de 5 km d'un centre de santé »).
 */
import type { Feature, FeatureCollection, Point, Polygon, Position } from 'geojson';
import { areaKm2, bufferAround, countBy, lengthKm, pointsInPolygon, pointsWithinRadius } from './analysis';
import type { StructureSante, TypeSante } from './types';

export type Outil = 'selection' | 'distance' | 'surface' | 'tampon';

export interface Resultat {
  titre: string;
  /** Valeur principale déjà formatée, ex. « 12,4 km ». */
  valeur: string;
  /** Structures concernées (dans la zone), triées ; vide pour une simple distance. */
  structures: StructureSante[];
  parType: Map<TypeSante, number>;
  /** Géométries à dessiner sur la carte (ligne, polygone, cercle, sommets). */
  dessin: FeatureCollection;
}

const nombre = (n: number, decimales: number): string =>
  n.toLocaleString('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/** Choisit une unité lisible : mètres sous 1 km, sinon kilomètres. */
export function formaterDistance(km: number): string {
  return km < 1 ? `${nombre(km * 1000, 0)} m` : `${nombre(km, km < 10 ? 2 : 1)} km`;
}

export function formaterSurface(km2: number): string {
  return km2 < 1 ? `${nombre(km2 * 100, 1)} ha` : `${nombre(km2, km2 < 10 ? 2 : 1)} km²`;
}

function sommets(points: Position[]): Array<Feature<Point>> {
  return points.map((c) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: c },
    properties: {},
  }));
}

/** Calcule le résultat d'un outil, ou null s'il n'y a pas encore assez de points. */
export function calculerResultat(
  outil: Outil,
  points: Position[],
  rayonKm: number,
  structures: StructureSante[],
): Resultat | null {
  const collection = { type: 'FeatureCollection' as const, features: structures };

  if (outil === 'distance' && points.length >= 1) {
    const ligne: Feature = {
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: points },
      properties: {},
    };
    return {
      titre:
        points.length < 2 ? 'Distance : cliquez un 2e point' : `Distance (${points.length - 1} segments)`,
      valeur: formaterDistance(lengthKm(points)),
      structures: [],
      parType: new Map(),
      dessin: { type: 'FeatureCollection', features: [ligne, ...sommets(points)] },
    };
  }

  if (outil === 'surface' && points.length >= 1) {
    if (points.length < 3) {
      return {
        titre: 'Surface : au moins 3 points',
        valeur: '—',
        structures: [],
        parType: new Map(),
        dessin: {
          type: 'FeatureCollection',
          features: [
            { type: 'Feature', geometry: { type: 'LineString', coordinates: points }, properties: {} },
            ...sommets(points),
          ],
        },
      };
    }
    const anneau = [...points, points[0] as Position];
    const zone: Feature<Polygon> = {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [anneau] },
      properties: {},
    };
    const dedans = pointsInPolygon(collection, zone);
    return {
      titre: 'Surface dessinée',
      valeur: formaterSurface(areaKm2(points)),
      structures: dedans,
      parType: countBy(dedans, 'type'),
      dessin: { type: 'FeatureCollection', features: [zone, ...sommets(points)] },
    };
  }

  if (outil === 'tampon' && points.length >= 1) {
    const centre = points[points.length - 1] as Position;
    const proches = pointsWithinRadius(collection, centre, rayonKm);
    return {
      titre: `Zone tampon de ${nombre(rayonKm, Number.isInteger(rayonKm) ? 0 : 1)} km`,
      valeur: `${proches.length} structure${proches.length > 1 ? 's' : ''}`,
      structures: proches,
      parType: countBy(proches, 'type'),
      dessin: { type: 'FeatureCollection', features: [bufferAround(centre, rayonKm), ...sommets([centre])] },
    };
  }

  return null;
}
