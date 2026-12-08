# Registre des sources de données

Chaque jeu de données utilisé dans Dugukolo doit avoir une ligne ici **avant** d'être publié. Vérifier la licence à jour sur le site de la source.

| Jeu | Source | URL | Licence | Attribution requise | Date des données | Téléchargé le | Fichier local (`data/raw/`) | Remarques |
|---|---|---|---|---|---|---|---|---|
| Limites administratives | geoBoundaries / GADM / HDX | | | | | | | À choisir en semaine 1 |
| Routes, bâtiments, écoles, eau, commerces | OpenStreetMap (Geofabrik, extrait Sénégal) | https://download.geofabrik.de/africa/senegal-and-gambia.html | ODbL 1.0 | « © les contributeurs OpenStreetMap » | | | | Qualité inégale selon les régions |
| Structures de santé | HDX / OpenStreetMap / ministère | | | | | | | Croiser deux sources |
| Fond de carte | Protomaps (extrait PMTiles) | https://protomaps.com | | | | | | Un seul fichier |
| Population | WorldPop / ANSD | | | | | | | Indicateurs par commune |
| Points de démonstration | Créés pour le projet (fictifs) | — | Domaine public | Non | 2026-12-08 | — | `web/public/data/demo-sante.geojson` | 10 points inventés pour développer sans données réelles. À retirer quand le pipeline produit `sante.pmtiles` |
