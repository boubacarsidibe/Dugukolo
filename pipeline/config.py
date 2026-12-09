"""Réglages du pipeline : dossiers, projections et zone pilote."""

from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DOSSIER_BRUT = RACINE / "data" / "raw"
DOSSIER_TRAITE = RACINE / "data" / "processed"
DOSSIER_TUILES = RACINE / "data" / "tiles"

# EPSG:4326 = WGS 84 en degrés (lon/lat) : format d'échange, lu par MapLibre et Turf.
CRS_STOCKAGE = "EPSG:4326"
# EPSG:32628 = UTM zone 28N, en mètres : pour mesurer surfaces et distances au Sénégal.
CRS_METRIQUE = "EPSG:32628"

# Zone pilote (région de Thiès), rectangle [ouest, sud, est, nord] en degrés.
EMPRISE_PILOTE = (-17.8, 13.9, -15.9, 15.7)

# Attributs gardés par couche : moins d'attributs = tuiles plus légères sur mobile.
ATTRIBUTS_SANTE = ["id", "nom", "type", "departement", "commune", "source"]

# Correspondance des valeurs OSM `amenity` / `healthcare` vers les types Dugukolo,
# utilisée quand le nom ne suffit pas à classer la structure (voir clean.classer_sante).
TYPES_SANTE = {
    "hospital": "hopital",
    "clinic": "centre",
    "centre": "centre",
    "health_centre": "centre",
    "doctors": "poste",
    "doctor": "poste",
    "health_post": "poste",
}

# Départements de la région de Thiès : nom geoBoundaries (sans accent, parfois abrégé) → nom officiel.
DEPARTEMENTS_PILOTE = {"Thies": "Thiès", "Mbour": "Mbour", "Tivaoune": "Tivaouane"}
