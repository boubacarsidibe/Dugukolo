"""Fonctions de nettoyage, pures et testées (voir tests/test_clean.py).

Règle du projet : les géométries invalides sont réparées ou supprimées ICI, jamais dans le navigateur.
"""

from __future__ import annotations

import re
import unicodedata

import geopandas as gpd
from shapely.geometry import Point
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


def overpass_vers_gdf(donnees: dict) -> gpd.GeoDataFrame:
    """Convertit la réponse JSON d'Overpass en GeoDataFrame de points (EPSG:4326).

    Overpass renvoie des « éléments » : un nœud a `lat`/`lon` ; un chemin ou une relation
    (un bâtiment dessiné) a un `center` grâce à `out center`. On garde l'identifiant OSM
    (ex. « node/123 ») pour pouvoir retrouver l'objet sur openstreetmap.org.
    """
    lignes = []
    for el in donnees.get("elements", []):
        position = el if "lat" in el else el.get("center")
        if not position:
            continue
        tags = el.get("tags", {})
        lignes.append(
            {
                "id": f"{el['type']}/{el['id']}",
                "nom": tags.get("name:fr") or tags.get("name"),
                "amenity": tags.get("amenity"),
                "healthcare": tags.get("healthcare"),
                "geometry": Point(position["lon"], position["lat"]),
            }
        )
    colonnes = ["id", "nom", "amenity", "healthcare", "geometry"]
    return gpd.GeoDataFrame(lignes, columns=colonnes, geometry="geometry", crs=CRS_STOCKAGE)


def _sans_accents(texte: str) -> str:
    decompose = unicodedata.normalize("NFD", texte)
    return "".join(c for c in decompose if unicodedata.category(c) != "Mn").lower()


def classer_sante(nom: str | None, amenity: str | None, healthcare: str | None) -> str | None:
    """Type Dugukolo d'une structure : d'abord d'après son nom, sinon d'après ses étiquettes OSM.

    Au Sénégal, le nom dit le niveau de la pyramide sanitaire (« Poste de santé de… »,
    « Centre de santé… », « Hôpital… ») plus sûrement que les étiquettes OSM, souvent approximatives.
    """
    if isinstance(nom, str) and nom.strip():  # pandas met NaN (un float) pour « absent »
        n = _sans_accents(nom)
        if re.search(r"\b(clinique|cabinet|polyclinique)\b", n):
            return "prive"
        if re.search(r"\b(hopital|hospital|chr|chu|eps|chn)\b|\bcentre hospitalier\b", n):
            return "hopital"
        if re.search(r"\bcentre de sante\b|\bcs\b|\bdistrict sanitaire\b", n):
            return "centre"
        if re.search(r"\b(poste|case)( de)? sante\b|\bps\b|\b(dispensaire|maternite|infirmerie)\b", n):
            return "poste"
    return TYPES_SANTE.get(healthcare or "") or TYPES_SANTE.get(amenity or "")


def _qualite_nom(nom: str | None, type_: str) -> int:
    """Score pour choisir quel point garder dans un groupe de doublons : un nom qui dit le type
    (« Hôpital régional… ») vaut mieux qu'un nom quelconque (« Radiology »), qui vaut mieux que rien."""
    if not isinstance(nom, str) or not nom.strip():
        return 0
    return 2 if classer_sante(nom, None, None) == type_ else 1


def fusionner_proches(
    gdf: gpd.GeoDataFrame, rayons_m: dict[str, float], rayon_defaut_m: float = 50
) -> gpd.GeoDataFrame:
    """Supprime les doublons : deux points du même type plus proches que le rayon n'en font qu'un.

    Typique d'OSM : chaque service d'un hôpital (radiologie, maternité…) est un point « hôpital ».
    Les distances se calculent en mètres, donc en EPSG:32628 (UTM 28N) : en degrés (EPSG:4326),
    « 250 » ne voudrait rien dire, et un degré de longitude n'a pas la même longueur partout.
    """
    metrique = gdf.to_crs("EPSG:32628")
    scores = [_qualite_nom(n, t) for n, t in zip(gdf["nom"], gdf["type"], strict=True)]
    ordre = sorted(range(len(gdf)), key=lambda i: -scores[i])
    gardes: list[int] = []
    for i in ordre:
        type_ = gdf["type"].iloc[i]
        rayon = rayons_m.get(type_, rayon_defaut_m)
        point = metrique.geometry.iloc[i]
        if all(
            gdf["type"].iloc[j] != type_ or point.distance(metrique.geometry.iloc[j]) > rayon for j in gardes
        ):
            gardes.append(i)
    return gdf.iloc[sorted(gardes)].reset_index(drop=True)


