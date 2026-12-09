# Vérification des calculs (DGK-706)

Règle du projet : chaque calcul de Dugukolo est comparé à QGIS. Ce fichier donne les valeurs **calculées par Dugukolo** ; la colonne QGIS est à remplir en refaisant la mesure dans QGIS.

## Pourquoi il y aura de petits écarts

| Outil | Modèle de la Terre | Remarque |
|---|---|---|
| Turf.js (navigateur) | Sphère de 6 371 km | Rapide et léger, mais ignore l'aplatissement de la Terre |
| Pipeline (GeoPandas, EPSG:32628) | Plan projeté UTM 28N | Exact au centre de la zone UTM, légère déformation ailleurs |
| QGIS (outil « Mesurer », ellipsoïde WGS 84) | Ellipsoïde | La référence |

Un écart **inférieur à 0,5 %** est attendu et acceptable pour l'usage de Dugukolo. Au-delà, il faut chercher une erreur.

## Cas tests

| # | Cas | Dugukolo (Turf, sphère) | Pipeline (UTM 32628) | QGIS (ellipsoïde) | Écart | Statut |
|---|---|---|---|---|---|---|
| 1 | Distance Thiès (-16.9259, 14.7886) → Mbour (-16.9667, 14.4167) | 41,6 km | — | à mesurer | | ⬜ |
| 2a | Surface du département de Thiès | 1 612,1 km² | 1 606,7 km² | à mesurer | Turf/UTM : 0,34 % | ⬜ |
| 2b | Surface du département de Mbour | 1 904,4 km² | 1 897,8 km² | à mesurer | Turf/UTM : 0,35 % | ⬜ |
| 2c | Surface du département de Tivaouane | 3 097,9 km² | 3 086,8 km² | à mesurer | Turf/UTM : 0,36 % | ⬜ |
| 3 | Structures à moins de 5 km du centre de Thiès (-16.9259, 14.7886) | 20 (7 hôpitaux, 2 centres, 8 postes, 3 privés) | — | à compter | | ⬜ |

Les surfaces portent sur les limites **simplifiées** de geoBoundaries : elles sont un peu différentes des surfaces officielles, et c'est voulu (fichier léger).

## Comment refaire les mesures dans QGIS

1. **Distance (cas 1) :** menu Vue → Barre d'outils « Attributs » → outil *Mesurer une ligne*. Dans ses paramètres, choisir l'ellipsoïde WGS 84. Cliquer les deux points (saisir les coordonnées avec le plugin *Lat Lon Tools* ou zoomer sur les villes).
2. **Surface (cas 2) :** ouvrir `data/processed/departements.geojson`, ouvrir la calculatrice de champs, expression `$area / 1000000` (QGIS calcule `$area` sur l'ellipsoïde défini dans Propriétés du projet → Général).
3. **Zone tampon (cas 3) :** reprojeter un point du centre de Thiès en EPSG:32628, *Vecteur → Géotraitement → Tampon* de 5 000 m, puis *Vecteur → Analyse → Compter les points dans les polygones* avec `data/processed/sante.geojson`.

Noter les écarts dans le tableau et les signaler s'ils dépassent 0,5 %.
