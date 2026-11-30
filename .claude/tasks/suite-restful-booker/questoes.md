# Questões — suite-restful-booker

| # | Ponto | Impacto | Severidade | Decisão |
|---|---|---|---|---|
| 1 | `test.fail` passa com **qualquer** falha: se a criação da reserva (pré-condição) quebrar, o teste de defeito fica "verde" pelo motivo errado | falso positivo | 🔴 | O helper `defeito('BUG-NN')` é chamado **depois** das pré-condições, logo antes da asserção do defeito. Erro antes dessa chamada é falha real. Conferir na prática que o Playwright se comporta assim |
| 2 | Um `test.fail` com várias entradas (ex.: cada campo obrigatório ausente) pode ter uma entrada que **não** falha, e ela apareceria como "passou inesperadamente" | cobertura | 🔴 | Cada entrada é conferida contra a API real antes de entrar na lista |
| 3 | Se a API corrigir um defeito respondendo 400 em vez do comportamento esperado pelo teste, o `test.fail` continua "falhando" e a correção passa despercebida | cobertura | 🟡 | A asserção de cada defeito é o comportamento correto **documentado**. Nos filtros (BUG-01), o cliente devolve lista vazia para resposta não JSON, então tanto 400 quanto lista vazia contam como corrigido |
| 4 | Filtro por data em ambiente compartilhado: reservas de outras pessoas entram no resultado | falso positivo | 🔴 | Todo filtro de data é combinado com o nome único da reserva do teste, e a asserção olha só os ids criados pelo teste |
| 5 | Preço decimal: a documentação diz `Number`, não inteiro. Truncar é perda de dado ou regra não documentada? | oráculo | 🟡 | `Number` aceita decimal, então gravar 99 para 99,99 é perda silenciosa (BUG-06). A justificativa fica no relatório |
| 6 | DELETE e `/ping` respondem 201. A documentação diz "200" no texto e mostra "201" no exemplo | oráculo | 🟡 | O teste aceita 201 (o exemplo é o comportamento real e contratado). A contradição fica como OBS-01 no relatório, não como bug |
| 7 | Lixo no ambiente público: os defeitos fazem a API **aceitar** reservas inválidas | uso | 🟡 | O cliente registra todo id devolvido com 200, e a fixture apaga tudo no fim |
| 8 | Se a API sair do ar, todos os `test.fail` "passam" | falso positivo | 🟢 | Os testes normais falham na mesma execução (ping, fluxo `@smoke`), e o resumo do CI separa as duas contagens |
| 9 | Não há asserção de tempo de resposta | cobertura | 🟢 | Fora de escopo (projeto k6). O Heroku tem partida a frio e geraria teste instável |
