---
status: rascunho
atualizado: 2026-12-13
fontes: []
---

# Resumo da pesquisa de exercícios e ponto de retomada

> Registro de tudo que foi levantado sobre exercícios e progressão do curso, para **re-planejar a trilha de aprendizado** numa sessão limpa.

## Ponto de partida (cole na sessão nova)

Leia [`docs/retomada.md`](../retomada.md) e esta página. Objetivo da sessão: **re-planejar a trilha do Gregg** cruzando (a) a progressão real do livro de Harter, (b) os exercícios que o app já tem e (c) os 212 candidatos do brainstorm. Só o Gregg está ativo.

## O que foi produzido

| Arquivo | O que é |
|---|---|
| [brainstorm-exercicios.md](brainstorm-exercicios.md) | 212 ideias em duas rodadas (a 2ª dobrou a lista), com estado (✅ fazer · 🟡 talvez · ⬜ a triar · ❌ fora) e decisões do dono |
| [analise-exercicios.html](analise-exercicios.html) | Tabela filtrável (234 linhas: 212 + 22 já existentes). Campos: grupo, dificuldade, momento, eficácia, área, nível cognitivo, interação, esforço, retorno, risco, ROI, classe P1–P4, **situação no app**. Pop-up com explicação e exemplo por item. Filtros, atalhos, CSV |
| [progressao-do-curso.html](progressao-do-curso.html) | 21 etapas do livro (§1–§150 + sons + material adicional) com regras, sinais, lições do app, exercícios recomendados por etapa (✔/◐ = já no app) e aba de cobertura |
| [adaptacao-duolingo.md](adaptacao-duolingo.md) | Método Duolingo x app (24 mecânicas: 11 já temos, 8 parciais, 3 faltam, 2 fora) e novidades online; também na guia "Método Duolingo" do HTML de progressão |
| [conteudo-e-regras-antecipadas.md](conteudo-e-regras-antecipadas.md) | Lacunas de explicação e regras antecipadas (script `app/tools/regras-antecipadas.mjs`) |
| [cobertura-do-conteudo.md](cobertura-do-conteudo.md) | Como as lições e a velocidade entram no método; lacunas |

## Decisões do dono já tomadas

- **Fora:** vidas, ligas, ranking, comparar sistemas, abreviação livre (99), foto do papel (31), reconhecimento de voz (97), quiz de história (101), letras de música (102), rimas (56).
- **Redundantes, mas mantidos por ora** (remover depois se confirmar): memória (10), caça-palavras (11), classificar surdo/sonoro (89).

## Escalas da análise

- Dificuldade 1–5; momento I (início), M (meio), A (avançado), T (transversal); eficácia, esforço e retorno 1–5; risco 1–3.
- Valor = (eficácia + retenção)/2; ROI = valor ÷ esforço.
- Classes: **P1** esforço ≤2 e retorno ≥3 (vitória rápida) · **P2** esforço ≥3 e retorno ≥4 (aposta) · **P3** esforço ≤2 e retorno ≤2 · **P4** o resto. **PX** = já implementado (fora do ranking).

## Situação no app (verificada lendo `app/src`, sem rodar o app)

- Dos 212: **17 implementados, 38 parciais, 157 ainda não**. Mais 22 itens já existentes que não estavam na lista (grupo S): cartão do sinal, reconhecer, parear, contornar, montar, completar, tela, papel, sons, ditado, escrita livre, revisão espaçada, modo em movimento, meta/sequência, registro semanal, auto-ajuste, erro no fim, catálogo, guia da unidade.
- Cada item tem nota de "onde no app / o que falta" (campo `IMPL` no HTML de análise).
- Casos limítrofes decididos por mim: ditado = parcial (sem correção do traço, velocidade não sobe sozinha); tela sem modelo (17) = implementado nos níveis 2 e 3.

## Fraquezas conhecidas

1. **P1 é largo demais** (87 dos 212 antes de marcar o que existe; 74 depois). Falta um critério mais apertado.
2. As **recomendações por etapa** (capítulos I–IV mais cuidadosos) não foram revisadas pelo dono.
3. A **rodada 2 do brainstorm** ainda não foi triada.
4. Os parciais (38) não foram decididos: virar "fazer", "bastava assim" ou "fora".
5. Estados e notas ficam no `localStorage` do navegador (`sh-an-dec`, `sh-an-ui`); exportar CSV para guardar.

## Estado ao encerrar a sessão (2026-12-13)

- **Pesquisa registrada:** exercícios (212 + 22), progressão do curso, [Duolingo x app](adaptacao-duolingo.md) (também na 4ª aba de `progressao-do-curso.html`) e [conteúdo e regras antecipadas](conteudo-e-regras-antecipadas.md).
- **Código feito:** `adiantadas()` no motor; **Tela** e **Montar** aceitam a forma da lição e as formas curtas de capítulos adiante; **Tela**, **Montar** e **Papel** mostram a nota depois da resposta (`Nota.jsx`). 195 testes passam; a nota **não foi vista na interface**.
- **Decisão do dono:** travar a regra -am (e as outras sem trava por capítulo) **fica para o re-planejamento**.
- **Nada commitado.** Arquivos novos e alterados: `app/src/exercicios/{Nota,Montar,Papel,Retorno,Tela}.jsx`, `app/src/motor/index.js`, `app/src/index.css`, `app/test/adiantadas.test.js`, `app/tools/regras-antecipadas.mjs`, `docs/metodologia/*`, `docs/retomada.md`.
- **Como abrir a sessão nova:** "Leia `docs/retomada.md` e `docs/metodologia/resumo-e-retomada-trilha.md` e vamos re-planejar a trilha do Gregg."

## Pauta já definida para o re-planejamento (2026-12-13)

As **5 adaptações do Duolingo** ([adaptacao-duolingo.md](adaptacao-duolingo.md)), mais conteúdo e motor, em [conteudo-e-regras-antecipadas.md](conteudo-e-regras-antecipadas.md): cartões "Por quê" (origem geométrica dos sinais), regras travadas por capítulo, forma provisória aceita e nota "mais à frente". Tabela completa no fim daquela página (8 itens).

## Para re-planejar a trilha (sugestão de roteiro)

1. Rever as 21 etapas: o que a trilha atual (37 lições em `app/src/trilhas/gregg.json`) cobre e o que fica de fora.
2. Decidir os 38 parciais.
3. Triar a rodada 2.
4. Apertar a classe P1 e escolher os 6 melhores itens por etapa.
5. Reescrever o plano: ordem das lições, tipos de exercício por etapa, onde entram ditado/velocidade/revisão.
6. Registrar o resultado em [plano-para-o-app.md](plano-para-o-app.md) e [../roadmap.md](../roadmap.md).

## Método de teste dos HTML

Playwright headless abrindo `file:///…` (o servidor de preview para `docs/` foi negado; não contornar). Dados embutidos nos próprios HTML; o de progressão é montado de `items.js`, `stages.js` e `lic.js` extraídos do de análise (se os dados de análise mudarem, reextrair).

## Fontes

- Ver [referências](../referencias/index.md) e [método Duolingo](metodo-duolingo.md).
