---
status: revisado
atualizado: 2026-12-12
fontes: [docs/sistemas/geometricos/gregg-harter-licoes.md, app/src/trilhas/gregg.json, docs/trilhas/velocidade.md]
---

# Cobertura do conteúdo no método Duolingo

> O [plano](plano-para-o-app.md) foi pensado em "sinais novos por unidade". Isso cobre só **metade** do Gregg. As 9 lições de regras (verbos, prefixos, sufixos, frases) têm **zero sinais novos** e precisam de outro tipo de unidade.

Cruza o conteúdo do Harter (18 capítulos) e a velocidade com o plano. Lido: o resumo do método, `gregg.json` e a trilha de velocidade. Não reli o scan do Harter.

## 1. Achado: dois tipos de lição

| Tipo | Lições Gregg do app | Sinais novos | Como o plano trata |
|---|---|---|---|
| **De sinais** | 1–16, 20 | 1 a 12 por lição | Já coberto: unidades de 2–3 sinais |
| **De regras** | 17–19, 21–24, 26 (e 10, 12 em parte) | 0 | **Não coberto**: a unidade precisa girar em torno de uma regra, não de um sinal |

Exemplo: a lição "Prefixos unidos" ensina que *com/con* vira K, *for* vira F, *sub* vira S, *ul* vira U. Nenhum desenho novo; a coisa nova é a **regra de abreviar**.

### Unidade de regra (proposta)

Mesma estrutura do plano (níveis 1–3 + desafio), 2–4 regras por unidade, e exercícios próprios:

| Exercício | O aluno faz | Serve para |
|---|---|---|
| **Qual regra?** | Vê o taquigrama e escolhe a regra que explica ("K no começo = com-/con-") | prefixos, sufixos |
| **Com ou sem a regra** | Dois taquigramas da mesma palavra, um aplicando a regra; escolhe o certo | terminações, -o final, R omitido |
| **Desfazer** | Vê o taquigrama abreviado e digita a palavra | todos |
| **Aplicar** | Escreve a palavra usando a regra | todos |
| **Ligar a frase** | Vê duas palavras e escolhe o traço único certo | frases (cap. XVI) |
| **Contar zeros** | Lê N ou I sob o número e digita o valor | números (cap. XVII) |

"Aplicar" e "Desfazer" aproveitam o motor: ele já escreve a palavra, então o app sabe o taquigrama certo.

## 2. Mapa Gregg (Harter): capítulo → lição → seção do app

| Seção proposta | Caps. | Lições do app | Tipo | Unidades estimadas |
|---|---|---|---|---|
| **A. Primeiras palavras** | I–II | 1–2 | sinais | 7 (a lição 1 sozinha vira 5) |
| **B. Ganchos** | III | 3, 3b | sinais | 3 |
| **C. O S e os finais** | IV | 5, 7–10 | sinais + 2 de regra (sufixos -ando, -ado, -mente, -agem) | 7 |
| **D. Combinações** | V–VI | 6, 11–15 | sinais | 8 |
| **E. O R** | VII | 16 | sinais + regra (R omitido) | 2 |
| **F. Abreviar** | IX–XII | 17–20 | regras | 8 |
| **G. Omitir e terminar** | XIII–XV | 21–23 | regras | 7 |
| **H. Frases e números** | XVI–XVII | 24–25 | regras + 8 sinais | 5 |
| **I. Revisão e velocidade** | XVIII | 26 | revisão | 3 + desafios |

Total: cerca de **50 unidades** (sugestão; confirmar ao quebrar cada lição). Hoje são 26 lições.

A ordem das seções segue a do Harter, que pede "decorar os princípios de cada capítulo antes do seguinte". As lições 5–6 (RR, LH, NH) hoje ficam entre S e -ção; a revisão pode movê-las para a seção D se isso melhorar a rampa. Mudança de ordem exige migração do progresso.

## 3. Lacunas: o que o livro tem e o app não tem

Fora **por decisão do dono** (não mexer): vocabulário do cap. XVIII, omissões livres (§108, §111, §133–135). **Reabertos em 2026-12-12** como material adicional nosso (lista própria, sem copiar o livro): abreviaturas do cap. VIII, frases comerciais, estados, dias e meses; ver [estudo](../tecnicas/abreviaturas-logica-gregg.md).

Ainda fora, **sem decisão registrada** (conferir antes de incluir):

| Item | Onde no livro | Situação no app | Sugestão |
|---|---|---|---|
| Indicações ao estudante (papel pautado, mão solta, analisar sons, decorar antes de avançar) | antes do cap. I | Feito: cartão "Como estudar" no topo do mapa (`introducao` da trilha) | — |
| Cap. VIII: abreviaturas mantêm a forma em palavras maiores; plural com S ligado; omitir plural quando o sentido indica | §78–85 | §83 feito (2026-12-12): em frase, depois de os/as, o S final cai (as casa); lição 19 com "as casas" e "os gatos". §81–82 dependem da lista de abreviaturas (fora por decisão do dono) | — |
| Intersecção (um sinal cortando outro, "lista de preços") | §135 (o §136 é exercício de leitura) | Feito (2026-12-12): 4 locuções nossas na lição 19, com a 2ª palavra cortando a 1ª | — |
| Horas, medidas, moedas | §144 (os §145–146 são exercícios) | Feito (2026-12-12): o motor faz litros, metros, horas, centavos, %, kg, reais (R embaixo, como réis), escudos e contos; a lição 20 cobra kg, reais, %, litros, metros, horas e centavos | — |
| Exercícios do livro ("leitura e ditado", "exercício para escrever") | fim de cada cap. | Feito: cada seção do mapa termina com desafio e ditado | — |
| Chave do Livro do Mestre | à parte | Palavras e textos são nossos | Sem mudança |

## 4. Velocidade (pós-método)

A trilha de velocidade pede: ditar devagar, subir a velocidade só se a leitura for sem erro, ler tudo o que escreveu, medir palavras por minuto, passar a papel sem pauta.

| Item | No app | Proposta |
|---|---|---|
| Ditado | existe | vira parte do desafio de cada unidade |
| **Medir ppm** | não existe | cronômetro no ditado, **opcional** (ver [artigos](artigos-citados.md) sobre pressão de tempo) |
| Ler o que escreveu | não existe | exercício "Ler o seu traço": o app mostra o que a pessoa desenhou e ela digita a palavra |
| Papel sem pauta | só texto | dica na tela de escrita no papel |
| Registro semanal | não existe | tela simples com data, palavras, tempo, ppm |

Entra na **fase 5** (hábito) do plano.

## 5. O que muda no plano

1. A **fase 1** (rampa da lição) vale para unidades de sinais. Unidades de regra entram na **fase 2** com os exercícios da seção 1.
2. A **fase 3** (caminho) ganha 9 seções em vez de uma lista, e a migração do progresso passa de 26 ids para cerca de 50.
3. Quebrar as lições em unidades é **trabalho de conteúdo**, não de código: para cada lição, escolher 2–3 sinais ou 2–4 regras, 12+ palavras e checar no motor. Sugestão de ordem: terminar as 16 lições de sinais, depois as 9 de regras.
4. Nada do que o dono excluiu entra.

## Fontes

- [Resumo do Harter](../sistemas/geometricos/gregg-harter-licoes.md), [velocidade](../trilhas/velocidade.md) e [plano](plano-para-o-app.md).
