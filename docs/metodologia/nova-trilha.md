---
status: rascunho
atualizado: 2026-12-25
fontes: [progressao-do-curso.html, adaptacao-duolingo.md, conteudo-e-regras-antecipadas.md, brainstorm-exercicios.md, app/src/trilhas/gregg.json]
---

# Nova trilha do Gregg: módulos de um conceito

> A trilha é refeita do zero. Cada módulo ensina **uma coisa só**: tem uma guia e depois exercícios que ficam mais difíceis. O app guarda todas as respostas e usa os erros para escolher o reforço.

Decisões tomadas com o dono em 2026-12-13. A lista de módulos (seção 6) foi **revisada unidade por unidade com o dono** em 2026-12-13.

## 1. Por que mudar

- Hoje uma lição tem até 12 sinais (lição 1), em etapas de 3. É muita coisa de uma vez.
- A regra aparece como texto seco, sem dizer por que o sinal tem aquela forma ([conteúdo e regras antecipadas](conteudo-e-regras-antecipadas.md)).
- O progresso não guarda a resposta dada, o gabarito, o tipo da questão, o tempo nem a lição. Sem isso, não dá para corrigir as falhas de cada pessoa.
- Há regras do motor que aparecem antes de serem ensinadas (o -am, por exemplo).

## 2. Decisões

| Tema | Decisão |
|---|---|
| Tamanho do módulo | **1 conceito**: 1 sinal, ou 1 par mínimo (K × G), ou 1 regra. 3 a 5 minutos |
| Guia | Obrigatória na 1ª vez. Depois, botão "rever explicação". Volta sozinha quando a pessoa erra muito aquele conceito |
| Fonética | Bloco **opcional e recomendado** antes do Gregg, com teste de nivelamento que marca como feitos os módulos que a pessoa já acerta. O Gregg fica liberado. Questões de som continuam dentro dos módulos de sinal |
| Conclusão do módulo | Fazer todos os passos e acertar **≥ 80% na 1ª tentativa do passo Escrever**. Abaixo disso, os itens errados repetem antes de liberar |
| Reforço | **Entra sozinho**: itens do ponto fraco entram nos módulos seguintes e um módulo curto de reforço (ex.: "T × D") aparece como próximo passo sugerido. Não trava a trilha |
| Tempo | Só no passo **Ritmo** e nos desafios. O limite por item diminui ao longo da trilha. Passar do tempo conta como erro leve. Nos outros passos, o tempo só é medido |
| Fim da unidade | **Desafio misto** com tempo. ≥ 80% libera a próxima unidade. Os erros viram reforço. O ditado em papel da unidade aparece como sugestão na área Treino |
| Papel | **Fora da trilha.** Papel, ditado e cópia vão para a área **Treino de escrita real** (velocidade) |
| Histórico | Completo, no navegador (IndexedDB), com exportar e importar JSON. Sem servidor e sem conta |
| Progresso antigo | A trilha começa do zero. XP total e sequência de dias continuam |
| Material adicional | Vira as últimas unidades, também em módulos, com a etiqueta "fora do livro" |
| Continua valendo | Sem vidas e sem ligas. Nada copiado do Harter: textos e figuras são nossos |

## 3. Estrutura

`Curso → Unidade (≈ etapa do livro) → Módulo (1 conceito) → Passos`

### 3.1 Passos de cada módulo

A dificuldade sobe no exercício e no conteúdo.

