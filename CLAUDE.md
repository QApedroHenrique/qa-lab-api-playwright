# QA Lab — Testes de API com Playwright

Testes de API da **Restful-Booker** (https://restful-booker.herokuapp.com), uma API pública de reservas de hotel,
que é o sistema sob teste. A API não é nossa: não dá para mudar o código dela, só testar.
Tudo em português (código, docs, commits).

## Stack
Node 20+ · Playwright Test (só `request`, sem navegador) · TypeScript (strict) · Ajv (JSON Schema) ·
ESLint (typescript-eslint + eslint-plugin-playwright) · GitHub Actions + Pages.

## Comandos
| Comando | Uso |
|---|---|
| `npm test` | Suíte completa (~15 s) |
| `npm run test:smoke` | Caminho crítico (`@smoke`) |
| `npx playwright test -g "CT-CRI"` | Um grupo de casos |
| `npm run lint` · `npm run typecheck` | Qualidade do código de teste |
| `npm run docs:verificar` | Rastreabilidade testes × `docs/casos-de-teste.md` × `docs/relatorio-de-defeitos.md` |

## Onde fica cada coisa
- `src/cliente/ApiReservas.ts`: um método por operação (o "Page Object" da API). Registra os ids criados e apagados.
- `src/contratos/`: JSON Schemas escritos **a partir da documentação** + matcher `toSeguirContrato`
  (use `expect<unknown>(corpo)`, porque com `any` o Playwright esconde matchers customizados).
- `src/suporte/fixtures.ts`: `api` (apaga no fim tudo o que o teste criou), `token`, `reserva`; diagnóstico de reinício da base.
- `src/suporte/defeito.ts`: `defeito('BUG-NN', resumo)`.
- `src/dados/`: fábrica de reservas com nome único, credenciais públicas da documentação.
- `docs/casos-de-teste.md` (CT-XXX-NN), `docs/relatorio-de-defeitos.md` (BUG-NN, OBS-NN), `docs/plano-de-teste.md`.

## Regras que não podem ser quebradas
- **Ambiente público e compartilhado:** nunca ler, alterar ou apagar reserva que o teste não criou. Filtros sempre
  combinados com o nome único da reserva do teste.
- Oráculo independente: o esperado vem da documentação, da RFC 9110 ou do payload enviado. **Nunca da própria resposta.**
- Defeito da API = teste do comportamento CORRETO + `defeito('BUG-NN', ...)` chamado **depois** das pré-condições e
  logo antes da asserção do defeito + linha no relatório. Nunca "ajustar" o teste para o bug passar.
- Nada de `if` em teste, espera fixa ou retentativa. Falha instável se investiga pelo trace; reinício da base
  pública é anotado pela fixture, não escondido.

## Convenções de teste
- Todo teste tem ID no nome: `test('[CT-CRI-05] ...')`. Prefixos: FLX, CRI, CON, LIS, ATU, APA, AUT, SEG, SAU.
- Teste novo ⇒ linha nova em `docs/casos-de-teste.md` (ID, cenário, técnica ISTQB, prioridade 🔴🟡🟢, defeito).
- `@smoke` no título marca o caminho crítico.

## Fluxo de trabalho com skills
Para qualquer mudança não trivial, usar em ordem: `/task` → `/plano` → `/questionar` → `/feature` → `/revisar`.
Os artefatos ficam em `.claude/tasks/<slug>/` (`task.md`, `plano.md`, `questoes.md`, `revisao.md`).
