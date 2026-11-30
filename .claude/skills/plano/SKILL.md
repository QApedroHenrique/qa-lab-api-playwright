---
name: plano
description: Gera o plano de ação (plano.md) a partir do task.md de uma tarefa de testes de API. Segundo passo do fluxo.
argument-hint: <slug da task>
disable-model-invocation: true
---

# /plano — plano de ação

Task: `.claude/tasks/$ARGUMENTS/task.md` (sem argumento: pasta mais recente em `.claude/tasks/`).

Objetivo: gerar `.claude/tasks/<slug>/plano.md`. **Não altere código nesta etapa.**

## Passos
1. Leia o `task.md` e **apenas** os arquivos que serão tocados.
2. Planeje na ordem: dados (`src/dados`) → cliente (`src/cliente`) → contratos (`src/contratos`) → fixtures → specs → docs.
3. Reaproveite métodos do cliente e fixtures existentes. Método novo só se o teste ficar mais legível.
4. Para cada critério de aceite, defina o caso: próximo ID livre do prefixo, técnica ISTQB, prioridade e defeito (se houver).

## Formato do plano.md
```markdown
# Plano — <título>

## Arquivos
| Arquivo | Mudança |

## Passos
1. ... (pequenos e verificáveis)

## Casos de teste
| ID | Cenário | Técnica | Prioridade | Defeito |

## Riscos de automação
Para cada item, "afeta" ou "não afeta" + como será tratado:
dado compartilhado (ambiente público) · reinício periódico da base · dependência entre testes ·
lixo deixado no ambiente · oráculo (de onde vem o esperado) · contrato copiado da resposta ·
defeito da API vs. erro do teste · rede e partida a frio do Heroku.

## Como validar
Comandos exatos (`npx playwright test -g "CT-XXX" --repeat-each=3`, `npm run lint`, `npm run typecheck`, `npm run docs:verificar`).
```

Termine sugerindo `/questionar <slug>`.
