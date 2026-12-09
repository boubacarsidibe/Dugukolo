# Backlog global — Dugukolo

Le backlog est la liste ordonnée de **tout** ce qu'il reste à faire sur le projet. On le lit de haut en bas : ce qui est en haut se fait en premier. Il complète le [plan V1](plan-v1.md) : le plan dit *quoi* et *quand*, le backlog découpe en tâches vérifiables.

## Comment lire ce backlog

**Identifiant** : `DGK-xxx`. On le cite dans les messages de commit et les branches (`feat/DGK-031-carte-de-base`), ce qui relie le code au besoin.

**Épopée (epic)** : un grand bloc de travail qui regroupe plusieurs tâches, souvent une semaine du plan.

**Priorité (méthode MoSCoW)** :
- **M** (Must) : indispensable à la V1.
- **S** (Should) : important, mais la V1 reste montrable sans.
- **C** (Could) : bonus si le temps le permet.
- **W** (Won't, pas en V1) : noté pour plus tard (feuille de route).

**Estimation** : en heures de travail réel, à temps partiel. C'est une estimation, pas un engagement ; on la corrige après coup pour apprendre à mieux estimer.

**Statut** : ✅ fait · 🔄 en cours · ⬜ à faire · ⏸️ en attente.

### Définition de « prêt » (une tâche peut commencer quand…)
- son but et ses critères d'acceptation sont clairs ;
- ses dépendances sont terminées ;
- elle tient en une ou deux séances de travail (sinon, la découper).

### Définition de « terminé » (une tâche est finie quand…)
- tous ses critères d'acceptation sont vérifiés ;
- les tests passent (`npm test`, `pytest`) et la CI GitHub est verte ;
- le code est commité et poussé, avec l'identifiant `DGK-xxx` dans le message ;
- la documentation touchée (README, `sources.md`…) est à jour.

---

## Vue d'ensemble

| Épopée | Contenu | Semaine | Fonctions | Avancement |
|---|---|---|---|---|
| E0 | Socle, outillage, design | 0 | — | 🔄 |
| E1 | Données : exploration et qualité | 1 | — | 🔄 |
| E2 | Pipeline de données Python | 2 | — | 🔄 |
| E3 | Tuiles PMTiles | 3 | — | ⬜ |
| E4 | Carte de base | 4 | F1, F2 | 🔄 |
| E5 | Interface : couches et fiche | 5 | F3, F4 | 🔄 |
| E6 | Filtres et recherche | 6 | F5 | 🔄 |
| E7 | Mesures et analyses | 7 | F6, F7, F8 | 🔄 |
| E8 | Export et modules | 8 | F9, F10 | 🔄 |
| E9 | Qualité, performance, prêt à publier | 9 | — | ⬜ |
| E10 | Démonstration et retours | 10 | — | ⬜ |
| R | Feuille de route après la V1 | — | — | ⏸️ |

---

## E0 — Socle, outillage, design (semaine 0)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-001 | Créer le dépôt GitHub, cloner, premier commit (plan, README, CLAUDE.md, .gitignore) | M | 1 h | ✅ |
| DGK-002 | Choisir un design de base sur Dribbble (Flatkey, Dipa Inhouse) | M | 1 h | ✅ |
| DGK-003 | Maquette bureau cliquable couvrant F1 à F10 (canvas de maquettes interactives) | M | 3 h | ✅ |
| DGK-004 | Backlog global (ce fichier) | M | 1 h | ✅ |
| DGK-005 | Socle web : Vite + TypeScript + MapLibre + pmtiles + Turf, qui affiche une carte de démo | M | 2 h | ✅ |
| DGK-006 | Socle pipeline : `make_data.py`, `make_tiles.sh`, `requirements.txt`, tests pytest | M | 2 h | ✅ |
| DGK-007 | Qualité du code : ESLint, Prettier, Ruff, `.editorconfig` | S | 1 h | ✅ |
| DGK-008 | Intégration continue GitHub Actions (lint, types, tests, build) | S | 1 h | ✅ |
| DGK-009 | Modèles GitHub : ticket « tâche », ticket « bug », modèle de pull request | C | 0,5 h | ✅ |
| DGK-010 | Jetons de design (couleurs, polices, rayons) repris de la maquette dans `web/src/styles/tokens.css` | S | 1 h | ✅ |
| DGK-011 | Maquette téléphone (390 × 844) dans le même style | S | 2 h | ⬜ |
| DGK-012 | Planche « système de design » (couleurs, typo, composants) sur le canvas | C | 1,5 h | ⬜ |
| DGK-013 | Choisir une licence pour le code (ex. MIT) et l'ajouter (`LICENSE`) | S | 0,5 h | ✅ |
| DGK-014 | Créer les jalons (milestones) et les tickets GitHub à partir de ce backlog | C | 1 h | ⬜ |

**Critères d'acceptation de DGK-005** : `npm run dev` ouvre une carte centrée sur Thiès avec des points de démonstration ; `npm test` et `npm run build` passent.

---

## E1 — Données : exploration et qualité (semaine 1)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-101 | Installer QGIS (version LTR) et apprendre à ouvrir une couche, changer sa projection | M | 2 h | ⬜ |
| DGK-102 | Installer GDAL/ogr2ogr (via OSGeo4W ou conda) et vérifier `ogr2ogr --version` | M | 1 h | ⬜ |
| DGK-103 | Installer tippecanoe (sous WSL/Ubuntu, car il n'existe pas nativement sous Windows) | M | 1,5 h | ⬜ |
| DGK-104 | Télécharger l'extrait OpenStreetMap Sénégal (Geofabrik, `.osm.pbf`) | M | 0,5 h | ⏸️ |
| DGK-105 | Télécharger les limites administratives (geoBoundaries ADM1/ADM2/ADM3) | M | 0,5 h | ✅ |
| DGK-106 | Télécharger les structures de santé (HDX) | M | 0,5 h | ⬜ |
| DGK-107 | Explorer chaque jeu dans QGIS : nombre d'objets, champs, date, trous ; remplir `data/qualite.md` | M | 3 h | ⬜ |
| DGK-108 | Croiser santé HDX et santé OSM sur la zone pilote : doublons, manques, taux de complétude | M | 2 h | ⬜ |
| DGK-109 | Choisir la zone pilote (Thiès par défaut) et justifier le choix dans `data/qualite.md` | M | 0,5 h | ✅ |
| DGK-110 | Remplir `data/sources.md` : URL, licence, date, attribution de chaque jeu | M | 1 h | ✅ |
| DGK-111 | Enregistrer le projet QGIS d'exploration dans `docs/qgis/` (sans les données) | S | 0,5 h | ⬜ |

**Notions à apprendre** : coordonnées, projections (EPSG:4326, 3857, 32628), vecteur contre raster, structure d'un GeoJSON.

---

## E2 — Pipeline de données Python (semaine 2)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-201 | Créer l'environnement Python (`pipeline/.venv`) et installer `requirements.txt` | M | 0,5 h | ✅ |
| DGK-202 | Lire l'OSM : extraire santé, écoles, routes principales, localités (pyogrio/GDAL) | M | 3 h | ⬜ |
| DGK-203 | Nettoyer : géométries vides ou invalides, reprojection EPSG:4326, colonnes utiles seulement | M | 2 h | ✅ |
| DGK-204 | Normaliser les attributs (`nom`, `type`, `commune`, `departement`, `source`) | M | 2 h | 🔄 |
| DGK-205 | Découper sur la zone pilote (clip par la limite de région) | M | 1 h | ✅ |
| DGK-206 | Fusionner santé HDX et OSM en évitant les doublons (distance < 100 m et nom proche) | S | 3 h | ⬜ |
| DGK-207 | Écrire les GeoJSON dans `data/processed/` ; une seule commande régénère tout | M | 1 h | ✅ |
| DGK-208 | Tests pytest des fonctions de nettoyage (cas : géométrie invalide, projection, champ manquant) | M | 2 h | ✅ |
| DGK-209 | Rapport automatique : nombre d'objets par couche et par type, affiché en fin de script | S | 1 h | ✅ |

**Critère clé** : supprimer `data/processed/` puis lancer `python pipeline/make_data.py` recrée exactement les mêmes fichiers.

---

## E3 — Tuiles PMTiles (semaine 3)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-301 | Générer `couches.pmtiles` avec tippecanoe (une couche par thème, zooms 6 à 14) | M | 2 h | ⬜ |
| DGK-302 | Régler la simplification et les attributs gardés pour limiter la taille | M | 2 h | ⬜ |
| DGK-303 | Vérifier le fichier dans le visualiseur en ligne de PMTiles | M | 0,5 h | ⬜ |
| DGK-304 | Récupérer le fond de carte Protomaps du Sénégal (extrait `pmtiles extract`) | M | 1,5 h | ⬜ |
| DGK-305 | Mesurer les tailles des fichiers et les noter (budget : < 50 Mo au total) | S | 0,5 h | ⬜ |
| DGK-306 | Copier les PMTiles dans `web/public/tiles/` pour le développement local (non versionnés) | M | 0,5 h | ⬜ |

**Notions** : tuiles vectorielles, niveaux de zoom, simplification, requêtes HTTP Range.

---

## E4 — Carte de base : F1, F2 (semaine 4)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-401 | Brancher le protocole `pmtiles://` et afficher le fond Protomaps en thème sombre | M | 2 h | ⬜ |
| DGK-402 | Afficher les couches vecteur (points, lignes, polygones) depuis `couches.pmtiles` | M | 2 h | ⬜ |
| DGK-403 | Contrôles : zoom, boussole, échelle, recentrer sur la région ; coordonnées sous la souris | M | 1,5 h | ✅ |
| DGK-404 | Regroupement (clustering) des points à faible zoom, comme sur la maquette | S | 2 h | ⬜ |
| DGK-405 | Styles des couches selon les jetons de design (couleurs par type, tailles) | M | 1,5 h | ⬜ |
| DGK-406 | Premier test sur un vrai téléphone d'entrée de gamme (fluidité, lisibilité) | M | 1 h | ⬜ |

---

## E5 — Interface : couches et fiche — F3, F4 (semaine 5)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-501 | Mise en page Flatkey : barre du haut, colonne gauche, panneaux flottants en verre | M | 3 h | ✅ |
| DGK-502 | Panneau Couches : afficher/masquer, ordre, opacité, légende | M | 3 h | ✅ |
| DGK-503 | Fiche d'information au clic (attributs, coordonnées, source) | M | 2 h | ✅ |
| DGK-504 | Liste des structures synchronisée avec la carte (clic liste → zoom et fiche) | S | 2 h | ✅ |
| DGK-505 | Indicateurs « Vue d'ensemble » (nombre affiché, couverture à N km) | S | 2 h | 🔄 |
| DGK-506 | Mise en page téléphone (panneau en bas, « bottom sheet ») | M | 3 h | ✅ |

---

## E6 — Filtres et recherche — F5 (semaine 6)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-601 | Filtres par type et par département (expressions de filtre MapLibre) | M | 2 h | ✅ |
| DGK-602 | Recherche par nom avec liste de résultats et zoom sur l'objet | M | 2 h | ✅ |
| DGK-603 | Index de recherche léger (fichier JSON des noms) chargé à la demande | S | 1,5 h | ⬜ |
| DGK-604 | Recherche tolérante aux accents et à la casse (« thies » trouve « Thiès ») | S | 1 h | ✅ |
| DGK-605 | Garder les filtres dans l'URL (lien partageable) | C | 1,5 h | ⬜ |

---

## E7 — Mesures et analyses — F6, F7, F8 (semaine 7)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-701 | Outil de dessin (points, ligne, polygone) sur la carte | M | 3 h | ✅ |
| DGK-702 | F6 : mesure de distance et de surface (Turf, géodésique) | M | 2 h | ✅ |
| DGK-703 | F7 : zone tampon autour d'un point ou d'un objet, rayon réglable | M | 2 h | ✅ |
| DGK-704 | F8 : compter les objets dans un polygone dessiné ou une commune | M | 2 h | 🔄 |
| DGK-705 | Panneau Résultat (valeur, répartition par type, liste) | M | 2 h | ✅ |
| DGK-706 | Trois cas tests chiffrés comparés à QGIS, écart noté dans `docs/verification.md` | M | 2 h | 🔄 |

**Cas tests prévus** : (1) distance Thiès–Mbour ; (2) surface d'un département ; (3) nombre de structures à moins de 5 km d'un village choisi.

---

## E8 — Export et modules — F9, F10 (semaine 8)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-801 | F9 : export du résultat en GeoJSON | M | 1 h | ✅ |
| DGK-802 | F9 : export en CSV (séparateur `;`, encodage UTF-8 avec BOM pour Excel) | M | 1 h | ✅ |
| DGK-803 | F10 : chargeur de modules qui lit et valide `manifest.json` | M | 2 h | ✅ |
| DGK-804 | F10 : module « santé » chargé uniquement par son manifeste | M | 1,5 h | ✅ |
| DGK-805 | F10 : second module « éducation » ajouté sans toucher au noyau (preuve) | S | 1,5 h | ✅ |
| DGK-806 | Documenter le format du manifeste dans `docs/modules.md` | S | 1 h | ✅ |

---

## E9 — Qualité, performance, prêt à publier (semaine 9)

Le projet ne sera pas mis en ligne pour l'instant, mais il doit être **prêt** à l'être.

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-901 | Tests de bout en bout du parcours « critère de réussite » (Playwright) | S | 3 h | ⬜ |
| DGK-902 | Accessibilité : navigation clavier, contrastes, libellés (audit Lighthouse) | M | 2 h | ⬜ |
| DGK-903 | Performance : chargement < 3 s, poids du bundle, taille des tuiles | M | 2 h | 🔄 |
| DGK-904 | Mode hors ligne léger (cache des tuiles et de l'application, service worker) | C | 3 h | ⬜ |
| DGK-905 | Configuration de publication prête : workflow GitHub Pages (manuel), en-têtes de cache | S | 1 h | ✅ |
| DGK-906 | Page « À propos » : sources, licences, limites des données | M | 1 h | ✅ |

---

## E10 — Démonstration et retours (semaine 10)

| ID | Tâche | Prio | Est. | Statut |
|---|---|---|---|---|
| DGK-1001 | Script de démonstration de 3 minutes (le parcours du critère de réussite) | M | 1 h | ✅ |
| DGK-1002 | Enregistrer la vidéo de démonstration | M | 2 h | ⬜ |
| DGK-1003 | Tests avec 5 utilisateurs réels, notes d'observation dans `docs/retours.md` | M | 4 h | ⬜ |
| DGK-1004 | Corriger les 3 problèmes les plus gênants relevés | M | 3 h | ⬜ |
| DGK-1005 | Bilan V1 : estimé contre réel, leçons apprises, décision sur la V1.5 | S | 1 h | ⬜ |

---

## R — Feuille de route après la V1 (pas en V1)

| ID | Idée | Version | Déclencheur |
|---|---|---|---|
| DGK-R01 | API FastAPI + PostGIS (Supabase ou Neon gratuit) pour les données qui changent | V1.5 | Données mises à jour plus d'une fois par semaine |
| DGK-R02 | Import de fichiers par l'utilisateur (côté serveur) | V1.5 | Demande d'un partenaire |
| DGK-R03 | Comptes, droits, couches privées | V2 | Partenaire avec données non publiques |
| DGK-R04 | Capteurs MQTT et séries temporelles | V2 | Partenaire avec capteurs |
| DGK-R05 | Rasters satellite, NDVI, pluie (TiTiler) | V3 | Test de faisabilité réussi |
| DGK-R06 | Modules inondations et agriculture, alertes | V3 | Après R05 |
| DGK-R07 | Mise en ligne publique (Cloudflare Pages + R2) | Quand moyens et temps le permettent | — |

---

## Suivi

| Date | Changement |
|---|---|
| 2026-12-08 | Création du backlog ; E0 en cours (socle web et pipeline posés) |
| 2026-12-09 | DGK-201 fait ; E5 : mise en page Flatkey, fiche au clic, liste synchronisée |
| 2026-12-09 | Passage aux données réelles : OSM (Overpass) + geoBoundaries via `pipeline/download.py`, fond OpenFreeMap (gratuit) au lieu de Protomaps pour l'instant ; 4e type « privé » ; filtres et recherche (E6) |
| 2026-12-09 | E7 : outils Distance, Surface, Zone tampon avec comptage par type et panneau Résultat ; export GeoJSON/CSV (F9) ; `@turf/buffer` remplacé par `@turf/circle` (bundle 81 → 16 Ko gzip) ; `docs/verification.md` prêt pour QGIS |
| 2026-12-09 | Module Éducation sur données réelles (480 établissements OSM, 5 niveaux) ; panneau Couches (affichage, opacité) ; `docs/modules.md`. Le noyau a été généralisé une fois (couches secondaires) : DGK-805 ne touche plus le noyau pour les modules suivants. Ordre des couches non réglable (reporté) |
| 2026-12-09 | DGK-403 : boussole, bouton Recentrer (contrôle MapLibre maison), coordonnées sous la souris ; DGK-906 : page À propos (boîte `<dialog>`) avec sources, licences et limites |
| 2026-12-09 | DGK-506 : tiroir téléphone à 3 crans (glisser ou appuyer), fiche et Couches repositionnées ; DGK-013 : licence MIT pour le code (données sous leurs licences) ; DGK-905 : en-têtes de cache `public/_headers` ; DGK-903 : `docs/performance.md` (488 Ko gzip, objectif 3 s atteint en 4G, pas en 3G lente) ; DGK-1001 : `docs/demo.md` |
