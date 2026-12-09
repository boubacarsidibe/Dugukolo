import { describe, expect, it } from 'vitest';
import { formaterCoordonnees } from './coordonnees';

describe('formaterCoordonnees (DGK-403)', () => {
  it('affiche Thiès en nord / ouest avec 4 décimales', () => {
    expect(formaterCoordonnees(-16.9259, 14.7886)).toBe('14,7886° N · 16,9259° O');
  });
  it("gère l'hémisphère sud et l'est", () => {
    expect(formaterCoordonnees(2.5, -3.25)).toBe('3,2500° S · 2,5000° E');
  });
});
