/**
 * Liste des structures synchronisée avec la carte (DGK-504) : un clic dans la liste centre la
 * carte sur la structure et ouvre sa fiche.
 */
import type { StructureSante, TypeSante } from './types';
import { COULEURS_TYPE } from './layers';
import { LIBELLE_TYPE } from './fiche';

const RANG_TYPE: Record<TypeSante, number> = { hopital: 0, centre: 1, poste: 2, prive: 3 };

/** Tri d'affichage : les structures les plus importantes d'abord, puis par nom (ordre français). */
export function trierStructures(structures: StructureSante[]): StructureSante[] {
  return [...structures].sort(
    (a, b) =>
      RANG_TYPE[a.properties.type] - RANG_TYPE[b.properties.type] ||
      a.properties.nom.localeCompare(b.properties.nom, 'fr'),
  );
}

export function afficherListe(
  structures: StructureSante[],
  auChoix: (structure: StructureSante) => void,
): void {
  const liste = document.getElementById('liste');
  if (!liste) return;
  liste.replaceChildren(
    ...trierStructures(structures).map((s) => {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'liste-element';
      bouton.dataset.id = s.properties.id;

      const pastille = document.createElement('span');
      pastille.className = 'pastille';
      pastille.style.background = COULEURS_TYPE[s.properties.type];
      const nom = document.createElement('span');
      nom.className = 'liste-nom';
      nom.textContent = s.properties.nom;
      const detail = document.createElement('span');
      detail.className = 'liste-detail';
      detail.textContent = `${LIBELLE_TYPE[s.properties.type]} · ${s.properties.departement}`;

      bouton.append(pastille, nom, detail);
      bouton.addEventListener('click', () => auChoix(s));
      const li = document.createElement('li');
      li.append(bouton);
      return li;
    }),
  );
}

/** Met en évidence l'élément de liste de la structure sélectionnée (ou aucun). */
export function surlignerDansListe(id: string | null): void {
  document.querySelectorAll<HTMLElement>('.liste-element').forEach((el) => {
    el.setAttribute('aria-current', String(el.dataset.id === id));
  });
}
