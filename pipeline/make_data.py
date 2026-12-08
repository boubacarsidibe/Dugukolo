"""Régénère tous les GeoJSON nettoyés à partir de data/raw/.

Usage :
    python pipeline/make_data.py            # toutes les couches
    python pipeline/make_data.py --couche sante

Chaque couche suit le même trajet : lire → reprojeter → réparer → découper → filtrer → écrire.
Les fichiers bruts attendus sont décrits dans data/sources.md (téléchargement : backlog E1).
"""

from __future__ import annotations

import argparse
import sys

import geopandas as gpd

from clean import decouper_emprise, garder_attributs, reparer_geometries, typer_sante, vers_wgs84
from config import ATTRIBUTS_SANTE, DOSSIER_BRUT, DOSSIER_TRAITE


def couche_sante() -> gpd.GeoDataFrame:
    """Structures de santé depuis l'extrait OSM (points)."""
    brut = DOSSIER_BRUT / "osm_sante.gpkg"
    # pyogrio ne lève pas FileNotFoundError mais sa propre erreur : on vérifie donc nous-mêmes.
    if not brut.exists():
        raise FileNotFoundError(brut)
    gdf = gpd.read_file(brut)
    gdf = vers_wgs84(gdf)
    gdf = reparer_geometries(gdf)
    gdf = decouper_emprise(gdf)
    gdf = typer_sante(gdf)
    # Les polygones (bâtiments) deviennent des points : un point par structure sur la carte.
    gdf["geometry"] = gdf.geometry.representative_point()
    return garder_attributs(gdf, ATTRIBUTS_SANTE)


COUCHES = {"sante": couche_sante}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--couche", choices=sorted(COUCHES), help="ne traiter qu'une couche")
    args = parser.parse_args(argv)

    DOSSIER_TRAITE.mkdir(parents=True, exist_ok=True)
    noms = [args.couche] if args.couche else sorted(COUCHES)
    for nom in noms:
        try:
            gdf = COUCHES[nom]()
        except FileNotFoundError as erreur:
            print(f"[{nom}] fichier brut manquant : {erreur}. Voir data/sources.md.", file=sys.stderr)
            return 1
        sortie = DOSSIER_TRAITE / f"{nom}.geojson"
        gdf.to_file(sortie, driver="GeoJSON")
        print(f"[{nom}] {len(gdf)} objets → {sortie.relative_to(DOSSIER_TRAITE.parent.parent)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
