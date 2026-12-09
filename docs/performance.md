# Performance (DGK-903)

Mesures du 9 décembre 2026, sur le site **construit** (`npm run build`, puis `npm run preview`), hors fichiers `.map`.

## Poids du site

| Fichier | Brut | Compressé (gzip) | Rôle |
|---|---|---|---|
| `maplibre-*.js` | 1 063 Ko | 289 Ko | Moteur de carte |
| `maplibre-gl-worker-*.mjs` | 512 Ko | 148 Ko | Fil de calcul de MapLibre (découpe des données) |
| `maplibre-*.css` | 70 Ko | 10 Ko | Styles des contrôles |
| `index-*.js` | 49 Ko | **17,6 Ko** | Tout notre code (carte, filtres, outils, modules) |
| `index-*.css` | 10 Ko | 2,8 Ko | Notre design |
| `index.html` | 9 Ko | 2,9 Ko | La page, dont « À propos » |
| `data/sante.geojson` | 18 Ko | 2,6 Ko | 73 structures |
| `data/departements.geojson` | 12 Ko | 3,4 Ko | 3 départements simplifiés |
| `data/education.geojson` | 137 Ko | 12,3 Ko | 480 écoles |
| **Total** | **1 879 Ko** | **488 Ko** | |

Le fond de carte (tuiles OpenFreeMap) s'ajoute : de l'ordre de 100 à 300 Ko pour la première vue, selon le zoom.

**Lecture :** 90 % du poids est MapLibre. Notre code et nos données comptent pour moins de 40 Ko compressés. Choisir `@turf/circle` au lieu de `@turf/buffer` a fait passer notre code de 81 à 17 Ko.

## Temps de chargement

| Situation | Temps mesuré ou estimé |
|---|---|
| Ordinateur, serveur local (`npm run preview`) | Page prête en **0,4 s**, données en moins de 10 ms (mesuré, API Performance du navigateur) |
| 4G (environ 5 Mbit/s) | environ **1,5 à 2 s** (estimé : 488 Ko + tuiles) |
| 3G lente (environ 400 kbit/s) | environ **10 à 15 s** (estimé) |

**L'objectif de moins de 3 s est atteint en 4G, pas en 3G lente.** La cause est MapLibre lui-même ; il n'y a pas de moteur de carte vectorielle beaucoup plus léger. Pistes pour la V1.5, notées dans la feuille de route :

1. **Service worker (DGK-904) :** après la première visite, tout vient du cache du téléphone et le chargement passe sous 1 s, même hors ligne.
2. **Charger les écoles seulement quand on coche la couche** (12 Ko gagnés au départ).
3. **Fond PMTiles local (DGK-304) :** un seul fichier, sans dépendre d'OpenFreeMap.

## Comment refaire la mesure

1. `cd web`, puis `npm run build` et `npm run preview`.
2. Ouvrir http://localhost:4173, ouvrir les outils de développement (F12), onglet **Réseau**, choisir la limitation **3G lente**, recharger.
3. Ou bien onglet **Lighthouse**, mode « Mobile », pour une note de performance et d'accessibilité.
