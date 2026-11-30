import { randomUUID } from 'node:crypto';

/** Formato da reserva segundo a documentação oficial (`/apidoc`). Datas no formato CCYY-MM-DD. */
export interface Reserva {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

/**
 * Sufixo único por reserva. A API é PÚBLICA e compartilhada: outras pessoas criam reservas ao mesmo tempo.
 * Com um nome que ninguém mais usa, os filtros do teste só encontram o que o próprio teste criou.
 */
export const nomeUnico = (prefixo = 'QA'): string => `${prefixo}${randomUUID().replaceAll('-', '').slice(0, 12)}`;

/** Reserva válida e completa. Datas num futuro distante, que ninguém mais usa. */
export function novaReserva(sobrescrever: Partial<Reserva> = {}): Reserva {
  return {
    firstname: nomeUnico('Hospede'),
    lastname: nomeUnico('Teste'),
    totalprice: 450,
    depositpaid: true,
    bookingdates: { checkin: '2031-05-10', checkout: '2031-05-13' },
    additionalneeds: 'Café da manhã',
    ...sobrescrever,
  };
}

/** Remove um campo do objeto (para os casos de campo obrigatório ausente), sem mexer no original. */
export function semCampo<T extends object>(objeto: T, campo: string): Record<string, unknown> {
  const copia: Record<string, unknown> = structuredClone(objeto) as Record<string, unknown>;
  const [externo, interno] = campo.split('.');
  if (interno) delete (copia[externo] as Record<string, unknown>)[interno];
  else delete copia[externo];
  return copia;
}

/** Converte a reserva para o XML aceito pela API (`Content-Type: text/xml`). */
export function reservaEmXml(reserva: Reserva): string {
  return [
    '<booking>',
    `<firstname>${reserva.firstname}</firstname>`,
    `<lastname>${reserva.lastname}</lastname>`,
    `<totalprice>${reserva.totalprice}</totalprice>`,
    `<depositpaid>${reserva.depositpaid}</depositpaid>`,
    '<bookingdates>',
    `<checkin>${reserva.bookingdates.checkin}</checkin>`,
    `<checkout>${reserva.bookingdates.checkout}</checkout>`,
    '</bookingdates>',
    `<additionalneeds>${reserva.additionalneeds ?? ''}</additionalneeds>`,
    '</booking>',
  ].join('');
}
