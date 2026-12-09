import { describe, expect, it } from 'vitest';
import { lignesFiche } from './fiche';

describe('lignesFiche (F4)', () => {
  it('affiche le type en clair, les coordonnées lat/lon et omet les champs vides', () => {
    const lignes = lignesFiche(
      { id: 'x', nom: 'Poste X', type: 'poste', departement: 'Thiès', source: 'OSM' },
      [-16.92591, 14.78861],
    );
    expect(lignes).toEqual([
      ['Type', 'Poste de santé'],
      ['Département', 'Thiès'],
      ['Coordonnées', '14.78861, -16.92591'],
      ['Source', 'OSM'],
    ]);
  });
});
