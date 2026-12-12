---
status: revisado
atualizado: 2026-12-11
fontes: [páginas desta seção, app/src]
---

# Plano para o app

> O maior problema não é falta de XP ou animação: é a lição. A 1ª mostra 12 sinais de uma vez e depois cobra palavras inteiras.

Proposta nossa, a partir do [método](metodo-duolingo.md). **Cobertura do Gregg, Maron e velocidade: [cobertura-do-conteudo](cobertura-do-conteudo.md)** (as lições de regras, sem sinais novos, precisam de outro tipo de unidade). Ainda não aprovada. Os números marcados como "sugestão" não vêm de estudo.

## Diagnóstico

| Duolingo | App hoje | Onde |
|---|---|---|
| Poucos objetivos por lição | 12 sinais na lição 1; 6 na lição 2 | `trilhas/gregg.json` |
| Aprende respondendo | Todos os cartões antes da 1ª questão | `telas/Sessao.jsx` |
| Fácil → difícil | Tipo da questão definido pela posição (par = ler, ímpar = escrever); a 2ª questão já pede escrever uma palavra | `sessao.js` |
| 12–15 exercícios, vários tipos | 10 questões, 3 tipos | `sessao.js` |
| Erro volta no fim da lição | Não volta | `Sessao.jsx` |
| Revisão misturada na lição | Só em tela separada | `sessao.js` |
| Vários níveis por conteúdo | Cada lição é feita uma vez | `progresso.js` |
| Domínio por caractere | Domínio por palavra | `progresso.js` |
| Feedback ensina | Só mostra a resposta | `Retorno.jsx` |
| Unidades com objetivo e guia | Lista única de 26 lições | `Mapa.jsx` |

Já está alinhado: sequência de dias, XP, revisão espaçada, traçado com correção, ditado.

## Estrutura proposta

```
Trilha (Gregg)
└─ Seção            ex.: "Primeiras palavras"
   └─ Unidade       2–3 sinais ou 1 regra + objetivo + guia
      ├─ Nível 1    Reconhecer
      ├─ Nível 2    Montar e traçar
      ├─ Nível 3    Escrever de memória
      └─ Desafio    mistura a unidade com as anteriores
```

Só o nível 1 é obrigatório para liberar a próxima unidade? **Decisão sua.** Sugestão: níveis 1 e 2 obrigatórios, porque aqui o objetivo é escrever.

## Exercícios

Em ordem de dificuldade. Cada sinal ou palavra só sobe um degrau depois de passar pelo anterior.

| # | Exercício | O aluno faz | Nível | Existe? |
|---|---|---|---|---|
| 1 | Conhecer | Vê o sinal ser desenhado e ouve o som | 1 | sim (cartão) |
| 2 | Sinal → som | Vê o sinal, escolhe entre 2–4 sons | 1 | não |
| 3 | Som → sinal | Ouve, escolhe o sinal | 1 | não |
| 4 | Parear | Liga 4 sinais a 4 sons | 1 | não |
| 5 | Ler palavra | Escolhe a palavra entre 4 | 1–2 | sim |
| 6 | Contornar | Traça por cima do guia | 1–2 | não |
| 7 | Montar | Toca os sinais na ordem para formar a palavra | 2 | não |
| 8 | Completar | Escolhe o sinal que falta | 2 | não |
| 9 | Escrever com apoio | Só o ponto de partida aparece | 2–3 | não |
| 10 | Escrever de memória | Desenha na tela ou no papel | 3 | sim |
| 11 | Ler e digitar | Digita a palavra, sem alternativas | 3 | não |
| 12 | Ditado | Ouve e escreve | 3 / desafio | sim (tela separada) |
| 13 | Ler frase | Lê 3–5 palavras ligadas | desafio | motor já liga palavras |

Alternativas erradas devem ser **parecidas** com a certa (P × B, "pata" × "bata"). Isso é o contraste do método.

## Receita de uma lição (~12 exercícios, sugestão)

1. Sinal novo A → reconhecer → contornar
2. Sinal novo B → reconhecer → contornar
3. Parear A, B e sinais antigos
4. Ler 2–3 palavras
5. 1 revisão de unidade antiga (nunca no começo nem no fim)
6. Montar 2 palavras
7. Escrever 1–2 palavras (a parte mais difícil no fim)
8. Refazer o que errou

