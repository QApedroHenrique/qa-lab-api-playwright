<div align="center">

# 🔌 QA Lab — Testes de API com Playwright

**Testes automatizados de uma API pública de reservas de hotel: contrato, autenticação, CRUD, filtros,
casos negativos e segurança, com 20 defeitos encontrados, documentados e monitorados a cada execução.**

[![Testes de API](https://github.com/QApedroHenrique/qa-lab-api-playwright/actions/workflows/api.yml/badge.svg)](https://github.com/QApedroHenrique/qa-lab-api-playwright/actions/workflows/api.yml)
![Playwright](https://img.shields.io/badge/Playwright-API-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![JSON Schema](https://img.shields.io/badge/contrato-JSON_Schema-000000?logo=json&logoColor=white)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

[**👋 Apresentação**](#-apresentação-sem-termos-técnicos) ·
[**📊 Último relatório**](https://QApedroHenrique.github.io/qa-lab-api-playwright/) ·
[**🐞 Defeitos**](docs/relatorio-de-defeitos.md) ·
[**📋 Plano**](docs/plano-de-teste.md) ·
[**▶️ Como rodar**](#️-como-rodar)

</div>

---

## 👋 Apresentação (sem termos técnicos)

> Um aplicativo de hotel não fala direto com o banco de dados: ele conversa com uma **API**, que recebe os pedidos
> ("crie esta reserva", "mude a data") e responde. Se a API aceitar uma data impossível ou um preço negativo,
> o erro chega ao hóspede e ao caixa do hotel.

Este projeto testa a **Restful-Booker**, uma API pública de reservas de hotel, do jeito que um QA testaria uma API
antes de ela ir para produção. Um robô cria, consulta, altera e apaga reservas, tenta fazer o que não deveria
(alterar sem senha, mandar dado inválido, forçar uma busca) e confere cada resposta contra a documentação oficial.

**O que ele encontrou:** 20 defeitos. Os mais graves:
- 🔓 Uma busca "maliciosa" devolve **todas as reservas** da base (injeção NoSQL).
- 📅 Mudar só a data de entrada **apaga a data de saída** da reserva.
- 💸 A API aceita **preço negativo** e grava data impossível como `0NaN-aN-aN`.

Tudo roda sozinho no GitHub, todo dia, e o resultado vira uma
[página de relatório](https://QApedroHenrique.github.io/qa-lab-api-playwright/).

---

## 👀 Em 30 segundos

| | |
|---|---|
| **API testada** | [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html): 8 endpoints, JSON e XML, token e Basic auth |
| **Testes** | **53 casos → 68 execuções**, em ~15 s, sem abrir navegador |
| **Contrato** | Toda resposta de sucesso validada contra um **JSON Schema escrito a partir da documentação** |
| **Defeitos** | **20 documentados** (4 de severidade alta), cada um com teste que avisa quando for corrigido |
| **Qualidade do código** | TypeScript strict, ESLint com regras do Playwright, rastreabilidade testes × documentação no CI |
| **CI** | GitHub Actions a cada push e **todo dia** (a API é de terceiros e pode mudar), relatório no Pages |

---

## 🐞 Defeitos encontrados

| Severidade | Quantos | Exemplos |
|---|---|---|
| 🔴 Alta | 4 | Injeção NoSQL devolve a base inteira · PATCH corrompe a data de saída · data inválida gravada · preço negativo |
| 🟡 Média | 9 | Filtro de checkout invertido · login errado responde 200 · campo obrigatório ausente derruba o servidor (500) |
| 🟢 Baixa | 7 | 405 em vez de 404 · 418 "I'm a Teapot" · `X-Powered-By` exposto · XML com `Content-Type: text/html` |

Cada um tem passos de reprodução com `curl`, esperado × obtido, impacto e a fonte do "esperado" (documentação ou
RFC 9110), no [relatório de defeitos](docs/relatorio-de-defeitos.md).

---

## 🧪 O que é testado

| Área | Casos | Destaques |
|---|---|---|
| Ciclo de vida | 1 | Criar → autenticar → PUT → PATCH → DELETE → 404, em um teste `@smoke` |
| Criar reserva | 18 | Contrato, ler depois de escrever, UTF-8, XML, 7 campos obrigatórios, preço e datas inválidos |
| Consultar | 6 | Contrato, 404, negociação de formato (`Accept`) |
| Listar e filtrar | 7 | Filtros por nome e por data, com **valor-limite** na data exata |
| Atualizar | 8 | PUT e PATCH, token e Basic, **acesso negado deixa a reserva intacta** |
| Apagar | 3 | Apagou → 404; sem credencial → 403 e a reserva continua lá |
| Autenticação | 4 | Token válido, token novo por login, credencial inválida não recebe token |
| Segurança | 5 | **Injeção NoSQL e SQL**, vazamento de stack trace, headers, HTML/script |
| Saúde | 1 | `/ping` |

---

## 🧠 Decisões que fazem diferença

- **O "esperado" nunca vem da resposta.** Ele vem da documentação, da RFC 9110 (onde ela é omissa) ou do payload
  enviado. Um contrato copiado da resposta aprovaria qualquer coisa ([plano, seção 4](docs/plano-de-teste.md#4-oráculos-de-onde-vem-o-resultado-esperado)).
- **Defeito vira teste do comportamento correto.** `defeito('BUG-05')` marca que aquele teste deve falhar. Quando a API
  for corrigida, ele passa, e o CI avisa. O teste nunca é "ajustado" para aceitar o bug.
- **O teste de defeito não fica verde pelo motivo errado.** A marcação só vale depois das pré-condições: se criar a
  reserva falhar, é falha de verdade (conferido na prática antes de adotar).
- **Ambiente público, tratado como tal.** Cada teste cria os próprios dados, com nome único, nunca toca em reserva
  alheia e apaga tudo no fim, inclusive o que a API aceitou indevidamente.
- **Instabilidade se investiga, não se esconde.** Na validação, 2 de 204 execuções falharam porque a base pública foi
  reiniciada no meio do teste. Em vez de colocar retentativa, a fixture **detecta e anota** o reinício no relatório.
- **Documentação contraditória é registrada, não usada como desculpa.** DELETE responde 201: o texto da documentação
  diz 200, o exemplo diz 201. Os testes seguem o exemplo, e a contradição fica como OBS-01.

---

## 📚 Documentação

| Documento | Conteúdo |
|---|---|
| [Plano de teste](docs/plano-de-teste.md) | Objetivo, escopo, estratégia, oráculos, ambiente compartilhado, riscos, critérios |
| [Casos de teste](docs/casos-de-teste.md) | 53 casos com técnica ISTQB, prioridade e defeito vinculado |
| [Relatório de defeitos](docs/relatorio-de-defeitos.md) | 20 defeitos com reprodução e impacto + 3 observações |
| [Último relatório (Pages)](https://QApedroHenrique.github.io/qa-lab-api-playwright/) | Relatório HTML do Playwright, com cada requisição e resposta |

---

## ▶️ Como rodar

Pré-requisito: Node 20+. Não precisa instalar navegador nem banco: a API é pública.

```bash
npm ci
npm test                          # suíte completa (~15 s)
npm run test:smoke                # só o caminho crítico
npx playwright test -g "CT-SEG"   # um grupo de casos
npm run relatorio                 # abre o relatório HTML
npm run lint && npm run typecheck && npm run docs:verificar
```

```
src/
├── cliente/ApiReservas.ts   # um método por endpoint (o "Page Object" da API)
├── contratos/               # JSON Schemas da documentação + matcher toSeguirContrato
├── dados/                   # fábrica de reservas com nome único, credenciais públicas
└── suporte/                 # fixtures (criação e limpeza), defeito('BUG-NN')
tests/                       # um arquivo por área: criar, consultar, listar, atualizar, apagar...
```

---

## 🤖 Desenvolvimento assistido por IA (Claude Code)

Mesmo fluxo dos outros projetos do laboratório: `/task` → `/plano` → `/questionar` → `/feature` → `/revisar`, com os
artefatos em [`.claude/tasks/`](.claude/tasks/suite-restful-booker/). A etapa `/questionar` pegou, por exemplo:
- que um teste de defeito podia ficar "verde" se a pré-condição falhasse;
- que filtros por data numa base pública trariam reservas de outras pessoas
([questões](.claude/tasks/suite-restful-booker/questoes.md)).

---

<div align="center">

**Outros projetos do QA Lab:**
[API de pagamentos (Jest + Postman)](https://github.com/QApedroHenrique/qa-lab-api-pagamentos) ·
[E2E com Playwright + QA manual](https://github.com/QApedroHenrique/qa-lab-e2e-playwright) ·
[Performance com k6](https://github.com/QApedroHenrique/qa-lab-performance-k6)

Feito por **Pedro Henrique Barbosa dos Santos** · Licença MIT

</div>
