import js from '@eslint/js';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default defineConfig([
  // Ignore generated files
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/.vite/**',
      '**/generated/**',
    ],
  },

  // Base JavaScript rules
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,tsx}'],
    ...js.configs.recommended,
    rules: {
      ...js.configs.recommended.rules,
      eqeqeq: 'error',
      curly: 'error',
      'no-debugger': 'error',
      'prefer-const': 'error',
    },
  },

  // TypeScript rules
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.{ts,tsx}'],
  })),

  // Browser environment
  {
    files: ['apps/web/src/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
    },
  },

  // Node.js environment
  {
    files: ['apps/api/**/*.{js,mjs,cjs,ts}', '*.config.{js,mjs,cjs}', 'eslint.config.mjs'],
    languageOptions: {
      globals: globals.node,
    },
  },

  // React + TypeScript rules
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [eslintReact.configs['recommended-typescript']],
  },

  // Disable ESLint rules conflicting with Prettier
  eslintConfigPrettier,
]);
