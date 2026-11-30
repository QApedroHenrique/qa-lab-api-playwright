import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { ADMIN, basic, comToken } from '@dados/credenciais';
import { novaReserva } from '@dados/reservas';
import type { ApiReservas } from '@cliente/ApiReservas';

type Cabecalhos = Record<string, string>;
const ID_INEXISTENTE = 2_000_000_000;

test.describe('Atualizar reserva — PUT e PATCH /booking/:id', () => {
  test('[CT-ATU-01] PUT com token (cookie): 200, corpo e GET iguais ao enviado', async ({ api, reserva, token }) => {
    const nova = novaReserva({ totalprice: 1200, depositpaid: false, additionalneeds: 'Vista para o mar' });

    const resposta = await api.atualizarReserva(reserva.id, nova, comToken(token));

    expect(resposta.status()).toBe(200);
    const corpo = await resposta.json();
    expect<unknown>(corpo).toSeguirContrato('Reserva');
    expect(corpo).toEqual(nova);
    expect(await (await api.buscarReserva(reserva.id)).json()).toEqual(nova);
  });

  test('[CT-ATU-02] PUT com Authorization: Basic (alternativa documentada ao token)', async ({ api, reserva }) => {
    const nova = novaReserva();

    const resposta = await api.atualizarReserva(reserva.id, nova, basic(ADMIN.username, ADMIN.password));

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual(nova);
  });

  const semPermissao = [
    { caso: 'sem credencial', cabecalhos: {} },
    { caso: 'com token inválido', cabecalhos: comToken('token-que-nao-existe') },
    { caso: 'com Basic de senha errada', cabecalhos: basic(ADMIN.username, 'senha-errada') },
  ];
  for (const { caso, cabecalhos } of semPermissao) {
    test(`[CT-ATU-03] PUT ${caso} → 403 e a reserva continua igual`, async ({ api, reserva }) => {
      const resposta = await api.atualizarReserva(reserva.id, novaReserva(), cabecalhos);

      expect(resposta.status()).toBe(403);
      expect(await (await api.buscarReserva(reserva.id)).json()).toEqual(reserva.dados);
    });
  }

  test('[CT-ATU-04] PUT incompleto → 400 e a reserva continua igual', async ({ api, reserva, token }) => {
    const resposta = await api.atualizarReserva(reserva.id, { firstname: 'Só o nome' }, comToken(token));

    expect(resposta.status()).toBe(400);
    expect(await (await api.buscarReserva(reserva.id)).json()).toEqual(reserva.dados);
  });

  test('[CT-ATU-05] PATCH altera só o campo enviado', async ({ api, reserva, token }) => {
    const resposta = await api.atualizarParcialmente(reserva.id, { totalprice: 777 }, comToken(token));

    expect(resposta.status()).toBe(200);
    const esperado = { ...reserva.dados, totalprice: 777 };
    expect(await resposta.json()).toEqual(esperado);
    expect(await (await api.buscarReserva(reserva.id)).json()).toEqual(esperado);
  });

  test('[CT-ATU-06] PATCH sem credencial → 403 e a reserva continua igual', async ({ api, reserva }) => {
    const resposta = await api.atualizarParcialmente(reserva.id, { totalprice: 1 });

    expect(resposta.status()).toBe(403);
    expect(await (await api.buscarReserva(reserva.id)).json()).toEqual(reserva.dados);
  });

  test('[CT-ATU-07] PATCH só com o checkin preserva o checkout', async ({ api, reserva, token }) => {
    const resposta = await api.atualizarParcialmente(
      reserva.id,
      { bookingdates: { checkin: '2031-05-11' } },
      comToken(token),
    );
    expect(resposta.status()).toBe(200);

    defeito('BUG-02', 'PATCH parcial das datas corrompe a outra data para "0NaN-aN-aN"');
    const gravada = await (await api.buscarReserva(reserva.id)).json();
    expect(gravada.bookingdates).toEqual({ checkin: '2031-05-11', checkout: reserva.dados.bookingdates.checkout });
  });

  const operacoes = [
    { operacao: 'PUT', executar: (api: ApiReservas, auth: Cabecalhos) => api.atualizarReserva(ID_INEXISTENTE, novaReserva(), auth) },
    { operacao: 'PATCH', executar: (api: ApiReservas, auth: Cabecalhos) => api.atualizarParcialmente(ID_INEXISTENTE, { totalprice: 1 }, auth) },
  ];
  for (const { operacao, executar } of operacoes) {
    test(`[CT-ATU-08] ${operacao} em reserva que não existe → 404`, async ({ api, token }) => {
      const resposta = await executar(api, comToken(token));

      defeito('BUG-16', 'operação em id inexistente responde 405 Method Not Allowed em vez de 404');
      expect(resposta.status()).toBe(404);
    });
  }
});
