# Tableau de qualité des données

Rempli d'après le pipeline (`python pipeline/make_data.py` affiche les comptes). **À recouper dans QGIS** (ouvrir `data/raw/` et `data/processed/`) : signaler ici tout écart.

| Jeu | Objets bruts | Objets après nettoyage (zone pilote) | Géométrie | Projection d'origine | Date | Champs utiles | Géométries invalides | Problèmes constatés | Note /5 |
|---|---|---|---|---|---|---|---|---|---|
| Départements (geoBoundaries ADM2) | 45 (pays) | 3 (Thiès, Mbour, Tivaouane) | Polygone | EPSG:4326 | 2019 | `shapeName` | 0 | Noms sans accents ; limites simplifiées (moins précises au zoom fort) | 4 |
| Santé (OSM, Overpass) | 83 | 73 | Point (nœuds) et centre des bâtiments | EPSG:4326 | 2026-12-09 | `name`, `amenity`, `healthcare` | — | Services d'hôpitaux cartographiés à part (fusionnés à 300 m) ; noms absents ou approximatifs (« 4 », « Clinic », « Posté Santé ») ; étiquettes OSM peu fiables pour le niveau (classement d'après le nom) | 2,5 |

## Répartition après nettoyage (2026-12-09)

| Département | Hôpitaux | Centres | Postes et cases | Privé |
|---|---|---|---|---|
| Thiès | 8 | 3 | 9 | 3 |
| Mbour | 2 | 6 | 14 | 3 |
| Tivaouane | 3 | 4 | 14 | 4 |

## Choix de la zone pilote

- **Zone retenue :** région de Thiès (départements de Thiès, Mbour et Tivaouane).
- **Raisons :** option par défaut du plan ; région proche de Dakar, avec villes, côte et zones rurales ; trois départements, donc un volume de données léger pour un téléphone.
- **Complétude estimée des structures de santé :** probablement faible : OSM recense 37 postes et cases de santé pour trois départements, ce qui paraît bas pour une région de cette taille (chiffre officiel à trouver). Les chiffres de la carte montrent **ce qui est cartographié dans OSM**, pas la réalité du terrain : c'est indiqué dans l'interface (« Source : OpenStreetMap »). Croiser avec la liste officielle (HDX) est la prochaine étape (DGK-108).
