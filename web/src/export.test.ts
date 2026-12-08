import { describe, expect, it } from 'vitest';
import type { Feature, Point } from 'geojson';
import { toCSV, toGeoJSON } from './export';

const features: Array<Feature<Point, { nom: string; type: string }>> = [
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-16.9, 14.8] },
    properties: { nom: 'Poste; Thiès', type: 'poste' },
  },
];

describe('toGeoJSON (F9)', () => {
  it('produit une FeatureCollection valide', () => {
    const parsed = JSON.parse(toGeoJSON(features));
    expect(parsed.type).toBe('FeatureCollection');
    expect(parsed.features).toHaveLength(1);
  });
});

describe('toCSV (F9)', () => {
  it('commence par le BOM et ajoute lon/lat', () => {
    const csv = toCSV(features);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('nom;type;lon;lat');
  });

  it('protège les cellules qui contiennent le séparateur', () => {
    expect(toCSV(features)).toContain('"Poste; Thiès";poste;-16.9;14.8');
  });
});
