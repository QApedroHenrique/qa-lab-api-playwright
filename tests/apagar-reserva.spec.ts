import { test, expect } from '@suporte/fixtures';
import { defeito } from '@suporte/defeito';
import { comToken } from '@dados/credenciais';

test.describe('Apagar reserva — DELETE /booking/:id', () => {
  test('[CT-APA-01] com token: 201 e, depois, a reserva não existe mais (404)', async ({ api, reserva, token }) => {
    const resposta = await api.apagarReserva(reserva.id, comToken(token));

    expect(resposta.status()).toBe(201); // o exemplo da documentação mostra 201 Created (ver OBS-01)
    expect((await api.buscarReserva(reserva.id)).status()).toBe(404);
  });

  test('[CT-APA-02] sem credencial → 403 e a reserva continua existindo', async ({ api, reserva }) => {
    const resposta = await api.apagarReserva(reserva.id);

    expect(resposta.status()).toBe(403);
    expect((await api.buscarReserva(reserva.id)).status()).toBe(200);
  });

  test('[CT-APA-03] apagar uma reserva que já foi apagada → 404', async ({ api, reserva, token }) => {
    const primeira = await api.apagarReserva(reserva.id, comToken(token));
    expect(primeira.status()).toBe(201);

    const segunda = await api.apagarReserva(reserva.id, comToken(token));

    defeito('BUG-16', 'operação em id inexistente responde 405 Method Not Allowed em vez de 404');
    expect(segunda.status()).toBe(404);
  });
});
