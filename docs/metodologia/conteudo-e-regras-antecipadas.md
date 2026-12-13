---
status: rascunho
atualizado: 2026-12-13
fontes: [app/src/motor/gregg.js, app/src/trilhas/gregg.json, gregg-banco.json, docs/sistemas/geometricos/gregg-harter-licoes.md]
---

# Conteúdo explicativo do Gregg e regras que aparecem antes de serem ensinadas

> Dois achados para o re-planejamento: (1) o app ensina **o quê** escrever, quase nunca **por quê** o sinal tem aquela forma; (2) de 15% a 50% das palavras do banco nas lições 1 a 11 têm uma **forma mais curta** que só se aprende mais adiante, e uma regra (-am verbal) vaza sem aviso desde a lição 1.

Direitos: as explicações são nossas, a partir das regras (Harter só entra como fonte de consulta; domínio público em 2040).

## 1. O que existe de explicação hoje

| Onde | O que tem | Limite |
|---|---|---|
| `introducao` (4 frases) | Papel pautado, escrever o som, decorar, estudar pouco todo dia | Nada sobre como o sistema é construído |
| `secoes[].guia` (10 textos) | 1–2 frases por seção | Descreve o conteúdo, não explica a lógica |
| `regra` de cada lição (média de 291 caracteres) | Enunciado seco: "K, G, R, L, N e M vão da esquerda para a direita; T e D sobem" | Lista fatos sem dizer a origem. Exige decorar |
| Dica de cada sinal (`sinais.js`) | "igual ao K, mais longo", "reta curta" | Diz a forma, não a razão |
| Lições de sons (4, com aquecimento) | Boa explicação: letra não é som, símbolos, pares | Só vai até o som; não liga ao traço |
| Docs (`gregg.md`, resumo de Harter) | "elipses e linhas", pares de som por comprimento | Fora do app; nenhuma figura da origem |

Busca no código por "elipse": **1 ocorrência** (nota de ficha). A origem geométrica dos sinais não está no app.

## 2. Lacunas de conteúdo (backlog)

Cada item vira um **cartão "Por quê"** curto (2–4 linhas e 1 figura nossa), mostrado na lição certa e consultável depois em Sinais.

| # | Explicação que falta | Onde entra | Fonte / confirmação |
|---|---|---|---|
| E1 | **Os sinais nascem de uma elipse inclinada** (a inclinação da escrita comum): as consoantes são pedaços dela, cortada em pontos e tamanhos diferentes; as vogais são a própria figura fechada | Lição 1 (antes do 1º sinal) | Informado pelo dono; conferir §1–14 do manual e redesenhar a figura do corte |
| E2 | **Par por afinidade, diferença só no comprimento** (K/G, R/L, N/M, T/D, P/B, F/V, X/J): aprender 1 forma por par | Lições 1, 2 | Já no resumo de Harter |
| E3 | Por que **T e D sobem** e as demais vão para a direita (a base na pauta; a mão ganha velocidade) | Lição 1 | Conferir no livro |
| E4 | **Círculo = vogal**: tamanho e marca (ponto, risquinho) distinguem A, Ê, É, I; **gancho = O, U** | Lições 1, 3 | Resumo de Harter |
| E5 | **Escreve-se o som**, não a letra: ligar às lições de sons com o mesmo exemplo | Lição 1 | Já tem texto; falta a ponte |
| E6 | **Por que ligar** (um traço só, sem levantar a mão) e como o círculo se encaixa dentro da curva | Lição 1–2 | Regras de ligação do círculo |
| E7 | **Por que abreviar**: o que se repete muito (terminações, prefixos) ganha forma curta; começar a abreviar só depois de dominar a forma completa | Início da lição 12 | Harter cap. XIII (hábito de abreviar) |
| E8 | **Mapa do livro**: o que cada parte (fonografia, abreviação, frases, vocabulário) faz pela velocidade | Mapa e Perfil | Estrutura do livro |

A figura da elipse precisa ser **desenhada por nós** (não decalcar o manual). O Estúdio de sinais (`docs/ferramentas/sinais.html`) já serve para isso.

## 3. Regras que aparecem antes de serem ensinadas

O motor recebe `ate` (capítulo da lição) e só aplica as regras até ele. Para medir o vazamento, `app/tools/regras-antecipadas.mjs` compara a forma de cada palavra em `ate = capítulo da lição` com a forma em capítulos maiores e anota **o 1º capítulo em que ela muda**.

### 3.1 Formas mais curtas que ainda não foram ensinadas (banco e lições)

Palavras (de ~310 por lição) cuja forma muda em algum capítulo posterior:

| Lição (cap.) | Palavras com forma mais curta depois | Capítulos que mais pesam |
|---|---|---|
| 1 (I) | 100 (34%) | VII 55 (R no círculo), IX 14, IV 9, XI 9 |
| 2 (II) | 114 (37%) | IX 45, VII 46, IV 16 |
| 3 (III) | 95 (30%) | VII 27, IV 22, XIV 18 |
| 3b (III) | 163 (52%) | VII 51, IV 51, XIV/XIII 26 |
| 4–6d (IV) | 47–149 (15–48%) | VII, IX, XI (6c: 47) |
| 7–10 (V–VI) | 54–72 (17–23%) | VII 21–34 |
| 11 (VII) | 127 (41%) | IX 70, X 17, XIII 20 |
| 12–14 (IX–XI) | 12–44 | XI, XIV |
| 15–21 | 0–19 | — |

