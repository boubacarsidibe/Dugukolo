# Dugukolo V1 : plan de réalisation pas à pas

Nom de travail : **Dugukolo** (bambara : « la terre, le sol, le territoire »). Il peut changer à tout moment : il n'apparaît que dans le titre et l'interface.

## 1. But de la version 1

Construire, seul, sans serveur payant, le premier noyau utilisable de la plateforme décrite dans le cahier des charges WebSIG : une carte web qui affiche des données réelles du Sénégal, permet de les filtrer, de les mesurer, de faire deux analyses simples, de les exporter, et qui accueille un premier module. La V1 sert à apprendre, montrer et convaincre (jury, hackathon, partenaire), pas à servir 100 utilisateurs en temps réel.

Ce qui change par rapport au cahier des charges complet : pas de serveur de tuiles, pas de base de données obligatoire, pas de comptes utilisateurs, pas de temps réel. Tout ce qui demande un serveur arrive en V1.5 et V2 (section 8). Le cahier des charges reste la cible ; la V1 en est la première tranche.

**Critère de réussite en une phrase :** un inconnu ouvre un lien, voit une carte rapide d'une région du Sénégal, active la couche « points de santé », clique sur un point, filtre par type, mesure une distance, obtient le nombre de structures à moins de 5 km d'un village, et télécharge le résultat.

## 2. Périmètre : 10 fonctions, pas une de plus

| N° | Fonction | Lien avec le cahier des charges | Priorité |
|---|---|---|---|
| F1 | Carte plein écran avec fond de carte hors-ligne-capable (PMTiles), zoom, déplacement, boussole | Section 7 (carte) | Indispensable |
| F2 | Affichage de couches vecteur (points, lignes, polygones) depuis des tuiles PMTiles | Section 7 (vecteur) | Indispensable |
| F3 | Panneau de couches : activer/désactiver, ordre, transparence, légende | Carte | Indispensable |
| F4 | Fiche d'information au clic sur un objet | Carte | Indispensable |
| F5 | Filtres par attribut (type, nom, région) et recherche par nom | Carte | Indispensable |
| F6 | Outils de mesure : distance, surface | Analyses | Important |
| F7 | Analyse 1 : zone tampon (buffer) autour d'un point ou d'un objet | Analyses | Important |
| F8 | Analyse 2 : compter les objets d'une couche dans un polygone dessiné ou une commune | Analyses | Important |
| F9 | Export du résultat en GeoJSON et CSV | Import/export | Important |
| F10 | Premier module démo : un manifeste décrit une couche et ses réglages, le noyau la charge sans modification du code central | Section 9 (modules) | Important |

**Hors périmètre V1 :** connexion et droits, import par l'utilisateur dans l'interface, capteurs et MQTT, rasters satellites, alertes, tableau de bord temps réel, version mobile dédiée.

## 3. Architecture de la V1 (sans serveur)

Le principe : les données sont préparées une fois sur l'ordinateur, puis servies comme de simples fichiers. Il n'y a donc rien à faire tourner, donc rien à payer.

| Étage | Choix | Rôle | Coût |
|---|---|---|---|
| Préparation des données | Python (GeoPandas), GDAL/ogr2ogr, tippecanoe | Nettoyer, reprojeter, fabriquer les tuiles | 0 |
| Format de tuiles | PMTiles : un seul fichier contenant toutes les tuiles, lisible par morceaux via HTTP | Remplace Martin et le serveur de tuiles | 0 |
| Stockage des fichiers | Cloudflare R2, ou GitHub Releases pour les petits fichiers, ou dossier statique de l'hébergeur | Héberger les PMTiles | 0 (quota gratuit) |
| Application | TypeScript + Vite + MapLibre GL JS | Carte et interface | 0 |
| Calculs | Turf.js (buffer, mesure, comptage) ; DuckDB-Wasm en option pour de gros volumes | Analyses faites dans le navigateur | 0 |
| Hébergement du site | Cloudflare Pages, GitHub Pages ou Netlify | Servir les fichiers statiques | 0 |

