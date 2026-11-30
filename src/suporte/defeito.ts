import { test } from '@playwright/test';

/**
 * Marca que, A PARTIR DESTE PONTO, o teste deve falhar por causa de um defeito conhecido da API
 * (docs/relatorio-de-defeitos.md). O teste descreve o comportamento CORRETO; o defeito faz ele falhar.
 *
 * Chame DEPOIS das pré-condições e logo antes da asserção do defeito: se a pré-condição quebrar (ex.: a
 * reserva não foi criada), o Playwright ainda não sabe que a falha era esperada e acusa erro de verdade.
 * Assim o teste de defeito não fica "verde" pelo motivo errado.
 *
 * Quando a API corrigir o defeito, o teste passa a passar, e o Playwright acusa "deveria ter falhado":
 * é o aviso para mover o BUG para "corrigidos" e tirar esta marcação.
 */
export function defeito(id: `BUG-${string}`, resumo: string): void {
  test.info().annotations.push({ type: 'defeito', description: `${id}: ${resumo}` });
  test.fail(true, `${id}: ${resumo}`);
}
