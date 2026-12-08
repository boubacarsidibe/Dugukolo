// ESLint relit le code et signale les erreurs probables (variable inutilisée, promesse oubliée…).
// Format « flat config » (ESLint 9+). Prettier s'occupe de la mise en forme, ESLint du fond.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'coverage/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: { globals: globals.browser },
  },
);
