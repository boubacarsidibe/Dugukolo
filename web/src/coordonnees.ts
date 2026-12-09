/**
 * Coordonnées sous la souris (DGK-403).
 *
 * En EPSG:4326, une position = longitude (est-ouest) et latitude (nord-sud), en degrés décimaux.
 * Au Sénégal, la longitude est négative (à l'ouest du méridien de Greenwich) : on l'affiche
 * plutôt « 16,9259° O », plus lisible. 4 décimales ≈ 11 m : assez pour se repérer.
 */
export function formaterCoordonnees(lng: number, lat: number): string {
  const f = (v: number) =>
    Math.abs(v).toLocaleString('fr-FR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  return `${f(lat)}° ${lat >= 0 ? 'N' : 'S'} · ${f(lng)}° ${lng >= 0 ? 'E' : 'O'}`;
}
