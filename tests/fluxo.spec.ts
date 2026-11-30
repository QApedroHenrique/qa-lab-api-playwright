import { test, expect } from '@suporte/fixtures';
import { ADMIN, comToken } from '@dados/credenciais';
import { novaReserva } from '@dados/reservas';

test.describe('Ciclo de vida de uma reserva', () => {
  test('[CT-FLX-01] criar → autenticar → atualizar → atualizar parcialmente → apagar → 404 @smoke', async ({ api }) => {
    const original = novaReserva();
    const alterada = novaReserva({ totalprice: 990, depositpaid: false, additionalneeds: 'Berço' });

    const criada = await api.criarReserva(original);
    expect(criada.status()).toBe(200);
    const { bookingid: id } = await criada.json();

    const autenticacao = await api.criarToken(ADMIN);
    expect(autenticacao.status()).toBe(200);
    const auth = comToken((await autenticacao.json()).token);

    const atualizada = await api.atualizarReserva(id, alterada, auth);
    expect(atualizada.status()).toBe(200);
    expect(await atualizada.json()).toEqual(alterada);

    const parcial = await api.atualizarParcialmente(id, { additionalneeds: 'Late checkout' }, auth);
    expect(parcial.status()).toBe(200);
    expect(await parcial.json()).toEqual({ ...alterada, additionalneeds: 'Late checkout' });

    const apagada = await api.apagarReserva(id, auth);
    expect(apagada.status()).toBe(201); // é o que a documentação mostra no exemplo (ver OBS-01)

    const depois = await api.buscarReserva(id);
    expect(depois.status()).toBe(404);
  });
});
