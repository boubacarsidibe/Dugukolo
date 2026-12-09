/**
 * Tiroir du téléphone (« bottom sheet », DGK-506).
 *
 * Sur un petit écran, la colonne de gauche devient un panneau posé en bas, qu'on tire avec le
 * doigt. Il a trois positions (« crans ») : replié (on voit les chiffres clés), à moitié, plein
 * écran. Quand on lâche, il se cale sur le cran le plus proche. Un simple appui sur la poignée
 * passe au cran suivant.
 *
 * On utilise les « Pointer Events » : un seul code pour la souris, le doigt et le stylet.
 */

export type Cran = 'replie' | 'moitie' | 'plein';
const ORDRE: Cran[] = ['replie', 'moitie', 'plein'];

/** Requête média qui correspond au téléphone (même seuil que dans app.css). */
export const REQUETE_TELEPHONE = '(max-width: 640px)';

/** Hauteur de chaque cran, en pixels, pour une fenêtre haute de `hauteurFenetre` px. */
export function hauteursCrans(hauteurFenetre: number): Record<Cran, number> {
  return {
    replie: 150, // poignée + indicateurs
    moitie: Math.round(hauteurFenetre * 0.5),
    plein: hauteurFenetre - 64, // tout, sauf la barre de titre
  };
}

/** Cran le plus proche d'une hauteur donnée (là où le tiroir se cale quand on le lâche). */
export function cranLePlusProche(hauteur: number, hauteurFenetre: number): Cran {
  const h = hauteursCrans(hauteurFenetre);
  return ORDRE.reduce((meilleur, cran) =>
    Math.abs(h[cran] - hauteur) < Math.abs(h[meilleur] - hauteur) ? cran : meilleur,
  );
}

/** Cran suivant pour un appui sur la poignée : replié → moitié → plein → replié. */
export function cranSuivant(cran: Cran): Cran {
  return ORDRE[(ORDRE.indexOf(cran) + 1) % ORDRE.length] ?? 'replie';
}

export interface ControleTiroir {
  /** Replie le tiroir (ex. après avoir choisi une structure : on veut voir la carte). */
  replier(): void;
}

export function installerTiroir(tiroir: HTMLElement, poignee: HTMLElement): ControleTiroir {
  const telephone = window.matchMedia(REQUETE_TELEPHONE);
  let cran: Cran = 'replie';

  function poser(nouveau: Cran): void {
    cran = nouveau;
    tiroir.dataset.cran = cran;
    if (telephone.matches) tiroir.style.height = `${hauteursCrans(window.innerHeight)[cran]}px`;
    else tiroir.style.removeProperty('height'); // sur ordinateur, le CSS décide
    poignee.setAttribute('aria-label', cran === 'plein' ? 'Réduire le panneau' : 'Agrandir le panneau');
  }

  let depart: { y: number; hauteur: number } | null = null;
  let deplace = false;

  poignee.addEventListener('pointerdown', (e) => {
    if (!telephone.matches) return;
    depart = { y: e.clientY, hauteur: tiroir.getBoundingClientRect().height };
    deplace = false;
    poignee.setPointerCapture(e.pointerId); // on reçoit la suite du geste même hors de la poignée
    tiroir.classList.add('tiroir-glisse'); // pas d'animation pendant le geste
  });

  poignee.addEventListener('pointermove', (e) => {
    if (!depart) return;
    const delta = depart.y - e.clientY; // vers le haut = agrandir
    if (Math.abs(delta) > 6) deplace = true;
    const h = hauteursCrans(window.innerHeight);
    tiroir.style.height = `${Math.min(h.plein, Math.max(h.replie, depart.hauteur + delta))}px`;
  });

  const lacher = () => {
    if (!depart) return;
    tiroir.classList.remove('tiroir-glisse');
    const hauteur = tiroir.getBoundingClientRect().height;
    depart = null;
    poser(deplace ? cranLePlusProche(hauteur, window.innerHeight) : cranSuivant(cran));
  };
  poignee.addEventListener('pointerup', lacher);
  poignee.addEventListener('pointercancel', lacher);
  // Clavier : Entrée ou Espace sur la poignée (c'est un <button>) passent au cran suivant.
  poignee.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      poser(cranSuivant(cran));
    }
  });

  telephone.addEventListener('change', () => poser(cran));
  window.addEventListener('resize', () => poser(cran));
  poser(cran);

  return { replier: () => poser('replie') };
}
