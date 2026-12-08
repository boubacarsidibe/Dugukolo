"""Fonctions de nettoyage, pures et testées (voir tests/test_clean.py).

Règle du projet : les géométries invalides sont réparées ou supprimées ICI, jamais dans le navigateur.
"""

from __future__ import annotations

import geopandas as gpd
from shapely.validation import make_valid

from config import CRS_STOCKAGE, EMPRISE_PILOTE, TYPES_SANTE


def vers_wgs84(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Reprojette en EPSG:4326. Refuse une couche sans projection déclarée (on ne devine pas)."""
    if gdf.crs is None:
        raise ValueError("Couche sans système de coordonnées : impossible de la reprojeter sans risque.")
    return gdf.to_crs(CRS_STOCKAGE)


def reparer_geometries(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Répare les géométries invalides (make_valid) et retire les vides. Ne modifie pas l'entrée."""
    # D'abord écarter les géométries absentes (None) ou vides : make_valid ne sait pas les traiter.
    resultat = gdf[gdf.geometry.notna() & ~gdf.geometry.is_empty].copy()
    invalides = ~resultat.geometry.is_valid
    resultat.loc[invalides, "geometry"] = resultat.loc[invalides, "geometry"].apply(make_valid)
    return resultat.reset_index(drop=True)


def decouper_emprise(gdf: gpd.GeoDataFrame, emprise: tuple[float, float, float, float] = EMPRISE_PILOTE):
    """Garde les objets qui touchent la zone pilote (données déjà en EPSG:4326)."""
    ouest, sud, est, nord = emprise
    return gdf.cx[ouest:est, sud:nord].reset_index(drop=True)


def typer_sante(gdf: gpd.GeoDataFrame, colonne: str = "amenity") -> gpd.GeoDataFrame:
    """Traduit les catégories OSM en types Dugukolo et écarte ce qui n'est pas une structure de santé."""
    resultat = gdf.copy()
    resultat["type"] = resultat[colonne].map(TYPES_SANTE)
    return resultat[resultat["type"].notna()].reset_index(drop=True)


def garder_attributs(gdf: gpd.GeoDataFrame, attributs: list[str]) -> gpd.GeoDataFrame:
    """Ne garde que les colonnes utiles (+ la géométrie). Les colonnes absentes sont ignorées."""
    presentes = [a for a in attributs if a in gdf.columns]
    return gdf[[*presentes, "geometry"]]
