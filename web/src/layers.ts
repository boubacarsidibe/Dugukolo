/**
 * Couches et styles MapLibre.
 *
 * Une « source » dit où sont les données (GeoJSON, tuiles…) ; une « couche » (layer)
 * dit comment les dessiner. Une même source peut alimenter plusieurs couches.
 */
import type {
  CircleLayerSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';
import type { TypeSante } from './types';

/**
 * Fond de carte : OpenFreeMap, style sombre. Ce sont des tuiles vectorielles OpenStreetMap
 * (routes, localités, eau, bâtiments) servies gratuitement, sans clé ni compte.
 * Pour fonctionner sans Internet, on pourra le remplacer par un extrait Protomaps en PMTiles (DGK-304).
 */
export const URL_STYLE_FOND = 'https://tiles.openfreemap.org/styles/dark';
const POLICE = ['Noto Sans Regular'];

/** Couleurs par type de structure : reprises des maquettes Flatkey (docs/design/README.md). */
export const COULEURS_TYPE: Record<TypeSante, string> = {
  hopital: '#F2D04B',
  centre: '#C6F24E',
  poste: '#5CC8D6',
  prive: '#B79CFF',
};

/** Rayon du symbole (px) : plus la structure est importante, plus le point est gros. */
const RAYON_TYPE: Record<TypeSante, number> = { hopital: 9, centre: 7, poste: 5.5, prive: 5 };

/** Expression MapLibre : choisit une valeur selon la propriété `type` de chaque point. */
function selonType(valeurs: Record<TypeSante, string | number>, defaut: string | number) {
  return ['match', ['get', 'type'], ...Object.entries(valeurs).flat(), defaut] as never;
}

export const ID_COUCHE_STRUCTURES = 'structures-sante';

/** Départements : léger voile + contour citron + nom au centre. */
export function couchesDepartements(
  sourceId: string,
): [FillLayerSpecification, LineLayerSpecification, SymbolLayerSpecification] {
  return [
    {
      id: 'departements-fond',
      type: 'fill',
      source: sourceId,
      paint: { 'fill-color': '#C6F24E', 'fill-opacity': 0.04 },
    },
    {
      id: 'departements-contour',
      type: 'line',
      source: sourceId,
      paint: {
        'line-color': '#C6F24E',
        'line-opacity': 0.55,
        // L'épaisseur grandit avec le zoom : « interpolate » calcule les valeurs intermédiaires.
        'line-width': ['interpolate', ['linear'], ['zoom'], 7, 1, 12, 2.5],
      },
    },
    {
      id: 'departements-nom',
      type: 'symbol',
      source: sourceId,
      maxzoom: 11,
      layout: {
        'text-field': ['upcase', ['get', 'nom']],
        'text-font': POLICE,
        'text-size': 12,
        'text-letter-spacing': 0.2,
      },
      paint: { 'text-color': '#DBFF7A', 'text-halo-color': '#0B0C0E', 'text-halo-width': 1.5 },
    },
  ];
}

/** Anneau lumineux autour de la structure sélectionnée (contour seulement, centre transparent). */
export function coucheSelection(sourceId: string): CircleLayerSpecification {
  return {
    id: 'selection',
    type: 'circle',
    source: sourceId,
    paint: {
      'circle-radius': 14,
      'circle-color': 'rgba(0,0,0,0)',
      'circle-stroke-color': '#C6F24E',
      'circle-stroke-width': 2.5,
    },
  };
}

export function coucheStructures(sourceId: string): CircleLayerSpecification {
  return {
    id: ID_COUCHE_STRUCTURES,
    type: 'circle',
    source: sourceId,
    paint: {
      'circle-color': selonType(COULEURS_TYPE, '#A1A7AE'),
      'circle-radius': selonType(RAYON_TYPE, 5),
      'circle-stroke-color': '#0B0C0E',
      'circle-stroke-width': 1.5,
    },
  };
}

/**
 * Couche de points « secondaire » (un module autre que la santé, ex. Éducation) : une seule
 * couleur, points plus petits et un peu transparents pour ne pas masquer les structures de santé.
 */
export function couchePointsSimple(id: string, sourceId: string, couleur: string): CircleLayerSpecification {
  return {
    id,
    type: 'circle',
    source: sourceId,
    paint: {
      'circle-color': couleur,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 2.5, 13, 5],
      'circle-opacity': 0.85,
      'circle-stroke-color': '#0B0C0E',
      'circle-stroke-width': 1,
      'circle-stroke-opacity': 0.85,
    },
  };
}
