import geopandas as gpd
import pytest
from shapely.geometry import Point, Polygon

from clean import decouper_emprise, garder_attributs, reparer_geometries, typer_sante, vers_wgs84


def test_vers_wgs84_reprojette_depuis_utm():
    # Un point UTM 28N près de Thiès doit retomber vers lon -16.9, lat 14.8
    gdf = gpd.GeoDataFrame(geometry=[Point(291000, 1636000)], crs="EPSG:32628")
    point = vers_wgs84(gdf).geometry.iloc[0]
    assert point.x == pytest.approx(-16.95, abs=0.1)
    assert point.y == pytest.approx(14.79, abs=0.1)


def test_vers_wgs84_refuse_sans_crs():
    with pytest.raises(ValueError):
        vers_wgs84(gpd.GeoDataFrame(geometry=[Point(0, 0)]))


def test_reparer_geometries_corrige_le_noeud_papillon():
    # Polygone « nœud papillon » : ses côtés se croisent, il est invalide.
    papillon = Polygon([(0, 0), (1, 1), (1, 0), (0, 1)])
    gdf = gpd.GeoDataFrame(geometry=[papillon, None], crs="EPSG:4326")
    resultat = reparer_geometries(gdf)
    assert len(resultat) == 1
    assert resultat.geometry.is_valid.all()


def test_decouper_emprise_garde_la_zone_pilote():
    gdf = gpd.GeoDataFrame(geometry=[Point(-16.9, 14.8), Point(-12.0, 13.0)], crs="EPSG:4326")
    assert len(decouper_emprise(gdf)) == 1


def test_typer_sante_et_garder_attributs():
    gdf = gpd.GeoDataFrame(
        {
            "amenity": ["hospital", "school", "clinic"],
            "healthcare": [None, None, None],
            "nom": ["A", "B", "C"],
            "inutile": [1, 2, 3],
        },
        geometry=[Point(0, 0)] * 3,
        crs="EPSG:4326",
    )
    resultat = garder_attributs(typer_sante(gdf), ["nom", "type"])
    assert list(resultat["type"]) == ["hopital", "centre"]
    assert list(resultat.columns) == ["nom", "type", "geometry"]