| Passo | O que a pessoa faz | Exercícios (já existem, salvo indicação) |
|---|---|---|
| 0 Guia | Ouve o som, vê a forma, lê o "por quê", vê o traço animado | `CartaoSom`, cartão do sinal, cartão **Por quê** (novo) |
| 1 Ver | Reconhece o novo entre 2 opções, sem tempo | `Reconhecer`, `Som` |
| 2 Distinguir | Separa o novo dos parecidos já vistos, entre 4 opções | `Reconhecer`, `Parear`, `Ler`, `Completar`; `Regra` em módulo de regra |
| 3 Montar | Produz com ajuda | `Contornar`, `Montar` |
| 4 Escrever | Produz sem ajuda e lê sem opções (meta ≥ 80%) | `Tela`, `Digitar` |
| 5 Usar | Usa em palavras e frases | ver "Exercícios dos estudos dentro do curso" |
| 6 Ritmo | O mesmo conteúdo, com tempo por item | mesmos tipos, cronometrados |

Conteúdo dentro do módulo: sinal sozinho → sílaba → palavra curta → palavra com sinais antigos.

Tipos de módulo:
- **som**: só fonética (passos 0, 1, 2 e um "ouvir e escolher" no lugar do 3–4).
- **sinal**: um sinal novo.
- **par**: contraste entre dois sinais já vistos (K × G). Começa no passo 2.
- **regra**: uma regra de ligação, omissão ou abreviação. Guia com exemplo resolvido e o contraste "com e sem a regra".
- **reforço**: criado pelo histórico, só com os itens fracos. Sem guia (ou guia curta, se o erro for de conceito).

### 3.2 Correção dirigida

- O erro volta no fim do passo (já existe em `telas/Sessao.jsx`).
- 2 ou 3 erros seguidos: o próximo item vem do passo anterior (mais fácil).
- Confusão frequente entre dois sinais (deu T quando era D): módulo de reforço "T × D" no mapa e itens desse par nos módulos seguintes.
- Botão **Praticar meus erros** e sugestão do dia (fraco primeiro).
- Tela **Histórico**: cada resposta com pergunta, resposta dada e gabarito; filtro por módulo, sinal e só erros.

## 4. Histórico

Um evento por resposta, no IndexedDB:

| Campo | Exemplo |
|---|---|
| `ts` | data e hora |
| `sessao` | id da sessão |
| `unidade`, `modulo`, `passo` | `I`, `I.05`, `4` |
| `tipo`, `modo` | `tela`, `palavra` |
| `pergunta` | palavra, sinal ou som mostrado |
| `opcoes` | o que foi oferecido (quando há) |
| `gabarito` | resposta certa (e formas curtas aceitas) |
| `dada` | opção, texto digitado ou traço reduzido a ~50 pontos |
| `certo` | sim/não |
| `tempoMs`, `limiteMs` | tempo gasto e limite (só no Ritmo) |
| `tentativa` | 1ª ou repetição |
| `viuGuia` | se a guia foi vista nesta sessão |

Derivados, calculados a partir da lista: domínio por sinal, som e regra; matriz de confusão; itens fracos. A revisão espaçada (Leitner) de `progresso.js` continua.

## 5. Bloco Fonética (opcional)

| Id | Tipo | Conceito | Exemplos |
|---|---|---|---|
| F.01 | som | Letra não é som | hora, casa, táxi |
| F.02 | som | Vogais orais: /a/ /i/ /u/ | pá, ri, tu |
| F.03 | som | E e O abertos e fechados | pé × ipê, avó × avô |
| F.04 | som | Vogais nasais | lã, tempo, sim, som, um |
| F.05 | som | Pares surdo × sonoro: /p/ /b/, /t/ /d/, /k/ /g/ | pato × bato, tia × dia |
| F.06 | som | Pares surdo × sonoro: /f/ /v/, /s/ /z/, /ʃ/ /ʒ/ | faca × vaca, chá × já |
| F.07 | som | M, N, NH | mão, não, ninho |
| F.08 | som | L, LH, R, RR | mala, malha, caro, carro |
| F.09 | som | Uma letra, vários sons (x, c, s, g) | xale, táxi, exame, próximo |
| F.10 | som | Duas letras, um som (ch, lh, nh, rr, ss, qu, gu) e H mudo | chave, guerra, hoje |
| F.11 | som | Ditongos e hiatos | pai × país, mau × baú |
| F.12 | som | Ponte: o Gregg escreve o som (cartão E5) | gelo = J, queixa = K |

