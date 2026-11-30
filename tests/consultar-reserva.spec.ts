import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';

test.describe('Consultar reserva — GET /booking/:id', () => {
  test('[CT-CON-01] reserva existente: 200, contrato e os dados enviados', async ({ api, reserva }) => {
    const resposta = await api.buscarReserva(reserva.id);

    expect(resposta.status()).toBe(200);
    const corpo = await resposta.json();
    expect<unknown>(corpo).toSeguirContrato('Reserva');
    expect(corpo).toEqual(reserva.dados);
  });

  test('[CT-CON-02] id que não existe → 404', async ({ api }) => {
    const resposta = await api.buscarReserva(2_000_000_000);

    expect(resposta.status()).toBe(404);
  });

  test('[CT-CON-03] id não numérico → 404', async ({ api }) => {
    const resposta = await api.buscarReserva('abc');

    expect(resposta.status()).toBe(404);
  });

  test('[CT-CON-04] Accept: application/xml devolve a reserva em XML', async ({ api, reserva }) => {
    const resposta = await api.buscarReserva(reserva.id, { Accept: 'application/xml' });

    expect(resposta.status()).toBe(200);
    const xml = await resposta.text();
    expect(xml).toMatch(/^<\?xml/);
    expect(xml).toContain(`<lastname>${reserva.dados.lastname}</lastname>`);
  });

  test('[CT-CON-05] Accept não suportado → 406 Not Acceptable', async ({ api, reserva }) => {
    const resposta = await api.buscarReserva(reserva.id, { Accept: 'text/plain' });

    defeito('BUG-18', 'Accept não suportado responde 418 "I\'m a Teapot" em vez de 406');
    expect(resposta.status()).toBe(406);
  });

  test('[CT-CON-06] resposta em XML declara Content-Type de XML', async ({ api, reserva }) => {
    const resposta = await api.buscarReserva(reserva.id, { Accept: 'application/xml' });
    expect(resposta.status()).toBe(200);
    expect(await resposta.text()).toMatch(/^<\?xml/);

    defeito('BUG-20', 'o corpo é XML, mas o header diz Content-Type: text/html');
    expect(resposta.headers()['content-type']).toMatch(/^(application|text)\/xml/);
  });
});
