import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['offline/sw.js'],
    languageOptions: { globals: { ...globals.serviceworker } },
  },
  {
    // In tests a wrong assumption fails the test anyway, so `!` only removes noise.
    files: ['tests/**/*.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    // AGENTS.md §3: core is pure logic and imports nothing from the outer layers.
    files: ['src/core/**/*.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['phaser', 'phaser/*'], message: 'core must not depend on Phaser.' },
            { group: ['**/ui/**', '**/services/**', '**/content/**', '**/config/**', '**/main'], message: 'core imports nothing from other layers; pass values in.' },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'fetch'],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the injected Rng so tests can seed it.' },
        { object: 'Date', property: 'now', message: 'Time comes in through tick(dtMs).' },
      ],
    },
  },
  {
    files: ['src/content/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['phaser', '**/ui/**', '**/services/**'], message: 'content may only use core types.' }] },
      ],
    },
  },
);