Regras:
- No máximo **2–3 sinais novos** por unidade (sugestão).
- Cartão do sinal aparece **na hora em que ele entra**, não em bloco.
- Palavras usam só sinais já ensinados.
- Erro mostra o motivo ("este é B: mais longo que o P"). Sem vidas.

## Exemplo: a atual lição 1 vira 5 unidades

| Unidade | Sinais novos | Palavras possíveis |
|---|---|---|
| 1 | A, K, M | cama, maca, mama |
| 2 | N, T | cana, nata, mata |
| 3 | L, D | mala, lata, dama |
| 4 | R, G | cara, gata, gama |
| 5 | Ê, É, I | tela, dica, canela |

Cada unidade vai precisar de mais palavras que isso (sugestão: 12+). O motor Gregg escreve qualquer palavra, então o trabalho é escolher e conferir.

## Ordem de implementação

| Fase | Entrega | Mexe em |
|---|---|---|
| **1. Lição** (feita em 2026-12-11, ver abaixo) | Rampa fácil→difícil, sinal novo apresentado na hora, erro volta no fim, 1 revisão por lição. Reorganizar as primeiras lições em unidades de 2–3 sinais | `sessao.js`, `Sessao.jsx`, `gregg.json` |
| **2. Exercícios** | Sinal→som, som→sinal, parear, montar, contornar | `exercicios/` |
| **3. Caminho** | Seções, unidades, níveis, guia da unidade, desafio | `Mapa.jsx`, `progresso.js`, `gregg.json` |
| **4. Domínio** | Revisão por sinal, tabela de sinais que acende, feedback com motivo | `progresso.js`, `telas/Sinais.jsx` |
| **5. Hábito** | Meta diária, bloqueio de sequência | `progresso.js`, `Inicio.jsx` |

A fase 1 resolve a maior parte da diferença. Progresso salvo no navegador precisa de migração quando os ids das lições mudarem.

### Fase 1: o que foi feito

