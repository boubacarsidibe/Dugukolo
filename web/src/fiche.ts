/**
 * Fiche d'information (F4, DGK-503) et libellés des structures.
 * La partie « données » (quelles lignes afficher) est pure et testée ; l'affichage est à part.
 */
import type { ProprietesSante, StructureSante, TypeSante } from './types';
import { COULEURS_TYPE } from './layers';

export const LIBELLE_TYPE: Record<TypeSante, string> = {
  hopital: 'Hôpital',
  centre: 'Centre de santé',
  poste: 'Poste de santé',
  prive: 'Clinique ou cabinet privé',
};

/** Lignes « libellé → valeur » de la fiche, dans l'ordre d'affichage. Les champs vides sont omis. */
export function lignesFiche(props: ProprietesSante, coords: [number, number]): Array<[string, string]> {
  const [lon, lat] = coords;
  const lignes: Array<[string, string | undefined]> = [
    ['Type', LIBELLE_TYPE[props.type] ?? props.type],
    ['Département', props.departement],
    ['Commune', props.commune],
    // 5 décimales ≈ 1 mètre : assez précis pour retrouver le lieu, sans fausse précision.
    ['Coordonnées', `${lat.toFixed(5)}, ${lon.toFixed(5)}`],
    ['Source', props.source],
  ];
  return lignes.filter((l): l is [string, string] => typeof l[1] === 'string' && l[1] !== '');
}

/** Remplit le panneau fiche. `textContent` (jamais innerHTML) : un nom piégé ne peut pas injecter de code. */
export function afficherFiche(structure: StructureSante): void {
  const panneau = document.getElementById('fiche');
  const nom = document.getElementById('fiche-nom');
  const pastille = document.getElementById('fiche-pastille');
  const attributs = document.getElementById('fiche-attributs');
  if (!panneau || !nom || !pastille || !attributs) return;

  const { properties: p, geometry } = structure;
  nom.textContent = p.nom;
  pastille.style.background = COULEURS_TYPE[p.type] ?? 'var(--text-muted)';
  attributs.replaceChildren(
    ...lignesFiche(p, geometry.coordinates as [number, number]).flatMap(([libelle, valeur]) => {
      const dt = document.createElement('dt');
      dt.textContent = libelle;
      const dd = document.createElement('dd');
      dd.textContent = valeur;
      return [dt, dd];
    }),
  );
  panneau.hidden = false;
}

export function fermerFiche(): void {
  const panneau = document.getElementById('fiche');
  if (panneau) panneau.hidden = true;
}
