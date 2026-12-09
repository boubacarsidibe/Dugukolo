/**
 * Point d'entrée de l'application : crée la carte, charge les modules (F10) et leurs couches,
 * puis relie la carte, les filtres, la recherche, la liste et la fiche.
 */
import './styles/tokens.css';
import './styles/app.css';
import { Popup, type GeoJSONSource, type MapGeoJSONFeature } from 'maplibre-gl';
import type { FeatureCollection } from 'geojson';
import { countBy, emprise } from './analysis';
import { afficherFiche, fermerFiche } from './fiche';
import { expressionFiltre, filtrerStructures, listerDepartements, type EtatFiltres } from './filtres';
import { afficherFiltres } from './filtres-ui';
import { afficherCouches, type GroupeCouche } from './couches-ui';
import {
  COULEURS_TYPE,
  couchePointsSimple,
  coucheSelection,
  coucheStructures,
  couchesDepartements,
  ID_COUCHE_STRUCTURES,
} from './layers';
import { afficherListe, surlignerDansListe } from './liste';
import { formaterCoordonnees } from './coordonnees';
import { ControleRecentrer, creerCarte } from './map';
import { installerTiroir, REQUETE_TELEPHONE } from './tiroir';
import { installerOutils, type ControleOutils } from './outils-ui';
import { chargerModules } from './modules/loader';
import type { CoucheModule } from './modules/types';
import type { CollectionSante, StructureSante } from './types';

const conteneur = document.getElementById('map');
const resume = document.getElementById('summary');
const champRecherche = document.getElementById('recherche') as HTMLInputElement | null;
if (!conteneur || !resume) throw new Error('index.html incomplet : #map ou #summary manquant');

const carte = creerCarte(conteneur);
if (import.meta.env.DEV) Object.assign(window, { carte }); // inspection dans la console (dev seulement)
const modules = chargerModules();
let structures: StructureSante[] = [];
let visibles: StructureSante[] = [];
let outils: ControleOutils | null = null;
const etat: EtatFiltres = { types: new Set(), departement: null, texte: '' };

// Coordonnées sous la souris (DGK-403), en bas à gauche à côté de l'échelle.
const coords = document.getElementById('coordonnees');
carte.on('mousemove', (e) => {
  if (coords) coords.textContent = formaterCoordonnees(e.lngLat.lng, e.lngLat.lat);
});

// Page « À propos » (DGK-906) : une boîte de dialogue HTML native (<dialog>).
const aPropos = document.getElementById('a-propos') as HTMLDialogElement | null;
document.getElementById('ouvrir-a-propos')?.addEventListener('click', () => aPropos?.showModal());
document.getElementById('fermer-a-propos')?.addEventListener('click', () => aPropos?.close());

// Tiroir du téléphone (DGK-506) ; sur téléphone, le panneau Couches démarre fermé.
const tiroir = installerTiroir(document.getElementById('tiroir')!, document.getElementById('poignee')!);
if (window.matchMedia(REQUETE_TELEPHONE).matches) {
  document.querySelector<HTMLDetailsElement>('.panel-couches')?.removeAttribute('open');
}

