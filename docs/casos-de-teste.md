# Casos de teste

Catálogo dos casos automatizados. O ID aparece no nome do teste (`[CT-CRI-10] preço negativo → 400`), então
dá para ir do documento ao código e do relatório de execução ao documento. O CI confere que os dois batem
(`npm run docs:verificar`).

**Resumo:** 53 casos → 68 execuções (casos com várias entradas rodam uma vez por entrada) · 20 defeitos monitorados.

**Prioridade:** 🔴 alta (dado errado, acesso indevido, fluxo principal) · 🟡 média · 🟢 baixa

**Técnicas (ISTQB CTFL):** PE particionamento de equivalência · AVL análise de valor-limite · TD tabela de decisão ·
TE transição de estado · AE adivinhação de erro · CTR contrato (JSON Schema) · SEG segurança

**Oráculo de cada caso:** documentação oficial (`/apidoc`) → HTTP (RFC 9110), onde ela é omissa → payload enviado.
Detalhes em [plano-de-teste.md](plano-de-teste.md#4-oráculos-de-onde-vem-o-resultado-esperado).

## Ciclo de vida — `tests/fluxo.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-FLX-01 | Criar → autenticar → PUT → PATCH → DELETE → 404 `@smoke` | TE | 🔴 | |

## Criar reserva — `tests/criar-reserva.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-CRI-01 | Reserva completa: 200, contrato e corpo igual ao enviado `@smoke` | PE, CTR | 🔴 | |
| CT-CRI-02 | Ler depois de escrever: o GET devolve exatamente o que foi enviado | PE | 🔴 | |
| CT-CRI-03 | Acentos, cedilha e emoji preservados (UTF-8) | PE | 🟡 | |
| CT-CRI-04 | Criar em XML (`text/xml` → `application/xml`) com os mesmos dados | PE | 🟡 | |
| CT-CRI-05 | Duas reservas idênticas recebem ids diferentes | AE | 🟢 | |
| CT-CRI-06 | Corpo acima do limite do servidor → 413 | AVL | 🟢 | |
| CT-CRI-07 | JSON malformado → 400 | PE | 🟡 | |
| CT-CRI-08 | Sem cada campo obrigatório (7 entradas) → 400 | PE | 🟡 | BUG-09 |
| CT-CRI-09 | Sem `additionalneeds`, obrigatório na documentação → 400 | PE | 🟢 | BUG-10 |
| CT-CRI-10 | Preço negativo → 400 | AVL | 🔴 | BUG-05 |
| CT-CRI-11 | Preço decimal gravado sem perda | PE | 🟡 | BUG-06 |
| CT-CRI-12 | Preço em texto → 400 | PE | 🟡 | BUG-07 |
| CT-CRI-13 | `depositpaid` em texto → 400 | PE | 🟡 | BUG-08 |
| CT-CRI-14 | Checkout antes do checkin → 400 | TD | 🟡 | BUG-04 |
| CT-CRI-15 | Data inválida → 400, nunca gravada como `0NaN-aN-aN` | PE | 🔴 | BUG-03 |
| CT-CRI-16 | Nome vazio → 400 | AVL | 🟡 | BUG-11 |
| CT-CRI-17 | Corpo em `text/plain` → 415 | PE | 🟢 | BUG-17 |
| CT-CRI-18 | Resposta em XML declara `Content-Type` de XML | CTR | 🟢 | BUG-20 |

## Consultar reserva — `tests/consultar-reserva.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-CON-01 | Reserva existente: 200, contrato e os dados enviados | PE, CTR | 🔴 | |
| CT-CON-02 | Id que não existe → 404 | PE | 🟡 | |
| CT-CON-03 | Id não numérico → 404 | PE | 🟢 | |
| CT-CON-04 | `Accept: application/xml` devolve a reserva em XML | PE | 🟢 | |
| CT-CON-05 | `Accept` não suportado → 406 | PE | 🟢 | BUG-18 |
| CT-CON-06 | Resposta em XML declara `Content-Type` de XML | CTR | 🟢 | BUG-20 |

## Listar reservas — `tests/listar-reservas.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-LIS-01 | Lista segue o contrato e contém a reserva criada | PE, CTR | 🟡 | |
| CT-LIS-02 | Filtro por nome e sobrenome devolve só a reserva criada | PE | 🔴 | |
| CT-LIS-03 | Filtro por nome que ninguém usa → lista vazia | PE | 🟢 | |
| CT-LIS-04 | Filtro `checkin` (≥) inclui a data exata | AVL | 🟡 | BUG-12 |
| CT-LIS-05 | Filtro `checkin` exclui datas anteriores | AVL | 🟡 | |
| CT-LIS-06 | Filtro `checkout` (≥) inclui posteriores e exclui anteriores | AVL | 🟡 | BUG-13 |
| CT-LIS-07 | Filtro com data inválida → 400 | PE | 🟢 | BUG-14 |

## Atualizar reserva — `tests/atualizar-reserva.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-ATU-01 | PUT com token (cookie): 200, contrato, corpo e GET iguais ao enviado | PE, CTR | 🔴 | |
| CT-ATU-02 | PUT com `Authorization: Basic` | PE | 🟡 | |
| CT-ATU-03 | PUT sem credencial, com token inválido ou Basic errado (3 entradas) → 403, reserva intacta | TD | 🔴 | |
| CT-ATU-04 | PUT incompleto → 400, reserva intacta | PE | 🟡 | |
| CT-ATU-05 | PATCH altera só o campo enviado | PE | 🔴 | |
| CT-ATU-06 | PATCH sem credencial → 403, reserva intacta | PE | 🔴 | |
| CT-ATU-07 | PATCH só com o `checkin` preserva o `checkout` | AE | 🔴 | BUG-02 |
| CT-ATU-08 | PUT e PATCH em reserva que não existe (2 entradas) → 404 | PE | 🟢 | BUG-16 |

## Apagar reserva — `tests/apagar-reserva.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-APA-01 | Com token: 201 e, depois, 404 | TE | 🔴 | |
| CT-APA-02 | Sem credencial → 403, a reserva continua existindo | PE | 🔴 | |
| CT-APA-03 | Apagar uma reserva já apagada → 404 | TE | 🟢 | BUG-16 |

## Autenticação — `tests/autenticacao.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-AUT-01 | Credenciais válidas: 200 e token no contrato `@smoke` | PE, CTR | 🔴 | |
| CT-AUT-02 | Cada autenticação gera um token novo | AE | 🟢 | |
| CT-AUT-03 | Senha errada, usuário inexistente ou corpo vazio (3 entradas) → 401 | TD | 🟡 | BUG-15 |
| CT-AUT-04 | Credencial inválida (3 entradas) não recebe token | TD | 🔴 | |

## Segurança — `tests/seguranca.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-SEG-01 | Operadores NoSQL `$ne`, `$regex`, `$gt` no filtro (3 entradas) não devolvem reservas de outros nomes | SEG | 🔴 | BUG-01 |
| CT-SEG-02 | Injeção SQL clássica no filtro devolve lista vazia | SEG | 🟢 | |
| CT-SEG-03 | Erro interno não vaza stack trace nem detalhe do servidor | SEG | 🟡 | |
| CT-SEG-04 | A resposta não expõe a tecnologia do servidor (`X-Powered-By`) | SEG | 🟢 | BUG-19 |
| CT-SEG-05 | HTML e script voltam literais e como JSON, nunca como `text/html` | SEG | 🟢 | |

## Saúde — `tests/saude.spec.ts`
| ID | Cenário | Técnica | Prioridade | Defeito |
|---|---|---|---|---|
| CT-SAU-01 | `GET /ping` responde 201 (o exemplo da documentação, ver OBS-01) `@smoke` | PE | 🟢 | |
