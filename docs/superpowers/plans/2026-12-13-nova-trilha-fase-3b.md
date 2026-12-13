# Nova trilha, Fase 3b: regras por módulo e Unidades II a XX — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** o curso novo cobre o Gregg inteiro (Unidades II a XX da spec), com garantia por teste de que nenhum módulo mostra palavra com sinal **ou regra** ainda não ensinado; depois a trilha antiga sai do mapa.

**Architecture:** uma tabela de regras (`app/src/regras.js`) dá, para cada regra ensinada num módulo, o capítulo do motor e um detector de grafia. `palavras.js` calcula em que capítulos a forma de uma palavra muda (motor estrito, com cache) e só aceita a palavra se cada mudança tiver uma regra **já ensinada** daquele capítulo que case com ela. Os módulos de regra (`ensina`) escolhem palavras em que a regra se aplica e ganham o exercício `Regra` (com e sem a regra). As unidades entram no `curso.json`, duas por tarefa.

**Tech Stack:** Vite 8, React 19, Vitest 5 (node). Sem dependências novas.

**Spec:** [docs/metodologia/nova-trilha.md](../../metodologia/nova-trilha.md) (seções 3, 6, 6.1, 8)

## Global Constraints

- Tudo em pt-BR. Textos de guia são nossos (curtos, próprios); nada copiado do Harter nem do Taquigrafia em Foco.
- Nenhuma dependência nova.
- A trilha antiga (`gregg.json`, `Sessao.jsx`, `sessao.js`) continua funcionando até a Tarefa 10; em `sessao.js` só exports.
- Spec §8: nenhum módulo usa palavra com sinal ou regra ainda não ensinado — conferido por teste genérico sobre todos os módulos.
- Meta: ≥ 80% na 1ª tentativa do passo Escrever (Gregg) / Aplicar (sons). Papel fora da trilha.
- Ordem e ids dos módulos = spec §6 (só o dono muda). Exemplos da spec são provisórios: o motor decide.
- Push só quando o dono mandar; commit local por tarefa; `cd app; npm test` e `npm run build` verdes.

## Contexto (estado atual, main local)

- `curso.json`: unidade `F` (fonética, opcional) e `I` (cap 1, 21 módulos). Módulo do Gregg: `{ id, tipo: "sinal"|"par"|"regra", titulo, guia: { textos: [{titulo, texto}] }, sinais?, par?, perguntas?, palavras?, ensina? }`.
- `curso.js`: `contexto(m) → { ensinados, daUnidade, cap, foco, regras, ensina }`, `SINAIS_DO_CURSO`.
- `palavras.js`: `CANDIDATAS` (lições + banco + `palavras` dos módulos), `sinaisDe(w, cap)`, `nasal(w)`, `palavrasCom(ensinados, cap, { foco, max, regras, so })`.
- `modulo.js`: `PASSOS_DE`, `passosDe`, `passoMeta`, `geradoresGregg` (ver/distinguir/montar/escrever/ritmo), `colher` (sem repetir), `montarPasso`, reforço, desafio.
- Motor: `sinaisGregg(w, { ate, estrito: true }).ids`; cada capítulo liga regras. Medido: 7.532 candidatas × 18 capítulos = 2,3 s no total, então calcular por palavra sob demanda, com cache.
- Capítulos em que formas mudam (contagem de candidatas): 3: 2152, 4: 2389, 5: 639, 7: 1018, 9: 691, 10: 227, 11: 515, 13: 286, 14: 332, 15: 116. Exemplos: cap 3 `gato` G A T (antes G A T O), `nome` N Ô (deitado) M I; cap 4 `esta` S T A (antes Ê S T A), `mesma` S (esquerdo) no lugar de S (vírgula); cap 5 `falam` F A L N, `país` P AÍ S; cap 7 `carta` K A R (círculo) T A; cap 9 `cantar` K A ENT R; cap 10 `formal` F M A L; cap 11 `contrato` K DESUNE T; cap 13 per/pro/por e consoantes leves; cap 14 `falador` F A L O; cap 15 `possibilidade` … SEPARA B.
- A unidade da spec nem sempre é um capítulo só: IV e V são do cap. 4; IX junta caps. 9 e 13 (e vem antes de X–XII, caps. 10–12). Por isso o módulo pode ter `cap` próprio.

