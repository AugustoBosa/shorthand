---
status: revisado
atualizado: 2026-12-25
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
| Gregg | 41 | 41 (EA e IA divergentes do texto, ver abaixo) | 12 (Ó, Ô, U; 2ª rodada: P, B, F, V, os dois S, O, círculos) | 0 |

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
  - Medido nas palavras dos §7–9 e do exercício geral (cap. I): o A não é um círculo redondo. É uma **oval inclinada ~30°**, a mesma inclinação da letra, com ~1/3 do L (~2/3 do K) e largura de 2/3 desse comprimento (medida refeita na 5ª rodada, em "placa", "cave" e "queche"). O círculo pequeno (Ê, É, I) é uma oval do mesmo tipo, com menos da metade do tamanho.
  - A inclinação não muda com o traço vizinho. Em "aca", "cana" e "cara" a oval fica igual, mesmo depois do K, que termina descendo.
  - A pena entra na oval sem quina: o motor calcula o ponto da borda onde a oval já segue a direção do traço que chega (`ovalLigado` em `app/src/motor/gregg.js`).
- **Gregg, 4ª rodada (pedido do dono: a vogal "vira um laço", não termina no mesmo ponto):**
  - Nas palavras do Harter ("mal", "lar", "cal", "lama"), a vogal não fecha onde começou. A pena entra na oval, dá a volta, cruza o próprio traço e sai em outro ponto da borda, já na direção da consoante seguinte.
  - O motor desenha a vogal como um laço de curvas de Bézier pela borda da oval inclinada. A pena entra onde a borda segue o traço que chega e sai onde a borda segue o traço seguinte, sem quina nas duas pontas. Se essa saída deixaria a oval aberta (menos de 200° de volta), o laço dá mais uma volta e cruza o próprio traço.
  - Quando a vogal é a última letra, o laço fecha na junção.
- **Gregg, 5ª rodada (palavras com P, T, V e S ficavam ilegíveis):**
  - Em "pata", "vaca", "papa" e "sapo", a oval entrava tangente a um traço que também sobe ~30°. Ela ficava deitada ao longo dele e escondia a consoante.
  - A oval do A estava grande demais. Medida de novo em "placa", "cave" e "queche" (exercício geral, cap. II): tem ~1/3 do L e ~2/3 do K. Passou de 24×16 para 20×13.
  - O motor agora testa vários laços para cada vogal: no lado da regra ou no oposto, e com entrada e saída tangentes ou com quina de 30° ou 60°. Fica com o laço que menos cobre a tinta já escrita e o traço seguinte, e que não corre por cima de outra consoante. Trocar de lado e fazer quina custam um pouco, então a regra de Harter vale sempre que não há conflito.
  - Se mesmo assim uma oval cair em cima de outra, como em "massa", o motor refaz a palavra olhando adiante. Para cada laço possível da vogal, ele escreve o resto da palavra e fica com o menor custo total.
  - O traço seguinte pode cruzar a consoante, como no Harter em "bate" e "pena" (§18). O que não pode é correr por cima dela.
  - Limite: em "mapa" o P ainda fica espremido entre as duas ovais.

- **Gregg, cap. V (vogais combinadas):**
  - Sinais novos: AI (o traço entra no círculo grande, §55), EA (ponto dentro, §56), IA (risquinho dentro, §56), AIA (círculo pequeno dentro do grande, §57) e ÃO (ganchinho com arremate para cima, o mesmo sinal de *um*, §59).
  - Todos foram comparados com as figuras: "pai", "mãe", "pão", "mão", "cão", "Dea", "Maria", "Tiago", "saias" e "baías".
  - **Divergência no §56:** o texto diz "risco" para E antes de A e "ponto" para I antes de A. As figuras mostram o contrário: ponto em "Dea" e risquinho em "Maria" e "Tiago". Esse é o mesmo padrão do É (ponto) e do I (risco). Seguimos as figuras e marcamos EA e IA como `divergente` nas fichas.
  - Feito depois (commit b06f4c0, cobertos por testes): AÉ e AÍ com marca embaixo (§55) e o U átono com risco embaixo da vogal seguinte (nota do §54).

