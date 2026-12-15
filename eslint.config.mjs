import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Past designs of the site, frozen as built (scripts/archive-site.mjs).
    'public/archive/**',
    // Seal Smack's Vite build: minified output, its source lives in app-seal-smack.
    'public/games/seal-smack/assets/**',
  ]),
]);

export default eslintConfig;
