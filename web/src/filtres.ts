/**
 * Filtres et recherche (F5, DGK-601, 602, 604). Fonctions pures, testées dans filtres.test.ts.
 */
import type { FilterSpecification } from 'maplibre-gl';
import type { StructureSante, TypeSante } from './types';

export interface EtatFiltres {
  /** Types affichés ; un ensemble vide veut dire « tous ». */
  types: Set<TypeSante>;
  /** Département choisi, ou null pour tous. */
  departement: string | null;
  /** Texte tapé dans la recherche. */
  texte: string;
}

export const FILTRES_VIDES: EtatFiltres = { types: new Set(), departement: null, texte: '' };

/**
 * Met un texte sous une forme comparable : minuscules, sans accents, espaces réduits.
 * « Thiès » et « THIES » donnent tous deux « thies ».
 * NFD sépare chaque lettre accentuée en « lettre + accent » ; on retire ensuite les accents
 * (plage Unicode des « diacritiques combinants », U+0300 à U+036F).
 */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function filtrerStructures(structures: StructureSante[], etat: EtatFiltres): StructureSante[] {
  const recherche = normaliser(etat.texte);
  return structures.filter((s) => {
    const p = s.properties;
    if (etat.types.size > 0 && !etat.types.has(p.type)) return false;
    if (etat.departement && p.departement !== etat.departement) return false;
    if (recherche && !normaliser(p.nom).includes(recherche)) return false;
    return true;
  });
}

/** Départements présents dans les données, triés (pour les puces de filtre). */
export function listerDepartements(structures: StructureSante[]): string[] {
  return [...new Set(structures.map((s) => s.properties.departement))].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  );
}

/**
 * Expression de filtre MapLibre : la carte n'affiche que les points dont l'`id` est dans la liste.
 * Une expression est une petite formule en JSON que MapLibre évalue pour chaque objet :
 * ['in', ['get', 'id'], ['literal', [...]]] se lit « l'attribut id est-il dans cette liste ? ».
 */
export function expressionFiltre(visibles: StructureSante[]): FilterSpecification {
  return ['in', ['get', 'id'], ['literal', visibles.map((s) => s.properties.id)]];
}
