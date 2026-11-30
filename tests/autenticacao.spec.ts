import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { ADMIN } from '@dados/credenciais';

const credenciaisInvalidas = [
  { caso: 'senha errada', corpo: { username: ADMIN.username, password: 'senha-errada' } },
  { caso: 'usuário que não existe', corpo: { username: 'nao-existe', password: ADMIN.password } },
  { caso: 'corpo vazio', corpo: {} },
];

test.describe('Autenticação — POST /auth', () => {
  test('[CT-AUT-01] credenciais válidas: 200 e token no contrato @smoke', async ({ api }) => {
    const resposta = await api.criarToken(ADMIN);

    expect(resposta.status()).toBe(200);
    expect<unknown>(await resposta.json()).toSeguirContrato('Token');
  });

  test('[CT-AUT-02] cada autenticação gera um token novo', async ({ api }) => {
    const primeiro = (await (await api.criarToken(ADMIN)).json()).token;
    const segundo = (await (await api.criarToken(ADMIN)).json()).token;

    expect(segundo).not.toBe(primeiro);
  });

  for (const { caso, corpo } of credenciaisInvalidas) {
    test(`[CT-AUT-03] ${caso} → 401 Unauthorized`, async ({ api }) => {
      const resposta = await api.criarToken(corpo);

      defeito('BUG-15', 'credencial inválida responde 200 com {"reason":"Bad credentials"} em vez de 401');
      expect(resposta.status()).toBe(401);
    });

    test(`[CT-AUT-04] ${caso} não recebe token`, async ({ api }) => {
      const resposta = await api.criarToken(corpo);

      expect(await resposta.json()).not.toHaveProperty('token');
    });
  }
});