---

### Task 1: Pendências pequenas

**Files:** `app/src/telas/Modulo.jsx`, `app/src/telas/Rodada.jsx`, `app/src/telas/Historico.jsx`, `app/src/historico.js`, `app/src/estilo.css` (ou o CSS onde está o botão), `app/src/trilhas/curso.json` (I.01), novo `app/src/Elipse.jsx`; testes onde houver lógica.

- [ ] **Step 1: repetição nos módulos de som.** Rodar `montarPasso` em F.01, F.04 e F.11, todos os passos, 3 sementes; se ainda houver questão repetida dentro de um passo, acrescentar `perguntas` nossas nesses módulos até não repetir. Teste: chaves únicas (`JSON.stringify([q.tipo, q.sinal, q.item?.palavra, q.pergunta, q.sinais, q.som])` — ver os campos reais das questões de som) nos passos dos módulos de som quando houver variedade.
- [ ] **Step 2: cronômetro e guia.** Reabrir a guia ("rever explicação") no meio do passo Ritmo pausa o tempo do item; fechar retoma. Ler como o `Cronometro` (`app/src/exercicios/cronometro.js`) é usado em `Rodada.jsx`/`Modulo.jsx` e fazer a pausa no ponto onde a guia abre (a Rodada fica montada e escondida). Teste da lógica pura se houver (ex.: função de tempo restante com pausa).
- [ ] **Step 3: histórico — filtro por sinal (spec §4).** Em `Historico.jsx`, um seletor "Todos os sinais" + os sinais/sons que aparecem em `conceitos` dos eventos; filtra junto com módulo e "só os erros". Função pura em `historico.js` (`filtrar(eventos, { modulo, sinal, soErros })`) com teste.
- [ ] **Step 4: importar histórico.** Antes de substituir, `window.confirm` com o número de respostas atuais e do arquivo ("Trocar N respostas por M do arquivo?"); cancelar não muda nada. `historicoValido` passa a exigir também `modulo`, `passo` e `tipo` como string (ver o formato em `eventoDe`); teste.
- [ ] **Step 5: botão "rever explicação".** Hoje é uma caixa larga com borda. Deixar como botão de texto pequeno, alinhado à direita da linha "passo X de N", cor de destaque, área de toque ≥ 44 px de altura. Só CSS/JSX.
- [ ] **Step 6: figura da elipse no I.01.** `Elipse.jsx`: SVG nosso (sem copiar figura do livro) de uma elipse inclinada (`INCLINACAO` de `motor/gregg.js`), com 4 arcos destacados em cores diferentes e rótulos curtos (ex.: "K", "R", "G", "L" nos arcos correspondentes, conforme o desenho do motor desses sinais) e o círculo inteiro rotulado "vogais". Na guia, texto pode ter `"figura": "elipse"` → `Modulo.jsx` renderiza `<Elipse />` depois do texto. I.01 ganha `"figura": "elipse"` no 1º texto. Conferir no build; sem teste (só desenho).
- [ ] **Step 7:** `npm test`, `npm run build`, commit `"curso: pendências da fase 3a (repetição, cronômetro, filtro por sinal, importar, botão, elipse)"`.

---

### Task 2: Regras por módulo

**Files:**
- Create: `app/src/regras.js`, `app/test/regras.test.js`
- Modify: `app/src/palavras.js`, `app/src/curso.js`, `app/src/modulo.js`, `app/test/modulo.test.js`, `app/test/curso.test.js`, `app/test/palavras.test.js`

