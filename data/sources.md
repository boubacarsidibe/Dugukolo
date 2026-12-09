# Registre des sources de données

Chaque jeu de données utilisé dans Dugukolo doit avoir une ligne ici **avant** d'être publié. Vérifier la licence à jour sur le site de la source.

## Jeux utilisés

| Jeu | Source | URL | Licence | Attribution requise | Date des données | Téléchargé le | Fichier local (`data/raw/`) | Remarques |
|---|---|---|---|---|---|---|---|---|
| Limites des départements (ADM2) | geoBoundaries gbOpen (Gouvernement du Sénégal, OCHA ROWCA) | https://www.geoboundaries.org/api/current/gbOpen/SEN/ADM2/ | CC BY 3.0 IGO | « geoBoundaries » + source gouvernementale | 2019 (mise à jour source 2023-01-19) | 2026-12-09 | `geoboundaries_SEN_ADM2.geojson` | Version simplifiée. Noms sans accents (« Thies », « Tivaoune ») corrigés par le pipeline |
| Structures de santé, région de Thiès | OpenStreetMap, via l'API Overpass | https://overpass-api.de | ODbL 1.0 | « © les contributeurs OpenStreetMap » | Instantané au téléchargement | 2026-12-09 | `osm_sante_thies.json` | Requête dans `pipeline/download.py`. Couverture incomplète (voir `qualite.md`) |
| Établissements d'enseignement, région de Thiès | OpenStreetMap, via l'API Overpass | https://overpass-api.de | ODbL 1.0 | « © les contributeurs OpenStreetMap » | Instantané au téléchargement | 2026-12-09 | `osm_education_thies.json` | 480 établissements après nettoyage ; niveau déduit du nom (lycée, CEM, daara…) puis de l'étiquette OSM `amenity` |
| Fond de carte (style sombre) | OpenFreeMap (tuiles OpenMapTiles construites depuis OSM) | https://openfreemap.org | Tuiles : ODbL (données OSM) ; style : BSD/CC-BY (OpenMapTiles) | « OpenFreeMap © OpenMapTiles, données © OpenStreetMap » (affiché sur la carte) | Mise à jour continue | — (chargé en ligne) | — | Gratuit, sans clé ni compte. Nécessite Internet |

## Jeux prévus

| Jeu | Source | URL | Licence | Remarques |
|---|---|---|---|---|
| Structures de santé (liste officielle) | HDX / ministère de la Santé | https://data.humdata.org | à vérifier | Pour compléter OSM et mesurer sa complétude (DGK-108) |
| Fond de carte hors ligne | Protomaps (extrait PMTiles) | https://protomaps.com | ODbL (données OSM) | Remplacerait OpenFreeMap pour un usage sans Internet (DGK-304) |
| Population | WorldPop / ANSD | https://www.worldpop.org | CC BY 4.0 (WorldPop) | Indicateurs par commune |
