/**
 * Panneau Couches (F3, DGK-502) : afficher/masquer chaque couche et régler son opacité.
 *
 * Une couche du manifeste peut correspondre à plusieurs couches MapLibre (les départements :
 * remplissage + contour + noms). On les pilote ensemble, comme un « groupe ».
 */
import type { Map as CarteMapLibre } from 'maplibre-gl';

/** Nom d'une propriété de peinture (ex. « circle-opacity ») au sens de MapLibre. */
type ProprietePeinture = Parameters<CarteMapLibre['setPaintProperty']>[1];

export interface GroupeCouche {
  nom: string;
  module: string;
  couleur: string;
  ids: string[];
  visible: boolean;
}

/** Propriétés de peinture qui règlent l'opacité, selon le type de couche MapLibre. */
export function proprietesOpacite(type: string): ProprietePeinture[] {
  switch (type) {
    case 'circle':
      return ['circle-opacity', 'circle-stroke-opacity'];
    case 'fill':
      return ['fill-opacity'];
    case 'line':
      return ['line-opacity'];
    case 'symbol':
      return ['text-opacity'];
    default:
      return [];
  }
}

export function afficherCouches(carte: CarteMapLibre, groupes: GroupeCouche[]): void {
  const liste = document.getElementById('couches');
  if (!liste) return;

  // Opacité d'origine de chaque propriété : le curseur la multiplie (100 % = style d'origine).
  const origine = new Map<string, unknown>();
  for (const g of groupes) {
    for (const id of g.ids) {
      const couche = carte.getLayer(id);
      if (!couche) continue;
      for (const p of proprietesOpacite(couche.type))
        origine.set(`${id}|${p}`, carte.getPaintProperty(id, p) ?? 1);
      carte.setLayoutProperty(id, 'visibility', g.visible ? 'visible' : 'none');
    }
  }

  liste.replaceChildren(
    ...groupes.map((g) => {
      const li = document.createElement('li');
      li.className = 'couche';

      const interrupteur = document.createElement('input');
      interrupteur.type = 'checkbox';
      interrupteur.checked = g.visible;
      interrupteur.setAttribute('aria-label', `Afficher ${g.nom}`);
      interrupteur.addEventListener('change', () => {
        for (const id of g.ids)
          carte.setLayoutProperty(id, 'visibility', interrupteur.checked ? 'visible' : 'none');
      });

      const pastille = document.createElement('span');
      pastille.className = 'pastille';
      pastille.style.background = g.couleur;
      const nom = document.createElement('span');
      nom.className = 'couche-nom';
      nom.textContent = g.nom;
      const module = document.createElement('span');
      module.className = 'couche-module';
      module.textContent = g.module;

      const opacite = document.createElement('input');
      opacite.type = 'range';
      opacite.min = '0';
      opacite.max = '100';
      opacite.value = '100';
      opacite.setAttribute('aria-label', `Opacité de ${g.nom}`);
      opacite.addEventListener('input', () => {
        const facteur = Number(opacite.value) / 100;
        for (const id of g.ids) {
          const couche = carte.getLayer(id);
          if (!couche) continue;
          for (const p of proprietesOpacite(couche.type)) {
            const base = origine.get(`${id}|${p}`);
            // Une opacité d'origine peut être une expression (selon le zoom) : on ne la multiplie
            // que si c'est un simple nombre, sinon on applique le facteur directement.
            carte.setPaintProperty(id, p, typeof base === 'number' ? base * facteur : facteur);
          }
        }
      });

      const ligne = document.createElement('label');
      ligne.className = 'couche-ligne';
      ligne.append(interrupteur, pastille, nom, module);
      li.append(ligne, opacite);
      return li;
    }),
  );
}
