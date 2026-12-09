# Dugukolo

> *Dugukolo* (bambara) : « la terre, le sol, le territoire ».

Carte web (WebSIG) **sans serveur** qui affiche des données ouvertes et réelles du Sénégal. Elle permet de les filtrer, de les mesurer, de faire deux analyses simples et d'exporter les résultats. Elle accueille aussi des modules thématiques décrits par un simple manifeste.

**Statut : V1 fonctionnelle sur la région de Thiès, avec des données réelles.** Le plan complet est dans [docs/plan-v1.md](docs/plan-v1.md) et l'avancement dans [docs/backlog.md](docs/backlog.md).

### Ce qui marche aujourd'hui

- Fond de carte sombre (OpenFreeMap), les 3 départements de la région (geoBoundaries).
- **73 structures de santé** (hôpitaux, centres, postes, cliniques privées) et **480 écoles**, toutes issues d'OpenStreetMap, nettoyées par le pipeline Python.
- Panneau Couches (affichage, opacité), fiche au clic, liste synchronisée, filtres par type et par département, recherche insensible aux accents.
- Outils **Distance**, **Surface** et **Zone tampon** (rayon de 1 à 20 km) avec comptage par type ; export **GeoJSON** et **CSV**.
- Modules décrits par un `manifest.json` (Santé, Éducation) : voir [docs/modules.md](docs/modules.md).
- Version téléphone avec un tiroir qu'on tire au doigt ; page « À propos » (sources, licences, limites).
- 36 tests web (Vitest), 26 tests pipeline (pytest).

### Documents utiles

| Document | Contenu |
|---|---|
| [docs/demo.md](docs/demo.md) | Script de démonstration de 3 minutes |
| [docs/verification.md](docs/verification.md) | Calculs à recouper avec QGIS |
| [docs/performance.md](docs/performance.md) | Poids du site et temps de chargement |
| [data/qualite.md](data/qualite.md) | Qualité et complétude des données |

### Ce qui reste (demande l'auteur)

- Installer QGIS et remplir la colonne QGIS de `docs/verification.md`.
- Installer GDAL et tippecanoe (WSL) pour passer aux tuiles PMTiles (E3).
- Tester sur un vrai téléphone et avec 5 utilisateurs (E10).

## Ce que fait la V1

Un visiteur ouvre un lien et voit une carte rapide d'une région du Sénégal. Il active la couche « points de santé », clique sur un point, filtre par type, mesure une distance et obtient le nombre de structures à moins de 5 km d'un village. Il télécharge ensuite le résultat.

| N° | Fonction |
|---|---|
| F1 | Carte plein écran, fond de carte PMTiles, zoom, boussole |
| F2 | Couches vecteur (points, lignes, polygones) depuis des PMTiles |
| F3 | Panneau de couches : affichage, ordre, transparence, légende |
| F4 | Fiche d'information au clic |
| F5 | Filtres par attribut et recherche par nom |
| F6 | Mesure de distance et de surface |
| F7 | Zone tampon (buffer) |
| F8 | Comptage d'objets dans un polygone ou une commune |
| F9 | Export GeoJSON et CSV |
| F10 | Module démo « santé » chargé depuis un manifeste |

## Architecture

```
Données ouvertes ──► pipeline Python/GDAL ──► tippecanoe ──► fichiers .pmtiles
                                                                  │
                     navigateur : Vite + TypeScript + MapLibre ◄──┘  (requêtes HTTP Range)
                                  Turf.js pour les calculs
```

- **Préparation des données :** Python (GeoPandas), GDAL/ogr2ogr, tippecanoe.
- **Tuiles :** PMTiles, un seul fichier lu par morceaux. Il n'y a pas de serveur de tuiles.
- **Application :** TypeScript, Vite, MapLibre GL JS, Turf.js.
- **Hébergement :** statique (Cloudflare Pages, GitHub Pages ou Netlify) ; les PMTiles sont sur Cloudflare R2 ou GitHub Releases.

## Structure du dépôt

```
.github/     CI (tests à chaque push), déploiement Pages manuel, modèles d'issue et de PR
data/        sources.md (source, licence, date), qualite.md ; raw/ non versionné
pipeline/    config.py, download.py, clean.py (nettoyage testé), make_data.py, make_tiles.sh, tests/
web/         application Vite + TypeScript + MapLibre
  src/analysis.ts                   mesures, zone tampon, comptage (Turf.js)
  src/export.ts                     export GeoJSON / CSV
  src/modules/sante/manifest.json   module santé (F10)
  public/data/                      sante.geojson, departements.geojson (produits par le pipeline)
docs/        plan V1, backlog, design
```

Le suivi des tâches est dans [docs/backlog.md](docs/backlog.md).

## Installation

Prérequis : Node.js 20+ (22 conseillé), Python 3.11+ et une connexion Internet (fond de carte, téléchargement des données). Les données de la région de Thiès sont déjà dans `web/public/data/` : `npm run dev` suffit pour voir la carte. Plus tard, pour les tuiles : [QGIS](https://qgis.org) (vérification), GDAL et [tippecanoe](https://github.com/felt/tippecanoe) (dans WSL sous Windows).

```powershell
# Application
cd web
npm install
npm run dev          # http://localhost:5173
npm test             # tests Vitest
npm run lint         # ESLint
npm run build        # site statique dans web/dist

# Pipeline
cd pipeline
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest
python download.py    # télécharge les données ouvertes (OSM, geoBoundaries)
python make_data.py   # nettoie et écrit data/processed/ + web/public/data/
bash make_tiles.sh   # dans WSL
```

## Données et licences

Seules des données ouvertes sont utilisées (OpenStreetMap, geoBoundaries, HDX, WorldPop, Protomaps…). Leur source, leur licence et leur date sont dans [data/sources.md](data/sources.md). **Aucune donnée privée ni personnelle n'entre dans ce dépôt.**

Données OpenStreetMap © les contributeurs OpenStreetMap, licence ODbL.

Le **code** est sous licence MIT (voir [LICENSE](LICENSE)) ; les données gardent leur propre licence.

## Feuille de route

- **V1 :** carte statique, analyses dans le navigateur (ce dépôt).
- **V1.5 :** API FastAPI + PostGIS, import de fichiers.
- **V2 :** comptes et droits, capteurs MQTT, séries temporelles.
- **V3 :** rasters (satellite, NDVI, pluie), alertes, modules inondations et agriculture.
