import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettier from 'eslint-config-prettier';

export default [
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/coverage/**', 'apps/api/storage/**'],
  },
  js.configs.recommended,

  // Shared rules for every JavaScript file in the repository.
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^[A-Z_]' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },

  // Node.js code: API, database scripts, repository scripts, config files.
  {
    files: [
      'apps/api/**/*.js',
      'database/**/*.js',
      'scripts/**/*.js',
      'packages/shared/**/*.js',
      '*.config.js',
      'apps/web/vite.config.js',
    ],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  // CLI scripts are allowed to print.
  {
    files: ['database/**/*.js', 'scripts/**/*.js'],
    rules: { 'no-console': 'off' },
  },

  // Browser code: the React application.
  {
    files: ['apps/web/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  // Tests.
  {
    files: ['**/*.test.{js,jsx}', '**/test/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },

  // Must stay last: turns off rules that conflict with Prettier.
  prettier,
];
