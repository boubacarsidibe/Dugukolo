import type { Feature, FeatureCollection, Point } from 'geojson';

/** Les trois types de structures de santé de la V1. */
export type TypeSante = 'hopital' | 'centre' | 'poste';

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
