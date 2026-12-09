import type { Feature, FeatureCollection, Point } from 'geojson';

/** Types de structures de santé : la pyramide sanitaire publique + le privé. */
export type TypeSante = 'hopital' | 'centre' | 'poste' | 'prive';

/** Attributs d'une structure de santé, après nettoyage par le pipeline. */
export interface ProprietesSante {
  id: string;
  nom: string;
  type: TypeSante;
  departement: string;
  commune?: string;
  source: string;
}

export type StructureSante = Feature<Point, ProprietesSante>;
export type CollectionSante = FeatureCollection<Point, ProprietesSante>;
