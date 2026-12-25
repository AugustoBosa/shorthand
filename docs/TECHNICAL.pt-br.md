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

## Publicar

Cada push na `main` roda os testes, compila o app e publica no GitHub Pages.