LIBELLES_EDUCATION = {
    "prescolaire": "Préscolaire",
    "elementaire": "École élémentaire",
    "secondaire": "Collège ou lycée",
    "superieur": "Enseignement supérieur",
    "coranique": "École coranique (daara)",
}


def classer_education(nom: str | None, amenity: str | None) -> str | None:
    """Niveau d'un établissement : d'après le nom d'abord (« Lycée… », « CEM… »), sinon l'étiquette OSM."""
    if isinstance(nom, str) and nom.strip():
        n = _sans_accents(nom)
        if re.search(r"\b(universite|institut superieur|isep|ecole superieure|ufr)\b", n):
            return "superieur"
        if re.search(r"\b(lycee|college|cem|cem\w*|bac)\b", n):
            return "secondaire"
        if re.search(r"\b(daara|coranique|franco-arabe|islamique)\b", n):
            return "coranique"
        if re.search(r"\b(maternelle|case des tout-petits|jardin d'enfants|prescolaire)\b", n):
            return "prescolaire"
        if re.search(r"\b(ecole|ee|elementaire|primaire)\b", n):
            return "elementaire"
    return {
        "kindergarten": "prescolaire",
        "school": "elementaire",
        "college": "superieur",
        "university": "superieur",
    }.get(amenity or "")


def typer_education(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Ajoute `type` (code) et `categorie` (libellé lisible) ; écarte les objets non classés."""
    resultat = gdf.copy()
    resultat["type"] = [
        classer_education(n, a) for n, a in zip(resultat["nom"], resultat["amenity"], strict=True)
    ]
    resultat = resultat[resultat["type"].notna()].copy()
    resultat["categorie"] = resultat["type"].map(LIBELLES_EDUCATION)
    vides = resultat["nom"].isna() | (resultat["nom"].astype(str).str.strip() == "")
    resultat.loc[vides, "nom"] = resultat.loc[vides, "categorie"] + " (sans nom)"
    return resultat.reset_index(drop=True)


def typer_sante(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Ajoute la colonne `type` et écarte ce qui n'est pas une structure de santé reconnue."""
    resultat = gdf.copy()
    resultat["type"] = [
        classer_sante(n, a, h)
        for n, a, h in zip(resultat["nom"], resultat["amenity"], resultat["healthcare"], strict=True)
    ]
    return resultat[resultat["type"].notna()].reset_index(drop=True)


def nommer_sans_nom(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Les objets OSM sans nom reçoivent un libellé explicite plutôt qu'une case vide."""
    libelles = {
        "hopital": "Hôpital (sans nom)",
        "centre": "Centre de santé (sans nom)",
        "poste": "Poste de santé (sans nom)",
        "prive": "Clinique ou cabinet (sans nom)",
    }
    resultat = gdf.copy()
    vides = resultat["nom"].isna() | (resultat["nom"].astype(str).str.strip() == "")
    resultat.loc[vides, "nom"] = resultat.loc[vides, "type"].map(libelles)
    return resultat


def preparer_departements(adm2: gpd.GeoDataFrame, noms: dict[str, str]) -> gpd.GeoDataFrame:
    """Garde les départements de la zone pilote et leur donne leur nom officiel (colonne `nom`)."""
    garde = adm2[adm2["shapeName"].isin(noms)].copy()
    garde["nom"] = garde["shapeName"].map(noms)
    return reparer_geometries(garde[["nom", "geometry"]])


def attribuer_departement(points: gpd.GeoDataFrame, departements: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Jointure spatiale : chaque point reçoit le nom du département qui le contient.

    Les points hors de tous les départements (hors région) sont écartés : c'est aussi le
    « découpage » sur la zone pilote, plus précis qu'un simple rectangle.
    """
    jointure = gpd.sjoin(points, departements.rename(columns={"nom": "departement"}), predicate="within")
    return jointure.drop(columns="index_right").reset_index(drop=True)


def garder_attributs(gdf: gpd.GeoDataFrame, attributs: list[str]) -> gpd.GeoDataFrame:
    """Ne garde que les colonnes utiles (+ la géométrie). Les colonnes absentes sont ignorées."""
    presentes = [a for a in attributs if a in gdf.columns]
    return gdf[[*presentes, "geometry"]]