- `sessao.js`: a lição vira **etapas de até 3 sinais novos**; cada etapa mostra os cartões na hora e só cobra palavras com o que já foi ensinado (a última cobra a lição toda). 12 questões, com **rampa** ler → montar → escrever. Uma questão de **revisão** de lição anterior entra no meio (nunca nas 2 primeiras nem nas 2 últimas).
- `Sessao.jsx`: o erro **volta no fim**; só a 1ª tentativa conta para acertos e revisão.
- `gregg.json`: lição 1 reordenada (A, K, M, N, T, L, D, R, G, Ê, É, I), para a 1ª etapa já ter palavra.
- **Fase 2, parte 1 (2026-12-11):** exercícios de sinal isolado, "sinal → nome" e "nome → sinal" (`exercicios/Reconhecer.jsx`), uma questão por sinal novo logo depois dos cartões, com distratores parecidos primeiro. - **Fase 2, parte 2 (2026-12-11):** exercício "qual forma segue a regra?" (`exercicios/Regra.jsx`) nas lições de regra: a mesma palavra escrita pelo motor até o capítulo anterior e até o da lição; o aluno escolhe a abreviada. Até 2 por lição, só com palavras que mudam. - **Fase 2, parte 3 (2026-12-11):** "parear" (`Parear.jsx`, toca no desenho e depois no nome) e "contornar" (`Contornar.jsx`, o sinal esmaecido no quadro e o dedo por cima). Cada etapa agora apresenta os sinais novos assim: reconhecer o 1º, parear todos (se 2+), contornar o último. Em movimento, contornar vira "que sinal é este?". - **Fase 2, parte 4 (2026-12-11):** "completar" (`Completar.jsx`, qual sinal falta na palavra), "ler e digitar" (`Digitar.jsx`, sem acento nem maiúscula), "ligar a frase" (o exercício de regra, com título próprio para frases) e "contar zeros" (o ler, agora com alternativas da mesma forma: número com número, frase com frase). Todos os 13 exercícios do plano existem.
- **Fase 3 (2026-12-11):** o mapa do Gregg tem 9 seções (campo `secoes` em `gregg.json`) e cada lição tem 3 níveis: 1 reconhecer (a lição em etapas), 2 montar e traçar, 3 de memória (digitar e escrever). `progresso.licoes[id].nivel`; entradas antigas valem nível 1. **Decisão assumida:** só o nível 1 libera a próxima lição (`NIVEIS_PARA_LIBERAR` em `progresso.js`; o plano sugeria 1 e 2 e muda com 1 número). Cada nível abre quando o anterior foi feito. Ainda sem "desafio" que mistura unidades e sem guia de unidade.
- **Fase 4 (2026-12-11):** domínio por sinal (`progresso.sinais`, mesma caixa de Leitner das palavras; novo, fraco, aprendendo, dominado). Sinal isolado conta nos dois sentidos; acertar uma palavra soma aos sinais dela, errar uma palavra não culpa cada sinal; parear com erro marca todos os sinais do par. A revisão traz os sinais pendentes (até 4) antes das palavras. A tela de sinais mostra o estado de cada um por cor. O retorno do erro ganhou o motivo: descrição do sinal certo e do escolhido, ou os sinais de cada palavra.
- **Fase 5 (2026-12-11):** meta diária de XP (10, 20, 30 ou 50; padrão 20) com barra no Início e no fim da lição; proteção da sequência (1 a cada 7 dias seguidos, até 2, cobre um dia perdido); ditado com 40 por minuto e histórico, e "melhor ritmo com 80% ou mais" no Perfil. A velocidade vem do ritmo escolhido no ditado, não de cronômetro de escrita: o app não vê o papel. Falta o registro semanal em tabela e o desafio de unidade.
- **Unidades menores (2026-12-11):** em vez de partir `gregg.json` em 50 lições (e migrar o progresso), cada lição já se divide em etapas de até 3 sinais; o cartão mostra "Etapa 2 de 4". Acrescentei 76 palavras às lições (lição 1: 8 → 15, as etapas dela agora têm 4 ou mais), escolhidas à mão, conferidas pelo motor (sem aviso e só com sinais já ensinados) e com pelo menos um sinal novo da lição ou, nas de regra, uma forma que muda com o capítulo. **Desafio da seção:** aparece no mapa quando todas as lições dela têm nível 1; 12 questões misturando as palavras da seção. Não adicionei palavras às lições 7, 8b, 15 e 21 (nenhuma candidata passou).
- **Pendências fechadas (2026-12-12):** guia curto no início de cada seção e "Como estudar" (as quatro indicações ao estudante) no topo do mapa; palavras novas nas lições 7, 8b, 15 e 21 (15 no total); registro semanal de ditados no Perfil (semana a partir da segunda, quantidade e melhor ritmo com 80%+); desafio e **ditado da seção** no mapa. Revisão visual por captura de tela: mapa, reconhecer sinal, parear e questão de regra sem problema. Ficou de fora, por exigir regra nova no motor e consulta ao livro: abreviaturas do cap. VIII, intersecção (§136) e horas/medidas além de kg e réis.
- Limites: lições com poucas palavras repetem a mesma palavra na etapa (falta conteúdo, ver [cobertura](cobertura-do-conteudo.md)); alternativas do "ler" ainda vêm de toda a lição, inclusive palavras de sinais ainda não vistos; lições de regras (sem sinais novos) ficam numa etapa só.

## Fora do escopo por enquanto

- **Ligas:** são sociais e exigem servidor. O app é individual; não entram.
- **Modelo de IA de dificuldade:** não temos dados; a rampa fixa e o Leitner bastam.
- **Vidas:** decisão do dono em 2026-12-11: não entram. Erro não tira nada; só volta no fim da lição.

## O que vem do derekwyatt/shorthand

Código e dados em MIT podem ser adaptados com aviso de copyright. Detalhes, licença e custo em [derekwyatt-aproveitamento](derekwyatt-aproveitamento.md). Resumo por fase:

| Fase | Aproveitar |
|---|---|
| 1. Lição | Alternativas erradas por semelhança (famílias de sinais); gerador com semente |
| 2. Exercícios | Série de sinais parecidos; animação do traço com início verde e fim vermelho |
| 4. Domínio | Corretor por características (ângulo, comprimento, curvatura) e críticas com motivo; guia fraco e verde/vermelho sob o traço |

## Fontes

- Ver [método](metodo-duolingo.md), [base científica](base-cientifica.md) e [apps similares](apps-similares.md).
