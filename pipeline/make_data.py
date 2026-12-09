"""Régénère tous les GeoJSON nettoyés à partir de data/raw/.

Usage :
    python pipeline/download.py     # une fois : récupère les données brutes
    python pipeline/make_data.py    # nettoie et écrit data/processed/ + web/public/data/

Trajet : lire → reprojeter → réparer → classer → dédoublonner → joindre au département → écrire.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from collections import Counter

import geopandas as gpd

from clean import (
    attribuer_departement,
    fusionner_proches,
    garder_attributs,
    nommer_sans_nom,
    overpass_vers_gdf,
    preparer_departements,
    reparer_geometries,
    typer_education,
    typer_sante,
    vers_wgs84,
)
from config import ATTRIBUTS_SANTE, DEPARTEMENTS_PILOTE, DOSSIER_BRUT, DOSSIER_TRAITE, RACINE

# Copie pour l'application web en développement (fichiers générés, non versionnés).
DOSSIER_WEB = RACINE / "web" / "public" / "data"


def lire_brut(nom: str):
    chemin = DOSSIER_BRUT / nom
    # pyogrio ne lève pas FileNotFoundError mais sa propre erreur : on vérifie donc nous-mêmes.
    if not chemin.exists():
        raise FileNotFoundError(chemin)
    return chemin


def couche_departements() -> gpd.GeoDataFrame:
    adm2 = vers_wgs84(gpd.read_file(lire_brut("geoboundaries_SEN_ADM2.geojson")))
    return preparer_departements(adm2, DEPARTEMENTS_PILOTE)


def couche_sante(departements: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    donnees = json.loads(lire_brut("osm_sante_thies.json").read_text(encoding="utf-8"))
    gdf = reparer_geometries(overpass_vers_gdf(donnees))
    gdf = typer_sante(gdf)
    gdf = fusionner_proches(gdf, rayons_m={"hopital": 300})
    gdf = nommer_sans_nom(gdf)
    gdf = attribuer_departement(gdf, departements)
    gdf["source"] = "OpenStreetMap"
    return garder_attributs(gdf, ATTRIBUTS_SANTE)


def couche_education(departements: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    donnees = json.loads(lire_brut("osm_education_thies.json").read_text(encoding="utf-8"))
    gdf = typer_education(reparer_geometries(overpass_vers_gdf(donnees)))
    # Une école peut être dessinée deux fois (bâtiment + point) : fusion à 50 m, même niveau.
    gdf = fusionner_proches(gdf, rayons_m={}, rayon_defaut_m=50)
    gdf = attribuer_departement(gdf, departements)
    gdf["source"] = "OpenStreetMap"
    return garder_attributs(gdf, ["id", "nom", "type", "categorie", "departement", "source"])


def ecrire(gdf: gpd.GeoDataFrame, nom: str) -> None:
    sortie = DOSSIER_TRAITE / f"{nom}.geojson"
    sortie.unlink(missing_ok=True)
    # 6 décimales ≈ 10 cm : inutile d'en garder plus, et le fichier est plus léger.
    gdf.to_file(sortie, driver="GeoJSON", COORDINATE_PRECISION=6)
    DOSSIER_WEB.mkdir(parents=True, exist_ok=True)
    shutil.copy(sortie, DOSSIER_WEB / sortie.name)
    print(f"[{nom}] {len(gdf)} objets → data/processed/{sortie.name} ({sortie.stat().st_size / 1024:.0f} Ko)")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.parse_args(argv)
    DOSSIER_TRAITE.mkdir(parents=True, exist_ok=True)
    try:
        departements = couche_departements()
        sante = couche_sante(departements)
        education = couche_education(departements)
    except FileNotFoundError as erreur:
        print(f"Fichier brut manquant : {erreur}. Lancer d'abord pipeline/download.py.", file=sys.stderr)
        return 1

    ecrire(departements, "departements")
    ecrire(sante, "sante")
    ecrire(education, "education")
    # Rapport (DGK-209) : de quoi vérifier d'un coup d'œil, et comparer avec QGIS.
    for (dep, type_), n in sorted(Counter(zip(sante["departement"], sante["type"], strict=True)).items()):
        print(f"    {dep:<10} {type_:<8} {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