Teste de nivelamento: 2 itens por módulo; quem acerta os 2 tem o módulo marcado como feito.

## 6. Módulos do Gregg (proposta)

O "cap." é o capítulo do Harter que trava as regras do motor. Cada unidade termina com **desafio misto** (não listado). Módulos marcados com ★ só existem se a proposta for aprovada.

### Unidade I — Consoantes e vogais-círculo (cap. I)
| Id | Tipo | Conceito | Exemplos |
|---|---|---|---|
| I.01 | regra | Por quê: os sinais vêm de uma elipse inclinada; escreve-se o som (E1, E5). Guia com figura e 3–4 perguntas de compreensão | — |
| I.02 | sinal | A (círculo grande) | — |
| I.03 | sinal | K | ca |
| I.04 | sinal | M | cama, maca |
| I.05 | regra | Ligação do círculo dentro da curva | cama, mama |
| I.06 | sinal | G (o K longo); por quê: pares pelo comprimento (E2) | gama |
| I.07 | par | K × G | maca × maga |
| I.08 | sinal | N | cana, nana |
| I.09 | par | M × N | mana, nana |
| I.10 | sinal | R | cara, mar |
| I.11 | sinal | L | lama, mala |
| I.12 | par | R × L | cara × cala |
| I.13 | sinal | T (sobe); por quê: T e D sobem (E3) | nata, lata |
| I.14 | sinal | D | dama, nada |
| I.15 | par | T × D | tama × dama, lata × lada |
| I.16 | regra | Ligação do círculo junto de reta (sentido horário) e entre curvas contrárias | tala, data |
| I.17 | sinal | Ê (círculo pequeno) | tela, tema |
| I.18 | sinal | É (círculo pequeno com ponto) | mel, céu |
| I.19 | sinal | I (círculo pequeno com risquinho) | dica, rima |
| I.20 | par | A × Ê × É × I | mala × mela × mila |
| I.21 | regra | Nasal: N depois da vogal | (escolher pelo motor) |

### Unidade II — P, B, F, V, X, J (cap. II)
| Id | Tipo | Conceito |
|---|---|---|
| II.01 | sinal | P (desce) |
| II.02 | sinal | B |
| II.03 | par | P × B |
| II.04 | sinal | F |
| II.05 | sinal | V |
| II.06 | par | F × V |
| II.07 | sinal | X (som de ch) |
| II.08 | sinal | J |
| II.09 | par | X × J |
| II.10 | par | P × F × X: as três descidas |
| II.11 | par | Desce × vai para a direita: P/B × K/G, F/V × R/L |
| II.12 | regra | FR e FL sem ângulo |
| II.13 | regra | O círculo que vira oval |
| II.14 | regra | A primeira consoante se apoia na pauta |

### Unidade III — Ganchos O e U (cap. III)
| Id | Tipo | Conceito |
|---|---|---|
| III.01 | sinal | O (gancho, timbre neutro) |
| III.02 | sinal | Ó (gancho com ponto) |
| III.03 | sinal | Ô (gancho com risquinho) |
| III.04 | par | Ó × Ô (liga ao F.03 da fonética) |
| III.05 | sinal | U (gancho) |
| III.06 | par | O × U; gancho × círculo |
| III.07 | regra | O deitado antes de N, M, R, L (e quando não deita) |
| III.08 | regra | U deitado depois de N, M e entre K/G e R/L |
| III.09 | par | Deitado × em pé: qual segue a regra? |
| III.10 | regra | O -o final cai |
| III.11 | regra | Quando o -o fica (solo × sol) |
| III.12 | sinal | LD |
| III.13 | regra | Nasal com M antes de P e B |

