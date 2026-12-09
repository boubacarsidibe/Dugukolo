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
import { URL_STYLE_FOND } from './layers';

let protocoleEnregistre = false;

export function creerCarte(conteneur: HTMLElement): CarteMapLibre {
  if (!protocoleEnregistre) {
    const protocole = new Protocol();
    maplibregl.addProtocol('pmtiles', protocole.tile);
    protocoleEnregistre = true;
  }

  const carte = new maplibregl.Map({
    container: conteneur,
    style: URL_STYLE_FOND,
    center: MAP_CONFIG.center,
    zoom: MAP_CONFIG.zoom,
    minZoom: MAP_CONFIG.minZoom,
    maxZoom: MAP_CONFIG.maxZoom,
    maxBounds: MAP_CONFIG.maxBounds,
    attributionControl: { compact: true },
  });

  // Boussole : clic = remettre le nord en haut (la carte peut pivoter avec clic droit + glisser).
  carte.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');
  carte.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
  return carte;
}

/**
 * Bouton « Recentrer sur la région ». Un contrôle MapLibre est un objet qui sait s'ajouter
 * (onAdd, renvoie son élément HTML) et se retirer (onRemove) : c'est l'interface « IControl ».
 */
export class ControleRecentrer implements maplibregl.IControl {
  private conteneur: HTMLDivElement | null = null;
  constructor(private readonly recentrer: () => void) {}

  onAdd(): HTMLElement {
    this.conteneur = document.createElement('div');
    this.conteneur.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'bouton-recentrer';
    bouton.title = 'Recentrer sur la région';
    bouton.setAttribute('aria-label', 'Recentrer sur la région');
    bouton.textContent = '⌖';
    bouton.addEventListener('click', this.recentrer);
    this.conteneur.append(bouton);
    return this.conteneur;
  }

  onRemove(): void {
    this.conteneur?.remove();
  }
}
