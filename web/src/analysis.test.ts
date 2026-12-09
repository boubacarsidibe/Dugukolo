import { describe, expect, it } from 'vitest';
import type { FeatureCollection, Point, Position } from 'geojson';
import {
  areaKm2,
  bufferAround,
  countBy,
  distanceKm,
  emprise,
  lengthKm,
  pointsInPolygon,
  pointsWithinRadius,
} from './analysis';

// Valeurs de référence : à recouper avec QGIS (outil « Mesurer », ellipsoïde WGS 84).
const THIES: Position = [-16.9259, 14.7886];
const MBOUR: Position = [-16.9667, 14.4167];

const demo: FeatureCollection<Point, { nom: string; type: string }> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: THIES },
      properties: { nom: 'A', type: 'hopital' },
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-16.9, 14.8] },
      properties: { nom: 'B', type: 'poste' },
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: MBOUR },
      properties: { nom: 'C', type: 'poste' },
    },
  ],
};

describe('emprise', () => {
  it('englobe tous les points', () => {
    expect(emprise(demo)).toEqual([-16.9667, 14.4167, -16.9, 14.8]);
  });
});

describe('distanceKm (F6)', () => {
  it('donne environ 41,6 km entre Thiès et Mbour (sphère)', () => {
    expect(distanceKm(THIES, MBOUR)).toBeCloseTo(41.6, 1);
  });

  it('vaut 0 pour un même point', () => {
    expect(distanceKm(THIES, THIES)).toBe(0);
  });
});

describe('lengthKm (F6)', () => {
  it('additionne les segments', () => {
    const total = lengthKm([THIES, [-16.95, 14.6], MBOUR]);
    expect(total).toBeGreaterThan(distanceKm(THIES, MBOUR));
  });

  it('vaut 0 avec moins de deux points', () => {
    expect(lengthKm([THIES])).toBe(0);
  });
});

describe('areaKm2 (F6)', () => {
  it("mesure environ 1 km² pour un carré d'environ 1 km de côté près de l'équateur", () => {
    const d = 1 / 111.32; // ≈ 1 km en degrés à l'équateur
    expect(
      areaKm2([
        [0, 0],
        [d, 0],
        [d, d],
        [0, d],
      ]),
    ).toBeCloseTo(1, 1);
  });

  it('ferme le polygone tout seul et vaut 0 sous trois points', () => {
    expect(
      areaKm2([
        [0, 0],
        [1, 1],
      ]),
    ).toBe(0);
  });
});

describe('bufferAround et pointsWithinRadius (F7)', () => {
  it('produit un polygone', () => {
    expect(bufferAround(THIES, 5).geometry.type).toBe('Polygon');
  });

  it('garde les points à moins de 5 km, triés par distance', () => {
    const result = pointsWithinRadius(demo, THIES, 5);
    expect(result.map((f) => f.properties.nom)).toEqual(['A', 'B']);
    expect(result[0]?.distanceKm).toBe(0);
  });
});

describe('pointsInPolygon et countBy (F8)', () => {
  it('compte les points dans une zone tampon', () => {
    const zone = bufferAround(THIES, 5);
    const inside = pointsInPolygon(demo, zone);
    expect(inside).toHaveLength(2);
    expect(countBy(inside, 'type')).toEqual(
      new Map([
        ['hopital', 1],
        ['poste', 1],
      ]),
    );
  });
});