### Unidade IV — O S e o -ção (cap. IV)
| Id | Tipo | Conceito |
|---|---|---|
| IV.01 | sinal | S (esquerdo) |
| IV.02 | sinal | S vírgula |
| IV.03 | regra | O lado do S: ligado no mesmo sentido da curva vizinha |
| IV.04 | par | S × S vírgula: quando usar cada um (so-, só S e vogais, junto de X e J) |
| IV.05 | regra | S junto de T, D, N, M |
| IV.06 | regra | E inicial antes de S + consoante cai (escola) |
| IV.07 | sinal | -ção / -são |
| IV.08 | par | -ção × S (reta pequena × curva) |
| IV.09 | sinal | US (curva só) |
| IV.10 | sinal | UM / uns / uma |
| IV.11 | sinal | RR (R com ponto) |
| IV.12 | sinal | LH (L com ponto) |
| IV.13 | sinal | NH (N com ponto) |
| IV.14 | par | R × RR, L × LH, N × NH |

### Unidade V — Começo e fim de palavra (cap. IV)
| Id | Tipo | Conceito |
|---|---|---|
| V.01 | regra | Por que abreviar, versão curta: o que se repete muito ganha forma curta (a completa, E7, abre a IX) |
| V.02 | sinal | NG |
| V.03 | sinal | NK |
| V.04 | par | NG × NK (manga × manca) |
| V.05 | regra | in-, im-, en-, em- sem vogal |
| V.06 | regra | con-, com- = K (caso simples) |
| V.07 | regra | -ando, -endo, -indo = ponto |
| V.08 | regra | -ado, -ido = D |
| V.09 | par | -ando × -ado (falando × falado) |
| V.10 | regra | -mente, -mento = M |
| V.11 | regra | -agem = J |

### Unidade VI — Vogais combinadas (cap. V)
| Id | Tipo | Conceito |
|---|---|---|
| VI.01 | regra | Vogais na ordem em que se ouvem (au, eu, oi, ui) |
| VI.02 | sinal | AI |
| VI.03 | sinal | EA (ponto dentro) |
| VI.04 | sinal | IA (risquinho dentro) |
| VI.05 | par | AI × EA × IA |
| VI.06 | sinal | AIA |
| VI.07 | sinal | EI |
| VI.08 | sinal | IE |
| VI.09 | sinal | IEI |
| VI.10 | par | EI × IE × IEI |
| VI.11 | sinal | ÃO |
| VI.12 | regra | ÃO para a esquerda depois de L e R (calarão, melão) |
| VI.13 | regra | -am átono = N |
| VI.14 | par | -ão × -am (falarão × falam) |
| VI.15 | regra | Plural de -ão: só se acrescenta S |
| VI.16 | regra | AÍ, AÉ (hiato tônico) |
| VI.17 | par | Ditongo × hiato (pai × país) |
| VI.18 | regra | U átono antes de vogal (água) |

### Unidade VII — Consoantes combinadas (cap. VI)
| Id | Tipo | Conceito |
|---|---|---|
| VII.01 | regra | Ângulo aberto vira curva; o E do meio não se escreve |
| VII.02 | sinal | TEN / DEN |
| VII.03 | sinal | TEM / DEM |
| VII.04 | par | TEN × TEM |
| VII.05 | sinal | ENT / END |
| VII.06 | par | TEN × ENT (tenor × vento) |
| VII.07 | sinal | MEN / MEM |
| VII.08 | sinal | TED / DED / DET |
| VII.09 | par | M × MEN, D × TED (o encontro é a reta mais longa) |
| VII.10 | sinal | DEF / DEV |
| VII.11 | sinal | JENT / PENT |
| VII.12 | sinal | SES |

### Unidade VIII — Regras do R (cap. VII)
| Id | Tipo | Conceito |
|---|---|---|
| VIII.01 | regra | Círculo ao contrário = vogal + R |
| VIII.02 | regra | Onde o círculo invertido vale (entre retas, reta e subida…) |
| VIII.03 | par | Normal × invertido (cata × carta, pata × parta) |
| VIII.04 | regra | Sar, ser, sir: S do lado contrário |
| VIII.05 | regra | R que não se escreve depois de círculo, O ou U |
| VIII.06 | par | R que fica × R que cai |

