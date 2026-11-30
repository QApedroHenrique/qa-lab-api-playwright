# Plano — Suíte de testes de API da Restful-Booker

## Arquivos
| Arquivo | Mudança |
|---|---|
| `package.json`, `tsconfig.json`, `eslint.config.mjs`, `playwright.config.ts` | Projeto Playwright **só de API** (sem navegador), TypeScript strict, ESLint com plugin do Playwright |
| `src/dados/credenciais.ts` · `src/dados/reservas.ts` | Credenciais públicas da documentação; fábrica de reservas com nome único |
| `src/cliente/ApiReservas.ts` | Cliente da API (o "Page Object" de API): um método por operação, guarda os ids que criou |
| `src/contratos/esquemas.ts` · `src/contratos/matchers.ts` | JSON Schemas escritos **a partir da documentação** + matcher `toSeguirContrato` (Ajv) |
| `src/suporte/fixtures.ts` · `src/suporte/defeito.ts` | Fixtures `api` (com limpeza automática), `token` e `reserva`; helper `defeito('BUG-NN')` |
| `tests/*.spec.ts` | Um arquivo por área: saude, autenticacao, criar, consultar, listar, atualizar, apagar, seguranca, fluxo |
| `scripts/verificar-rastreabilidade.mjs` · `scripts/resumo-execucao.mjs` | Reaproveitados do projeto E2E |
| `.github/workflows/api.yml` | Lint + tipos + rastreabilidade → testes → relatório no Pages; diário (API de terceiros) |
| `docs/` · `README.md` · `CLAUDE.md` | Plano de teste, casos, relatório de defeitos; skills adaptadas para API |

## Passos
1. Esqueleto e dependências; `npm run typecheck` e `npm run lint` vazios passando.
2. Dados → cliente → contratos → fixtures.
3. Specs na ordem: fluxo (smoke) → criar → consultar → listar → atualizar → apagar → autenticação → segurança → saúde.
4. Rodar cada spec com `--repeat-each=3` contra a API real (instabilidade de ambiente compartilhado).
5. Docs, CI, README.