**Interfaces (produz):**
- `regras.js`: `export const REGRAS = { [id]: { cap: number, casa: w => boolean, motor?: false } }`. `motor: false` = regra só de grafia, que o motor não liga por capítulo (a `nasal`, cap 1). Começa com `nasal: { cap: 1, motor: false, casa: nasal }` (mover `nasal` de `palavras.js` para cá e reexportar em `palavras.js`).
- `palavras.js`:
  - `mudancas(w) → number[]`: capítulos k (2..18) com `sinaisDe(w, k) ≠ sinaisDe(w, k-1)` (ids unidos por espaço), com cache.
  - `regrasOk(w, cap, regras) → boolean`: (a) nenhuma regra `motor: false` não ensinada casa com `w`; (b) para cada k em `mudancas(w)` com k ≤ cap: existe ao menos uma regra de `REGRAS` com `cap === k` que casa com `w`, e **todas** as que casam (com esse cap) estão em `regras`.
  - `palavrasCom(ensinados, cap, { foco, max, regras, so })`: filtro de sinais (como hoje), depois `regrasOk(w, cap, regras)`; `so` (id de regra): só palavras em que essa regra se aplica = `REGRAS[so].casa(w)` e (`REGRAS[so].motor === false` ou `mudancas(w).includes(REGRAS[so].cap)`). Ordem: o filtro de sinais primeiro (barato), `mudancas` só nas que passam.
- `curso.js` `contexto(m)`: `cap = m.cap ?? unidade.cap ?? 99`; `regras` = todos os `ensina` dos módulos até m (inclusive), em todas as unidades anteriores também (já é assim).
- `modulo.js`:
  - item das palavras: `{ palavra, cap, estrito: true }` (já é).
  - módulo de regra com `ensina` de regra do motor (`motor !== false`): gerador `regra = comItem(it => ({ tipo: "regra", item: { ...it, cap: REGRAS[ensina].cap }, ordem: embaralhar([0, 1], rng) }))` — mostra a forma com e sem a regra. Entra em `distinguir` (junto de `ler`) e em `ritmo`. `TIPOS_G` do teste ganha `"regra"`.
  - Sem outras mudanças de passo.
- Testes:
  - `regras.test.js`: `mudancas("gato")` contém 3; `mudancas("cama")` vazio; `regrasOk("gato", 3, [])` é false; na Task 2 só existe a regra `nasal`: `regrasOk("manga", 1, [])` false, `regrasOk("manga", 1, ["nasal"])` true, `regrasOk("gato", 3, ["nasal"])` false (mudança no cap 3 sem regra).
  - `modulo.test.js`, no teste dos módulos do Gregg: trocar a checagem só de `nasal` por `regrasOk(w, cap, regras)` para a palavra de toda questão e as opções do `ler`; e, para todo módulo com `ensina`, o passo `escrever` tem ao menos uma palavra em que a regra se aplica (mesmo critério do `so`).
  - `curso.test.js`: o teste "todo sinal do curso existe no motor" vale para **todas** as unidades do Gregg (não só a I); todo `ensina` existe em `REGRAS`; ids de módulo seguem `^[IVX]+\.\d{2}$`.
- [ ] Steps: teste que falha → implementação → `npm test` (269 hoje; os da Unidade I têm de continuar passando) → `npm run build` → commit `"curso: regras por módulo (tabela, mudanças do motor por capítulo, exercício com e sem a regra)"`.

---

### Tasks 3 a 9: Unidades do Gregg (mesmo procedimento, duas unidades por tarefa)

| Task | Unidades (spec §6) | Capítulos do motor |
|---|---|---|
| 3 | II e III | 2, 3 |
| 4 | IV e V | 4 |
| 5 | VI e VII | 5, 6 |
| 6 | VIII e IX | 7; 9 e 13 (IX.06–IX.07 com `"cap": 13` no módulo? ver abaixo) |
| 7 | X, XI e XII | 10, 11, 12 |
| 8 | XIII e XIV | 14, 15 |
| 9 | XV e XVI | 16, 17 |

