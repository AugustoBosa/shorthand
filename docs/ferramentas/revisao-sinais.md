---
status: revisado
atualizado: 2026-12-10
fontes: [Maron (curso de Waldir Cury), Harter (1942)]
---

# Revisão dos sinais Maron e Gregg

> Conferência dos sinais de [sinais.html](sinais.html) e do app (`app/src/motor/sinais.js`) contra as fontes. A ficha de cada sinal fica em `app/src/motor/fichas.json`.

## Método

- Para cada sinal, olhar a página da fonte e conferir quatro pontos: a direção do traço, o tamanho relativo, a curvatura e a posição na pauta.
- Os traços são desenhados com coordenadas próprias. Nada é decalcado ou copiado das fontes.
- As imagens das fontes ficam fora do repositório.
- Status de cada ficha:
  - `revisado`: confere com a fonte;
  - `rascunho`: ainda não conferido;
  - `divergente`: diferente de propósito, com o motivo na nota.

## Resultado

| Sistema | Sinais | Revisados | Corrigidos | Rascunho |
|---|---|---|---|---|
| Maron | 30 | 30 | 3 (Ç, CH, I) | 0 |
| Gregg | 28 | 28 | 12 (Ó, Ô, U; 2ª rodada: P, B, F, V, os dois S, O, círculos) | 0 |

## Correções

- **Maron Ç:** a reta agora sai da parte de baixo do círculo, e o círculo fica à direita, em cima (5ª lição, "modo correto").
- **Maron CH:** o círculo agora fica em cima, e a reta desce para a direita a partir da base dele.
- **Maron I (vogal):** a curvinha agora começa embaixo à esquerda e sobe. Antes, o traço ia no sentido contrário.
- **Gregg Ó e Ô:** o gancho ficou menor, do tamanho de um círculo pequeno.
- **Gregg U:** o gancho em arco ficou menor.
- **Gregg, 2ª rodada (pedido do dono: "estão bem errados"):**
  - **P, B, F, V:** mais em pé e mais finos; a curvatura fica no começo (P/B) ou no meio (F/V), como no alfabeto do Harter.
  - **S esquerdo e S vírgula:** um pouco maiores, para não sumirem perto dos círculos.
  - **Círculos:** o grande (A) agora tem ~0,6 da altura do K, e o pequeno é metade do grande. Antes o A era maior que o K.
  - **Posição do círculo nas palavras:**
    - entre curva e reta, fica fora do ângulo (§7, §18);
    - entre curvas em sentido contrário, fica fora da primeira (§9);
    - se o traço seguinte atravessaria o círculo, ou se ele cairia em cima de outro círculo ("casa", "massa", "mesa"), vai para o outro lado.
- **Gregg, 3ª rodada (pedido do dono: o A "não acompanhava o tamanho e a direção da escrita"):**
  - Medido nas palavras dos §7–9 e do exercício geral (cap. I): o A não é um círculo redondo. É uma **oval inclinada ~30°**, a mesma inclinação da letra, com o comprimento do K (~0,4 do L) e largura de 2/3 desse comprimento. O círculo pequeno (Ê, É, I) é uma oval do mesmo tipo, com menos da metade do tamanho.
  - A inclinação não muda com o traço vizinho. Em "aca", "cana" e "cara" a oval fica igual, mesmo depois do K, que termina descendo.
  - A pena entra na oval sem quina: o motor calcula o ponto da borda onde a oval já segue a direção do traço que chega (`ovalLigado` em `app/src/motor/gregg.js`).
- **Gregg, 4ª rodada (pedido do dono: a vogal "vira um laço", não termina no mesmo ponto):**
  - Nas palavras do Harter ("mal", "lar", "cal", "lama"), a vogal não fecha onde começou. A pena entra na oval, dá a volta, cruza o próprio traço e sai em outro ponto da borda, já na direção da consoante seguinte.
  - O motor desenha a vogal como um laço de curvas de Bézier pela borda da oval inclinada. A pena entra onde a borda segue o traço que chega e sai onde a borda segue o traço seguinte, sem quina nas duas pontas. Se essa saída deixaria a oval aberta (menos de 200° de volta), o laço dá mais uma volta e cruza o próprio traço.
  - Quando a vogal é a última letra, o laço fecha na junção.

## Pendências

- Nenhuma. Os dois S foram conferidos no capítulo IV (§37).

## Fontes

- Ver [referências](../referencias/index.md).
