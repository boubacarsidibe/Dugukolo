#!/usr/bin/env bash
# Fabrique les tuiles vectorielles .pmtiles à partir des GeoJSON nettoyés.
# Prérequis : tippecanoe ≥ 2.17 (sous Windows : dans WSL, voir backlog DGK-101).
#
# Une tuile = un carré de carte à un niveau de zoom donné. tippecanoe découpe les données
# en tuiles pour chaque zoom et simplifie les géométries quand on dézoome.
set -euo pipefail

RACINE="$(cd "$(dirname "$0")/.." && pwd)"
ENTREE="$RACINE/data/processed"
SORTIE="$RACINE/data/tiles"
mkdir -p "$SORTIE"

command -v tippecanoe >/dev/null || { echo "tippecanoe introuvable (voir DGK-101)." >&2; exit 1; }

# -o            fichier de sortie (.pmtiles : un seul fichier, lu par requêtes HTTP Range)
# -l sante      nom de la couche dans les tuiles (repris par le style MapLibre)
# -Z6 -z14      zooms minimum et maximum produits ; au-delà de 14, MapLibre agrandit (overzoom)
# -r1           ne jette aucun point aux petits zooms (peu de structures : on les garde toutes)
# --force       écrase le fichier existant
tippecanoe -o "$SORTIE/sante.pmtiles" -l sante -Z6 -z14 -r1 --force "$ENTREE/sante.geojson"

ls -lh "$SORTIE"/*.pmtiles
