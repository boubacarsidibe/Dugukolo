/**
 * Format d'un manifeste de module (F10). La forme définitive sera fixée en V1.5 ;
 * cette version suit l'exemple du plan (section 6).
 */
export interface CoucheModule {
  id: string;
  /** Adresse des tuiles, ex. `pmtiles://sante.pmtiles` ou un fichier GeoJSON. */
  source: string;
  type: 'point' | 'ligne' | 'polygone';
  /** Attributs proposés comme filtres dans l'interface. */
  filtres?: string[];
  style?: { couleur?: string; forme?: 'rond' | 'carre' };
}

export interface ManifesteModule {
  id: string;
  nom: string;
  version: string;
  couches: CoucheModule[];
}
