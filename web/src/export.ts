/**
 * Export des résultats (F9) : GeoJSON pour les logiciels SIG (QGIS), CSV pour les tableurs.
 * Les fonctions produisent du texte ; le téléchargement est fait par `downloadText`.
 */
import type { Feature, FeatureCollection, Point } from 'geojson';

type Props = Record<string, string | number | boolean | null | undefined>;

export function toGeoJSON<P extends Props>(features: Array<Feature<Point, P>>): string {
  const collection: FeatureCollection<Point, P> = { type: 'FeatureCollection', features };
  return JSON.stringify(collection, null, 2);
}

/**
 * CSV avec `;` comme séparateur (Excel en français l'attend) et colonnes lon/lat ajoutées.
 * Le BOM UTF-8 au début permet à Excel d'afficher correctement les accents.
 */
export function toCSV<P extends Props>(features: Array<Feature<Point, P>>): string {
  const keys = Array.from(new Set(features.flatMap((f) => Object.keys(f.properties))));
  const header = [...keys, 'lon', 'lat'];
  const rows = features.map((f) => {
    const [lon, lat] = f.geometry.coordinates;
    return [...keys.map((k) => f.properties[k]), lon, lat].map(csvCell).join(';');
  });
  return '﻿' + [header.join(';'), ...rows].join('\r\n');
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Déclenche le téléchargement d'un texte dans le navigateur. */
export function downloadText(text: string, filename: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