**Procedimento (cada tarefa):**
- [ ] **Step 1: ler** a lista da unidade na spec §6 (ids, tipo, conceito) e §6.1. Ler as regras do motor para o capítulo em `app/src/motor/gregg.js` (procurar `ate >=` / `ate >` com o número do capítulo) e os nomes de sinais em `app/src/motor/sinais.js`.
- [ ] **Step 2: sondar o motor** (teste descartável, apagado antes do commit): para cada candidata, `mudancas(w)` no(s) capítulo(s) da unidade; agrupar as palavras por **o que mudou** (diferença de ids entre k-1 e k) para ver que regras do motor existem nesse capítulo e quantas palavras cada uma tem.
- [ ] **Step 3: regras.** Para cada módulo `regra` da unidade que corresponde a uma regra do motor, criar a entrada em `REGRAS` (`id` curto em pt, ex. `"o-final"`, `"o-deitado"`, `"s-lado"`, `"e-inicial"`, `"am-atono"`, `"ar"`), com `cap` e `casa(w)` (regex de grafia, comentado em 1 linha). O detector pode ser largo: a palavra só entra no módulo da regra se o motor também mudar naquele capítulo. **Toda mudança do motor no capítulo precisa ser coberta por alguma regra da unidade**; mudança que nenhum módulo da spec ensina (ex.: ajuste de geometria que muda ids) → criar a regra num módulo de regra da spec que mais se aproxime e dizer no relatório; se não houver módulo adequado, a palavra fica fora (é o comportamento padrão) e o relatório lista quantas palavras isso tira.
- [ ] **Step 4: módulos** no `curso.json`, na ordem e com os ids da spec:
  - `sinal`: `sinais` = nomes exatos do motor (`tracarSinal("gregg", nome).montado` existe). Guia curta e nossa.
  - `par`: `par` = sinais já ensinados. Guia diz o que olhar para separar.
  - `regra` com regra do motor: `ensina`, guia com o porquê e um exemplo resolvido ("gato: o -o final cai → G A T"), 2–4 `perguntas` de compreensão. Regra que gera um sinal próprio (ex.: `-ANDO`, `DESUNE`, `SEPARA`, `ÇÃO`, `NG`): pôr o sinal também em `sinais` do módulo que ensina.
  - `regra` só conceitual (ex.: V.01, IX.01, XI.01): só `perguntas` (≥ 3).
  - Módulo com `cap` diferente da unidade quando a spec mistura capítulos (unidade IX).
  - Vocabulário curto: acrescentar `palavras` próprias no módulo (palavras reais do português, conferidas pelo motor), como no I.06.
  - Unidade: `{ id, nome, cap, guia, modulos }`.
- [ ] **Step 5: testes.** `npm test` deve passar com os testes genéricos (3+ questões por passo, sinais e regras ensinados, sem repetição do I.04 em diante — o filtro `m.id >= "I.04"` do teste atual compara string e quebra com "II.01": trocar por "não é I.01–I.03" pela lista de ids). Se um módulo não fecha 3 questões num passo, ajustar o conteúdo (perguntas, palavras), nunca o teste.
- [ ] **Step 6: relatório** com uma tabela por módulo: palavras disponíveis (foco/so) e as regras criadas; palavras perdidas por mudança sem regra.
- [ ] **Step 7:** `npm run build`, commit `"curso: Unidades <N> e <M>"`.

