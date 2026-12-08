import { describe, expect, it } from 'vitest';
import { chargerModules, validerManifeste } from './loader';

describe('validerManifeste (F10)', () => {
  it('accepte le manifeste du module santé', () => {
    const m = validerManifeste({
      id: 'sante',
      nom: 'Structures de santé',
      version: '0.1.0',
      couches: [{ id: 'structures', source: 'pmtiles://sante.pmtiles', type: 'point' }],
    });
    expect(m.id).toBe('sante');
  });

  it('refuse un manifeste sans couche', () => {
    expect(() => validerManifeste({ id: 'x', nom: 'X', version: '1', couches: [] })).toThrow(/couches/);
  });

  it('refuse un type de couche inconnu', () => {
    expect(() =>
      validerManifeste({
        id: 'x',
        nom: 'X',
        version: '1',
        couches: [{ id: 'a', source: 's', type: 'raster' }],
      }),
    ).toThrow(/type/);
  });
});

describe('chargerModules (F10)', () => {
  it('trouve le module santé sans qu’il soit cité dans le code', () => {
    expect(chargerModules().map((m) => m.id)).toContain('sante');
  });
});