## Casos de teste
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-FLX-01 | Ciclo de vida: criar → token → PUT → PATCH → DELETE → 404 `@smoke` | Transição de estado | 🔴 | |
| CT-CRI-01 | Criar reserva completa: 200, contrato e corpo igual ao enviado `@smoke` | Partição válida | 🔴 | |
| CT-CRI-02 | Ler depois de escrever: o GET devolve exatamente o que foi enviado | Oráculo pelo payload | 🔴 | |
| CT-CRI-03 | Acentos, cedilha e emoji preservados (UTF-8) | Partição válida | 🟡 | |
| CT-CRI-04 | Criar em XML (`text/xml` → `application/xml`) | Partição válida | 🟡 | |
| CT-CRI-05 | Duas reservas idênticas geram ids diferentes | Adivinhação de erro | 🟢 | |
| CT-CRI-06 | Corpo acima do limite → 413 | Valor-limite | 🟢 | |
| CT-CRI-07 | JSON malformado → 400 | Partição inválida | 🟡 | |
| CT-CRI-08 | Cada campo obrigatório ausente → 400 | Partição inválida | 🟡 | BUG-09 |
| CT-CRI-09 | Sem `additionalneeds` (obrigatório na doc) → 400 | Partição inválida | 🟢 | BUG-10 |
| CT-CRI-10 | Preço negativo → 400 | Valor-limite | 🔴 | BUG-05 |
| CT-CRI-11 | Preço decimal gravado sem perda | Partição válida | 🟡 | BUG-06 |
| CT-CRI-12 | Preço em texto → 400 | Partição inválida | 🟡 | BUG-07 |
| CT-CRI-13 | `depositpaid` em texto → 400 | Partição inválida | 🟡 | BUG-08 |
| CT-CRI-14 | Checkout antes do checkin → 400 | Tabela de decisão | 🟡 | BUG-04 |
| CT-CRI-15 | Data inválida → 400 (não gravar `0NaN-aN-aN`) | Partição inválida | 🔴 | BUG-03 |
| CT-CRI-16 | Nome vazio → 400 | Valor-limite | 🟡 | BUG-11 |
| CT-CRI-17 | Corpo em `text/plain` → 415 | Partição inválida | 🟢 | BUG-17 |
| CT-CON-01 | Consultar por id: 200 e contrato | Partição válida | 🔴 | |
| CT-CON-02 | Id inexistente → 404 | Partição inválida | 🟡 | |
| CT-CON-03 | Id não numérico → 404 | Partição inválida | 🟢 | |
| CT-CON-04 | `Accept: application/xml` → XML | Partição válida | 🟢 | |
| CT-CON-05 | `Accept` não suportado → 406 | Partição inválida | 🟢 | BUG-18 |
| CT-LIS-01 | Lista com contrato, contendo a reserva criada | Partição válida | 🟡 | |
| CT-LIS-02 | Filtro por nome e sobrenome devolve só a reserva criada | Partição válida | 🔴 | |
| CT-LIS-03 | Filtro por nome inexistente → lista vazia | Partição inválida | 🟢 | |
| CT-LIS-04 | Filtro `checkin` (≥) inclui a data exata | Valor-limite | 🟡 | BUG-12 |
| CT-LIS-05 | Filtro `checkin` exclui datas anteriores | Valor-limite | 🟡 | |
| CT-LIS-06 | Filtro `checkout` (≥): inclui posteriores e exclui anteriores | Valor-limite | 🟡 | BUG-13 |
| CT-LIS-07 | Filtro com data inválida → 400 | Partição inválida | 🟢 | BUG-14 |
| CT-ATU-01 | PUT com token (cookie): 200, corpo e GET iguais ao enviado | Partição válida | 🔴 | |
| CT-ATU-02 | PUT com `Authorization: Basic` | Partição válida | 🟡 | |
| CT-ATU-03 | PUT sem credencial, com token inválido ou Basic errado → 403, reserva intacta | Tabela de decisão | 🔴 | |
| CT-ATU-04 | PUT incompleto → 400, reserva intacta | Partição inválida | 🟡 | |
| CT-ATU-05 | PATCH altera só o campo enviado | Partição válida | 🔴 | |
| CT-ATU-06 | PATCH sem credencial → 403, reserva intacta | Partição inválida | 🔴 | |
| CT-ATU-07 | PATCH só com `checkin` preserva o `checkout` | Adivinhação de erro | 🔴 | BUG-02 |
| CT-ATU-08 | PUT e PATCH em id inexistente → 404 | Partição inválida | 🟢 | BUG-16 |
| CT-APA-01 | DELETE com token → 201 e, depois, 404 | Transição de estado | 🔴 | |
| CT-APA-02 | DELETE sem credencial → 403, reserva continua | Partição inválida | 🔴 | |
| CT-APA-03 | DELETE de reserva já apagada ou inexistente → 404 | Transição de estado | 🟢 | BUG-16 |
| CT-AUT-01 | Credenciais válidas → 200 e token (contrato) | Partição válida | 🔴 | |
| CT-AUT-02 | Cada autenticação gera um token novo | Adivinhação de erro | 🟢 | |
| CT-AUT-03 | Credencial errada ou ausente → 401 | Tabela de decisão | 🟡 | BUG-15 |
| CT-AUT-04 | Credencial errada não recebe token | Partição inválida | 🔴 | |
| CT-SEG-01 | Operador NoSQL no filtro não devolve a base inteira | Segurança (injeção) | 🔴 | BUG-01 |
| CT-SEG-02 | Injeção SQL clássica no filtro → lista vazia | Segurança (injeção) | 🟢 | |
| CT-SEG-03 | Erro 500 não vaza stack trace | Segurança | 🟡 | |
| CT-SEG-04 | Sem header `X-Powered-By` | Segurança | 🟢 | BUG-19 |
| CT-SEG-05 | HTML/script volta literal e como JSON, nunca como `text/html` | Segurança | 🟢 | |
| CT-SAU-01 | `GET /ping` responde 201 (como o exemplo da documentação) | Smoke | 🟢 | |

## Riscos de automação
| Risco | Afeta? | Tratamento |
|---|---|---|
| Seletor frágil / espera fixa / corrida de navegação | Não afeta | API, sem navegador. A asserção é sobre a resposta já recebida |
| Dado compartilhado | **Afeta** | Ambiente público: nome único por teste; nunca tocar em id que não foi criado pelo teste; filtros sempre combinados com nome único |
| Reset periódico da API | Afeta pouco | Cada teste dura segundos; reserva criada no próprio teste. Falha por reset aparece como 404 inesperado no trace |
| Dependência entre testes | Não afeta | Fixture cria e apaga as próprias reservas |
| Lixo no ambiente público | Afeta | O cliente guarda cada id criado (inclusive os aceitos indevidamente pelos defeitos), e a fixture apaga tudo no fim |
| Oráculo | Afeta | JSON Schema e valores esperados vêm da documentação e do payload enviado, nunca da resposta |
| Defeito da API × erro do teste | Afeta | `test.fail` com asserção específica (status ou campo); cada um conferido contra a API real antes de marcar |
| Rede e Heroku | Afeta | Timeout de 30 s; sem retentativa automática; teste instável se investiga pelo trace |

## Como validar
`npx playwright test --repeat-each=3` · `npm run lint` · `npm run typecheck` · `npm run docs:verificar`