**Notas por tarefa:**
- **Task 3 (II–III):** II.12–II.14 são regras de geometria (FR/FL, círculo vira oval, pauta): se o motor não muda ids no cap 2, são módulos só de compreensão (`perguntas`) e não têm `ensina`. III.10/III.11 (-o final cai / quando fica) é a regra do modo estrito (cap 3). III.13 (M antes de P/B) — conferir o que o motor faz.
- **Task 4 (IV–V):** IV.11–IV.13 (RR, LH, NH) são sinais. V.05–V.11: prefixos/sufixos simples do cap. 4 (in-, con-, -ando, -ado, -mente, -agem) — ver os ids que o motor gera (ex.: `-ANDO`, `MEN`?) e colocá-los em `sinais` do módulo.
- **Task 5 (VI–VII):** VI.13 -am átono = N é a regra travada do modo estrito (cap 5). VI.15 plural -ão. Muitos sinais novos (AI, EA, IA, AIA, EI, IE, IEI, ÃO, TEN, TEM, ENT, MEN, TED, DEF, JENT, SES): nomes exatos do motor.
- **Task 6 (VIII–IX):** VIII = cap 7. IX junta caps. 9 e 13; módulos IX.02–IX.05 com `"cap": 9`, IX.06–IX.07 com `"cap": 13` — mas com cap 13 o motor liga também as regras dos caps. 10–12 (prefixos, ainda não ensinados): `regrasOk` já exclui as palavras que mudam nesses capítulos, então funciona; conferir o vocabulário.
- **Task 7 (X–XII):** prefixos. Desunidos geram `DESUNE`/`SEPARA` (sinal de posição): ensinar em XI.01 (`sinais: ["DESUNE"]`) e XII.08 (`SEPARA`, se for o caso). XI.10 e XII.09 são `par` de prefixos: como `par` exige sinais, fazê-los `regra` com `perguntas` + palavras dos dois prefixos (registrar no relatório a troca de tipo).
- **Task 8 (XIII–XIV):** sufixos unidos (cap 14) e desunidos (cap 15). Pares XIII.04, XIII.07: mesma solução do item anterior.
- **Task 9 (XV–XVI):** frases (cap 16) e números/iniciais (cap 17). As candidatas são palavras soltas; aqui o módulo usa `itens` explícitos: `"itens": [{ "palavra": "eu canto" }, …]` (frases), `{ "palavra": "400" }` (números), `{ "palavra": "A." }` (iniciais). `geradoresGregg`: se o módulo tem `itens`, eles são o `ws` (com `cap` do módulo) e o `pool` do `ler`; o teste de sinais ensinados vale para os ids desses itens também (ensinar `INICIAL`, `DESUNE` etc. em `sinais`). Tirar exemplos das lições antigas `gregg-19` e `gregg-20` (`gregg.json`) e completar com itens nossos. XV.07 (pontuação): itens com os sinais de pontuação que o motor conhece (`PONTUACAO` em `gregg.js`).

---

### Task 10: Revisão final, material adicional e saída da trilha antiga

- [ ] **Unidade XVII** (cap 18): sem módulos novos de conteúdo — 4 módulos `regra` de revisão ("Revisão: sinais", "… regras", "… prefixos e sufixos", "… frases") cujo `itens` é uma amostra fixa de 12 palavras de cada bloco já ensinado (escolhidas por um teste descartável, conferidas por `regrasOk`), passos normais.
- [ ] **Unidades XVIII–XX** (material adicional, etiqueta "fora do livro" no mapa: campo `"adicional": true` na unidade, `Curso.jsx` mostra a etiqueta): módulos `regra` com `itens` vindos das lições `gregg-a1` a `gregg-a7` de `gregg.json` (objetos com `abrev`/`base`), agrupados como a spec (XVIII.01–05, XIX.01–02, XX.01–04). O item com `abrev` é traçado por `tracar` (abreviatura); o teste "sinais ensinados" não se aplica a `abrev` (abreviatura é forma própria) — pular esses itens no teste, com comentário.
- [ ] **Trilha antiga sai do mapa:** na tela inicial, o cartão "Gregg" (trilha antiga) some; "Curso novo (em construção)" vira "Curso de Gregg". Rotas antigas (`#/trilha/gregg`, `#/licao/…`) continuam funcionando (links salvos), a revisão espaçada e o Treino ficam. Não apagar código da trilha antiga nesta fase (o dono decide depois).
- [ ] `npm test`, `npm run build`, commit `"curso: revisão final, material adicional; curso novo no lugar da trilha antiga"`.

---

### Task 11: Verificação no navegador e documentação

- [ ] `preview_start` (`app`), 375 px: um módulo de par (I.07), o desafio da Unidade I (fazendo os módulos), um módulo de regra com o exercício com e sem a regra (III.10), uma frase (XV) e um número (XVI). Console sem erros.
- [ ] Docs: `docs/roadmap.md`, `docs/retomada.md`, `docs/metodologia/nova-trilha.md` §7 (Fase 3 concluída), `docs/index.md` se mudar página.
- [ ] Commit `"docs: fase 3b (curso completo)"`. Sem push.

## Fica para depois

- Apagar o código da trilha antiga (`gregg.json`, `Sessao.jsx`, partes de `sessao.js`) — o dono decide.
- Exercícios de leitura cronometrada da revisão final (XVII) além dos passos normais.
