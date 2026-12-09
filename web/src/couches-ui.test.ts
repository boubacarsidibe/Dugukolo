import { describe, expect, it } from 'vitest';
import { proprietesOpacite } from './couches-ui';

describe('proprietesOpacite (DGK-502)', () => {
  it('donne la bonne propriété selon le type de couche', () => {
    expect(proprietesOpacite('circle')).toEqual(['circle-opacity', 'circle-stroke-opacity']);
    expect(proprietesOpacite('fill')).toEqual(['fill-opacity']);
    expect(proprietesOpacite('background')).toEqual([]);
  });
});
