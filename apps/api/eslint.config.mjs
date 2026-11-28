import baseConfig from '@vesper-s/config/eslint/base';

export default [
  ...baseConfig,
  {
    rules: {
      // NestJS dependency injection relies on runtime class references in constructor
      // parameters; forcing `import type` would strip them.
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
];