### Unidade IX — Abreviar (caps. IX, XIII). Por quê: E7
| Id | Tipo | Conceito |
|---|---|---|
| IX.01 | regra | Por que abreviar e quando começar |
| IX.02 | regra | -ar = R (o A da terminação cai) |
| IX.03 | regra | -amos = M |
| IX.04 | regra | -ava, -avam = V, V N |
| IX.05 | regra | Dizer, fazer, poder: o radical encurta |
| IX.06 | regra | per-, pro-, por- = P R |
| IX.07 | regra | Consoantes leves: D antes de M/V/J, G antes de N, P antes de T |

### Unidade X — Prefixos unidos (cap. X)
Regra de agrupamento (decisão do dono): um módulo junta só os itens que viram **o mesmo sinal** ou seguem a mesma ideia.

| Id | Tipo | Conceito |
|---|---|---|
| X.01 | regra | con-, com-: os detalhes (sem o O antes de vogal, R, L…) e can- antes de D = K |
| X.02 | regra | for- = F |
| X.03 | regra | ox-, aux- = O S |
| X.04 | regra | ul- = U |
| X.05 | regra | sub- = S |
| X.06 | regra | des-, dis- = D S |

### Unidade XI — Prefixos desunidos com TR (cap. XI)
| Id | Tipo | Conceito |
|---|---|---|
| XI.01 | regra | A ideia: letra acima da linha, o resto embaixo e à direita |
| XI.02 | regra | contr- = K |
| XI.03 | regra | constr- = K S |
| XI.04 | regra | intr-, inter-, entre- = N |
| XI.05 | regra | instr- = N S |
| XI.06 | regra | retr- = R |
| XI.07 | regra | restr- = R S |
| XI.08 | regra | detr- = D |
| XI.09 | regra | destr-, distr- = D S |
| XI.10 | par | Com e sem S: contr × constr, intr × instr, retr × restr, detr × destr |
| XI.11 | regra | extr-, excl- = E S |
| XI.12 | regra | eletr- = E L |
| XI.13 | regra | alter- = A L |
| XI.14 | regra | ultra- = U |
| XI.15 | regra | centr- = S N |

### Unidade XII — Mais prefixos desunidos (cap. XII)
| Id | Tipo | Conceito |
|---|---|---|
| XII.01 | regra | agr-, ant- = círculo grande |
| XII.02 | regra | incl- = círculo pequeno |
| XII.03 | regra | multi- = M U |
| XII.04 | regra | magn- = M |
| XII.05 | regra | decl- = D E |
| XII.06 | regra | recl- = R E |
| XII.07 | regra | para- = P |
| XII.08 | regra | pos-, post- = P na linha |
| XII.09 | par | para- × pos- (acima da linha × na linha) |
| XII.10 | regra | circu-, circum- = S ao contrário |
| XII.11 | regra | sobre- = S O |
| XII.12 | regra | super-, supr- = S vírgula |
| XII.13 | regra | susp- = dois S |
| XII.14 | regra | trans-, tras- = T |

### Unidade XIII — Sufixos unidos (cap. XIV)
| Id | Tipo | Conceito |
|---|---|---|
| XIII.01 | regra | -ante, -inte = ENT |
| XIII.02 | regra | -ador = O |
| XIII.03 | regra | -edor, -idor = E O |
| XIII.04 | par | -ador × -edor |
| XIII.05 | regra | -ança, -ância = N S |
| XIII.06 | regra | -ença, -ência = E N S |
| XIII.07 | par | -ança × -ença |
| XIII.08 | regra | -ário = R I |
| XIII.09 | regra | -al = L |
| XIII.10 | regra | -ável = V |
| XIII.11 | regra | -ível = I V |
| XIII.12 | regra | -ura, -uro: o R cai |
| XIII.13 | regra | -tude = T |
| XIII.14 | regra | -tura = T R |
| XIII.15 | regra | -íssimo = S M |
| XIII.16 | regra | -putação = P U ção; -posição = P O ção |

