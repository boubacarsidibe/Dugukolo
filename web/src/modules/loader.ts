/**
 * Chargeur de modules (F10).
 *
 * Idée clé : le noyau ne connaît aucun module à l'avance. Vite trouve tous les fichiers
 * `modules/<id>/manifest.json` au moment du build (`import.meta.glob`). Ajouter un dossier
 * avec un manifeste suffit pour ajouter un module : le code central ne change pas.
 */
import type { CoucheModule, ManifesteModule } from './types';

const TYPES_COUCHE = new Set(['point', 'ligne', 'polygone']);

/** Vérifie qu'un objet lu depuis un JSON respecte le format attendu. Lève une erreur claire sinon. */
export function validerManifeste(data: unknown, chemin = 'manifest.json'): ManifesteModule {
  const erreur = (message: string): never => {
    throw new Error(`Manifeste invalide (${chemin}) : ${message}`);
  };
  if (typeof data !== 'object' || data === null) erreur('ce doit être un objet JSON');
  const m = data as Record<string, unknown>;
  for (const champ of ['id', 'nom', 'version'] as const) {
    if (typeof m[champ] !== 'string' || m[champ] === '') erreur(`champ « ${champ} » manquant`);
  }
  if (!/^[a-z0-9-]+$/.test(m.id as string))
    erreur('« id » : lettres minuscules, chiffres et tirets seulement');
  if (!Array.isArray(m.couches) || m.couches.length === 0)
    erreur('« couches » doit contenir au moins une couche');
  (m.couches as unknown[]).forEach((c, i) => {
    const couche = c as Partial<CoucheModule>;
    if (typeof couche.id !== 'string') erreur(`couche ${i} : « id » manquant`);
    if (typeof couche.source !== 'string') erreur(`couche ${i} : « source » manquante`);
    if (!TYPES_COUCHE.has(couche.type as string))
      erreur(`couche ${i} : « type » doit être point, ligne ou polygone`);
  });
  return m as unknown as ManifesteModule;
}

/** Charge et valide tous les modules présents dans `src/modules/*\/manifest.json`. */
export function chargerModules(): ManifesteModule[] {
  const fichiers = import.meta.glob<{ default: unknown }>('./*/manifest.json', { eager: true });
  return Object.entries(fichiers)
    .map(([chemin, contenu]) => validerManifeste(contenu.default, chemin))
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
}
