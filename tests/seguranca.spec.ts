import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { novaReserva } from '@dados/reservas';

test.describe('Segurança', () => {
  // A reserva do teste tem nome único. Um filtro por nome que NÃO é o dela nunca deveria devolvê-la.
  // Com injeção de operador (NoSQL), "firstname diferente de X" devolve a base inteira.
  const injecoes = [
    { operador: '$ne (diferente de)', query: 'firstname[$ne]=valor-qualquer' },
    { operador: '$regex (qualquer texto)', query: 'firstname[$regex]=.*' },
    { operador: '$gt (maior que vazio)', query: 'firstname[$gt]=' },
  ];
  for (const { operador, query } of injecoes) {
    test(`[CT-SEG-01] operador NoSQL ${operador} no filtro não devolve reservas de outros nomes`, async ({ api, reserva }) => {
      const resposta = await api.listarIds(query);
      const ids = await api.idsDaLista(resposta);

      defeito('BUG-01', 'injeção de operador NoSQL no filtro: a consulta devolve a base inteira');
      expect(ids).not.toContain(reserva.id);
    });
  }

  test('[CT-SEG-02] injeção SQL clássica no filtro devolve lista vazia', async ({ api, reserva }) => {
    const resposta = await api.listarIds({ firstname: "x' OR '1'='1" });

    expect(resposta.status()).toBe(200);
    expect(await api.idsDaLista(resposta)).not.toContain(reserva.id);
  });

  test('[CT-SEG-03] erro interno não vaza stack trace nem detalhe do servidor', async ({ api }) => {
    const resposta = await api.criarReserva({ firstname: 123 }); // dispara o 500 do BUG-09

    expect(resposta.status()).toBeGreaterThanOrEqual(400);
    const corpo = await resposta.text();
    expect(corpo).not.toMatch(/at .+\.js|node_modules|TypeError|Cannot read|\/app\//);
  });

  test('[CT-SEG-04] a resposta não expõe a tecnologia do servidor (X-Powered-By)', async ({ api }) => {
    const resposta = await api.ping();
    expect(resposta.ok()).toBe(true);

    defeito('BUG-19', 'o header X-Powered-By: Express revela a tecnologia do servidor');
    expect(resposta.headers()).not.toHaveProperty('x-powered-by');
  });

  test('[CT-SEG-05] HTML e script no nome voltam literais e como JSON, nunca como text/html', async ({ api }) => {
    const nome = '<script>alert(1)</script>';
    const { bookingid } = await (await api.criarReserva(novaReserva({ firstname: nome }))).json();

    const resposta = await api.buscarReserva(bookingid);

    expect(resposta.headers()['content-type']).toContain('application/json');
    expect((await resposta.json()).firstname).toBe(nome);
  });
});
