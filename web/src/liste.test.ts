import { describe, expect, it } from 'vitest';
import { trierStructures } from './liste';
import type { StructureSante, TypeSante } from './types';

const s = (nom: string, type: TypeSante): StructureSante => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [0, 0] },
  properties: { id: nom, nom, type, departement: 'Thiès', source: 'test' },
});

describe('trierStructures (DGK-504)', () => {
  it('met les hôpitaux en premier puis trie par nom en tenant compte des accents', () => {
    const tri = trierStructures([
      s('Zéro', 'poste'),
      s('Élan', 'centre'),
      s('Bon', 'hopital'),
      s('Abc', 'poste'),
    ]);
    expect(tri.map((x) => x.properties.nom)).toEqual(['Bon', 'Élan', 'Abc', 'Zéro']);
  });
});