**Termes expliqués.** Un PMTiles est une archive de tuiles ; le navigateur demande seulement les octets utiles grâce aux requêtes « Range » de HTTP, donc aucun serveur de tuiles n'est nécessaire. Une tuile vectorielle est un petit carré de carte qui contient des formes et non une image ; le navigateur les dessine, ce qui permet de restyler la carte sans recharger de données. tippecanoe est l'outil qui transforme un GeoJSON en tuiles vectorielles en simplifiant selon le zoom. Turf.js exécute les calculs géographiques dans le navigateur, sans base de données.

## 4. Données réelles à utiliser

Sources ouvertes, ce qui règle d'emblée une partie du risque R1 du cahier des charges. Vérifier la licence de chaque source avant de publier : la plupart demandent au minimum de citer l'auteur.

| Besoin | Source ouverte à examiner | Remarque |
|---|---|---|
| Limites administratives (régions, départements, communes) | geoBoundaries, GADM, HDX (Humanitarian Data Exchange) | Vérifier le niveau de détail et la date |
| Routes, bâtiments, écoles, points d'eau, commerces | OpenStreetMap (extrait Sénégal sur Geofabrik) | Qualité inégale selon les régions : à contrôler |
| Structures de santé | HDX, OpenStreetMap, listes du ministère si obtenues | Croiser deux sources pour repérer les trous |
| Fond de carte | Extrait Protomaps (PMTiles) du Sénégal | Un seul fichier à héberger |
| Population | WorldPop, ANSD (si disponible) | Utile pour des indicateurs par commune |

**Règle de la semaine 1 :** avant d'écrire du code, ouvrir chaque jeu dans QGIS, regarder combien d'objets il contient, la date, les champs, les trous. Tout noter dans le tableau de qualité des données ([data/qualite.md](../data/qualite.md)).

## 5. Plan de réalisation sur 10 semaines (travail à temps partiel)

Chaque semaine a un livrable que l'on peut montrer. Si une semaine déborde, on décale, on n'ajoute pas de fonction.

| Semaine | Objectif | Tâches | Livrable vérifiable |
|---|---|---|---|
| 1 | Comprendre les données | Installer QGIS, Python, GDAL. Télécharger 3 sources. Explorer, mesurer la qualité. Choisir la zone pilote (par exemple la région de Thiès). | Tableau de qualité des données + projet QGIS |
| 2 | Pipeline de données | Script Python qui nettoie, reprojette en EPSG:4326, supprime les géométries invalides, fabrique les GeoJSON. | Script reproductible `make_data` qui régénère tout en une commande |
| 3 | Tuiles | Générer les PMTiles avec tippecanoe. Tester avec le visualiseur en ligne de PMTiles. | Fichier `couches.pmtiles` qui s'ouvre sans erreur |
| 4 | Carte de base (F1, F2) | Projet Vite + TypeScript. Afficher le fond de carte et une couche vecteur. | Carte qui s'affiche en local |
| 5 | Interface (F3, F4) | Panneau de couches, légende, fiche au clic. | Parcours « activer une couche et cliquer » fonctionnel |
| 6 | Filtres et recherche (F5) | Filtres par attribut sur les tuiles, recherche par nom avec liste de résultats. | Filtrage fluide sur la région pilote |
| 7 | Mesure et analyses (F6, F7, F8) | Dessin, distance, surface, buffer, comptage dans un polygone. | 3 cas d'usage chiffrés vérifiés contre QGIS |
| 8 | Export et module (F9, F10) | Export GeoJSON/CSV. Manifeste du module « santé » : nom, couche, style, filtres. | Module activable depuis un fichier de configuration |
| 9 | Qualité et mise en ligne | Tests, accessibilité de base, optimisation de la taille des tuiles, déploiement sur l'hébergement statique. | Lien public fonctionnel |
| 10 | Démonstration | Vidéo de 3 minutes, page de présentation, retour de 5 utilisateurs réels. | Vidéo + notes d'observation |

## 6. Structure du dépôt

```
dugukolo/
  README.md            # but, installation, démo
  data/
    raw/               # données brutes (non versionnées, trop lourdes)
    sources.md         # source, licence, date de chaque jeu
  pipeline/
    make_data.py       # nettoyage et conversion
    make_tiles.sh      # appelle tippecanoe
  web/
    index.html
    src/
      main.ts          # carte
      layers.ts        # panneau et chargement des couches
      analysis.ts      # buffer, comptage, mesure
      modules/
        sante/
          manifest.json  # décrit le module
    package.json
  docs/
    cahier-des-charges.pdf
```