### Unidade XIV — Sufixos desunidos (cap. XV)
| Id | Tipo | Conceito |
|---|---|---|
| XIV.01 | regra | A ideia: o final escrito separado, logo depois |
| XIV.02 | regra | -bilidade = B |
| XIV.03 | regra | -grama = G |
| XIV.04 | regra | -ficação = F (desunido); -fica = F (ligado) |
| XIV.05 | regra | -áculo, -ical = K |
| XIV.06 | regra | -ridade, -lidade, -cidade = R, L, S (a consoante antes de -idade) |
| XIV.07 | regra | -tico = círculo grande |
| XIV.08 | regra | -stico = S T |
| XIV.09 | regra | -ógrafo = O |
| XIV.10 | regra | -ólogo, -lógico = O deitado |
| XIV.11 | regra | -égrafo, -igrafia = círculo pequeno em cima |
| XIV.12 | regra | -ula, -ular: o L cai |

### Unidade XV — Frases (cap. XVI e §83)
| Id | Tipo | Conceito |
|---|---|---|
| XV.01 | regra | Frase: palavras ligadas num traço só |
| XV.02 | regra | Artigos, este/aquele e pronomes ligados à palavra seguinte |
| XV.03 | regra | a, de, para, por e auxiliares + infinitivo sem terminação |
| XV.04 | regra | se antes e depois do verbo |
| XV.05 | regra | As casa: o S que cai depois de os/as (§83) |
| XV.06 | regra | Intersecção |
| XV.07 | regra | Pontuação (§13): ponto, parágrafo, travessão, hífen, interrogação, vírgula, parênteses |

### Unidade XVI — Iniciais e números (cap. XVII)
| Id | Tipo | Conceito |
|---|---|---|
| XVI.01 | regra | Iniciais e maiúscula (dois risquinhos) |
| XVI.02 | sinal | Algarismos 0–6 |
| XVI.03 | regra | Cento, mil, milhão, por cento |
| XVI.04 | regra | Medidas: quilos, litros, metros, horas |
| XVI.05 | regra | Reais e centavos |

### Unidade XVII — Revisão final (cap. XVIII)
Sem conteúdo novo: desafio por bloco (sinais, regras, prefixos e sufixos, frases) e leitura cronometrada.

### Unidades XVIII a XX — Material adicional (nosso, "fora do livro")
| Id | Tipo | Conceito |
|---|---|---|
| XVIII.01 | regra | Abreviar: o princípio |
| XVIII.02–04 | regra | Abreviaturas em grupos de ~8 palavras (lista atual de a1–a2) |
| XVIII.05 | regra | Família e plural |
| XIX.01–02 | regra | Frases comerciais |
| XX.01 | regra | Meses |
| XX.02 | regra | Dias |
| XX.03 | regra | Estados |
| XX.04 | regra | Crie as suas |

**Total:** 12 módulos de fonética + ~200 do Gregg + desafios de unidade.

### 6.1 Diferenças em relação à ordem do livro (aprovadas pelo dono em 2026-12-13)

- **RR, LH e NH** ficam na unidade IV (o livro trata no cap. I; o app já os ensinava no cap. IV). Motivo: o ponto em cima é fácil de confundir com o É; melhor quando as vogais já estão firmes.
- O **cap. VIII** (abreviaturas e plural) não vira unidade: o §83 vai para Frases e a lista é o material adicional.
- Caps. **IX e XIII** juntos numa unidade "Abreviar", porque os dois tiram letras.
- Pontuação (§13) vai para Frases (XV.07) e a maiúscula para Iniciais (XVI.01); no livro estão no cap. I.
- Prefixos e sufixos: um módulo só junta itens com **o mesmo sinal** ou a mesma ideia; pares que se confundem ganham módulo de contraste.
- Os exemplos são provisórios: na Fase 2 o motor confere cada um (só palavras com sinais e regras já ensinados).

