/**
 * Interface des outils d'analyse (E7) : barre d'outils, dessin sur la carte, panneau Résultat
 * et export (F9). Le calcul lui-même est dans outils.ts.
 */
import type { FeatureCollection, Position } from 'geojson';
import type { GeoJSONSource, Map as CarteMapLibre } from 'maplibre-gl';
import { DEFAULT_BUFFER_KM } from './config';
import { downloadText, toCSV, toGeoJSON } from './export';
import { LIBELLE_TYPE } from './fiche';
import { COULEURS_TYPE } from './layers';
import { calculerResultat, type Outil, type Resultat } from './outils';
import type { StructureSante, TypeSante } from './types';

const SINGULIER: Record<TypeSante, string> = {
  hopital: 'hôpital',
  centre: 'centre de santé',
  poste: 'poste de santé',
  prive: 'clinique ou cabinet',
};
const PLURIEL: Record<TypeSante, string> = {
  hopital: 'hôpitaux',
  centre: 'centres de santé',
  poste: 'postes de santé',
  prive: 'cliniques ou cabinets',
};

const VIDE: FeatureCollection = { type: 'FeatureCollection', features: [] };

export interface ControleOutils {
  /** Vrai quand un outil de dessin est actif : le clic sur la carte sert alors à dessiner. */
  dessinEnCours(): boolean;
}

export function installerOutils(carte: CarteMapLibre, structures: () => StructureSante[]): ControleOutils {
  let outil: Outil = 'selection';
  let points: Position[] = [];
  let rayonKm = DEFAULT_BUFFER_KM;
  let resultat: Resultat | null = null;

  // Couches du dessin : zone (remplissage), contour/ligne, sommets.
  carte.addSource('dessin', { type: 'geojson', data: VIDE });
  carte.addLayer({
    id: 'dessin-zone',
    type: 'fill',
    source: 'dessin',
    filter: ['==', ['geometry-type'], 'Polygon'],
    paint: { 'fill-color': '#C6F24E', 'fill-opacity': 0.12 },
  });
  carte.addLayer({
    id: 'dessin-trait',
    type: 'line',
    source: 'dessin',
    filter: ['!=', ['geometry-type'], 'Point'],
    paint: { 'line-color': '#C6F24E', 'line-width': 2, 'line-dasharray': [2, 1] },
  });
  carte.addLayer({
    id: 'dessin-sommets',
    type: 'circle',
    source: 'dessin',
    filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-radius': 4,
      'circle-color': '#0B0C0E',
      'circle-stroke-color': '#C6F24E',
      'circle-stroke-width': 2,
    },
  });

  const boutons = document.querySelectorAll<HTMLButtonElement>('[data-outil]');
  const boiteRayon = document.getElementById('rayon-boite');
  const curseur = document.getElementById('rayon') as HTMLInputElement | null;
  const texteRayon = document.getElementById('rayon-valeur');

  function recalculer(): void {
    resultat = calculerResultat(outil, points, rayonKm, structures());
    (carte.getSource('dessin') as GeoJSONSource).setData(resultat?.dessin ?? VIDE);
    afficherResultat(resultat);
  }

  function choisirOutil(nouveau: Outil): void {
    outil = nouveau;
    points = [];
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.outil === outil)));
    if (boiteRayon) boiteRayon.hidden = outil !== 'tampon';
    // En dessin, le double-clic ne doit pas zoomer et le curseur devient une croix.
    if (outil === 'selection') carte.doubleClickZoom.enable();
    else carte.doubleClickZoom.disable();
    carte.getCanvas().style.cursor = outil === 'selection' ? '' : 'crosshair';
    recalculer();
  }

  boutons.forEach((b) => b.addEventListener('click', () => choisirOutil(b.dataset.outil as Outil)));
  document.getElementById('effacer')?.addEventListener('click', () => {
    points = [];
    recalculer();
  });
  curseur?.addEventListener('input', () => {
    rayonKm = Number(curseur.value);
    if (texteRayon) texteRayon.textContent = `${rayonKm} km`;
    recalculer();
  });

  carte.on('click', (e) => {
    if (outil === 'selection') return;
    const clic: Position = [e.lngLat.lng, e.lngLat.lat];
    // Zone tampon : un seul centre, le nouveau clic le déplace.
    points = outil === 'tampon' ? [clic] : [...points, clic];
    recalculer();
  });

  document.getElementById('export-geojson')?.addEventListener('click', () => {
    if (resultat)
      downloadText(
        toGeoJSON(proprietesSimples(resultat)),
        'dugukolo-resultat.geojson',
        'application/geo+json',
      );
  });
  document.getElementById('export-csv')?.addEventListener('click', () => {
    if (resultat) downloadText(toCSV(proprietesSimples(resultat)), 'dugukolo-resultat.csv', 'text/csv');
  });

  return { dessinEnCours: () => outil !== 'selection' };
}

/** Pour l'export : attributs simples + distance au centre quand elle existe (zone tampon). */
function proprietesSimples(resultat: Resultat) {
  return resultat.structures.map((s) => {
    const avecDistance = s as StructureSante & { distanceKm?: number };
    const { id, nom, type, departement, source } = s.properties;
    return {
      ...s,
      properties: {
        id,
        nom,
        type: LIBELLE_TYPE[type],
        departement,
        source,
        ...(avecDistance.distanceKm !== undefined
          ? { distance_km: Math.round(avecDistance.distanceKm * 100) / 100 }
          : {}),
      },
    };
  });
}

function afficherResultat(resultat: Resultat | null): void {
  const panneau = document.getElementById('resultat');
  if (!panneau) return;
  panneau.hidden = resultat === null;
  if (!resultat) return;
  document.getElementById('resultat-titre')!.textContent = resultat.titre;
  document.getElementById('resultat-valeur')!.textContent = resultat.valeur;

  const types = document.getElementById('resultat-types')!;
  types.replaceChildren(
    ...[...resultat.parType.entries()].map(([type, n]: [TypeSante, number]) => {
      const li = document.createElement('li');
      const pastille = document.createElement('span');
      pastille.className = 'pastille';
      pastille.style.background = COULEURS_TYPE[type];
      li.append(pastille, `${n} ${(n > 1 ? PLURIEL : SINGULIER)[type]}`);
      return li;
    }),
  );
  document.getElementById('resultat-export')!.hidden = resultat.structures.length === 0;
}
