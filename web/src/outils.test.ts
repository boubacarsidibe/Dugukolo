import { describe, expect, it } from 'vitest';
import { calculerResultat, formaterDistance, formaterSurface } from './outils';
import type { StructureSante, TypeSante } from './types';

const s = (id: string, type: TypeSante, coordinates: [number, number]): StructureSante => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates },
  properties: { id, nom: id, type, departement: 'Thiès', source: 'test' },
});

const THIES: [number, number] = [-16.9259, 14.7886];
const structures = [
  s('a', 'hopital', THIES),
  s('b', 'poste', [-16.9, 14.8]),
  s('c', 'poste', [-16.9667, 14.4167]),
];

describe('formatage (F6)', () => {
  it('passe en mètres sous 1 km et en hectares sous 1 km²', () => {
    expect(formaterDistance(0.5)).toBe('500 m');
    expect(formaterDistance(41.43)).toBe('41,4 km');
    expect(formaterSurface(0.25)).toBe('25,0 ha');
  });
});

describe('calculerResultat (E7)', () => {
  it('rien à afficher en mode sélection ou sans point', () => {
    expect(calculerResultat('selection', [THIES], 5, structures)).toBeNull();
    expect(calculerResultat('distance', [], 5, structures)).toBeNull();
  });

  it('distance Thiès–Mbour ≈ 41,6 km sur la sphère (à recouper avec QGIS, ellipsoïde)', () => {
    const r = calculerResultat('distance', [THIES, [-16.9667, 14.4167]], 5, structures);
    expect(r?.valeur).toBe('41,6 km');
  });

  it('zone tampon de 5 km : 2 structures (1 hôpital, 1 poste)', () => {
    const r = calculerResultat('tampon', [THIES], 5, structures);
    expect(r?.structures.map((x) => x.properties.id)).toEqual(['a', 'b']);
    expect(r?.parType.get('poste')).toBe(1);
  });

  it('surface : compte les structures dans le polygone', () => {
    const carre: Array<[number, number]> = [
      [-17, 14.7],
      [-16.85, 14.7],
      [-16.85, 14.85],
      [-17, 14.85],
    ];
    const r = calculerResultat('surface', carre, 5, structures);
    expect(r?.structures).toHaveLength(2);
    expect(r?.valeur).toMatch(/km²$/);
  });
});