carte.on('load', async () => {
  carte.addSource('selection', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

  // Ordre de dessin : polygones en dessous, puis points secondaires, puis la couche principale.
  const rang = (c: CoucheModule) => (c.type === 'polygone' ? 0 : c.principale ? 2 : 1);
  const aDessiner = modules
    .flatMap((module) => module.couches.map((couche) => ({ module, couche })))
    .sort((a, b) => rang(a.couche) - rang(b.couche));
  const groupes: GroupeCouche[] = [];

  for (const { module, couche } of aDessiner) {
    {
      // `import.meta.env.BASE_URL` : préfixe du site (utile si publié dans un sous-dossier).
      const url = couche.source.startsWith('pmtiles://')
        ? couche.source
        : `${import.meta.env.BASE_URL}${couche.source}`;
      const sourceId = `${module.id}-${couche.id}`;

      if (url.endsWith('.geojson')) {
        const reponse = await fetch(url);
        if (!reponse.ok) {
          resume.textContent = `Impossible de charger ${couche.source} (${reponse.status}). Lancer le pipeline.`;
          continue;
        }
        const donnees = await reponse.json();
        carte.addSource(sourceId, { type: 'geojson', data: donnees });
        if (couche.principale) structures = (donnees as CollectionSante).features;
      } else {
        carte.addSource(sourceId, { type: 'vector', url });
      }
      const nom = couche.nom ?? couche.id;
      if (couche.type === 'polygone') {
        const specs = couchesDepartements(sourceId);
        specs.forEach((c) => carte.addLayer(c));
        if (url.endsWith('.geojson')) {
          const source = carte.getSource(sourceId) as GeoJSONSource;
          cadrer(source);
          carte.addControl(new ControleRecentrer(() => cadrer(source)), 'bottom-right');
        }
        groupes.push({
          nom,
          module: module.nom,
          couleur: '#C6F24E',
          ids: specs.map((c) => c.id),
          visible: true,
        });
      } else if (couche.principale) {
        carte.addLayer(coucheStructures(sourceId));
        groupes.push({
          nom,
          module: module.nom,
          couleur: COULEURS_TYPE.hopital,
          ids: [ID_COUCHE_STRUCTURES],
          visible: true,
        });
      } else {
        const couleur = couche.style?.couleur ?? '#A1A7AE';
        carte.addLayer(couchePointsSimple(sourceId, sourceId, couleur));
        // Clic sur un point secondaire : petite bulle (popup) avec son nom et sa catégorie.
        carte.on('click', sourceId, (e) => {
          if (outils?.dessinEnCours() || !e.features?.[0]) return;
          const p = e.features[0].properties as Record<string, string>;
          const contenu = document.createElement('div');
          const titre = document.createElement('strong');
          titre.textContent = p.nom ?? '';
          contenu.append(
            titre,
            document.createElement('br'),
            [p.categorie, p.departement].filter(Boolean).join(' · '),
          );
          new Popup({ closeButton: false }).setLngLat(e.lngLat).setDOMContent(contenu).addTo(carte);
        });
        groupes.push({
          nom,
          module: module.nom,
          couleur,
          ids: [sourceId],
          visible: couche.visible !== false,
        });
      }
    }
  }
  afficherCouches(carte, groupes);
  // Ajoutée en dernier : l'anneau de sélection est dessiné au-dessus des points.
  carte.addLayer(coucheSelection('selection'));
  // Outils d'analyse : ils travaillent sur les structures visibles (filtres appliqués).
  outils = installerOutils(carte, () => visibles);
  appliquerFiltres();
});

/** Recalcule ce qui est visible, puis met à jour carte, liste, indicateurs et boutons. */
function appliquerFiltres(): void {
  visibles = filtrerStructures(structures, etat);
  if (carte.getLayer(ID_COUCHE_STRUCTURES)) carte.setFilter(ID_COUCHE_STRUCTURES, expressionFiltre(visibles));
  afficherListe(visibles, selectionner);
  afficherResume();
  afficherFiltres(etat, listerDepartements(structures), appliquerFiltres);
}

// F5 — recherche : la liste et la carte se filtrent à chaque lettre ; Entrée ouvre le 1er résultat.
champRecherche?.addEventListener('input', () => {
  etat.texte = champRecherche.value;
  appliquerFiltres();
});
champRecherche?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && visibles[0]) selectionner(visibles[0]);
});

// F4 — clic sur un point : on retrouve la structure complète par son identifiant.
carte.on('click', ID_COUCHE_STRUCTURES, (e) => {
  if (outils?.dessinEnCours()) return; // en mode dessin, le clic sert à dessiner
  const id = (e.features?.[0] as MapGeoJSONFeature | undefined)?.properties?.id;
  const structure = structures.find((s) => s.properties.id === id);
  if (structure) selectionner(structure, false);
});
carte.on('mouseenter', ID_COUCHE_STRUCTURES, () => {
  if (!outils?.dessinEnCours()) carte.getCanvas().style.cursor = 'pointer';
});
carte.on('mouseleave', ID_COUCHE_STRUCTURES, () => {
  if (!outils?.dessinEnCours()) carte.getCanvas().style.cursor = '';
});

document.getElementById('fiche-fermer')?.addEventListener('click', () => {
  fermerFiche();
  surlignerDansListe(null);
  (carte.getSource('selection') as GeoJSONSource | undefined)?.setData({
    type: 'FeatureCollection',
    features: [],
  });
});

/** Sélection commune à la carte et à la liste : fiche, anneau sur la carte, ligne surlignée. */
function selectionner(structure: StructureSante, centrer = true): void {
  afficherFiche(structure);
  surlignerDansListe(structure.properties.id);
  tiroir.replier(); // sur téléphone : on dégage la carte pour voir la structure choisie
  (carte.getSource('selection') as GeoJSONSource | undefined)?.setData(structure);
  if (centrer) {
    carte.flyTo({
      center: structure.geometry.coordinates as [number, number],
      zoom: Math.max(carte.getZoom(), 13),
    });
  }
}

function afficherResume(): void {
  const parType = countBy(visibles, 'type');
  setTexte('kpi-total', String(visibles.length));
  setTexte('kpi-hopital', String(parType.get('hopital') ?? 0));
  resume!.textContent =
    `${parType.get('centre') ?? 0} centres, ${parType.get('poste') ?? 0} postes de santé, ` +
    `${parType.get('prive') ?? 0} cliniques privées. Source : OpenStreetMap.`;
}

/** Cadre la carte sur une source GeoJSON, en laissant la place des panneaux (marge à gauche). */
function cadrer(source: GeoJSONSource): void {
  const donnees = source.serialize().data;
  if (typeof donnees !== 'object' || !('features' in donnees)) return;
  const [o, s, e, n] = emprise(donnees as FeatureCollection);
  const telephone = window.innerWidth <= 640;
  carte.fitBounds([o, s, e, n], {
    padding: telephone ? 20 : { top: 30, bottom: 30, right: 30, left: 360 },
    duration: 0,
  });
}

function setTexte(id: string, texte: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = texte;
}
