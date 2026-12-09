/**
 * Format d'un manifeste de module (F10). Documenté dans docs/modules.md.
 */
export interface CoucheModule {
  id: string;
  /** Nom affiché dans le panneau Couches (par défaut : l'id). */
  nom?: string;
  /** Adresse des données : fichier GeoJSON (relatif au site) ou `pmtiles://…`. */
  source: string;
  type: 'point' | 'ligne' | 'polygone';
  /**
   * Couche principale : ses points alimentent la liste, les filtres et les outils d'analyse.
   * Une seule par application en V1 (les structures de santé).
   */
  principale?: boolean;
  /** Affichée au chargement ? (par défaut : oui). */
  visible?: boolean;
  /** Attributs proposés comme filtres dans l'interface. */
  filtres?: string[];
  /** Couleur unique des objets (couches non principales). */
  style?: { couleur?: string };
}

export interface ManifesteModule {
  id: string;
  nom: string;
  version: string;
  couches: CoucheModule[];
}
