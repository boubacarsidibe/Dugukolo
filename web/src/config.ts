import type { LngLatBoundsLike, LngLatLike } from 'maplibre-gl';

/** Réglages centraux de la carte. Coordonnées en EPSG:4326 : [longitude, latitude]. */
export const MAP_CONFIG = {
  /** Centre de la région de Thiès. */
  center: [-16.93, 14.79] as LngLatLike,
  zoom: 8.6,
  minZoom: 6,
  maxZoom: 17,
  /** Rectangle qui englobe la région pilote : la carte ne sort pas trop de cette zone. */
  maxBounds: [
    [-17.8, 13.9],
    [-15.9, 15.7],
  ] as LngLatBoundsLike,
} as const;

/** Rayon par défaut de la zone tampon, en kilomètres (F7). */
export const DEFAULT_BUFFER_KM = 5;
