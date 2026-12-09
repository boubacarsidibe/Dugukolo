import { describe, expect, it } from 'vitest';
import { cranLePlusProche, cranSuivant, hauteursCrans } from './tiroir';

describe('tiroir du téléphone (DGK-506)', () => {
  it('calcule les crans pour un écran de 812 px', () => {
    expect(hauteursCrans(812)).toEqual({ replie: 150, moitie: 406, plein: 748 });
  });

  it('se cale sur le cran le plus proche quand on lâche', () => {
    expect(cranLePlusProche(200, 812)).toBe('replie');
    expect(cranLePlusProche(450, 812)).toBe('moitie');
    expect(cranLePlusProche(700, 812)).toBe('plein');
  });

  it('un appui fait tourner les crans', () => {
    expect(cranSuivant('replie')).toBe('moitie');
    expect(cranSuivant('moitie')).toBe('plein');
    expect(cranSuivant('plein')).toBe('replie');
  });
});
