# Plano de teste — API Restful-Booker

| | |
|---|---|
| **Sistema sob teste** | [Restful-Booker](https://restful-booker.herokuapp.com): API pública de reservas de hotel ([documentação](https://restful-booker.herokuapp.com/apidoc/index.html)) |
| **Ferramenta** | Playwright Test (só `request`, sem navegador) · TypeScript · Ajv (JSON Schema) · GitHub Actions |
| **Autor** | Pedro Henrique Barbosa dos Santos |
| **Data** | 2026-11-30 |

## 1. Objetivo
Verificar se a API faz o que promete para quem a consome:
- respeita o **contrato** documentado (campos, tipos, formatos);
- **protege** as operações de escrita (autenticação);
- **grava exatamente** o que recebe;
- **recusa** dado inválido com o erro certo;
- **filtra** como documentado;
- **não se expõe** a ataques simples.

## 2. Escopo
| Dentro | Fora |
|---|---|
| Os 8 endpoints documentados: `/ping`, `/auth`, `GET/POST /booking`, `GET/PUT/PATCH/DELETE /booking/:id` | Performance e carga ([projeto k6](https://github.com/QApedroHenrique/qa-lab-performance-k6)) |
| JSON e XML (os dois formatos documentados) | Expiração do token (não documentada) |
| Autenticação por token (cookie) e por `Basic` | Interface web: a API não tem uma |
| Validação de entrada, filtros, segurança básica (injeção, headers, vazamento de erro) | Teste de intrusão completo |

## 3. Estratégia
1. **Ler antes de testar.** A documentação oficial (`/apidoc/api_data.json`) foi lida campo a campo. Depois a API
   foi sondada com dados próprios, para separar o que é contrato do que é comportamento observado.
2. **Contrato como código.** JSON Schemas escritos a partir da documentação validam toda resposta de sucesso.
   `additionalProperties: false` pega campo que vazou; `format: date` pega data corrompida.
3. **Ler depois de escrever.** Toda escrita é conferida com um `GET` independente, contra o payload enviado.
4. **Partições e limites.** Para cada campo: válido, ausente, vazio, tipo errado, valor-limite. Para cada operação
   protegida: sem credencial, credencial inválida, as duas formas válidas.
5. **Defeito vira teste.** O teste descreve o comportamento correto e é marcado com `defeito('BUG-NN')`.
   Ele falha enquanto o defeito existir, e o CI avisa quando a API for corrigida.

## 4. Oráculos: de onde vem o resultado esperado
Em ordem de precedência:

| Fonte | Usada para | Exemplo |
|---|---|---|
| **Documentação oficial** | Campos obrigatórios, tipos, formato de data, semântica dos filtros, autenticação | Filtro `checkin` é "maior **ou igual**" → BUG-12 |
| **HTTP (RFC 9110)** | Códigos de erro, onde a documentação é omissa | Credencial inválida → 401 (BUG-15); id inexistente → 404 (BUG-16) |
| **Payload enviado** | O que foi gravado | Enviou 99,99, gravou 99 → BUG-06 |

Onde a documentação **contradiz a si mesma**, vale o exemplo, que mostra o comportamento real, e a contradição
vai para o relatório como observação (OBS-01: DELETE e `/ping` com 201).

**Nunca** a própria resposta: um contrato copiado da resposta aprovaria qualquer coisa que a API devolvesse.

## 5. Ambiente e dados
A API é **pública, compartilhada por qualquer pessoa e reiniciada periodicamente**. Por isso:
- cada teste cria as próprias reservas, com **nome único** (UUID), e nunca lê, altera ou apaga reserva alheia;
- filtros sempre combinados com o nome único, e as asserções olham só os ids do próprio teste;
- o cliente registra todo id criado (inclusive os aceitos indevidamente por causa de um defeito), e a fixture
  **apaga tudo no fim**;
- datas em 2031, que ninguém mais usa.

## 6. Riscos e como foram tratados
| Risco | Tratamento |
|---|---|
| Dados de outras pessoas no resultado | Nome único + asserção só sobre os ids do teste |
| **Base reiniciada no meio do teste** (observado na validação: 2 de 204 execuções) | Sem retentativa, porque esconderia defeito real. A fixture detecta que a reserva sumiu sem o teste apagar e **anota** "ambiente reiniciado" no relatório, e o resumo do CI separa essas falhas |
| Teste de defeito "verde" pelo motivo errado | `defeito()` só é chamado depois das pré-condições: falha antes dele é falha de verdade (conferido na prática) |
| Defeito corrigido de outro jeito passaria despercebido | Asserção sobre o comportamento correto documentado; nos filtros, resposta não JSON vira lista vazia |
| API de terceiros muda sem aviso | CI diário; um `defeito()` que passa a passar quebra o CI e avisa |
| Partida a frio do Heroku | Timeout de 30 s; nenhuma asserção de tempo (tempo é assunto do projeto k6) |

## 7. Critérios de entrada e saída
- **Entrada:** `GET /ping` responde (o primeiro teste do `@smoke`).
- **Saída (CI verde):** lint, tipos e rastreabilidade passam; todo teste normal passa; todo teste de defeito falha
  pelo motivo registrado.

## 8. Entregáveis
- [Casos de teste](casos-de-teste.md): 53 casos, 68 execuções, com técnica e prioridade.
- [Relatório de defeitos](relatorio-de-defeitos.md): 20 defeitos e 3 observações, com passos de reprodução.
- Relatório HTML do Playwright publicado no GitHub Pages a cada execução.
