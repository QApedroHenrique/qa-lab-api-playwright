/**
 * Contratos em JSON Schema, escritos A PARTIR DA DOCUMENTAÇÃO OFICIAL (/apidoc), e não copiados de uma
 * resposta. Se o contrato viesse da própria resposta, ele aprovaria qualquer coisa que a API devolvesse.
 *
 * - Campos e tipos: os "Success 200" de cada endpoint.
 * - Datas: "Format must be CCYY-MM-DD" (format: "date"). Isso também pega uma data corrompida como "0NaN-aN-aN".
 * - additionalProperties: false, para a API não vazar campos que não estão no contrato.
 */
const reserva = {
  type: 'object',
  additionalProperties: false,
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates', 'additionalneeds'],
  properties: {
    firstname: { type: 'string' },
    lastname: { type: 'string' },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: {
      type: 'object',
      additionalProperties: false,
      required: ['checkin', 'checkout'],
      properties: {
        checkin: { type: 'string', format: 'date' },
        checkout: { type: 'string', format: 'date' },
      },
    },
    additionalneeds: { type: 'string' },
  },
} as const;

export const ESQUEMAS = {
  /** GET /booking/:id, PUT e PATCH */
  Reserva: reserva,
  /** POST /booking */
  ReservaCriada: {
    type: 'object',
    additionalProperties: false,
    required: ['bookingid', 'booking'],
    properties: { bookingid: { type: 'integer', minimum: 1 }, booking: reserva },
  },
  /** GET /booking */
  ListaDeIds: {
    type: 'array',
    items: {
      type: 'object',
      additionalProperties: false,
      required: ['bookingid'],
      properties: { bookingid: { type: 'integer', minimum: 1 } },
    },
  },
  /** POST /auth */
  Token: {
    type: 'object',
    additionalProperties: false,
    required: ['token'],
    properties: { token: { type: 'string', minLength: 1 } },
  },
} as const;

export type NomeDoContrato = keyof typeof ESQUEMAS;