## 7. Fases

1. **Spec** (esta página). O dono revisa a lista de módulos.
2. **Feito (2026-12-13, branch `nova-trilha-fase-2`, não mesclada nem enviada).** Motor de módulos, histórico e Fonética: `trilhas/curso.json`, `modulo.js` (`montarPasso`), `historico.js` (IndexedDB + derivados + exportar/importar), callback de resposta com `{dada, opcoes, tempoMs}` nos exercícios, telas Mapa do curso, Módulo, Histórico e Treino, teste de nivelamento, regras do motor travadas por capítulo só em -am e -o final (modo estrito; plural -ão, ditongos e ent/end ficam para antes da 1ª unidade do Gregg). Nos módulos de som, os passos são Ver, Distinguir, Aplicar e Ritmo.
3. **Gregg, uma unidade por vez.** Unidade I feita na Fase 3a (2026-12-13, na main local); plural -ão, ditongos e ent/end ficam fora porque a palavra com sinal não ensinado é excluída, e a vogal nasal só entra depois do I.21. Cada unidade tem cartões "Por quê", desafio e testes. Quando a trilha nova cobrir tudo, a antiga sai do mapa. Unidades II a XX feitas na Fase 3b (2026-12-13): regras ensinadas por módulo (`app/src/regras.js`), itens explícitos para frases, números e abreviaturas; a trilha antiga saiu do mapa e depois do código.

## 8. Como verificar

- Teste automático: nenhum módulo usa sinal ou regra ainda não ensinado (a mesma lógica de `app/tools/regras-antecipadas.mjs`).
- Testes da rampa de passos, da meta de 80%, dos derivados do histórico e de exportar → importar.
- No navegador, a 375 px: fazer um módulo de fonética e um do Gregg, errar T × D de propósito e conferir o reforço e a tela Histórico.

## Fontes

- [Progressão do curso](progressao-do-curso.html), [adaptação Duolingo](adaptacao-duolingo.md), [conteúdo e regras antecipadas](conteudo-e-regras-antecipadas.md), [brainstorm de exercícios](brainstorm-exercicios.md).
- Ver [referências](../referencias/index.md).

## Exercícios dos estudos dentro do curso (2026-12-25)
Decisão do dono: os exercícios ficam no curso, não em aba separada. A tabela que manda é `app/src/progressao.js`; `app/test/progressao.test.js` confere que todo formato aparece de verdade.

**Passo novo, Usar** (entre Escrever e Ritmo): palavras e frases em contexto. Só entra se houver pelo menos 2 questões com o que já foi ensinado. Módulo de regra ganhou também o passo Montar.

**Como o app escolhe:** cada passo recebe primeiro os formatos já liberados que menos apareceram até ali; o resto são as perguntas de base. Dentro do passo, as questões vão da mais fácil à mais difícil (menos no Ritmo, que é sorteado).

Dificuldade: 1 reconhecer · 2 comparar, com apoio · 3 montar, apoio que some · 4 de memória · 5 em contexto ou sem ver o traço.

