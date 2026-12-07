# CLAUDE.md : Dugukolo

Guide pour Claude Code dans ce dépôt. Le plan de référence est [docs/plan-v1.md](docs/plan-v1.md) : le lire avant toute décision de périmètre.

## Le projet

Dugukolo est une carte web (WebSIG) **sans serveur** de données ouvertes du Sénégal. La V1 est construite par une seule personne, à temps partiel, sur 10 semaines, pour apprendre, montrer et convaincre (jury, hackathon, partenaire). Le cahier des charges WebSIG complet reste la cible ; la V1 en est la première tranche.

## Règles de travail

- **Langue :** échanger en français. Le code, les identifiants et les messages de commit techniques peuvent être en anglais. L'interface, la documentation et les noms de champs métier (`nom`, `commune`, `type`…) sont en français.
- **Périmètre figé :** seulement F1 à F10 (voir le plan, section 2). Ne pas ajouter de fonction. Une idée hors périmètre va dans la feuille de route (section 8), pas dans le code.
- **Pas de serveur en V1 :** pas de backend, pas de base de données, pas de comptes, pas de temps réel. Tout est fichier statique et calcul dans le navigateur.
- **Pédagogie :** l'auteur apprend le SIG en même temps. Expliquer brièvement les notions SIG nouvelles (projection, tuile, buffer…) au moment où elles servent.
- **Vérification :** les calculs (distance, surface, buffer, comptage) doivent être comparés à QGIS. Signaler toute différence.
- **Données :** uniquement des données ouvertes. Chaque jeu ajouté doit avoir sa ligne dans `data/sources.md` (source, licence, date, URL). Jamais de donnée personnelle ou privée.
- **Mobile :** penser au téléphone d'entrée de gamme et à une connexion lente (tuiles légères, peu d'attributs, bundle réduit).

## Stack

| Étage | Outils |
|---|---|
| Pipeline de données | Python 3.11+, GeoPandas, GDAL/ogr2ogr, tippecanoe |
| Tuiles | PMTiles (un fichier, lu par requêtes HTTP Range) |
| Web | TypeScript, Vite, MapLibre GL JS, `pmtiles` (protocole), Turf.js |
| Option gros volumes | DuckDB-Wasm |
| Hébergement | Cloudflare Pages / GitHub Pages / Netlify ; PMTiles sur Cloudflare R2 ou GitHub Releases |

## Conventions SIG

- Données stockées et échangées en **EPSG:4326** (WGS 84, lon/lat). La carte s'affiche en EPSG:3857.
- Pour mesurer en mètres côté pipeline, utiliser **EPSG:32628** (UTM zone 28N, Sénégal). Côté navigateur, Turf.js calcule en géodésique.
- Supprimer ou réparer les géométries invalides dans le pipeline, jamais dans le navigateur.
- Zone pilote : à choisir en fin de semaine 1 (Thiès est l'option par défaut).

## Structure

```
data/raw/        données brutes, NON versionnées
data/sources.md  registre des sources et licences
data/qualite.md  tableau de qualité des données (semaine 1)
pipeline/        make_data.py, make_tiles.sh
web/             application Vite
web/src/modules/<id>/manifest.json   modules chargés sans toucher au noyau (F10)
docs/            plan V1, cahier des charges
```

Les fichiers lourds (`*.pmtiles`, `*.gpkg`, `*.shp`, `*.osm.pbf`, GeoJSON générés) ne sont pas versionnés. Ils se régénèrent avec le pipeline et sont publiés sur R2 ou GitHub Releases.

## Commandes

À compléter au fur et à mesure (semaines 2 à 4) :

- `python pipeline/make_data.py` : régénère tous les GeoJSON nettoyés.
- `bash pipeline/make_tiles.sh` : fabrique les `.pmtiles`.
- `cd web && npm run dev` : serveur de développement.
- `cd web && npm run build` : build statique.

## Git

- Branche principale : `main`. Sauvegarde (push) chaque soir.
- Commits petits et ciblés, un livrable de semaine = au moins un commit identifiable.
