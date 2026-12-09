# Modules (F10)

Un **module** est un dossier `web/src/modules/<id>/` qui contient un fichier `manifest.json`. Au moment du build, Vite trouve tous ces fichiers grâce à `import.meta.glob`. Le noyau (`main.ts`) ne connaît aucun module à l'avance : **ajouter un dossier suffit pour ajouter une thématique à la carte.**

Modules actuels :

| Module | Couches | Données |
|---|---|---|
| `sante` | Départements (polygones), Structures de santé (points, couche principale) | geoBoundaries, OpenStreetMap |
| `education` | Écoles et établissements (points, masqués au départ) | OpenStreetMap |

## Format du manifeste

```json
{
  "id": "education",
  "nom": "Éducation",
  "version": "0.1.0",
  "couches": [
    {
      "id": "ecoles",
      "nom": "Écoles et établissements",
      "source": "data/education.geojson",
      "type": "point",
      "visible": false,
      "style": { "couleur": "#FF8A5B" }
    }
  ]
}
```

| Champ | Obligatoire | Rôle |
|---|---|---|
| `id` | oui | Identifiant : minuscules, chiffres, tirets. Sert à nommer les sources de la carte (`<module>-<couche>`) |
| `nom` | oui | Nom lisible, affiché dans le panneau Couches |
| `version` | oui | Version du module (format `x.y.z`) |
| `couches` | oui | Au moins une couche |
| `couches[].id` | oui | Identifiant de la couche dans le module |
| `couches[].nom` | non | Nom affiché (par défaut : l'id) |
| `couches[].source` | oui | Fichier GeoJSON relatif au site (`data/…`, servi depuis `web/public/`) ou adresse `pmtiles://…` |
| `couches[].type` | oui | `point`, `ligne` ou `polygone` |
| `couches[].principale` | non | `true` pour LA couche qui alimente la liste, les filtres et les outils d'analyse (une seule en V1 : la santé) |
| `couches[].visible` | non | Affichée au chargement (par défaut `true`) |
| `couches[].filtres` | non | Attributs proposés comme filtres |
| `couches[].style.couleur` | non | Couleur des points d'une couche non principale |

Le manifeste est **validé au chargement** (`modules/loader.ts`) : un champ manquant donne un message d'erreur clair au lieu d'une carte cassée.

## Ajouter un module, pas à pas

1. **Données :** ajouter la requête de téléchargement dans `pipeline/download.py`, le nettoyage dans `pipeline/clean.py` (avec tests) et l'écriture dans `pipeline/make_data.py`. Le fichier sort dans `data/processed/` et il est copié dans `web/public/data/`.
2. **Source :** ajouter une ligne dans `data/sources.md` (source, licence, date, URL).
3. **Manifeste :** créer `web/src/modules/<id>/manifest.json`.
4. Relancer `npm run dev` : la couche apparaît dans le panneau Couches. Un clic sur un point affiche son `nom`, sa `categorie` et son `departement` s'ils existent.

Aucune ligne du noyau n'est à modifier. Le noyau a été généralisé une fois, lors de l'ajout du module Éducation (ordre de dessin, couches secondaires, panneau Couches) ; depuis, un nouveau module de points ou de polygones n'y touche plus.

## Limites en V1

- Une seule couche **principale** (la santé). Les autres couches s'affichent et se consultent, mais n'entrent pas dans les filtres ni les analyses.
- Les couches de type `ligne` sont acceptées par le validateur mais pas encore dessinées (aucun module n'en a besoin pour l'instant).
- Le style des polygones est celui des départements.
