# Pipeline de données

- `make_data.py` (semaine 2) : lit `data/raw/`, nettoie, reprojette en EPSG:4326, supprime les géométries invalides et écrit les GeoJSON dans `data/processed/`.
- `make_tiles.sh` (semaine 3) : appelle tippecanoe pour produire les `.pmtiles` dans `data/tiles/`.

Tout doit se régénérer en une commande, à partir des seules données brutes.