- **Gregg, cap. VI (consoantes combinadas):**
  - Sinais novos: TEN (ten, den) e TEM (tem, dem), §65; ENT (ent, end), §65; DEF (def, dev, tiv) e JENT (jent, pent), §66; MEN (men, mem), TED (ted, ded, det) e SES, §67.
  - Comparados com as figuras dos §65–68 ("tenor", "temer", "tempo", "dente", "manda", "mundo", "menino", "dedal", "dever", "motivo", "gente", "pentear", "tosses").
  - Nas figuras de "ente", "dente" e "gente", o -e final depois de -nte não se escreve. O motor faz o mesmo.
  - O motor só omite o E entre as consoantes. A nota do §65 diz que às vezes some outra vogal; isso fica de fora.

- **Gregg, 6ª rodada (pedido do dono: resolver os limites do motor):**
  - **Oval escondendo a consoante:** o custo de cada laço agora mede a fração da consoante anterior e da seguinte que fica colada à borda da oval (a menos de 6 unidades, a espessura do traço com folga). Em "lapa" o P passou de 19% para 53% visível; em "vaca" o K, de 50% para 81%.
  - **"mapa":** o P fica com ~53% visível, como em "papa" e "capa". Com as proporções do Harter, nenhum laço deixa mais.
  - **§58 (conferido na figura da p. 32):** em ei, ie e iei fica um círculo só, a última vogal. O E que vem antes vira ponto e o I vira risco: "leis" (círculo com ponto), "fiel" (risco e círculo), "crieis" (risco, círculo e ponto). Sinais EI, IE e IEI. O ie de -ente continua no ENT ("cliente").
  - **§59:** depois de L ou R, o ÃO é escrito para a esquerda ("calarão", "melão", "barão"). Sinal "ÃO (esquerda)", espelho do ÃO.
  - **§30:** o -o final fica quando, sem ele, a palavra igualaria outra: "solo" (sol), "rolo" (rol).
  - Fora: a oval opcional do ei inicial ou final (nota do §58) e o "õe" singular ("põe"), que o Harter não trata.

- **Gregg, 7ª rodada (caps. III e IV completos, 2026-12-11):** conferido nas figuras das p. 14–26 do scan.
  - **Ganchos deitados (§26–27, §31):** antes de N, M, R, L o gancho O deita, aberto para a direita (honra, come, mole). Não deita depois de traço que desce (fome, somo) nem antes de R/L depois de círculo (teor). O U deita, aberto para a esquerda, depois de N/M e entre K/G e R/L (nuca, gula, cura).
  - **LD (nota do §31):** o L termina virando para cima (molde, caldo).
  - **§39:** junto de T, D, N, M o motor mede as direções na junção e usa o S que faz a volta mais fechada (seta, sede, sino, más). Só um círculo pode ficar no meio; com gancho no meio vale o §38 ("doce").
  - **§43 US, §46 UM, §47 NG e NK, §48 prefixos (in-, im-, en-, em-, con-, com-), §49 sufixos (-ando = ponto ao lado, -ado/-ido = D, -mente/-mento = M, -agem = J)** e a nota do §38 (E inicial antes de S + consoante cai).
  - **ÃO redesenhado:** a figura de "um" (§46) e as de "mão" e "pão" mostram um meio U que sobe e vira para a direita ("╭"). O §59 diz que o -ão é o mesmo sinal. O desenho antigo descia primeiro. O ÃO para a esquerda é o espelho ("╮").
  - Corrigido: depois de um sinal com marca (RR, LH, NH, Ó, Ô…) o traço seguinte começava no ponto da marca; agora segue do fim do traço.
  - Fora: o risco opcional do S brando (§44) e o círculo opcional que separa verbos em -er/-ir dos em -ar (nota do §49).

- **Gregg, 8ª rodada (cap. V completo, 2026-12-11):** figuras das p. 30–31 do scan.
  - **§55 aí, aé:** no hiato com acento, o círculo do AI leva embaixo a marca da vogal tônica (risco do I, ponto do É). Sinais AÍ e AÉ.
  - **Nota do §54:** o U átono antes de outra vogal, no meio da palavra, não se escreve; um risco curto vai embaixo da vogal seguinte (possuir, Guarani). O motor acha a tônica (acento ou regra da oxítona/paroxítona; hiato em -uir, -air é tônico no i) e só aplica a regra fora dela ("lua", "rua" ficam com o U).

