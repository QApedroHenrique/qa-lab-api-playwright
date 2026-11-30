import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { novaReserva, reservaEmXml, semCampo } from '@dados/reservas';

test.describe('Criar reserva — POST /booking', () => {
  test('[CT-CRI-01] reserva completa: 200, contrato e corpo igual ao enviado @smoke', async ({ api }) => {
    const enviada = novaReserva();

    const resposta = await api.criarReserva(enviada);

    expect(resposta.status()).toBe(200);
    const corpo = await resposta.json();
    expect<unknown>(corpo).toSeguirContrato('ReservaCriada');
    expect(corpo.booking).toEqual(enviada);
  });

  test('[CT-CRI-02] ler depois de escrever: o GET devolve exatamente o que foi enviado', async ({ api }) => {
    const enviada = novaReserva();
    const { bookingid } = await (await api.criarReserva(enviada)).json();

    const lida = await api.buscarReserva(bookingid);

    expect(lida.status()).toBe(200);
    expect(await lida.json()).toEqual(enviada);
  });

  test('[CT-CRI-03] acentos, cedilha e emoji são preservados (UTF-8)', async ({ api }) => {
    const enviada = novaReserva({ lastname: 'Conceição Muñoz', additionalneeds: 'Café, pão de queijo e 🛏️ extra' });
    const { bookingid } = await (await api.criarReserva(enviada)).json();

    const lida = await (await api.buscarReserva(bookingid)).json();

    expect(lida.lastname).toBe('Conceição Muñoz');
    expect(lida.additionalneeds).toBe('Café, pão de queijo e 🛏️ extra');
  });

  test('[CT-CRI-04] criar em XML: enviada como text/xml, devolvida em XML com os mesmos dados', async ({ api }) => {
    const enviada = novaReserva();

    const resposta = await api.criarReserva(reservaEmXml(enviada), {
      'Content-Type': 'text/xml',
      Accept: 'application/xml',
    });

    expect(resposta.status()).toBe(200);
    const xml = await resposta.text();
    expect(xml).toMatch(/^<\?xml/);
    expect(xml).toMatch(/<bookingid>\d+<\/bookingid>/);
    expect(xml).toContain(`<firstname>${enviada.firstname}</firstname>`);
    expect(xml).toContain(`<checkout>${enviada.bookingdates.checkout}</checkout>`);
  });

  test('[CT-CRI-18] resposta em XML declara Content-Type de XML', async ({ api }) => {
    const resposta = await api.criarReserva(reservaEmXml(novaReserva()), {
      'Content-Type': 'text/xml',
      Accept: 'application/xml',
    });
    expect(resposta.status()).toBe(200);
    expect(await resposta.text()).toMatch(/^<\?xml/);

    defeito('BUG-20', 'o corpo é XML, mas o header diz Content-Type: text/html');
    expect(resposta.headers()['content-type']).toMatch(/^(application|text)\/xml/);
  });

  test('[CT-CRI-05] duas reservas idênticas recebem ids diferentes', async ({ api }) => {
    const enviada = novaReserva();

    const primeira = await (await api.criarReserva(enviada)).json();
    const segunda = await (await api.criarReserva(enviada)).json();

    expect(segunda.bookingid).not.toBe(primeira.bookingid);
  });

  test('[CT-CRI-06] corpo acima do limite do servidor → 413', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ additionalneeds: 'x'.repeat(200_000) }));

    expect(resposta.status()).toBe(413);
  });

  test('[CT-CRI-07] JSON malformado → 400', async ({ api }) => {
    const resposta = await api.criarReserva('{"firstname": "Ana", ');

    expect(resposta.status()).toBe(400);
  });

  for (const campo of ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates', 'bookingdates.checkin', 'bookingdates.checkout']) {
    test(`[CT-CRI-08] sem o campo obrigatório "${campo}" → 400`, async ({ api }) => {
      const corpo = semCampo(novaReserva(), campo);

      const resposta = await api.criarReserva(corpo);

      defeito('BUG-09', 'campo obrigatório ausente derruba o servidor (500) em vez de 400');
      expect(resposta.status()).toBe(400);
    });
  }

  test('[CT-CRI-09] sem additionalneeds, obrigatório na documentação → 400', async ({ api }) => {
    const resposta = await api.criarReserva(semCampo(novaReserva(), 'additionalneeds'));

    defeito('BUG-10', 'a API aceita a reserva sem additionalneeds, que a documentação lista como obrigatório');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-10] preço negativo → 400', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ totalprice: -50 }));

    defeito('BUG-05', 'preço negativo é aceito e gravado');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-11] preço decimal é gravado sem perda', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ totalprice: 99.99 }));
    expect(resposta.status()).toBe(200);

    defeito('BUG-06', 'preço decimal é truncado sem aviso (99,99 vira 99)');
    expect((await resposta.json()).booking.totalprice).toBe(99.99);
  });

  test('[CT-CRI-12] preço em texto → 400', async ({ api }) => {
    const resposta = await api.criarReserva({ ...novaReserva(), totalprice: 'cem reais' });

    defeito('BUG-07', 'preço em texto é aceito e gravado como null');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-13] depositpaid em texto → 400', async ({ api }) => {
    const resposta = await api.criarReserva({ ...novaReserva(), depositpaid: 'sim' });

    defeito('BUG-08', 'depositpaid "sim" é convertido para true sem aviso');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-14] checkout antes do checkin → 400', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ bookingdates: { checkin: '2031-05-13', checkout: '2031-05-10' } }));

    defeito('BUG-04', 'reserva com checkout anterior ao checkin é aceita');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-15] data inválida → 400, e nunca gravada como "0NaN-aN-aN"', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ bookingdates: { checkin: '2031-13-45', checkout: 'amanhã' } }));

    defeito('BUG-03', 'data inválida é aceita e gravada como "0NaN-aN-aN"');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-16] nome vazio → 400', async ({ api }) => {
    const resposta = await api.criarReserva(novaReserva({ firstname: '' }));

    defeito('BUG-11', 'reserva com nome vazio é aceita');
    expect(resposta.status()).toBe(400);
  });

  test('[CT-CRI-17] corpo em text/plain → 415', async ({ api }) => {
    const resposta = await api.criarReserva(JSON.stringify(novaReserva()), { 'Content-Type': 'text/plain' });

    defeito('BUG-17', 'Content-Type não suportado derruba o servidor (500) em vez de 415');
    expect(resposta.status()).toBe(415);
  });
});
