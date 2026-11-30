---
name: questionar
description: Questiona o task.md e o plano.md antes de implementar, apontando o que não foi validado e pode virar teste instável, falso positivo ou defeito não detectado. Terceiro passo do fluxo.
argument-hint: <slug da task>
disable-model-invocation: true
---

# /questionar — o que ainda não foi validado

Leia `.claude/tasks/$ARGUMENTS/task.md` e `plano.md` (sem argumento: pasta mais recente).

Papel: QA cético. **Não concorde por padrão.** O objetivo é achar furos antes do teste existir.
Não altere código nem reescreva o plano sozinho.

## O que procurar
Só pontos **concretos para esta tarefa**. Confira na API quando der.
- **Falso positivo:** o teste passaria mesmo com o defeito? ("que defeito este teste não pega?")
- **Oráculo:** o esperado vem da documentação, da RFC ou do payload, ou foi copiado da própria resposta?
- **Contrato:** o JSON Schema foi escrito a partir da documentação? Ele pega campo a mais, tipo errado, data inválida?
- **Ambiente compartilhado:** outras pessoas podem criar dados que entram no resultado? O teste toca em dado alheio?
- **`defeito()`:** ele é chamado depois das pré-condições? Uma entrada de um teste com várias entradas pode NÃO falhar?
- **Correção silenciosa:** se a API corrigir o defeito de outro jeito (ex.: 400 em vez do esperado), o teste percebe?
- **Instabilidade:** reinício da base, partida a frio, paralelismo, ordem de execução.
- **Contradições** entre task, plano, casos já documentados, documentação da API e o que ela faz de verdade.

## Saída
Grave `.claude/tasks/<slug>/questoes.md` e mostre ao usuário:
```markdown
| # | Ponto | Impacto (falso positivo / instabilidade / cobertura / oráculo) | Severidade 🔴🟡🟢 | Decisão |
```
Depois, **pergunte ao usuário** como resolver os 🔴 antes de seguir. Com as respostas, atualize `task.md`/`plano.md`
e sugira `/feature <slug>`. Se não houver nada relevante, diga em uma linha. Não invente pontos para encher a lista.
