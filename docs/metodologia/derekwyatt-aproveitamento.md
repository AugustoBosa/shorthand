---
status: rascunho
atualizado: 2026-12-11
fontes: [derekwyatt/shorthand (clone de 2026-12-11), docs/ARCHITECTURE.md, reference/stroke-geometry.md]
---

# derekwyatt/shorthand: o que dá para aproveitar

> Treinador de Gregg 1929 em inglês, com correção do traço. O que mais vale para nós: o corretor por características, a série de sinais parecidos, a animação com início e fim marcados e a regra de só treinar o que já foi ensinado.

Repositório: [derekwyatt/shorthand](https://github.com/derekwyatt/shorthand). Clonado em 2026-12-11 (último commit de 2026-11-22; 80 commits; 2.674 arquivos, quase todos imagens do manual). Lidos por inteiro: `docs/ARCHITECTURE.md`, `reference/stroke-geometry.md`, `LICENSE`, `strokes.js`, `assist.js`, `quizgen.js`, `ink.js`, o começo de `render.js`, `assess.js` (até a linha 330 e a lista de críticas), `lessons.js` (unidades 1–2) e `unit04.js`. **Não li** o código de `join.js`, `repeats.js`, `writer.js`, `explain.js`, `bysound.js` nem os testes: o que digo sobre eles vem da descrição em `ARCHITECTURE.md`.

## Licença: o que pode e o que não pode

| Parte | Situação |
|---|---|
| Código (JS, HTML, CSS, ferramentas, testes) e **dados de exemplo escritos para o app** | MIT: pode copiar e adaptar. Obriga a manter o aviso de copyright (Copyright 2026 Derek Wyatt) em arquivos copiados |
| Medidas dos sinais em `strokes.js` e `stroke-geometry.md` | Estão na parte MIT. São medidas feitas pelo autor no manual de 1929 (domínio público) |
| Texto do manual, figuras, `app/plates/`, `app/manual/`, `briefs.js`, `reading.js` | **Fora da MIT.** Vêm da transcrição de J. Andrew Owen. Não copiar |

Isso é compatível com a decisão do dono de não copiar material do Harter ou do Taquigrafia em Foco: o repositório é de outra pessoa, com licença aberta. Textos da interface estão em inglês e precisam ser reescritos em pt-BR de qualquer forma.

## O que ele tem e o que nós temos

| Tema | derekwyatt | Nosso app hoje |
|---|---|---|
| Correção do traço | `assess.js`: mede **ângulo, comprimento e curvatura** do traço, descobre **qual letra o traço parece** e dá uma nota de 0 a 100 com os motivos | `correcao.js`: compara a linha toda (32 pontos, normalizada) com o modelo; limite 0,13; só avisa "sentido contrário" |
| Feedback | Frases como "sentido errado: o T sobe à direita, o seu desce", "curva para o lado errado", "falta o círculo no começo" | "Ficou diferente do modelo" |
| Aviso ao vivo | Enquanto a pessoa escreve: avisa se começou na direção errada, se o círculo gira ao contrário, se o traço já passou do comprimento | Só depois de terminar |
| Guia | Mostra o traço esperado fraco, só depois que a caneta andou (para não confundir ponto com traço) | Modelo ao lado, não sob o traço |
| Resultado | Traço certo sob o traço escrito: **verde** se certo, **vermelho** se errado | Mostra o modelo abaixo |
| Animação | `animateStroke`: o sinal se desenha, com **marca verde no início** e **seta vermelha no fim** de cada traço | Cartão com o sinal parado |
| Tamanho da mão | Aprende o tamanho em que a pessoa escreve (move 1/4 em escala logarítmica a cada repetição) | Não tem |
| Repetições | Cada traço ou cada linha vale uma repetição; avisa o erro que **se repete** em 2 ou mais | Não tem |
| Passos da lição | **ler a regra → copiar o modelo (passa com 70+) → escolher entre 4**, na ordem do manual | Cartões, depois 10 questões |
| Sinais parecidos | Famílias (N/M, T/D, K/G, R/L, P/B, F/V…) e exercício "série": escreve cada parecido quando pedido | Alternativas sorteadas |
| Alternativas erradas | Escolhidas por **semelhança com a certa** (mesma família pesa 10) e nunca com o mesmo desenho | Sorteadas das lições anteriores |
| Que palavras treinar | Só as que dá para escrever com o que já foi ensinado; há teste que confere a cobertura | Já usamos (lista da lição) |
| Dados | Cada unidade é um arquivo de dados; documentado como acrescentar | JSON único com as lições |
| Referência cruzada | Cada exemplo cita o parágrafo do manual de origem | Não temos fonte aberta equivalente |

## O que adaptar, em ordem de valor

Tamanho: P pequeno (uma tarde), M médio (um dia de trabalho), G grande.

### 1. Corretor por características (G, maior ganho)

Trocar a comparação da linha toda por medidas: **ângulo da corda, comprimento relativo e curvatura** (a "sagita" dividida pela corda, com sinal para o lado), mais um passo "que sinal isso parece?".

Pontos que valem copiar da ideia:
- **Suavizar** o traço antes de medir: reamostra a cada 0,04 U e faz média de ±2 pontos. Sem isso, uma reta curta treme e parece curva.
- **Margem de dúvida:** o sinal esperado ganha se nenhum outro for claramente melhor (`READS_AS_MARGIN`). Um M curto vira "M curto", não "N".
- **Tamanho relativo à família:** curto ou longo decide-se pelo ponto médio geométrico do par (K 1,68 e G 3,48 → limite ≈ 2,4), com 40% de folga.
- **Inclinação por pessoa:** a escola Gregg não fixa inclinação; o que importa é a uniformidade. Medir da própria pessoa.
- Pontos pequenos são tratados à parte (extensão < 0,4 U **e** percurso < 0,45 U), para um gancho pequeno não virar ponto.
- Nota 100 menos penalidades por erro; **passa com 70**. Peso 1 por contorno e 0,25 por ponto; traço a mais custa 8.

Como encaixar **sem importar a geometria deles**: os sinais do nosso Gregg são caminhos SVG. Dá para calcular ângulo, comprimento e curvatura do **nosso próprio modelo** com a mesma função aplicada ao traço da pessoa. O código que mede o traço (`strokeFeatures`, `smoothPath`) é genérico.

O que **não** serve direto: a parte dos círculos de vogal (sentido, tamanho a/e, lado). No Harter em português as vogais são ovais com marca (ponto, risquinho) e têm regras próprias. Reescrever, usando a ideia: sentido, tamanho e lado.

### 2. Feedback com motivo (M)

Catálogo de críticas, traduzido e adaptado (lista em inglês no `assess.js`):

| Nível | Exemplos de frase |
|---|---|
| erro | sentido errado ("o T sobe para a direita; o seu desce"), curva para o lado errado, falta o círculo no começo, círculo girando ao contrário, círculo no lado errado, círculo pequeno demais (parece Ê, não A), traço sem curva onde havia |
| aviso | reta demais, curva funda demais, círculo 1,6× maior que o modelo |

Cada crítica tem **nível** e **penalidade**. A mais grave aparece primeiro. Isso resolve o item "Retorno só mostra a resposta" do [plano](plano-para-o-app.md).

### 3. Animação com início e fim (P)

`animateStroke` usa só SVG e `stroke-dasharray`/`stroke-dashoffset` com a Web Animations API. A duração é proporcional ao comprimento (9 ms por px, mínimo 350 ms), com 120 ms entre traços. A marca **verde** acende no começo de cada traço e a **seta vermelha** no fim. Dá para trazer a ideia para o nosso `Sinal.jsx` em poucas linhas. Hoje o cartão do sinal é parado.

### 4. Série de parecidos e alternativas por semelhança (P)

`quizgen.js`:
- `FAMILIES`: grupos de sinais confundíveis.
- Alternativas erradas escolhidas por semelhança (família igual vale 10; mesmo número de sinais, 1), **nunca** com o mesmo desenho da certa.
- Exercício "série": a família inteira, "escreva cada um quando pedido", com resultado só no fim.
- Gerador com semente (mulberry32): o mesmo teste pode ser reproduzido.

Nossas famílias (Gregg/Harter): N/M, T/D, K/G, R/L, P/B, F/V, X/J, S esquerdo × S direito, O × U, A × Ê. É o "contraste" do [método](base-cientifica.md#literatura-em-que-o-método-se-apoia).

### 5. Guia e verde/vermelho no desenho (M)

No exercício de desenhar: guia fraco aparece só depois de a caneta andar 0,6 U; ao terminar, o traço certo é desenhado fino **sob** o da pessoa, verde ou vermelho por parte. É o "guia que some" do plano.

### 6. Passos da lição e dados por unidade (M)

Três tipos de passo: `read`, `write`, `choose`. O passo `write` só passa com nota 70+ e pode repetir. Cada passo cita a regra. Unidade = arquivo de dados com `rules`, `words`, `brief` e `lesson`. Há teste que confere ids existentes, chaves únicas e que a resposta de cada `choose` não repete o desenho de uma alternativa errada.

### 7. Tamanho da mão e repetições (P)

`writer.js`: guarda a escala em `localStorage`, limitada entre 0,6 e 1,2. `repeats.js`: define o que é uma repetição (cada traço para letras; cada linha para palavras) e destaca erros recorrentes. Útil quando o exercício pedir "escreva 3 vezes".

### 8. Notação em texto e palavras "por som" (P a M)

`grascii` e `bysound.js` mostram que dá para gerar o sinal da palavra a partir da pronúncia. Nós já temos isso no `motorGregg`. Nada a copiar; vale só como comparação.

## Medidas dos sinais: comparar com os nossos

`stroke-geometry.md` mede os sinais do manual de 1929 (t = 1): razão longo/curto ≈ 2 nos pares K/G, R/L, P/B, F/V, X/J; T/D ≈ 2,6; N/M ≈ 2,5. As retas que sobem ficam a ~30°; as que descem, a ~55°; NG/NK a −27°. Círculo A: 1,05 × 0,80, inclinado ~25°; círculo Ê: ~0,40.

Nossos sinais Gregg já foram refeitos e conferidos ([revisão dos sinais](../ferramentas/revisao-sinais.md)). Proposta: **comparar** as proporções deles com as nossas e anotar diferenças, sem trocar nada sem olhar. Ressalva dele mesmo: "medidas não são escrita à mão": os limites reais de tolerância precisam de traços reais.

## O que não aproveitar

- Texto do manual, imagens e `plates/` (fora da MIT).
- Ordem das 36 unidades do manual de 1929: nossa ordem segue o Harter em português.
- Interface para iPad com Apple Pencil: ele ignora toque por padrão (rejeição de palma). O nosso app é para celular e dedo.
- Lista de palavras em inglês (CMUdict, pronúncias).

## Riscos e dúvidas

- Medimos e corrigimos com sinais do **Gregg inglês de 1929**; no Harter, a forma de alguns sinais e as regras de ligação diferem. Os sinais básicos (K G R L N M T D P B F V) coincidem em proporção; vogais e ligações precisam de conferência.
- O próprio autor avisa que o corretor é verificação de **alvo conhecido**, não reconhecimento de escrita livre. O nosso `reconhecer.js` (em desenvolvimento por outra sessão) tenta reconhecimento: conversar antes de mexer em `correcao.js`.
- Sem licença para copiar o código sem manter o aviso MIT: arquivo `THIRD_PARTY_NOTICES` quando entrar a primeira cópia.

## Fontes

- Ver [referências](../referencias/index.md#metodologia-de-ensino) e [apps similares](apps-similares.md).
