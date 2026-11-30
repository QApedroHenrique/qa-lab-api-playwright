import type { APIRequestContext, APIResponse } from '@playwright/test';

type Cabecalhos = Record<string, string>;
export interface FiltrosDeReserva {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
}

/**
 * Cliente da Restful-Booker: o equivalente a um Page Object para API. Um método por operação, com o nome
 * de negócio, devolvendo a resposta crua. As asserções ficam no teste.
 *
 * Também guarda o id de toda reserva que a API aceitou (inclusive as que ela NÃO deveria ter aceitado, por
 * causa de um defeito), para a fixture apagar tudo no fim. Ninguém deixa lixo no ambiente público.
 */
export class ApiReservas {
  readonly idsCriados = new Set<number>();
  /** Reservas que o próprio teste apagou (para distinguir de reserva que sumiu por reinício do ambiente). */
  readonly idsApagados = new Set<number>();

  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  criarToken(credenciais: unknown): Promise<APIResponse> {
    return this.request.post('/auth', { data: credenciais });
  }

  /** Aceita qualquer corpo (inclusive inválido, de propósito) e headers extras (ex.: XML). */
  async criarReserva(corpo: unknown, cabecalhos: Cabecalhos = {}): Promise<APIResponse> {
    const opcoes =
      typeof corpo === 'string'
        ? { data: corpo, headers: { 'Content-Type': 'application/json', ...cabecalhos } }
        : { data: corpo, headers: cabecalhos };
    const resposta = await this.request.post('/booking', opcoes);
    await this.registrarId(resposta);
    return resposta;
  }

  buscarReserva(id: number | string, cabecalhos: Cabecalhos = {}): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers: cabecalhos });
  }

  /** Filtros como objeto, ou a query string crua (para os testes de injeção). */
  listarIds(filtros: FiltrosDeReserva | string = {}): Promise<APIResponse> {
    return typeof filtros === 'string'
      ? this.request.get(`/booking?${filtros}`)
      : this.request.get('/booking', { params: { ...filtros } });
  }

  atualizarReserva(id: number, corpo: unknown, cabecalhos: Cabecalhos = {}): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: corpo, headers: cabecalhos });
  }

  atualizarParcialmente(id: number, corpo: unknown, cabecalhos: Cabecalhos = {}): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: corpo, headers: cabecalhos });
  }

  async apagarReserva(id: number, cabecalhos: Cabecalhos = {}): Promise<APIResponse> {
    const resposta = await this.request.delete(`/booking/${id}`, { headers: cabecalhos });
    if (resposta.ok()) this.idsApagados.add(id);
    return resposta;
  }

  /**
   * Ids de uma resposta de listagem. Resposta que não é lista JSON (ex.: 400 depois de um defeito corrigido)
   * vira lista vazia, para o teste olhar só "a reserva aparece ou não".
   */
  async idsDaLista(resposta: APIResponse): Promise<number[]> {
    try {
      const corpo: unknown = await resposta.json();
      return Array.isArray(corpo) ? corpo.map((item: { bookingid: number }) => item.bookingid) : [];
    } catch {
      return [];
    }
  }

  private async registrarId(resposta: APIResponse): Promise<void> {
    if (resposta.status() !== 200) return;
    const texto = await resposta.text();
    const id = Number(/"bookingid":\s*(\d+)/.exec(texto)?.[1] ?? /<bookingid>(\d+)<\/bookingid>/.exec(texto)?.[1]);
    if (Number.isInteger(id)) this.idsCriados.add(id);
  }
}
