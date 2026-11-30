---
name: task
description: Transforma um pedido solto em uma especificação fechada (task.md) de testes de API na Restful-Booker. Primeiro passo do fluxo task → plano → questionar → feature → revisar.
argument-hint: <descrição do que você quer testar>
disable-model-invocation: true
---

# /task — especificar a tarefa

Pedido do usuário: **$ARGUMENTS**

Objetivo: gerar `.claude/tasks/<slug>/task.md`, curto e sem ambiguidade. **Não escreva código nesta etapa.**

## Passos
1. Escolha um `<slug>` curto em kebab-case (ex.: `filtro-por-data`).
2. Leia só o necessário: `docs/casos-de-teste.md`, `docs/relatorio-de-defeitos.md` e as specs da área.
3. **Leia a documentação oficial** (`/apidoc/api_data.json`) e **sonde a API de verdade** (com dados próprios,
   de nome único) antes de afirmar comportamento. Status, corpo e headers não se supõem: se não conferiu,
   registre como suposição.
4. Se faltar informação que **muda o resultado** (endpoint, formato, autenticação), pergunte ao usuário.

## Formato do task.md
```markdown
# <título>

## Objetivo
1–3 frases: o que será coberto e por quê (risco para quem consome a API).

## Oráculos
Documentação → RFC 9110 (onde ela é omissa) → payload enviado. Diga qual vale para cada regra.

## Comportamento observado
Tabela: requisição → status, corpo e headers relevantes, conferidos contra a API real.

## Critérios de aceite
- [ ] Dado / quando / então, verificáveis por teste. Inclua caminho feliz, erro, valor-limite e autorização.

## Defeitos suspeitos
Desvios entre o observado e o oráculo (viram `defeito('BUG-NN', ...)` se confirmados).

## Fora de escopo
## Suposições
```

Termine dizendo o caminho do arquivo e sugerindo `/plano <slug>`.
