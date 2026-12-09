import geopandas as gpd
import pytest
from shapely.geometry import Point, box

from clean import (
    attribuer_departement,
    classer_education,
    classer_sante,
    fusionner_proches,
    nommer_sans_nom,
    overpass_vers_gdf,
    preparer_departements,
    typer_education,
    typer_sante,
)


@pytest.mark.parametrize(
    ("nom", "amenity", "attendu"),
    [
        ("Hôpital régional de Thiès", "hospital", "hopital"),
        ("Centre Hospitalier National de Tivaouane", None, "hopital"),
        ("Centre de santé de Grand Mbour", "clinic", "centre"),
        ("Posté Santé de Mboulème", "clinic", "poste"),  # faute de frappe réelle dans OSM
        ("Case de Santé Keur Lamane", None, "poste"),
        ("Clinique La Conception", "hospital", "prive"),
        (None, "doctors", "poste"),  # sans nom : on se fie à l'étiquette OSM
        ("Pharmacie du Rail", "pharmacy", None),
    ],
)
def test_classer_sante(nom, amenity, attendu):
    assert classer_sante(nom, amenity, None) == attendu


def test_overpass_vers_gdf_lit_noeuds_et_batiments():
    donnees = {
        "elements": [
            {
                "type": "node",
                "id": 1,
                "lat": 14.79,
                "lon": -16.93,
                "tags": {"name": "A", "amenity": "clinic"},
            },
            {"type": "way", "id": 2, "center": {"lat": 14.4, "lon": -16.97}, "tags": {"amenity": "hospital"}},
            {"type": "relation", "id": 3, "tags": {}},  # sans position : ignoré
        ]
    }
    gdf = overpass_vers_gdf(donnees)
    assert list(gdf["id"]) == ["node/1", "way/2"]
    assert gdf.crs.to_epsg() == 4326
    assert gdf.geometry.iloc[1].x == pytest.approx(-16.97)


def test_fusionner_proches_garde_le_point_le_mieux_nomme():
    # Deux points « hôpital » à ~110 m (un service de l'hôpital) et un troisième à 5 km.
    gdf = gpd.GeoDataFrame(
        {"nom": ["Radiology", "Hôpital régional de Thiès", "Hôpital Barthimée"], "type": ["hopital"] * 3},
        geometry=[Point(-16.926, 14.789), Point(-16.926, 14.790), Point(-16.88, 14.79)],
        crs="EPSG:4326",
    )
    resultat = fusionner_proches(gdf, rayons_m={"hopital": 300})
    assert list(resultat["nom"]) == ["Hôpital régional de Thiès", "Hôpital Barthimée"]


def test_typer_puis_nommer_sans_nom():
    gdf = gpd.GeoDataFrame(
        {"nom": [None, "Pharmacie"], "amenity": ["doctors", "pharmacy"], "healthcare": [None, None]},
        geometry=[Point(0, 0), Point(1, 1)],
        crs="EPSG:4326",
    )
    resultat = nommer_sans_nom(typer_sante(gdf))
    assert list(resultat["nom"]) == ["Poste de santé (sans nom)"]


def test_departements_et_jointure_spatiale():
    adm2 = gpd.GeoDataFrame(
        {"shapeName": ["Thies", "Dakar"]},
        geometry=[box(-17, 14, -16, 15), box(-17.6, 14.6, -17.1, 14.9)],
        crs="EPSG:4326",
    )
    deps = preparer_departements(adm2, {"Thies": "Thiès"})
    assert list(deps["nom"]) == ["Thiès"]
    points = gpd.GeoDataFrame(
        {"nom": ["dedans", "dehors"]}, geometry=[Point(-16.5, 14.5), Point(-15, 13)], crs="EPSG:4326"
    )
    resultat = attribuer_departement(points, deps)
    assert list(resultat["departement"]) == ["Thiès"]


@pytest.mark.parametrize(
    ("nom", "amenity", "attendu"),
    [
        ("Lycée Malick Sy de Thiès", "school", "secondaire"),
        ("CEM de Pout", "school", "secondaire"),
        ("Université Iba Der Thiam de Thiès", "university", "superieur"),
        ("Institut islamique Keur Khalifa", "school", "coranique"),
        ("École élémentaire Ndianda", "school", "elementaire"),
        (None, "kindergarten", "prescolaire"),
        (None, "school", "elementaire"),
        ("Boutique", "shop", None),
    ],
)
def test_classer_education(nom, amenity, attendu):
    assert classer_education(nom, amenity) == attendu


def test_typer_education_donne_un_libelle_et_un_nom():
    gdf = gpd.GeoDataFrame(
        {"nom": [None, "Lycée X"], "amenity": ["school", "school"]},
        geometry=[Point(0, 0), Point(1, 1)],
        crs="EPSG:4326",
    )
    resultat = typer_education(gdf)
    assert list(resultat["categorie"]) == ["École élémentaire", "Collège ou lycée"]
    assert resultat["nom"].iloc[0] == "École élémentaire (sans nom)"
