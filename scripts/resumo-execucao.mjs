/**
 * Gera um resumo em Markdown a partir do JSON do Playwright (usado no resumo do job do GitHub Actions).
 * Uso: node scripts/resumo-execucao.mjs playwright-report/resultado.json
 */
import { readFileSync } from 'node:fs';

const relatorio = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { expected = 0, unexpected = 0, flaky = 0, skipped = 0, duration = 0 } = relatorio.stats ?? {};

// test.fail (defeito conhecido) que falhou como esperado conta como "expected" no Playwright: separamos aqui.
let defeitosConfirmados = 0;
// Falhas em que a fixture detectou que a base pública foi reiniciada no meio do teste (OBS-03).
const reinicios = [];
const visitar = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      if (t.expectedStatus === 'failed' && t.status === 'expected') defeitosConfirmados += 1;
      const anotacoes = [...(t.annotations ?? []), ...(t.results ?? []).flatMap((r) => r.annotations ?? [])];
      if (t.status === 'unexpected' && anotacoes.some((a) => a.type === 'ambiente reiniciado')) reinicios.push(spec.title);
    }
  }
  for (const filha of suite.suites ?? []) visitar(filha);
};
for (const suite of relatorio.suites ?? []) visitar(suite);

const status = unexpected === 0 ? '✅ Todos os testes se comportaram como esperado' : `❌ ${unexpected} teste(s) falharam`;
console.log(`## Resultado dos testes de API\n\n${status}\n`);
console.log('| Passou | Defeitos conhecidos confirmados (`test.fail`) | Falhou | Falhou com a base reiniciada no meio | Pulado | Duração |');
console.log('|---:|---:|---:|---:|---:|---:|');
console.log(
  `| ${expected - defeitosConfirmados} | ${defeitosConfirmados} | ${unexpected} | ${reinicios.length} | ${skipped} | ${(duration / 1000).toFixed(0)} s |`,
);
if (flaky) console.log(`\n⚠️ ${flaky} teste(s) instável(is). A suíte roda sem retentativa: investigar pelo trace.`);
if (reinicios.length) {
  console.log('\n**Falhas com a base pública reiniciada durante o teste** (ambiente, não defeito; ver OBS-03):');
  for (const titulo of reinicios) console.log(`- ${titulo}`);
}
