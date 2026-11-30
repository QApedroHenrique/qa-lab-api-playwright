---
name: revisar
description: Revisa a implementação de uma tarefa de testes de API contra o task.md, o plano e as regras do projeto. Último passo do fluxo.
argument-hint: <slug da task>
disable-model-invocation: true
---

# /revisar — revisão final

Revise o que foi implementado para `.claude/tasks/$ARGUMENTS/` (sem argumento: pasta mais recente).
Base: `git diff`, `task.md` e `plano.md`.

Papel: revisor exigente. Só aponte problemas reais, com arquivo:linha e um cenário concreto.
Não corrija nada sem o usuário pedir.

## Checklist
1. **Critérios de aceite:** cada um tem teste que **falharia** se o comportamento quebrasse?
2. **Oráculo:** esperado vem da documentação, RFC ou payload, nunca da resposta; contrato escrito a partir da documentação.
3. **Ambiente compartilhado:** nenhum teste toca em dado alheio; filtros combinados com nome único; limpeza no fim.
4. **Estabilidade:** sem `if`, espera fixa ou retentativa; passou com `--repeat-each=3`.
5. **Isolamento:** nenhum teste depende de outro ou de dado deixado por outro.
6. **Defeitos:** cada `defeito()` tem BUG-NN no relatório, vem depois das pré-condições e falha pelo motivo certo.
7. **Rastreabilidade:** IDs sem repetir, `docs/casos-de-teste.md` atualizado, `npm run docs:verificar` passa.
8. **Escopo:** nada além do pedido; nenhum `test.only`, `console.log` ou código morto.

## Saída
Grave `.claude/tasks/<slug>/revisao.md` e mostre:
```markdown
**Veredito:** aprovado | aprovado com ressalvas | reprovado

| Severidade | Arquivo:linha | Problema | Cenário | Correção sugerida |
```
Se rodou os testes, informe o resultado real. Se não rodou, diga que não rodou.
