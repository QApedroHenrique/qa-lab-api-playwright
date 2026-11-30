---
name: feature
description: Implementa uma tarefa de testes de API seguindo o plano.md aprovado, com cliente, contratos, specs e documentação. Quarto passo do fluxo.
argument-hint: <slug da task>
disable-model-invocation: true
---

# /feature — implementação

Siga `.claude/tasks/$ARGUMENTS/plano.md` (com `task.md` e `questoes.md` como referência).
Sem argumento: pasta mais recente em `.claude/tasks/`. Se não existir plano, pare e sugira `/task` e `/plano`.

## Regras
- Siga o plano. Se precisar desviar, diga o motivo e atualize o `plano.md`. Nada fora do escopo.
- Respeite as "Regras que não podem ser quebradas" do `CLAUDE.md` (ambiente compartilhado, oráculo independente,
  `defeito()` depois das pré-condições, sem `if`, espera fixa ou retentativa).
- O cliente (`ApiReservas`) devolve a resposta crua; as asserções ficam no teste.

## Ordem
1. Dados → cliente → contratos → fixtures → specs.
2. Testes com ID no nome (`[CT-XXX-NN]`), caminho feliz, erro, valor-limite e autorização; `@smoke` no caminho crítico.
3. Docs: `docs/casos-de-teste.md` (linhas e resumo), `docs/relatorio-de-defeitos.md` se achou BUG, README se mudou contagem.

## Validação (obrigatória)
1. `npx playwright test -g "<prefixos novos>" --repeat-each=3` (pega instabilidade do ambiente público).
2. `npm run lint`, `npm run typecheck`, `npm run docs:verificar`, `npm test`.

Ao final, informe: arquivos alterados, CTs criados, resultado real dos comandos (cole a falha, se houver).
Sugira `/revisar <slug>`. Não faça commit sem o usuário pedir.
