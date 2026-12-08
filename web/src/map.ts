/**
 * Création de la carte MapLibre (F1).
 *
 * Le protocole `pmtiles://` est enregistré une seule fois : MapLibre saura alors lire un fichier
 * .pmtiles par petites requêtes HTTP Range (seuls les octets de la tuile demandée sont téléchargés).
 */
import * as maplibregl from 'maplibre-gl';
import type { Map as CarteMapLibre } from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre 6 découpe les données dans un « worker » (fil de calcul séparé, pour ne pas figer la page).
// Il le cherche à côté de son propre fichier, ce que Vite déplace : `?url` demande à Vite de publier
// le fichier du worker et de nous donner son adresse finale, qu'on transmet à MapLibre.
import urlWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

maplibregl.setWorkerUrl(urlWorker);
import { MAP_CONFIG } from './config';
import { STYLE_DE_BASE } from './layers';

let protocoleEnregistre = false;

export function creerCarte(conteneur: HTMLElement): CarteMapLibre {
  if (!protocoleEnregistre) {
    const protocole = new Protocol();
    maplibregl.addProtocol('pmtiles', protocole.tile);
    protocoleEnregistre = true;
  }

  const carte = new maplibregl.Map({
    container: conteneur,
    style: STYLE_DE_BASE,
    center: MAP_CONFIG.center,
    zoom: MAP_CONFIG.zoom,
    minZoom: MAP_CONFIG.minZoom,
    maxZoom: MAP_CONFIG.maxZoom,
    maxBounds: MAP_CONFIG.maxBounds,
    attributionControl: { compact: true },
  });

  carte.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
  carte.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
  return carte;
}
