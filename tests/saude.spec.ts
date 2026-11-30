import { test, expect } from '@suporte/fixtures';

test.describe('Saúde — GET /ping', () => {
  test('[CT-SAU-01] a API responde 201 Created (como o exemplo da documentação, ver OBS-01) @smoke', async ({ api }) => {
    const resposta = await api.ping();

    expect(resposta.status()).toBe(201);
  });
});