- **Gregg, 9ª rodada (cap. VII, 2026-12-11):** figuras das p. 41–42 do scan.
  - **§71:** o círculo girado ao contrário vale vogal + R. O motor aplica nos três casos do livro, pela direção das retas (T, D, ENT sobem; N, M horizontais; X, J descem): antes ou depois de reta, entre retas no mesmo sentido, horizontal + traço que sobe, traço que desce + T/D/N/M.
  - **§72:** sar, ser, sir antes de reta = o S do lado oposto ao da regra (sermão, sardinha). O livro diz "pode"; o motor aplica sempre. Diverge em "certo", que o livro põe no §73.
  - **§73:** fora desses casos, no meio da palavra, o R depois do círculo não se escreve (margem, termo); depois de O ou U, antes de consoante, também não (porta, surdo). O livro diz "em muitas palavras"; o motor aplica sempre.

- **Gregg, 10ª rodada (caps. VIII e IX, 2026-12-11):** figuras das p. 55–61.
  - **Cap. VIII:** os §79–82 dependem da lista de abreviaturas (pulada por decisão do dono). O §83 (p. 52 do livro: "As escovas são baratas" sem os plurais) entrou em 2026-12-12 só na frase: depois de os/as, a palavra em -as/-os perde o S. Gênero e plural depois do verbo ficam fora (dependem do sentido).
  - **§86–87:** nos verbos em -ar o A da terminação cai: -ar = R, -amos = M, -ava = V, -avas = V S, -avam = V N, -ávamos = V M (calar, calava). Sem dicionário, o motor só aplica essas terminações e exige raiz com 2 consoantes; "lugar" também perde o A. As demais formas da tabela de conjugação (lista) ficam fora.
  - **§89:** dizer sem IZ, fazer sem ZE ou Ç, poder sem OD, UD ou OSS, só nas formas do verbo (regex); "fazenda" e "podre" ficam inteiras.

- **Gregg, 11ª rodada (cap. X, 2026-12-11):** p. 63–66.
  - **§92–93:** com/con = K; antes de vogal, R ou L = K M / K N (o O cai, como em "comédia"; por isso "come" e "comer" também perdem o O). Can antes de D = K. For = F, ox/aux = O S, ul = U. Sub = S; antes de R, L, X, J ou gancho o S vai do lado contrário; antes de círculo fica desligado (sinal ao lado). In/im/en/em mantêm a vogal antes de vogal, N ou M.
  - **§94:** des e dis = D S. Os outros prefixos compostos saem das regras simples; per/pre/pro ficam para o cap. XIII.
  - Corrigido: N no fim da palavra (depois de tirar um sufixo) virava M.

- **Gregg, 12ª rodada (caps. XI e XII, 2026-12-11):** p. 69–77.
  - **§98 e §103:** prefixos desunidos viram letras acima da linha; o resto da palavra vai embaixo, à direita (montar, posição "abaixo"). Formas lidas nas figuras: contr K, constr K S, extr/excl E S, intr/inter/entre N, instr N S, retr R, restr R S, detr D, destr/distr D S, eletr E L, alter A L, ultra U, centr S N; agr/ant círculo grande, incl círculo pequeno, multi M U, magn M, decl D E, recl R E, para P, circu S reverso, sobre S O, super/supr S vírgula, susp S S, trans/tras T. Pos e post = P na linha, ao lado.
  - A vogal depois do TR vai junto com o prefixo ("contrato" = K acima + T).
  - "ant", "para", "pos" só contam com resto de 3+ letras ("antes", "parar" ficam inteiras). Sem dicionário, "antigo" também vira prefixo.
  - Fora: os compostos do §99 e do §104 (concentrar, desinclinar), que juntam prefixos unidos e desunidos.

- **Gregg, 13ª rodada (cap. XIII, 2026-12-11):** p. 80–83.
  - **§109:** per, pro, por no começo = P R. Só em palavras de 7+ sons, então "porta", "perto" e o par "porvir/provir" (que o livro manda distinguir pela vogal) ficam inteiros.
  - **§110:** consoante de som leve some: D antes de M, V, J; G antes de N; P antes de T (os pares das figuras).
  - Fora: §108 (qualquer vogal que atrase) e §111 (hábito de abreviar), que dependem do julgamento de quem escreve.
  - Corrigido: o R no fim do radical, antes de um sufixo verbal (admir-ar), contava como fim de palavra.

- **Gregg, 14ª rodada (cap. XIV, 2026-12-11):** p. 86–88.
  - **§117:** sufixos unidos no fim da palavra: ante/inte = ENT, ador = O, edor/idor = E O, ança/ância = N S, ença/ência = E N S, ário = R I, al = L (palavra de 5+ sons), ável = V, ível = I V, ura/uro sem o R, tude = T, tura = T R, íssimo = S M, putação = P U ção, posição = P O ção, scrição = S K R ção. Mente/mento e agem já vinham do cap. IV.
  - Fora: sum (assume) e screv (prescreve), sem forma clara na figura.
  - O §110 passou a rodar antes dos sufixos, para não apagar o G que o corte junta ao N ("Bragança"). M ou N que fica no fim por causa do corte não vira nasal ("amável").