Causas por capítulo: **VII** o R some ou vira círculo ao contrário (*mar, dar, arte*); **IX** o A da terminação verbal cai (*acabar, calava*); **IV** sufixos -ando/-ado/-mente e prefixos in-/en-; **X–XII** prefixos (*contar, comprar*); **XIII** consoantes leves (*admira*); **XIV–XV** sufixos (*animal, caridade*).

Nas **palavras escolhidas à mão** de cada lição, só ~20 têm forma mais curta adiante (*tomar, gordo, contar, partindo, mentir, nadar…*). O vazamento está quase todo no **banco** sorteado nas sessões e no **ditado**.

### 3.2 Regra aplicada cedo demais (vazamento do motor)

Algumas regras **não têm trava de capítulo** e valem desde a lição 1. A mais frequente: **-am verbal vira só N** (cap. V, §59).

| Palavra (lição) | Forma que o app mostra | O que o aluno já sabe |
|---|---|---|
| amam (1) | A N N | A, N, M… (nada de terminação) |
| eram (1) | Ê R N | idem |
| marcaram (1) | M A R K A R N | idem |
| criam (1) | K R I N | idem |

Contagem: **249 palavras** com -am nas lições 1 a 6d; outras 49 com ei/ie/ia/ea (nos exemplos vistos, também terminadas em -am; não conferi todas). Na auditoria só apareceram **sinais** já ensinados (a seleção do banco filtra por letra), mas as **regras de uso** do sinal não estão filtradas. A mesma checagem deve cobrir: -o final que cai (cap. III), -e final depois de NT/ND (IV), plural de -ão (V, 65 palavras), ditongos (V), ent/end e consoantes combinadas (VI). Auditar uma a uma antes de corrigir.

## 4. Como tratar palavra que usa regra ainda não ensinada

**Feito em 2026-12-13 (passos 3 e 4):** `adiantadas()` em `app/src/motor/index.js` acha as formas mais curtas de capítulos adiante; **Tela** e **Montar** aceitam a forma da lição e as curtas; **Tela**, **Montar** e **Papel** mostram a nota depois da resposta (`exercicios/Nota.jsx`). Teste: `app/test/adiantadas.test.js`. Não verificado na interface (só testes e build). **Falta:** passos 1, 2, 5, 6 e 7 (travar regras, em especial -am; o vazamento continua). **Decisão do dono (2026-12-13): travar a regra -am fica para o re-planejamento.**

Proposta (passos 1 a 7):

1. **Travar tudo por capítulo.** Toda regra do motor recebe `ate >= cap`, inclusive as que hoje vazam (-am, plural -ão, ditongos, ent/end). Teste automático: para cada lição, a forma com `ate = cap` não pode usar nenhum sinal ou regra de capítulo maior.
2. **Mostrar a forma provisória** (completa, sem a abreviação) ao aluno, que é a que ele sabe escrever. O ditado e a Tela usam essa forma.
3. **Aceitar as duas formas na correção** quando a forma curta existir (Tela, Papel, Digitar, Montar): quem já sabe a abreviação não erra por escrever a curta.
4. **Nota rápida depois da resposta**, nunca antes: "Esta palavra encurta no cap. IX (terminações de verbos). Por enquanto, escreva completa." Gerada automaticamente: o motor devolve `adiantadas: [{cap, regra}]` comparando `ate = capítulo` com os capítulos seguintes (o mesmo teste do script). Texto da regra vem de uma tabela de 8 linhas (capítulo → nome da regra).
5. **Quando a lição do capítulo chega**, a mesma palavra volta no exercício "qual forma segue a regra?" (já existe, `Regra.jsx`) e passa a exigir a forma curta.
6. **Palavras de exemplo da lição**: manter só as que não têm regra adiante, ou marcar a nota (≈20 palavras hoje).
7. **Banco e ditado**: dar peso menor às palavras com regra adiante nas lições 1–11 (ou deixá-las para o ditado depois do capítulo).

Custo: o passo 1 é o único que mexe no motor (poucas linhas por regra, com teste); os passos 3–4 mexem em `correcao`/`Retorno.jsx`.

## 5. Para o re-planejamento

Junto das 5 adaptações do Duolingo ([adaptacao-duolingo.md](adaptacao-duolingo.md)):

| # | Item | Origem |
|---|---|---|
| 1 | Dificuldade adaptativa na sessão (2–3 erros seguidos → item mais fácil) | Duolingo |
| 2 | "Praticar meus erros" e sugestão do dia | Duolingo |
| 3 | Diagnóstico agregado do erro (pares confundidos, ex.: T×D) com treino do par | Duolingo |
| 4 | Peso maior ao nível 3 (escrever de memória) | Duolingo |
| 5 | Teste para pular seção e "nível de taquigrafia" (sinais dominados + ppm) | Duolingo |
| 6 | Cartões "Por quê" E1–E8 (origem geométrica, pares, círculo e gancho, abreviar) | Conteúdo |
| 7 | Travar regras por capítulo + forma provisória + nota "mais à frente" | Motor / conteúdo |
| 8 | Reescrever a `regra` e a `guia` de cada lição com explicação, não só enunciado | Conteúdo |

Relação: o item 3 usa os pares de contraste; o 6 e o 8 dão a base para o 3; o 7 evita erro "injusto" que alimentaria o diagnóstico do 3 e a dificuldade adaptativa do 1.

## Fontes

- Ver [resumo de Harter](../sistemas/geometricos/gregg-harter-licoes.md), [Duolingo](adaptacao-duolingo.md) e [referências](../referencias/index.md).
