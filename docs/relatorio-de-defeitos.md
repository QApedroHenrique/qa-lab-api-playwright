# Relatório de defeitos

Defeitos encontrados na **Restful-Booker** (https://restful-booker.herokuapp.com), no formato que eu abriria
num Jira. A API é pública e feita para treino, então parte dos defeitos é proposital. Ainda assim, cada item:
- foi reproduzido contra a API real;
- foi isolado numa reserva criada só para isso;
- virou um teste automatizado do comportamento **correto**, marcado com `test.fail`.

O teste falha enquanto o defeito existe. Se a API for corrigida, ele passa a passar, e o Playwright avisa.

**Observado em:** 2026-11-30 · **Ambiente:** API pública (Heroku), sem autenticação de usuário real.
**Base do "esperado":**
- a [documentação oficial](https://restful-booker.herokuapp.com/apidoc/index.html);
- onde ela é omissa, a semântica do HTTP (RFC 9110).

**Severidade:**
- 🔴 alta: dado gravado errado, corrompido ou exposto;
- 🟡 média: regra violada ou erro mal sinalizado, que o cliente consegue contornar;
- 🟢 baixa: convenção HTTP ou higiene.

| ID | Resumo | Severidade | Teste |
|---|---|---|---|
| BUG-01 | Injeção de operador NoSQL no filtro devolve a base inteira | 🔴 | CT-SEG-01 |
| BUG-02 | PATCH só com o checkin corrompe o checkout para `0NaN-aN-aN` | 🔴 | CT-ATU-07 |
| BUG-03 | Data inválida é aceita e gravada como `0NaN-aN-aN` | 🔴 | CT-CRI-15 |
| BUG-04 | Checkout anterior ao checkin é aceito | 🟡 | CT-CRI-14 |
| BUG-05 | Preço negativo é aceito | 🔴 | CT-CRI-10 |
| BUG-06 | Preço decimal é truncado sem aviso (99,99 → 99) | 🟡 | CT-CRI-11 |
| BUG-07 | Preço em texto é gravado como `null` | 🟡 | CT-CRI-12 |
| BUG-08 | `depositpaid: "sim"` vira `true` | 🟡 | CT-CRI-13 |
| BUG-09 | Campo obrigatório ausente responde 500 em vez de 400 | 🟡 | CT-CRI-08 |
| BUG-10 | `additionalneeds`, obrigatório na documentação, não é exigido | 🟢 | CT-CRI-09 |
| BUG-11 | Nome vazio é aceito | 🟡 | CT-CRI-16 |
| BUG-12 | Filtro `checkin` exclui a data exata ("maior que", não "maior ou igual") | 🟡 | CT-LIS-04 |
| BUG-13 | Filtro `checkout` invertido: devolve datas menores ou iguais | 🟡 | CT-LIS-06 |
| BUG-14 | Filtro com data inválida responde 500 em vez de 400 | 🟢 | CT-LIS-07 |
| BUG-15 | Credencial inválida responde 200 em vez de 401 | 🟡 | CT-AUT-03 |
| BUG-16 | PUT, PATCH e DELETE em id inexistente respondem 405 em vez de 404 | 🟢 | CT-ATU-08, CT-APA-03 |
| BUG-17 | `Content-Type` não suportado responde 500 em vez de 415 | 🟢 | CT-CRI-17 |
| BUG-18 | `Accept` não suportado responde 418 em vez de 406 | 🟢 | CT-CON-05 |
| BUG-19 | Header `X-Powered-By: Express` revela a tecnologia do servidor | 🟢 | CT-SEG-04 |
| BUG-20 | Resposta em XML com `Content-Type: text/html` | 🟢 | CT-CRI-18, CT-CON-06 |

Nos exemplos abaixo, `$API=https://restful-booker.herokuapp.com` e `$T` é um token de `POST /auth`.

---

### BUG-01 — Injeção de operador NoSQL no filtro devolve a base inteira 🔴
- **Passos:** `curl "$API/booking?firstname[\$ne]=qualquer-coisa"`
- **Esperado:** só reservas cujo nome é literalmente o texto enviado (nenhuma), ou 400 para parâmetro com formato inválido.
- **Obtido:** 200 com **todos** os ids da base (935 de 932 na hora do teste, porque a base crescia enquanto a consulta rodava).
  `[$regex]=.*` e `[$gt]=` fazem o mesmo.
- **Causa provável:** o parâmetro da query vira objeto (`{ "$ne": "..." }`) e vai direto para a consulta do banco.
- **Impacto:** qualquer filtro pode ser transformado em "me dê tudo". Numa API com dados pessoais, é vazamento
  em massa (OWASP API Top 10: injeção; OWASP Top 10 A03).
- **Correção sugerida:** aceitar só texto nos filtros (rejeitar objeto/array) e nunca repassar a query crua ao banco.

### BUG-02 — PATCH só com o checkin corrompe o checkout 🔴
- **Passos:** criar reserva com `checkin 2031-05-10` e `checkout 2031-05-13` → `PATCH /booking/:id` com
  `{"bookingdates":{"checkin":"2031-05-11"}}` → `GET`.
- **Esperado:** `checkin 2031-05-11`, `checkout 2031-05-13` (PATCH altera só o que foi enviado).
- **Obtido:** `checkout: "0NaN-aN-aN"`. A edição parcial **destrói** um dado que não foi tocado.
- **Impacto:** o hotel perde a data de saída do hóspede numa operação de rotina.

### BUG-03 — Data inválida é aceita e gravada como `0NaN-aN-aN` 🔴
- **Passos:** `POST /booking` com `"checkin":"2031-13-45","checkout":"amanhã"`.
- **Esperado:** 400 (a documentação exige `CCYY-MM-DD`).
- **Obtido:** 200, com as duas datas gravadas como `0NaN-aN-aN`.
- **Impacto:** a reserva fica sem data válida e quebra qualquer sistema que leia esse campo.

### BUG-04 — Checkout anterior ao checkin é aceito 🟡
- **Passos:** `POST /booking` com `checkin 2031-05-13` e `checkout 2031-05-10`. **Esperado:** 400. **Obtido:** 200.
- **Impacto:** estadia com duração negativa; cálculo de diárias e ocupação errado.

### BUG-05 — Preço negativo é aceito 🔴
- **Passos:** `POST /booking` com `"totalprice": -50`. **Esperado:** 400. **Obtido:** 200 com `-50` gravado.
- **Impacto:** reserva que "paga" o hóspede; erro direto no faturamento.

### BUG-06 — Preço decimal é truncado sem aviso 🟡
- **Passos:** `POST /booking` com `"totalprice": 99.99`. **Esperado:** 99,99 gravado (a documentação define `Number`,
  não inteiro), ou 400 se só inteiros forem aceitos. **Obtido:** 200 com `99`.
- **Impacto:** perda silenciosa de centavos em cada reserva.

### BUG-07 — Preço em texto é gravado como `null` 🟡
- **Passos:** `"totalprice": "cem reais"`. **Esperado:** 400. **Obtido:** 200 com `totalprice: null`.

### BUG-08 — `depositpaid: "sim"` vira `true` 🟡
- **Passos:** `"depositpaid": "sim"`. **Esperado:** 400 (a documentação define `Boolean`). **Obtido:** 200 com `true`.
- **Impacto:** qualquer texto marca o depósito como pago, inclusive `"não"`.

### BUG-09 — Campo obrigatório ausente responde 500 em vez de 400 🟡
- **Passos:** `POST /booking` sem `firstname` (o mesmo vale para os outros 6 campos obrigatórios, todos testados).
- **Esperado:** 400, como o próprio `PUT` responde para corpo incompleto. **Obtido:** 500 `Internal Server Error`.
- **Impacto:** o cliente não sabe que o erro é dele; o 500 também polui alertas de monitoramento.

### BUG-10 — `additionalneeds` não é exigido 🟢
- **Passos:** `POST /booking` sem `additionalneeds`. **Esperado:** 400 (obrigatório na documentação).
  **Obtido:** 200, e a reserva volta sem o campo.
- **Observação:** pode ser a documentação que está errada. De qualquer forma, contrato e API divergem.

### BUG-11 — Nome vazio é aceito 🟡
- **Passos:** `"firstname": ""`. **Esperado:** 400. **Obtido:** 200.

### BUG-12 — Filtro `checkin` exclui a data exata 🟡
- **Passos:** criar reservas com checkin `2031-03-15` e `2031-03-16`, com o mesmo nome único →
  `GET /booking?firstname=<nome>&checkin=2031-03-15`.
- **Esperado:** as duas (a documentação diz "greater than or equal to"). **Obtido:** só a de `2031-03-16`.

### BUG-13 — Filtro `checkout` invertido 🟡
- **Passos:** reservas com checkout `2031-03-19`, `2031-03-20` e `2031-03-21`, mesmo nome →
  `GET /booking?firstname=<nome>&checkout=2031-03-20`.
- **Esperado:** `20` e `21` ("greater than or equal to"). **Obtido:** `19` e `20`, ou seja, o filtro faz "menor ou igual".
- **Impacto:** a busca de reservas por período devolve exatamente o período errado.

### BUG-14 — Filtro com data inválida responde 500 🟢
- **Passos:** `GET /booking?checkin=ontem`. **Esperado:** 400. **Obtido:** 500.

### BUG-15 — Credencial inválida responde 200 🟡
- **Passos:** `POST /auth` com senha errada, usuário inexistente ou corpo vazio.
- **Esperado:** 401 Unauthorized. **Obtido:** 200 com `{"reason":"Bad credentials"}`.
- **Impacto:** cliente que confia no status HTTP trata a falha de login como sucesso. Ferramentas de segurança
  também não enxergam tentativas de força bruta. O token, corretamente, não é emitido (CT-AUT-04).

### BUG-16 — Id inexistente responde 405 em vez de 404 🟢
- **Passos:** `PUT`, `PATCH` ou `DELETE` em `/booking/2000000000` com token válido, ou `DELETE` de uma reserva já apagada.
- **Esperado:** 404 Not Found (o `GET` do mesmo id responde 404). **Obtido:** 405 Method Not Allowed, que diz que o
  **método** não é suportado, o que é falso.

### BUG-17 — `Content-Type` não suportado responde 500 🟢
- **Passos:** `POST /booking` com o JSON no corpo e `Content-Type: text/plain`. **Esperado:** 415 Unsupported Media Type.
  **Obtido:** 500.

### BUG-18 — `Accept` não suportado responde 418 🟢
- **Passos:** `GET /booking/:id` com `Accept: text/plain`. **Esperado:** 406 Not Acceptable.
  **Obtido:** 418 "I'm a Teapot", um código de brincadeira (RFC 2324) que nenhum cliente sabe tratar.

### BUG-19 — `X-Powered-By: Express` exposto 🟢
- **Passos:** qualquer requisição; olhar os headers. **Esperado:** sem o header. **Obtido:** `X-Powered-By: Express`.
- **Impacto:** facilita escolher exploits para a tecnologia certa (OWASP: *security misconfiguration*).

### BUG-20 — Resposta em XML com `Content-Type: text/html` 🟢
- **Passos:** `POST /booking` (ou `GET /booking/:id`) com `Accept: application/xml`.
- **Esperado:** `Content-Type: application/xml`. **Obtido:** o corpo é XML (`<?xml version='1.0'?>`), mas o header diz `text/html`.
- **Impacto:** cliente que escolhe o parser pelo header tenta ler HTML e falha.

---

## Observações (não são defeitos)

| ID | Observação | Decisão |
|---|---|---|
| OBS-01 | `DELETE` e `GET /ping` respondem **201 Created**. A documentação diz "Success 200" no texto, mas mostra `201 Created` no exemplo. 201 é para criação, então o código mais adequado seria 200 ou 204 | Os testes aceitam 201, porque é o comportamento que o exemplo da documentação contrata. A contradição fica registrada para a documentação ser corrigida |
| OBS-02 | `<script>` no nome é gravado e devolvido literalmente | Não é defeito da API: ela responde JSON, com `Content-Type: application/json` (CT-SEG-05). Quem exibir o nome numa página precisa escapar o HTML |
| OBS-03 | A base é compartilhada por qualquer pessoa na internet e reiniciada periodicamente | Cada teste cria os próprios dados, com nome único, e apaga tudo no fim |
