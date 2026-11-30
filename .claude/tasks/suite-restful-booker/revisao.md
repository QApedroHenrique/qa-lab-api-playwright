# Revisão — suite-restful-booker

**Veredito:** aprovado com ressalvas

## Checklist
1. **Critérios de aceite:** todos cobertos.
   - Os 8 endpoints têm caminho feliz, erro e valor-limite.
   - O contrato é validado em CT-CRI-01, CT-CON-01, CT-LIS-01, CT-ATU-01 e CT-AUT-01.
   - Toda escrita é conferida com um GET.
   - Há 20 defeitos com `defeito()` e o ciclo de vida é `@smoke`.
2. **Oráculo:** os JSON Schemas saem da documentação (`api_data.json`), não de uma resposta. Os valores esperados
   vêm do payload enviado. Os códigos de erro vêm da RFC 9110 quando a documentação é omissa, e essa fonte está
   declarada em cada BUG.
3. **Ambiente compartilhado:**
   - todo dado é criado pelo teste, com UUID;
   - os filtros de data são combinados com o nome único;
   - nenhum teste usa id alheio (os ids "inexistentes" são 2.000.000.000);
   - a fixture apaga tudo o que o cliente registrou.
4. **Estabilidade:** sem `if`, espera fixa ou retentativa; o ESLint barra.
   - Com `--repeat-each=3`, foram 202 de 204, e as 2 falhas coincidiram com um reinício da base pública,
     confirmado: os ids recomeçaram, e a base caiu de ~935 para 410 reservas.
   - A fixture passou a anotar esse caso, o que foi validado simulando o reinício.
5. **Isolamento:** cada teste usa as próprias reservas; nenhuma ordem de execução importa (`fullyParallel`).
6. **Defeitos:**
   - Cada `defeito()` é chamado depois das pré-condições. Foi conferido na prática que uma falha antes dele é
     acusada como erro.
   - Cada entrada dos testes com várias entradas foi sondada contra a API antes (os 7 campos obrigatórios dão 500).
7. **Rastreabilidade:** `docs:verificar` dá 53 casos nos testes, 53 documentados e 20 defeitos monitorados.
8. **Escopo:** nada de `test.only`, `console.log` ou código morto. Na revisão foram removidos um import e uma
   reexportação sem uso, e as credenciais escritas direto no CT-FLX-01 passaram a vir de `ADMIN`.

## Ressalvas
| Severidade | Arquivo:linha | Problema | Cenário | Decisão |
|---|---|---|---|---|
| 🟡 | `src/suporte/fixtures.ts` (reserva) | O diagnóstico de reinício depende da fixture `reserva`. Testes que criam as próprias reservas (CT-CRI-*, CT-LIS-04 a 06, CT-FLX-01) falham sem a anotação se a base reiniciar no meio | Base reinicia durante o CT-FLX-01 → falha sem explicação no relatório; o trace mostra o 404 | Aceito: são testes de 1 a 2 s. Se acontecer no CI, estender o diagnóstico ao `api.idsCriados` |
| 🟢 | `tests/seguranca.spec.ts` (CT-SEG-03) | Verifica vazamento só no 500 do corpo inválido | Outro 500 (filtro com data inválida) poderia vazar | Aceito: os dois 500 observados respondem só `Internal Server Error` |

## Execução
`npx tsc --noEmit` ✅ · `npx eslint .` ✅ · `npm run docs:verificar` ✅ ·
`CI=1 npx playwright test`: 68 de 68 se comportaram como esperado (35 passaram, 33 confirmaram defeitos), em 13 s.