| Dif. | Passo | Formatos (módulo de estreia) |
|---|---|---|
| 1 | Ver | `direcao` (I.03), `ondeComeca` (I.03), `cartao` (I.03), `noLugar` (II.14), `cartaoRegra` (II.12) |
| 2 | Distinguir | `mudas` (F.01), `tonica` (F.03), `intruso` (I.10), `rotular` (I.08), `surdoSonoro` (I.15), `comprimento` (I.08), `paresMinimos` (I.10), `comSem` (II.12) |
| 2 | Montar | `completar` (I.08) |
| 2 | Escrever | `sobre` (I.03), `laco` (I.05), `proporcao` (I.06) |
| 3 | Distinguir | `versaoCerta` (I.12), `erroPlantado` (I.12), `vf` (I.12), `baldesRegra` (II.13), `qualRegra` (IV.03), `qualDividir` (X.01), `radicalSufixo` (X.03) |
| 3 | Aplicar | `contarSons` (F.01), `ditongoHiato` (F.11) |
| 3 | Montar | `proximo` (I.08), `reordenar` (I.08), `fechar` (I.12) |
| 3 | Escrever | `guiaSome` (I.12), `dica` (II.03), `inclinada` (III.05), `semLevantar` (II.12) |
| 3 | Usar | `quantosSinais` (I.08), `revelar` (I.12), `cacaSinal` (I.12), `cacaPalavra` (I.12), `perguntas` (I.16) |
| 3 | Ritmo | `silaba` (I.09) |
| 4 | Distinguir | `excecao` (V.05) |
| 4 | Escrever | `consistencia` (II.08), `aplicarRegra` (III.07), `copiarPapel` (IV.01), `pequeno` (VIII.01) |
| 4 | Usar | `ouvirEscolher` (II.03), `outraMao` (II.08), `familia` (VI.11), `homofona` (V.11), `montarFrase` (III.07), `ordenarFrase` (III.10), `lacuna` (III.13), `sobrando` (IV.05) |
| 4 | Ritmo | `flash` (I.12) |
| 5 | Escrever | `ditadoTela` (V.05), `tracoSome` (X.01), `abreviando` (XVIII.01) |
| 5 | Usar | `corrigir` (IV.10), `secreta` (VI.04), `proverbio` (VI.18), `numeros` (XVI.05), `endereco` (XVI.05) |

**Paradas** (★ no mapa): treinos inteiros depois de um módulo, só com o que foi ensinado até ele. Não travam o curso e podem ser puladas.

| Unidade | Paradas (depois do módulo) |
|---|---|
| I | memoria (I.10), precisao (I.15), aquecer (I.18), caca (I.21) |
| II | imprimir (II.04), sudoku (II.08), sprint (II.11), zen (II.14) |
| III | labirinto (III.05), duelo (III.09), cruzada (III.13) |
| IV | frase (IV.05), piramide (IV.09), tema-verbos (IV.12), ditado (IV.14) |
| V | relampago (V.05), tema-coloquial (V.08), escrita (V.11) |
| VI | secreta (VI.04), tema-comida (VI.07), flash-comuns (VI.11), texto-gato (VI.13), texto-recado (VI.16), texto-raposa (VI.18) |
| VII | tema-siglas (VII.03), texto-manha (VII.07), proverbios (VII.09), texto-corvo (VII.12) |
| VIII | tema-conjugados (VIII.03), texto-feira (VIII.06) |
| IX | ditado (IX.04), texto-chuva (IX.07) |
| X | tema-aula (X.03), texto-aula (X.06) |
| XI | dupla (XI.05), texto-cigarra (XI.10), escrita (XI.15) |
| XII | tema-profissoes (XII.05), texto-memoria (XII.10), duelo-rapido (XII.14) |
| XIII | tema-estrangeiras (XIII.05), texto-lebre (XIII.11), tema-dificeis (XIII.16) |
| XIV | tema-carta (XIV.05), novas (XIV.09), texto-farol (XIV.12) |
| XV | frase (XV.04), postal (XV.07) |
| XVI | tema-nomes (XVI.01), numeros (XVI.03), enderecos (XVI.05) |
| XVII | aquecer (XVII.01), longo (XVII.02), ditado (XVII.03), antes (XVII.04), escrita (XVII.04) |
| XVIII | tema-trabalho (XVIII.03), abreviar (XVIII.05) |
| XIX | texto-ata (XIX.02) |
| XX | tema-cidades (XX.03), texto-bolo (XX.04) |