Exemple de manifeste de module (la forme finale sera décidée en V1.5) :

```json
{
  "id": "sante",
  "nom": "Structures de santé",
  "version": "0.1.0",
  "couches": [
    {
      "id": "structures",
      "source": "pmtiles://sante.pmtiles",
      "type": "point",
      "filtres": ["type", "commune"]
    }
  ]
}
```

## 7. Compétences à acquérir, dans l'ordre

| Étape | Ce qu'il faut comprendre | Où pratiquer |
|---|---|---|
| 1 | Coordonnées, projections (4326, 3857, 32628), vecteur contre raster | QGIS : ouvrir une couche et changer sa projection |
| 2 | GeoJSON : structure d'un objet (géométrie + propriétés) | Écrire un fichier à la main puis l'ouvrir dans QGIS |
| 3 | GeoPandas : lire, filtrer, reprojeter, enregistrer | Nettoyer un jeu OpenStreetMap |
| 4 | Tuiles : niveaux de zoom, simplification, pourquoi un fichier unique suffit | Générer et inspecter un PMTiles |
| 5 | TypeScript de base, modules, build avec Vite | Petit projet sans carte |
| 6 | MapLibre : sources, couches, styles, événements | Documentation officielle et exemples |
| 7 | Turf.js : buffer, aire, point dans polygone | Reproduire un calcul de QGIS et comparer |
| 8 | Déploiement statique et cache | Publier une page vide puis la carte |

## 8. Après la V1 : quand ajouter un serveur

| Version | Ce qu'on ajoute | Déclencheur |
|---|---|---|
| V1.5 | API FastAPI + PostGIS (Supabase ou Neon en offre gratuite, ou PC local) pour les données qui changent ; import de fichiers côté serveur | Des données à mettre à jour plus d'une fois par semaine |
| V2 | Comptes et droits, couches privées, MQTT et capteurs, séries temporelles | Un partenaire qui apporte des données non publiques ou des capteurs |
| V3 | Rasters (satellite, NDVI, pluie) avec TiTiler, alertes, modules inondations et agriculture | Test de faisabilité des données réussi (section 15 du cahier des charges) |
| Production | Serveur dédié, sauvegardes, supervision, sécurité renforcée (sections 11 et 12) | Utilisateurs réguliers ou obligations contractuelles |

Avant V1.5, un seul principe de sécurité suffit : **aucune donnée privée ni personnelle**. Une V1 publique ne contient que des données déjà ouvertes.

## 9. Risques de la V1

| Risque | Parade |
|---|---|
| Données OpenStreetMap incomplètes dans la zone pilote | Choisir la zone après la semaine 1, croiser deux sources, assumer et afficher le taux de complétude |
| Fichier PMTiles trop lourd pour le quota gratuit | Limiter les attributs, simplifier les géométries, découper par région |
| Performance sur un téléphone d'entrée de gamme | Tester sur un vrai téléphone dès la semaine 5, pas à la fin |
| Dispersion : vouloir ajouter pollution, circulation, satellites trop tôt | Les garder dans la feuille de route ; le module démo prouve que l'architecture les accueillera |
| Coupures d'électricité ou de connexion pendant le travail | Dépôt Git avec sauvegarde en ligne chaque soir ; travail possible sans réseau grâce aux données locales |

## 10. Définition de « terminé »

- Les 10 fonctions F1 à F10 marchent sur la région pilote.
- Les trois calculs de test donnent les mêmes résultats que QGIS.
- Le site s'ouvre en moins de 3 secondes sur une connexion moyenne et reste fluide sur un téléphone.
- Chaque jeu de données a sa source et sa licence dans `data/sources.md`.
- Une vidéo de démonstration et un README permettent à quelqu'un d'autre de relancer le projet.
- 5 personnes ont testé et leurs retours sont notés.

*Sources de données et conditions : à vérifier à jour avant utilisation. Ce plan est une trajectoire de travail, pas un engagement de délai.*
