# Script de démonstration (DGK-1001) — 3 minutes

Ce script suit le **critère de réussite** du plan : un inconnu ouvre un lien, voit une carte rapide, active la couche santé, clique sur un point, filtre, mesure une distance, compte les structures à moins de 5 km et télécharge le résultat.

## Avant la démo (5 minutes)

1. `cd web` puis `npm run dev`, et ouvrir http://localhost:5173. Il faut Internet pour le fond de carte (OpenFreeMap).
2. Recharger une fois pour mettre le fond en cache.
3. Fermer les autres onglets ; zoom du navigateur à 100 %.
4. Pour la partie téléphone : outils de développement → mode appareil (F12, puis Ctrl+Maj+M), modèle 375 × 812.

## Déroulé

| Temps | Action | Ce qu'on dit |
|---|---|---|
| 0:00 | Page ouverte, la carte se cale sur la région | « Dugukolo : une carte des données ouvertes du Sénégal. Pas de serveur, pas de compte : tout tourne dans le navigateur. Ici, la région de Thiès. » |
| 0:15 | Montrer les 3 départements et les 73 points | « Les limites viennent de geoBoundaries, les 73 structures de santé d'OpenStreetMap, téléchargées et nettoyées par notre pipeline Python. » |
| 0:30 | Panneau Couches : cocher « Écoles » | « Chaque thématique est un module : l'éducation ajoute 480 écoles réelles, juste avec un fichier manifest.json. » Décocher ensuite. |
| 0:50 | Cliquer sur un hôpital | « La fiche : type, département, coordonnées, source. » |
| 1:05 | Filtres : Postes puis Tivaouane | « 14 postes de santé dans le département de Tivaouane. La liste et les chiffres suivent. » Revenir sur Tous. |
| 1:25 | Recherche : taper « saint jean » puis Entrée | « Recherche par nom, insensible aux accents. » |
| 1:40 | Outil Distance : cliquer Thiès puis Mbour | « Environ 41,6 km. Turf.js calcule sur une sphère ; nous avons recoupé avec QGIS (voir verification.md). » |
| 2:00 | Outil Zone tampon, 5 km, clic au centre de Thiès | « 20 structures à moins de 5 km : 7 hôpitaux, 2 centres, 8 postes, 3 privés. » |
| 2:20 | Exporter CSV | « Le résultat part en CSV pour Excel, ou en GeoJSON pour QGIS. » |
| 2:35 | Mode téléphone : tirer le tiroir | « Pensé pour un téléphone d'entrée de gamme : 17 Ko de code compressé, un tiroir au doigt. » |
| 2:50 | Ouvrir « À propos » | « Sources, licences, et surtout les limites : OSM est incomplet, une absence sur la carte n'est pas une absence sur le terrain. » |

## Si quelque chose casse

- **Fond noir sans rues :** pas d'Internet. Les données (départements, points) s'affichent quand même : le dire, c'est la preuve que nos données sont locales.
- **Écran blanc après une mise à jour :** arrêter `npm run dev`, le relancer, recharger la page.
- **Questions probables du jury :** pourquoi pas de serveur (coût nul, hébergement statique gratuit) ; complétude d'OSM (voir `data/qualite.md`) ; écart avec QGIS (sphère contre ellipsoïde, environ 0,3 %).
