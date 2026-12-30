# Shorthand: documentação técnica
[![en](https://img.shields.io/badge/lang-en-red.svg)](TECHNICAL.md) [![pt-br](https://img.shields.io/badge/lang-pt--br-green.svg)](TECHNICAL.pt-br.md)

[Voltar ao README](../README.pt-br.md)

## Requisitos

Node, na versão usada por `.github/workflows/pages.yml`. Sem servidor: o progresso fica no navegador.

## Rodar, testar e compilar

```bash
cd app
npm install
npm run dev
npm test
npm run build
```

## Estrutura

| Pasta | O que tem |
|---|---|
| `app/src/` | Telas e exercícios em React |
| `app/src/motor/` | Motor de escrita (palavra para sinais) |
| `app/src/trilhas/` | Conteúdo do curso |
| `app/test/` | Testes (Vitest) |
| `docs/` | Material de estudo |

## Pronúncia e log de correções

- `app/src/motor/timbre.js` diz se o E ou o O forte é aberto ou fechado. `DUPLAS` lista as palavras em que os dois valem.
- `variacoes()`, em `app/src/motor/index.js`, devolve as formas aceitas de uma palavra.
- `app/src/notas.js` guarda os erros apontados no app, só no `localStorage`. A tela `#/notas` baixa o log em Markdown, com os mesmos dados em JSON no fim. Cada nota leva o commit do build.

## Publicar

Cada push na `main` roda os testes, compila o app e publica no GitHub Pages.
