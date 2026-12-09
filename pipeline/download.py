"""Télécharge les données brutes ouvertes dans data/raw/ (étape 0 du pipeline).

Usage :
    python pipeline/download.py

- Structures de santé : OpenStreetMap, via l'API Overpass (requête limitée à la région de Thiès).
- Limites des départements (ADM2) : geoBoundaries, version simplifiée.

Overpass est un service gratuit et souvent chargé : on essaie plusieurs serveurs (« miroirs »)
l'un après l'autre. Un fichier déjà présent n'est pas re-téléchargé (option --force pour forcer).
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from config import DOSSIER_BRUT

AGENT = "dugukolo-pipeline/0.1 (projet pedagogique, donnees ouvertes)"

MIROIRS_OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]

# Langage Overpass QL : on cherche la zone dont le code ISO 3166-2 est SN-TH (région de Thiès),
# puis tous les objets (nœuds, chemins, relations = « nwr ») étiquetés comme structure de santé.
# `out center tags` renvoie, pour un bâtiment dessiné en polygone, son point central.
REQUETE_SANTE = """
[out:json][timeout:180];
area["ISO3166-2"="SN-TH"]->.region;
(
  nwr["amenity"~"^(hospital|clinic|doctors)$"](area.region);
  nwr["healthcare"~"^(hospital|clinic|centre|health_post|doctor)$"](area.region);
);
out center tags;
"""

# Établissements d'enseignement (module Éducation).
REQUETE_EDUCATION = """
[out:json][timeout:180];
area["ISO3166-2"="SN-TH"]->.region;
nwr["amenity"~"^(school|kindergarten|college|university)$"](area.region);
out center tags;
"""

URL_ADM2 = (
    "https://www.geoboundaries.org/data/snapshots/"
    "1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/"
    "gbOpen/SEN/ADM2/geoBoundaries-SEN-ADM2_simplified.geojson"
)


def telecharger(url: str, data: bytes | None = None, delai: int = 240) -> bytes:
    requete = urllib.request.Request(url, data=data, headers={"User-Agent": AGENT})
    with urllib.request.urlopen(requete, timeout=delai) as reponse:
        return reponse.read()


def overpass(requete: str) -> dict:
    corps = urllib.parse.urlencode({"data": requete}).encode()
    for tentative in range(2):
        for miroir in MIROIRS_OVERPASS:
            try:
                print(f"  Overpass : {miroir} …")
                return json.loads(telecharger(miroir, corps))
            except Exception as erreur:  # serveur saturé, coupure réseau… on passe au suivant
                print(f"    échec ({erreur})")
        time.sleep(20 * (tentative + 1))
    raise RuntimeError("Aucun serveur Overpass n'a répondu. Réessayer plus tard.")


def etape(chemin: Path, forcer: bool, produire) -> None:
    if chemin.exists() and not forcer:
        print(f"[déjà là] {chemin.name}")
        return
    contenu = produire()
    chemin.write_bytes(contenu)
    print(f"[ok] {chemin.name} ({len(contenu) / 1024:.0f} Ko)")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--force", action="store_true", help="re-télécharger même si le fichier existe")
    args = parser.parse_args(argv)
    DOSSIER_BRUT.mkdir(parents=True, exist_ok=True)

    etape(DOSSIER_BRUT / "geoboundaries_SEN_ADM2.geojson", args.force, lambda: telecharger(URL_ADM2))
    etape(
        DOSSIER_BRUT / "osm_sante_thies.json",
        args.force,
        lambda: json.dumps(overpass(REQUETE_SANTE), ensure_ascii=False).encode("utf-8"),
    )
    etape(
        DOSSIER_BRUT / "osm_education_thies.json",
        args.force,
        lambda: json.dumps(overpass(REQUETE_EDUCATION), ensure_ascii=False).encode("utf-8"),
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
