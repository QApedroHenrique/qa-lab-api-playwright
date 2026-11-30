# Suíte de testes de API da Restful-Booker

## Objetivo
Cobrir a API pública de reservas de hotel **Restful-Booker** (https://restful-booker.herokuapp.com) com testes
de API em Playwright + TypeScript: contrato, autenticação, CRUD completo, filtros, casos negativos e segurança.
Risco para quem consome a API: dado inválido gravado sem aviso, reserva corrompida numa edição parcial,
filtro que esconde reservas e consulta que vaza a base inteira.

## Fontes do comportamento esperado (oráculos)
1. **Documentação oficial** (`/apidoc`, lida em `api_data.json`): campos obrigatórios, tipos, formato de data
   `CCYY-MM-DD`, semântica dos filtros ("maior ou igual"), formas de autenticação.
2. **HTTP (RFC 9110)**, onde a documentação é omissa: 400 para entrada inválida, 401 para credencial errada,
   404 para recurso inexistente, 406/415 para formato não suportado.
3. **O próprio payload enviado**: o que foi gravado precisa ser igual ao que foi mandado.

Onde a documentação **mostra no exemplo** o comportamento atual (DELETE e `/ping` respondem `201 Created`),
ele é aceito e registrado como inconsistência da documentação, não como defeito.

## Comportamento observado (sondado em 2026-11-30 contra a API real)
| Área | Observado |
|---|---|
| `GET /ping` | 201 |
| `POST /auth` | credencial certa → 200 `{token}` (15 caracteres, um novo a cada chamada); errada ou corpo vazio → **200** `{"reason":"Bad credentials"}` |
| `POST /booking` | 200 `{bookingid, booking}`; aceita `text/xml` e responde em XML com `Accept: application/xml` |
| `GET /booking/:id` | 200; inexistente ou id texto → 404 `Not Found`; `Accept: text/plain` → 418 |
| `GET /booking` | lista de `{bookingid}`; filtros `firstname`, `lastname`, `checkin`, `checkout` |
| `PUT` / `PATCH` | com cookie `token=` ou `Authorization: Basic` → 200; sem ou com token errado → 403; PUT incompleto → 400 |
| `DELETE` | 201; depois, GET → 404; sem token → 403; apagar de novo ou id inexistente → 405 |
| Limites | corpo de 200 KB → 413; erro 500 responde só `Internal Server Error` (sem stack trace) |

## Defeitos confirmados (viram `test.fail` + BUG-NN)
| # | Defeito | Evidência |
|---|---|---|
| 1 | Injeção de operador NoSQL no filtro: `firstname[$ne]=x` devolve **todas** as reservas | 935 ids de 932 |
| 2 | PATCH só com `checkin` corrompe o `checkout` para `0NaN-aN-aN` | reserva gravada corrompida |
| 3 | Data inválida gravada como `0NaN-aN-aN` (POST) | 200 |
| 4 | Checkout antes do checkin aceito | 200 |
| 5 | Preço negativo aceito | 200, `totalprice: -50` |
| 6 | Preço decimal truncado sem aviso (99,99 → 99) | 200 |
| 7 | Preço em texto gravado como `null` | 200 |
| 8 | `depositpaid: "sim"` vira `true` | 200 |
| 9 | Campo obrigatório ausente → 500 (o PUT responde 400 para o mesmo caso) | 500 |
| 10 | `additionalneeds` é obrigatório na documentação, mas a API aceita sem ele | 200 |
| 11 | Nome vazio aceito | 200 |
| 12 | Filtro `checkin` exclui a data exata (documentação: "maior ou igual") | só o dia seguinte volta |
| 13 | Filtro `checkout` invertido (devolve datas **menores** ou iguais) | |
| 14 | Filtro com data inválida → 500 | |
| 15 | Credencial errada → 200 em vez de 401 | |
| 16 | PUT, PATCH e DELETE em id inexistente → 405 em vez de 404 | |
| 17 | Corpo sem `Content-Type` JSON/XML → 500 em vez de 415 | |
| 18 | `Accept` não suportado → 418 em vez de 406 | |
| 19 | Header `X-Powered-By: Express` exposto | |

## Critérios de aceite
- [ ] Cada endpoint com caminho feliz, erro e valor-limite; respostas de sucesso validadas contra um
      **JSON Schema escrito a partir da documentação** (não a partir da resposta).
- [ ] Ler depois de escrever: o que foi gravado é igual ao payload enviado.
- [ ] Autenticação pelas duas formas documentadas (cookie e Basic) e recusa sem credencial.
- [ ] Os 19 defeitos com teste do comportamento **correto** marcado com `test.fail` + linha no relatório.
- [ ] Ciclo de vida completo (criar → autenticar → editar → editar parcial → apagar → 404) marcado `@smoke`.
- [ ] Nenhum teste lê, altera ou apaga reserva que ele mesmo não criou (ambiente público e compartilhado).
- [ ] Rastreabilidade testes × casos × defeitos verificada no CI.

## Fora de escopo
- Performance e carga (cobertas no projeto qa-lab-performance-k6).
- XSS: a API devolve JSON e grava `<script>` literalmente. Escapar é responsabilidade de quem exibe
  (vai como observação).
- Expiração do token: não documentada, e não dá para observar sem esperar indefinidamente.

## Suposições
- A API é compartilhada e reinicia os dados periodicamente. Cada teste cria os próprios dados, com nome
  único, e termina em segundos.
- O comportamento pode mudar sem aviso (API de terceiros): o CI roda todo dia, e um `test.fail` que passa a
  passar avisa que o defeito foi corrigido.
