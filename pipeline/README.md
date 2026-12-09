# Pipeline de données

Transforme les données brutes (`data/raw/`, non versionné) en fichiers légers pour le navigateur.

| Fichier | Rôle |
|---|---|
| `config.py` | dossiers, projections (EPSG:4326 / 32628), emprise de la zone pilote, attributs gardés |
| `clean.py` | fonctions de nettoyage pures : reprojection, réparation des géométries, découpage, typage |
| `download.py` | télécharge les données brutes ouvertes (Overpass/OSM, geoBoundaries) dans `data/raw/` |
| `make_data.py` | enchaîne le nettoyage pour chaque couche et écrit `data/processed/<couche>.geojson` |
| `make_tiles.sh` | appelle tippecanoe pour produire `data/tiles/<couche>.pmtiles` |
| `tests/` | tests pytest des fonctions de `clean.py` |

## Installation

```powershell
cd pipeline
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Commandes

```powershell
python download.py           # depuis pipeline/, venv activé (une fois)
python make_data.py          # régénère data/processed/ et web/public/data/
pytest                       # tests
ruff check .                 # relecture du code
```

`make_tiles.sh` se lance dans WSL (tippecanoe n'existe pas sous Windows natif) : `bash pipeline/make_tiles.sh`.

Tout doit se régénérer en une commande, à partir des seules données brutes.
