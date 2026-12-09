import { describe, expect, it } from 'vitest';
import { expressionFiltre, filtrerStructures, listerDepartements, normaliser } from './filtres';
import type { StructureSante, TypeSante } from './types';

const s = (id: string, nom: string, type: TypeSante, departement: string): StructureSante => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [0, 0] },
  properties: { id, nom, type, departement, source: 'test' },
});

const donnees = [
  s('1', 'Hôpital régional de Thiès', 'hopital', 'Thiès'),
  s('2', 'Poste de santé Keur Mousseu', 'poste', 'Thiès'),
  s('3', 'Centre de santé de Mbour', 'centre', 'Mbour'),
];

describe('normaliser (DGK-604)', () => {
  it('ignore accents, majuscules et espaces en trop', () => {
    expect(normaliser('  Thiès  RÉGION ')).toBe('thies region');
  });
});

describe('filtrerStructures (DGK-601, 602)', () => {
  it('sans filtre, garde tout', () => {
    expect(filtrerStructures(donnees, { types: new Set(), departement: null, texte: '' })).toHaveLength(3);
  });

  it('filtre par type et par département', () => {
    const r = filtrerStructures(donnees, {
      types: new Set(['poste', 'centre']),
      departement: 'Thiès',
      texte: '',
    });
    expect(r.map((x) => x.properties.id)).toEqual(['2']);
  });

  it('« thies » trouve « Thiès » et « hopital » trouve « Hôpital »', () => {
    expect(filtrerStructures(donnees, { types: new Set(), departement: null, texte: 'thies' })).toHaveLength(
      1,
    );
    expect(
      filtrerStructures(donnees, { types: new Set(), departement: null, texte: 'HOPITAL' }),
    ).toHaveLength(1);
  });
});

describe('listerDepartements et expressionFiltre', () => {
  it('liste les départements uniques, triés', () => {
    expect(listerDepartements(donnees)).toEqual(['Mbour', 'Thiès']);
  });

  it("produit une expression MapLibre sur l'id", () => {
    expect(expressionFiltre(donnees.slice(0, 1))).toEqual(['in', ['get', 'id'], ['literal', ['1']]]);
  });
});
