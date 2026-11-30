import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules', 'playwright-report', 'test-results', 'scripts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error', // nada de espera fixa
      'playwright/no-conditional-in-test': 'error', // teste sem "if": um caminho só, sempre o mesmo
      'playwright/no-focused-test': 'error', // nada de test.only esquecido
      'playwright/expect-expect': ['error', { assertFunctionNames: ['expect*'] }],
    },
  },
);
