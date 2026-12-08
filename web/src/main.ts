/**
 * Point d'entrée de l'application : crée la carte, charge les modules (F10) et leurs couches.
 * Les fonctions F2 à F9 viendront se brancher ici au fil du backlog (docs/backlog.md).
 */
import './styles/tokens.css';
import './styles/app.css';
import { countBy } from './analysis';
import { coucheStructures } from './layers';
import { creerCarte } from './map';
import { chargerModules } from './modules/loader';
import type { CollectionSante } from './types';

const conteneur = document.getElementById('map');
const resume = document.getElementById('summary');
if (!conteneur || !resume) throw new Error('index.html incomplet : #map ou #summary manquant');

const carte = creerCarte(conteneur);
const modules = chargerModules();

carte.on('load', async () => {
  for (const module of modules) {
    for (const couche of module.couches) {
      // `import.meta.env.BASE_URL` : préfixe du site (utile si publié dans un sous-dossier).
      const url = couche.source.startsWith('pmtiles://')
        ? couche.source
        : `${import.meta.env.BASE_URL}${couche.source}`;
      const sourceId = `${module.id}-${couche.id}`;

      if (url.endsWith('.geojson')) {
        const reponse = await fetch(url);
        if (!reponse.ok) {
          resume.textContent = `Impossible de charger ${couche.source} (${reponse.status}).`;
          continue;
        }
        const donnees = (await reponse.json()) as CollectionSante;
        carte.addSource(sourceId, { type: 'geojson', data: donnees });
        afficherResume(donnees);
      } else {
        carte.addSource(sourceId, { type: 'vector', url });
      }
      if (couche.type === 'point') carte.addLayer(coucheStructures(sourceId));
    }
  }
});

function afficherResume(donnees: CollectionSante): void {
  const parType = countBy(donnees.features, 'type');
  resume!.textContent =
    `${donnees.features.length} structures de démonstration : ` +
    `${parType.get('hopital') ?? 0} hôpitaux, ${parType.get('centre') ?? 0} centres, ` +
    `${parType.get('poste') ?? 0} postes de santé.`;
}
