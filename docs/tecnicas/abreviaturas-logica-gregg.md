---
status: revisado
atualizado: 2026-12-13
fontes: [Estenografia Gregg (Harter) — scan, cap. VIII, p. 47–52 do livro]
---

# Lógica das abreviaturas no Gregg (estudo)

> Estudo dos §78–85 do cap. VIII de Harter. Objetivo: entender **por que** o livro abrevia certas palavras e como, para criarmos **nossas próprias** abreviaturas pela mesma lógica. Não copia a lista nem os sinais do livro.

## Decisão do dono (2026-12-12)
- Vamos ter capítulos de abreviaturas, frases comerciais, estados, dias e meses.
- Tudo é **material nosso**: lista escolhida por frequência do português e sinais gerados pelo motor (desenho à mão só onde preciso). Fica na trilha como **material adicional, fora do original**.
- Revoga, para estas listas, a regra "listas do Harter ficam fora" (retomada de 2026-12-11). A decisão de não copiar continua. Harter morreu em 27/07/1969: o livro só entra em domínio público em 01/01/2040 (ver [retomada](../retomada.md)); por isso a lista é própria.

## O que o livro faz (observado no scan)
1. **A lista cobre palavras muito frequentes** (comerciais e gerais), cerca de 230, em ordem alfabética, mais uma lista adicional (§80) e uma chave de leitura (§79). O critério é frequência de uso, não tema.
2. **Cada sinal é uma forma encurtada**, na maior parte dos casos: a palavra escrita só com as consoantes marcantes (início + uma ou duas do meio), sem os traços finais. Alguns sinais são um traço só.
3. **Homófonas ou parecidas dividem o sinal**, e o contexto decide (cada/casa, quanto/conto, tal/estar). Poupa sinais e treina leitura pelo contexto.
4. **Família de palavras divide o sinal** (§81, coerência de formas): a abreviatura é mantida dentro das derivadas (falar, falou, falante). Quem aprende uma, aprende a família.
5. **Plural** (§82): liga-se o S ao sinal de modo bem distinto; **§83**: se o sentido já mostra plural ou gênero, não se escreve a terminação.
6. **Diferenciação** entre sinais parecidos por **tamanho, posição na pauta e pontos** (por exemplo, três pontos para uma palavra e outro desenho para a vizinha).
7. **Prática**: depois da lista vêm exercício de leitura e ditado, e uma chave para o aluno conferir (§79).

## Critérios para criarmos os nossos (a validar)
1. **Frequência primeiro.** Montar a lista de uma tabela de frequência do português, não do livro.
2. **Forma curta e fluida.** Preferir sinais de 1–2 traços que o motor já escreve (consoantes iniciais, sem vogais) e que não colidam com outra palavra.
3. **Sem colisão.** Se dois sinais saírem iguais, ou se fundem como homófonas (ok), ou um muda de tamanho/posição.
4. **Família.** Cada abreviatura vale para as derivadas (§81); o app precisa testar isso.
5. **Plural.** S ligado ao final, sem alterar o sinal (§82).
6. **Lotes pequenos** (8–12 palavras por lição), com revisão espaçada (já existe no app).
7. **"Crie as suas".** A regra ensinada ao aluno: escolha a palavra que você mais escreve, tire as vogais, deixe a consoante inicial e a mais marcante, confira se confunde com outra e use o mesmo sinal na família.

## Capítulos a criar (material adicional)
1. Princípio da abreviatura e lotes de palavras frequentes.
2. Coerência de formas (§81) e plural (§82).
3. Frases comerciais (frases nossas, ligando abreviaturas).
4. Estados, dias e meses.
5. "Crie as suas": regra e exercício na tela de escrever.

## Decisões (2026-12-13)
- **Fonte da frequência:** Leipzig Corpora Collection, português do Brasil (CC BY 4.0). Ver [referências](../referencias/index.md).
- **Geração da forma abreviada:** por regra (`app/src/motor/abrev.js`): sem vogais, menos a inicial, as `abrev` primeiras consoantes. Cada colisão se resolve no item da lição (`abrev` maior). Um teste impede abreviaturas iguais na mesma lição.
- **Marcação na trilha:** seção "Material adicional (nosso)" com a etiqueta "fora do livro" no mapa (`adicional: true`).
- Lições `gregg-a1` a `gregg-a7`; ver [retomada](../retomada.md).

## Fontes
- Harter, *Estenografia Gregg*, cap. VIII (§78–85), scan do Internet Archive. Ver [referências](../referencias/index.md).
