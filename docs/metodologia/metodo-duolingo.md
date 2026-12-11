---
status: rascunho
atualizado: 2026-12-11
fontes: [whitepaper Duolingo 2023, Portnoff 2021, blog Duolingo, IEEE Spectrum]
---

# Método Duolingo

> Cinco pilares, lições curtas, dificuldade crescente (reconhecer → produzir), revisão espaçada e erro que volta no fim da lição.

Quase tudo aqui vem da própria empresa. Posts são de 2020–2026; o app muda com frequência.

## Os cinco pilares

Do [relatório oficial](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf) (2023):

| Pilar | Na prática |
|---|---|
| **Aprender fazendo** | Sem aula antes: o aluno já começa respondendo. Poucos objetivos por lição, muitos exemplos do mesmo padrão, contraste entre pares parecidos, destaque visual no que importa. Regra explícita só quando é difícil perceber sozinho e fácil de explicar. Toque e traçado de letras. |
| **Personalizar** | Dificuldade ajustada ao aluno. Quem erra recebe dica, e um exercício do mesmo conceito volta no fim da lição. Exercícios difíceis ficam no fim. Revisão espaçada. |
| **Focar no que importa** | Currículo com sequência definida por padrões (CEFR para idiomas). Cada unidade tem um objetivo de uso real. |
| **Manter a motivação** | Lição de poucos minutos, resposta imediata, som e animação a cada acerto, recompensa no fim, caminho visível, sequência de dias, ligas. |
| **Encantar** | Personagens, humor, elogio ao esforço, baixa ansiedade: começa só com reconhecimento e dicas tocáveis. |

## Estrutura do curso

```
Curso → Seção → Unidade (1 objetivo + guia de dicas) → Nível (nó do caminho) → Lição → Exercício
```

- **Lição:** em geral 12–15 exercícios ([Portnoff et al., 2021](https://research.duolingo.com/papers/portnoff.edm21.pdf)).
- **Níveis:** o mesmo conteúdo volta com exercícios mais difíceis. Os primeiros pedem reconhecimento; os últimos, recordar e produzir.
- **Efeito medido:** completar níveis extras causou melhora nos testes, mais que revisão genérica (mesmo estudo, dados da empresa).
- **Caminho linear** desde 2022: substituiu a árvore de habilidades e intercala conteúdo novo com revisão ([post](https://blog.duolingo.com/new-duolingo-home-screen-design)). No fim da unidade há um desafio de domínio.
- **Revisão dentro da lição:** um exercício de 3 ou 5 habilidades atrás entra no meio da lição, nunca entre os dois primeiros ou os dois últimos (Portnoff; foi criado para medir aprendizado).
- **Teste de unidade:** 15 itens, metade da unidade que acabou e metade da próxima (pré e pós-teste).

## Tipos de exercício (idiomas)

Do mais fácil ao mais difícil:

1. Escolher a imagem ou o significado
2. Parear itens
3. Montar a frase com blocos de palavras
4. Ouvir e tocar o que ouviu
5. Completar a lacuna
6. Traduzir digitando
7. Falar em voz alta

## Como ensina um sistema de escrita novo

É o caso mais próximo da taquigrafia ([alfabetos](https://blog.duolingo.com/learning-other-writing-systems/), [japonês](https://blog.duolingo.com/learning-to-read-japanese-characters), [kanji](https://blog.duolingo.com/japanese-writing-systems)):

- Aba própria com **tabela de todos os caracteres**; eles acendem conforme o domínio.
- Exercícios: **traçar** sobre um guia, escolher o caractere pelo som, parear, **montar** o caractere a partir de partes, soletrar.
- Kanji: guia de traçado que vai sumindo até a escrita livre; exercícios com os componentes.
- Caracteres novos aparecem em exercícios próprios **no começo** da lição, e logo são usados em palavras.

A empresa não publica quantos caracteres novos entram por lição.

## Personalização

- **Birdbrain:** modelo que estima o nível do aluno e a dificuldade de cada exercício para prever acerto ou erro; o gerador de lições escolhe os exercícios na faixa certa ([post](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain), [IEEE Spectrum](https://spectrum.ieee.org/duolingo)). A 1ª versão era uma espécie de Elo.
- **Revisão espaçada:** o Duolingo começou com Leitner (o que o nosso app usa) e trocou por [half-life regression](https://blog.duolingo.com/how-we-learn-how-you-learn), com cerca de metade do erro de previsão. Precisa de milhões de respostas para treinar.

## Motivação e erros

| Mecânica | O que a empresa relata |
|---|---|
| Sequência (streak) com **1 lição por dia** | Separar a sequência da meta diária: +3,3% de retenção em 14 dias ([post](https://blog.duolingo.com/improving-the-streak)) |
| Bloqueio de sequência (perdoa um dia) | Ajuda a manter o hábito ([post](https://blog.duolingo.com/how-duolingo-streak-builds-habit)) |
| XP, ligas semanais, moedas | Aumentam tempo de uso ([relatório](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf)); ver [críticas](base-cientifica.md#críticas) |
| Vidas (corações) | 1 por erro; sem vidas, é preciso praticar para recuperar ([post](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)). Ligado à assinatura paga |

## Fontes

- Ver [referências](../referencias/index.md#metodologia-de-ensino).
