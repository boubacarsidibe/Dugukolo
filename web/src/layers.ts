/**
 * Couches et styles MapLibre.
 *
 * Une « source » dit où sont les données (GeoJSON, tuiles PMTiles…) ; une « couche » (layer)
 * dit comment les dessiner. Une même source peut alimenter plusieurs couches.
 */
import type { CircleLayerSpecification, StyleSpecification } from 'maplibre-gl';
import type { TypeSante } from './types';

/** Couleurs par type de structure : reprises des maquettes Flatkey (docs/design/README.md). */
export const COULEURS_TYPE: Record<TypeSante, string> = {
  hopital: '#F2D04B',
  centre: '#C6F24E',
  poste: '#5CC8D6',
};

/** Rayon du symbole (px) : plus la structure est importante, plus le point est gros. */
const RAYON_TYPE: Record<TypeSante, number> = { hopital: 9, centre: 7, poste: 5.5 };

/**
 * Style de départ, sans fond de carte externe : la V1 utilisera un fond PMTiles (Protomaps)
 * produit par le pipeline (E3). En attendant, un aplat sombre suffit pour développer hors ligne.
 */
export const STYLE_DE_BASE: StyleSpecification = {
  version: 8,
  // Polices des étiquettes : à héberger avec le site quand on ajoutera du texte sur la carte.
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {},
  layers: [{ id: 'fond', type: 'background', paint: { 'background-color': '#0C1418' } }],
};

/** Expression MapLibre : choisit une valeur selon la propriété `type` de chaque point. */
function selonType(valeurs: Record<TypeSante, string | number>, defaut: string | number) {
  return ['match', ['get', 'type'], ...Object.entries(valeurs).flat(), defaut] as never;
}

export function coucheStructures(sourceId: string): CircleLayerSpecification {
  return {
    id: 'structures-sante',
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
