import { test as base } from '@playwright/test';
import { ApiReservas } from '@cliente/ApiReservas';
import { ADMIN, basic } from '@dados/credenciais';
import { novaReserva, type Reserva } from '@dados/reservas';
import { expect } from '@contratos/matchers';

interface Fixtures {
  /** Cliente da API. No fim do teste, apaga toda reserva que ele criou. */
  api: ApiReservas;
  /** Token válido de `POST /auth`. */
  token: string;
  /** Uma reserva válida já criada para o teste, com os dados enviados (o oráculo). */
  reserva: { id: number; dados: Reserva };
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    const api = new ApiReservas(request);
    await use(api);
    // Limpeza do ambiente público. 403/404/405 aqui não importam: a reserva pode já ter sido apagada pelo teste.
    await Promise.all([...api.idsCriados].map((id) => api.apagarReserva(id, basic(ADMIN.username, ADMIN.password))));
  },

  token: async ({ api }, use) => {
    const resposta = await api.criarToken(ADMIN);
    expect(resposta.status(), 'pré-condição: autenticar com as credenciais da documentação').toBe(200);
    await use((await resposta.json()).token);
  },

  reserva: async ({ api }, use, testInfo) => {
    const dados = novaReserva();
    const resposta = await api.criarReserva(dados);
    expect(resposta.status(), 'pré-condição: criar a reserva do teste').toBe(200);
    const id: number = (await resposta.json()).bookingid;
    await use({ id, dados });

    // Diagnóstico, não disfarce: a API pública REINICIA a base de tempos em tempos (apaga reservas e tokens).
    // Se o teste falhou e a reserva dele sumiu sem que ele a tenha apagado, o relatório diz isso na hora.
    // A falha continua sendo falha: nada é repetido nem escondido.
    const falhou = testInfo.status !== testInfo.expectedStatus;
    if (falhou && !api.idsApagados.has(id) && (await api.buscarReserva(id)).status() === 404) {
      testInfo.annotations.push({
        type: 'ambiente reiniciado',
        description: `A reserva ${id} sumiu durante o teste sem ter sido apagada por ele: a base pública foi reiniciada no meio da execução (OBS-03). Não indica defeito da API nem do teste.`,
      });
    }
  },
});

export { expect };
