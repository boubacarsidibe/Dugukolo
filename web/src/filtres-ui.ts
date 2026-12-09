/**
 * Boutons de filtre (F5) : segments par type et puces par département.
 * Chaque clic modifie l'état puis appelle `auChangement` ; l'état lui-même est géré par main.ts.
 */
import type { EtatFiltres } from './filtres';
import { LIBELLE_TYPE } from './fiche';
import { COULEURS_TYPE } from './layers';
import type { TypeSante } from './types';

const LIBELLE_COURT: Record<TypeSante, string> = {
  hopital: 'Hôpitaux',
  centre: 'Centres',
  poste: 'Postes',
  prive: 'Privé',
};

function bouton(texte: string, actif: boolean, titre?: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texte;
  if (titre) b.title = titre;
  // aria-pressed : un lecteur d'écran annonce « bouton enfoncé » ou non.
  b.setAttribute('aria-pressed', String(actif));
  return b;
}

export function afficherFiltres(etat: EtatFiltres, departements: string[], auChangement: () => void): void {
  const types = document.getElementById('filtre-types');
  const puces = document.getElementById('filtre-departements');
  if (!types || !puces) return;

  const tous = bouton('Tous', etat.types.size === 0);
  tous.addEventListener('click', () => {
    etat.types.clear();
    auChangement();
  });
  const boutonsTypes = (Object.keys(LIBELLE_COURT) as TypeSante[]).map((t) => {
    const b = bouton(LIBELLE_COURT[t], etat.types.has(t), LIBELLE_TYPE[t]);
    b.style.setProperty('--couleur', COULEURS_TYPE[t]);
    b.addEventListener('click', () => {
      // Clic = ajouter ou retirer ce type de la sélection (plusieurs types possibles).
      if (etat.types.has(t)) etat.types.delete(t);
      else etat.types.add(t);
      auChangement();
    });
    return b;
  });
  types.replaceChildren(tous, ...boutonsTypes);

  puces.replaceChildren(
    ...departements.map((d) => {
      const b = bouton(d, etat.departement === d);
      b.addEventListener('click', () => {
        etat.departement = etat.departement === d ? null : d;
        auChangement();
      });
      return b;
    }),
  );
}
