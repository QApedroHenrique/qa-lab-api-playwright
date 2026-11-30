import { defineConfig } from '@playwright/test';

/**
 * Projeto Playwright SÓ de API: nenhum navegador é aberto. O `request` do Playwright faz as chamadas HTTP,
 * e o relatório HTML mostra cada requisição e resposta (inclusive no trace, quando um teste falha).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Sem retentativa: teste instável se investiga pelo trace, não se esconde com outra tentativa.
  retries: 0,
  // A API é pública e compartilhada (Heroku): poucos workers para não sobrecarregar o serviço de terceiros.
  workers: process.env.CI ? 4 : 3,
  timeout: 30_000,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'playwright-report/resultado.json' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com',
    // A documentação exige o Accept; cada teste pode sobrescrever (ex.: XML)
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'retain-on-failure',
  },
});