- **Gregg, 15ª rodada (cap. XV, 2026-12-11):** p. 92–94.
  - **§121:** sufixos desunidos, escritos ao lado (SEPARA) ou acima (SOBE): bilidade B, grama G, ficação F (fica ligado = F), áculo/ículo/ical K, ridade/lidade/cidade R/L/S, tico círculo grande, stico S T, ógrafo O, ólogo/lógico O deitado, égrafo/igrafia círculo pequeno acima. Ula/ular perdem o L.
  - Fora: -ado/-ido desunido (o cap. IV já faz o D ligado), midade/nidade (curvas MT/NT sem sinal próprio) e os compostos de ul-.

- **Gregg, 16ª rodada (cap. XVI, 2026-12-11):** p. 98–104.
  - **Frases** (`frasesGregg`): o, um, este, aquele… e os pronomes ligam-se à palavra seguinte (§126, §131); a, de, para, por e os auxiliares (pode, deve, vou…) ligam-se ao infinitivo, que perde a terminação (§132); se antes do verbo = S vírgula, depois (planta-se) = o S do lado contrário (§127). A tela Escrever agrupa o texto em frases no Gregg.
  - Fora: listas de frases (§129–130), omissão de palavras em locuções (§133–134) e intersecção (§135), que são listas ou escolha de quem escreve. O corte da terminação verbal depois do pronome (§131) também fica a critério de quem escreve.

- **Gregg, 17ª rodada (caps. XVII e XVIII, 2026-12-11):** p. 105–112.
  - **§138:** inicial = sinal da letra + dois risquinhos embaixo (sinal INICIAL); H = ponto. As figuras de C, Q, W, Y e Z foram lidas como S+E, K+E, U+U, I+A e S esquerdo+E (aproximação).
  - **§143:** algarismos lado a lado (sinais 0–9, desenho próprio, alinhados pelo topo: posição "linha" no montar); zeros redondos = N (cento) e I (mil) embaixo, M (milhão) ao lado.
  - **§144:** % = S ao lado; kg, litros, metros, réis, horas, escudos, contos e centavos junto do número.
  - **Cap. XVIII:** só a lição 21 de revisão; o vocabulário (§148) é lista, fica fora.

- **Gregg, 18ª rodada (pedido do dono: "ó" ligado pelo lugar errado, pontos e riscos fora do lugar):** comparação palavra a palavra com as figuras dos caps. I–V.
  - **Ganchos O e U:** eram fundos e em pé, e ficavam pendurados abaixo do traço anterior. Agora são rasos e inclinados, como a letra: o traço entra pela lateral (dó, cota, choca, tu, juta).
  - **O depois de P ou B (pó, bota):** a curva da consoante já faz o lado esquerdo; o gancho só vira para cima.
  - **RR, LH, NH:** o ponto flutuava longe; agora fica logo acima do sinal.
  - **ãe:** faltava o N depois do círculo (figura do §55: "mãe").
  - **-ária/-ário:** só com acento; "Maria" perdia o A.
  - **Marcas (ponto e risco):** ficam logo embaixo do sinal, mas fora da tinta vizinha ("mirra", "guilha"); antes de traço que desce ("lôba", "povo") vão para a esquerda dele, como no livro.
  - **Iniciais (§138):** os dois risquinhos ficam colados no ponto mais baixo do sinal; Y é o círculo com risco dentro (IA).
  - **Números (§143–144):** N, I, M, K, R… saem pequenos (0,4) junto dos algarismos, como nas figuras (o M mede ~3 algarismos); as unidades kg, litros, metros, escudos e contos ficam ao lado.
  - **Capítulos comparados nesta rodada:** I a XVII, por figura (alfabeto, palavras dos exercícios gerais, prefixos, sufixos, iniciais e números). Regras e formas batem, salvo o que está abaixo.
  - **Limites que continuam (sem dicionário):** o motor não sabe se e/o sem acento é aberto ou fechado; o R de "orbe", "mármore" e outros some por regra, onde o livro às vezes o escreve (§73); os prefixos desunidos ficam um pouco mais afastados do resto do que no livro; as listas de conjugação (cap. IX) e de frases ficam fora por decisão do dono. A comparação foi feita a olho, palavra por palavra, não por medição.
