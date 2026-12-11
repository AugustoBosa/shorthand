---
status: rascunho
atualizado: 2026-12-11
fontes: [READMEs no GitHub]
---

# Apps similares

> Nenhum projeto aberto junta caminho tipo Duolingo e taquigrafia em português. Há boas ideias soltas.

Baseado nos READMEs e documentos de cada repositório (2026-12-11); o código-fonte não foi lido.

## Treinadores de taquigrafia

| Projeto | Licença | O que aproveitar |
|---|---|---|
| [derekwyatt/shorthand](https://github.com/derekwyatt/shorthand) (Gregg 1929) | MIT (código) | Passos **ler a regra → copiar o modelo → escolher**. Correção do traço que diz o problema (longo, inclinado, "parece um N"), aprende o tamanho da letra da pessoa, mostra o traço verde/vermelho sobre o modelo. **Estudo detalhado: [derekwyatt-aproveitamento](derekwyatt-aproveitamento.md)** |
| [trentonla/dregg](https://github.com/trentonla/dregg) (Gregg) | não declarada | Só pede palavras que dá para escrever com o que já foi ensinado. Script que **falha o build** se uma fase tiver poucas palavras (mín. 20, e 5 por sinal novo). Modos ler, escrever, traçar, repetir |
| [bdoggwoofwoof/shrthnd](https://github.com/bdoggwoofwoof/shrthnd) (Gregg, Teeline, Pitman) | não declarada | Revisões que vencem, ditado de 40 a 100 ppm |
| [grascii/grascii](https://github.com/grascii/grascii) | MIT | Notação em texto para sinais Gregg; busca de sinais confundíveis |

Sem licença declarada = não copiar código, só ideias.

## Clones e alternativas ao Duolingo

| Projeto | Licença | Situação | O que aproveitar |
|---|---|---|---|
| [LibreLingo](https://github.com/kantord/LibreLingo) | AGPL-3.0 | **Arquivado** em jun/2026 (há fork no Codeberg) | [Montagem da lição](https://librelingocommunity.github.io/LibreLingo/teaching_philosophy.html): sorteia palavras, gera desafios, embaralha, mas **para a mesma palavra o fácil sempre vem antes do difícil**. 5 desafios: cartões, opções, escrever, ouvir, blocos |
| [sanidhyy/duolingo-clone](https://github.com/sanidhyy/duolingo-clone) | MIT | ativo | Casca (Next.js, banco, pagamento). Pouco sobre pedagogia |
| [bryanjenningz/react-duolingo](https://github.com/bryanjenningz/react-duolingo) | MIT | não arquivado | Só interface |

## Bibliotecas

| Projeto | Licença | Quando usar |
|---|---|---|
| [hanzi-writer](https://github.com/chanind/hanzi-writer) | MIT | Referência de quiz traço a traço. Já temos motor próprio |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | MIT | Se o Leitner atual se mostrar fraco |
| [halflife-regression](https://github.com/duolingo/halflife-regression) | MIT | Não usar: exige muitos dados para treinar |

## Fontes

- Ver [referências](../referencias/index.md#metodologia-de-ensino).
