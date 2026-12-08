import { defineConfig } from 'vitest/config';

// Vite sert l'application en développement et produit le site statique (dossier dist/).
// Vitest réutilise la même configuration pour les tests.
export default defineConfig({
  // Chemins relatifs : le site fonctionne aussi depuis un sous-dossier (ex. GitHub Pages).
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
    // MapLibre fait ~1 Mo minifié (~300 Ko gzip) : c'est attendu, on évite l'avertissement à 500 Ko.
    // Notre propre code doit, lui, rester petit (budget suivi dans DGK-093).
    chunkSizeWarningLimit: 1200,
    // MapLibre pèse lourd : on le met dans un fichier à part, mis en cache séparément.
    rollupOptions: {
      output: {
        manualChunks: (id: string) => (id.includes('node_modules/maplibre-gl') ? 'maplibre' : undefined),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