- **Gregg, 19ª rodada (2026-12-12, fichas do cap. V no scan, pp. 37–38 do PDF):**
  - **EA e IA (§56):** a figura de Dea tem ponto dentro; as de Maria e Tiago, risco. O §58 confirma E = ponto e I = risco: o texto do §56 é que troca os dois. As fichas passam de `divergente` para `revisado`, sem mudar o desenho.
  - **EI, IE e IEI (§58):** círculo pequeno, ponto do E em cima, risco do I antes e inclinado; os desenhos já batiam com as figuras (leis, fiel, crieis). Passam para `revisado`.
  - **ÃO (esquerda) (§59):** era o espelho do ÃO e, depois do R, fazia um cachinho para trás. Na figura de calarão o -ão segue a direção do R e sobe para a direita. Redesenhado assim.
  - **Medidas (§144, pp. 117–118 do PDF):** "reais" usa o R embaixo do algarismo, como réis no livro (adaptação nossa); o R de horas fica um pouco afastado do número ("22 horas" na figura).
  - **Maiúscula inicial (§13, cap. I, p. 7 do livro):** "um sinal igual ao hífen em baixo da palavra", como em Dea, Maria e Tiago (§56). O motor põe o sinal INICIAL sob o último sinal de toda palavra que começa com maiúscula; essa palavra não entra em frase. Limite: em palavras que terminam com reta curta depois de I ("Gil") a marca fica perto do risco do I.
  - **Intersecção (§135, p. 109 do PDF):** o livro só dá locuções fixas (lista, fora por decisão do dono). O motor ganhou a posição CRUZA (o sinal fica centrado no fim do anterior, como no Maron) e uma lista curta de locuções nossas: nota fiscal (N/F), custo de vida (K/V), mercado de trabalho (M/T), taxa de juros (T/J). Só a partir do cap. XVI; na tela Escrever a locução não é quebrada por outra ligação. Limite: em "taxa de juros" o T curto fica pouco visível dentro do cruzamento.
  - **Pontuação (§13, pp. 6–7 do livro):** ponto final = risquinho que desce para a direita; fim de parágrafo = >; travessão = dois traços longos; hífen = dois risquinhos de baixo para cima (o mesmo sinal da maiúscula); interrogação = ×; parênteses usuais cortados por dois risquinhos; o resto como na escrita comum (entrou a vírgula). Grupo "Pontuação" no catálogo; na tela Escrever cada sinal sai num cartão. Desenhos próprios. No começo da frase (início do texto ou depois de . ? ¶) a maiúscula não leva a marca, como no exercício do §14; limite: nome próprio no começo da frase também fica sem ela.
  - **Atalhos opcionais do cap. V (decisão do dono: só como dica):** oval do ei inicial ou final (nota do §58), I em ângulo antes do círculo grande nos verbos (nota do §56) e AU só com o gancho do U (nota do §60, p. 39 do PDF). Entraram como sinais de catálogo (EI (oval), IA (ângulo), AU (gancho)) e como texto na regra da lição 8b, com exemplos nossos. O motor continua com a forma completa.

## Pendências

- Nenhuma.

## Fontes

- Ver [referências](../referencias/index.md).

## Rodada de limites do motor (2026-12-12)

- **Timbre:** lista `TIMBRE` para as palavras em que as regras de e/o erram ("estrela" fechada; "melhor", "mulher", "colher", "qualquer" abertas; "pior", "maior", "menor" abertas). Onde não há regra o e/o segue neutro, como no livro. **Atualização de 2026-12-25:** a lista virou `app/src/motor/timbre.js`, cobre todas as palavras do app e corrige "melhor" (o aberto é o O, não o E).
- **Verbo em -ar:** lista `NAO_VERBO` ("lugar", "altar", "azar", "popular"…): o A final fica.
- **Prefixo desunido:** lista `SEM_PREFIXO` ("antigo", "antena", "paraíso"…): não são prefixo + resto.
- **õe singular:** "põe", "compõe" = P O N (o N traz o glide, como o ãe do §57). Adaptação nossa, o Harter não trata.
- **Iniciais:** C, Q, W e Z seguem o nome da letra (cê, quê, dáblio = dois U, zê); Y = IA vem do §138.
- **Continuam:** o motor segue sem dicionário; palavra fora das listas pode errar nesses pontos.
