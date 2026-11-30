import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { nomeUnico, novaReserva } from '@dados/reservas';
import type { ApiReservas } from '@cliente/ApiReservas';

/**
 * A base é pública: reservas de outras pessoas aparecem na listagem. Por isso todo filtro de data é
 * combinado com um nome que só este teste usa, e as asserções olham apenas os ids criados aqui.
 */
async function criarComDatas(api: ApiReservas, firstname: string, datas: Array<[string, string]>): Promise<number[]> {
  const ids: number[] = [];
  for (const [checkin, checkout] of datas) {
    const resposta = await api.criarReserva(novaReserva({ firstname, bookingdates: { checkin, checkout } }));
    expect(resposta.status(), 'pré-condição: criar a reserva do filtro').toBe(200);
    ids.push((await resposta.json()).bookingid);
  }
  return ids;
}

test.describe('Listar reservas — GET /booking', () => {
  test('[CT-LIS-01] lista segue o contrato e contém a reserva criada', async ({ api, reserva }) => {
    const resposta = await api.listarIds();

    expect(resposta.status()).toBe(200);
    expect<unknown>(await resposta.json()).toSeguirContrato('ListaDeIds');
    expect(await api.idsDaLista(resposta)).toContain(reserva.id);
  });

  test('[CT-LIS-02] filtro por nome e sobrenome devolve só a reserva criada', async ({ api, reserva }) => {
    const resposta = await api.listarIds({ firstname: reserva.dados.firstname, lastname: reserva.dados.lastname });

    expect(resposta.status()).toBe(200);
    expect(await api.idsDaLista(resposta)).toEqual([reserva.id]);
  });

  test('[CT-LIS-03] filtro por nome que ninguém usa → lista vazia', async ({ api }) => {
    const resposta = await api.listarIds({ firstname: nomeUnico('Ninguem') });

    expect(resposta.status()).toBe(200);
    expect(await resposta.json()).toEqual([]);
  });

  test('[CT-LIS-04] filtro checkin (maior ou igual) inclui a reserva com checkin na data exata', async ({ api }) => {
    const nome = nomeUnico('Filtro');
    const [noDia, depois] = await criarComDatas(api, nome, [
      ['2031-03-15', '2031-03-20'],
      ['2031-03-16', '2031-03-21'],
    ]);

    const ids = await api.idsDaLista(await api.listarIds({ firstname: nome, checkin: '2031-03-15' }));
    expect(ids, 'checkin posterior à data do filtro').toContain(depois);

    defeito('BUG-12', 'o filtro checkin exclui a data exata: funciona como "maior que", não "maior ou igual"');
    expect(ids).toContain(noDia);
  });

  test('[CT-LIS-05] filtro checkin exclui reservas com checkin anterior', async ({ api }) => {
    const nome = nomeUnico('Filtro');
    const [antes, depois] = await criarComDatas(api, nome, [
      ['2031-03-14', '2031-03-19'],
      ['2031-03-16', '2031-03-21'],
    ]);

    const ids = await api.idsDaLista(await api.listarIds({ firstname: nome, checkin: '2031-03-15' }));

    expect(ids).toContain(depois);
    expect(ids).not.toContain(antes);
  });

  test('[CT-LIS-06] filtro checkout (maior ou igual) inclui posteriores e exclui anteriores', async ({ api }) => {
    const nome = nomeUnico('Filtro');
    const [antes, noDia, depois] = await criarComDatas(api, nome, [
      ['2031-03-14', '2031-03-19'],
      ['2031-03-15', '2031-03-20'],
      ['2031-03-16', '2031-03-21'],
    ]);

    const ids = await api.idsDaLista(await api.listarIds({ firstname: nome, checkout: '2031-03-20' }));
    expect(ids, 'checkout na data exata').toContain(noDia);

    defeito('BUG-13', 'o filtro checkout está invertido: devolve as datas menores ou iguais');
    expect(ids).toEqual(expect.arrayContaining([noDia, depois]));
    expect(ids).not.toContain(antes);
  });

  test('[CT-LIS-07] filtro com data inválida → 400', async ({ api }) => {
    const resposta = await api.listarIds({ checkin: 'ontem' });

    defeito('BUG-14', 'filtro com data inválida derruba o servidor (500) em vez de 400');
    expect(resposta.status()).toBe(400);
  });
});
