# Design

## Référence choisie

**Flatkey — Fleet Management Dashboard** (Dipa Inhouse, Dribbble), version sombre. Captures de travail dans `inspiration/`, gardées en local et **non versionnées** : ces images appartiennent à leurs auteurs, on ne les redistribue pas. Les deux autres captures (A : Juicelab, C : Nickelfox) sont les pistes écartées.

Le design n'est pas copié : on reprend son langage (panneaux de verre sombres posés sur la carte, accent citron, chiffres en police mono) pour une interface propre à Dugukolo.

## Maquettes cliquables

Canvas de maquettes interactives (privé) : `Main.dc.html`. On y trouve la carte, la recherche, les filtres, les couches, la fiche, les outils de mesure, la zone tampon, le résultat, l'export et les modules. Ce canvas sert de référence pour les épiques E4 à E8.

## Jetons

Les valeurs sont dans [web/src/styles/tokens.css](../../web/src/styles/tokens.css) ; les couleurs des types sont aussi dans `web/src/layers.ts`.

| Jeton | Valeur | Usage |
|---|---|---|
| `--bg` | `#0B0C0E` | fond de page |
| `--bg-map` | `#0C1418` | mer / fond de carte |
| `--panel` | `rgba(22,23,26,.86)` + flou 14 px | panneaux posés sur la carte |
| `--accent` | `#C6F24E` | action principale, sélection, centres de santé |
| `--type-hopital` | `#F2D04B` | hôpitaux (gros point) |
| `--type-poste` | `#5CC8D6` | postes de santé (petit point) |
| `--warning` / `--danger` | `#F2A93B` / `#F0614B` | alertes |
| Polices | Geist, Geist Mono | texte, chiffres et coordonnées |

À faire : maquette mobile (DGK-011), planche du design system (DGK-012).
