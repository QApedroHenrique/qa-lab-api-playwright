import { expect as expectBase } from '@playwright/test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { ESQUEMAS, type NomeDoContrato } from './esquemas';

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validadores = Object.fromEntries(
  Object.entries(ESQUEMAS).map(([nome, esquema]) => [nome, ajv.compile(esquema)]),
) as Record<NomeDoContrato, ReturnType<typeof ajv.compile>>;

/**
 * `expect<unknown>(corpo).toSeguirContrato("Reserva")`: quando falha, a mensagem diz QUAL campo violou o contrato
 * (ex.: `/booking/bookingdates/checkout deve ter o formato "date"`), em vez de só "false != true".
 * O `<unknown>` é necessário: com valor `any` (o tipo de `resposta.json()`), o Playwright esconde os matchers customizados.
 */
export const expect = expectBase.extend({
  toSeguirContrato(corpo: unknown, nome: NomeDoContrato) {
    const validar = validadores[nome];
    const pass = validar(corpo) === true;
    const problemas = (validar.errors ?? []).map((e) => `  • ${e.instancePath || '(raiz)'} ${e.message}`).join('\n');
    return {
      pass,
      name: 'toSeguirContrato',
      message: () =>
        pass
          ? `Esperava que o corpo NÃO seguisse o contrato "${nome}".`
          : `O corpo não segue o contrato "${nome}":\n${problemas}\n\nCorpo recebido:\n${JSON.stringify(corpo, null, 2)}`,
    };
  },
});
