---
status: revisado
atualizado: 2026-12-12
fontes: []
---

# Retomada — estado do projeto (2026-12-12)

> Leia este arquivo primeiro ao retomar. Fim da fase "base de estudo"; próxima fase: **desenvolvimento do site** (a pedido do dono).

## Em andamento (2026-12-11): trilhas no método Duolingo
- Pesquisa pronta em [metodologia](metodologia/index.md). O [plano para o app](metodologia/plano-para-o-app.md) foi aprovado pelo dono e a **fase 1 e boa parte da fase 2 estão no ar** (ver "Fase 1: o que foi feito" no plano). Também prontos: [o que aproveitar do derekwyatt (MIT)](metodologia/derekwyatt-aproveitamento.md) e [artigos citados pelo Duolingo](metodologia/artigos-citados.md) (vários só em resumo). Decisão do dono: vidas/ligas não são descartadas por motivo comercial; ligas ficam fora (sociais, exigem servidor); vidas também ficam fora (decidido em 2026-12-11). **Feito e publicado em 2026-12-11 (137 testes):** etapas de 3 sinais, rampa ler→montar→escrever, revisão no meio, erro volta no fim; exercícios sinal→nome, nome→sinal, parear, contornar e "qual forma segue a regra?". **Fase 2 completa** e **fase 3 feita** (mapa em 9 seções, 3 níveis por lição, 141 testes). **Desafio da seção, "Etapa X de Y" e +76 palavras feitos (148 testes).** **Fase 5 feita** (meta diária, proteção da sequência, histórico de ditado; 147 testes). **Fase 4 feita** (domínio por sinal, revisão de sinais, cores na tela de sinais, motivo do erro; 143 testes). **Próximo:** (desafio de unidade, guia da unidade, quebrar lições em unidades menores), fase 5 (meta diária, ppm). [Cobertura do conteúdo](metodologia/cobertura-do-conteudo.md): 9 das 26 lições Gregg não têm sinais novos (regras) e pedem unidade de regra; lacunas sem decisão listadas lá.

### Estado em 2026-12-12 (fim da sessão)
Fases 1–5 do plano no ar, mais 76 palavras novas, "Etapa X de Y" no cartão e desafio da seção; todas as 26 lições x 3 níveis percorridas por robô no navegador sem erro (149 testes, deploy ok). **Fechado depois:** guia da unidade, "Como estudar", palavras nas lições 7/8b/15/21, registro semanal de velocidade, ditado da seção, revisão visual (151 testes). **Em aberto (atualizado à noite):** intersecção (§135), pontuação (§13) e §83 já estão feitos (ver "Rodada no scan" abaixo); os §81–82 do cap. VIII seguem fora porque dependem da lista de abreviaturas; ver [cobertura-do-conteudo](metodologia/cobertura-do-conteudo.md). Limites: distratores do "ler", penalidade do "parear", limiares de domínio arbitrários, fichas conferidas por amostra no scan. Fora por decisão do dono: vidas e ligas. Limites conhecidos: distratores do "ler" vêm da lição inteira; erro no "parear" penaliza todos os sinais do par.

### Fonética e sons (2026-12-12)
- **Feito:** tabela de sons em `app/src/fonetica/sons.js` (símbolo próprio + IPA, grafias, armadilhas, sinal→som), questões em `fonetica/questoes.js`, exercício `Som` (ouvir→som, ouvir→sinal, palavra→sons, marcar letras, letra com vários sons), `CartaoSom` antes de cada sinal novo, 3 cartões "Pense em sons" na lição 1 do Gregg, campo `sons` por lição e revisão de sons (`progresso.sinais` com a chave `som:<id>`). Página [sons do português](fundamentos/fonetica-do-portugues.md). 163 testes.
- **Em aberto:** cruzar a tabela com uma fonte. O botão "só o som" fala uma sílaba-âncora (`ANCORA` em `fonetica/sons.js`) e depende da voz pt-BR do aparelho.

### Bloco de sons antes dos sinais (2026-12-12, pedido do dono)
- Nova 1ª seção "Sons: antes dos sinais" (lições `gregg-som-1` a `-4`, `fonetica: true`, sem sinais nem palavras): cartões "Pense em sons" (os 3 da lição 1 foram para cá), um cartão por som e só questões de som; níveis 2/3 e desafio sem cartões; sem ditado na seção. Lição já começada continua liberada (`liberada` em `progresso.js`), então quem já fez a lição 1 não fica trancado.
- Lições de sinais: etapa sem `sons` ganha "como esta palavra soa?" com palavra da etapa. "Monte a palavra" sem letras: alterna só desenho e desenho + som (`comSom`, `somDoSinal`); a resposta sai em IPA.
- `qSons` trata e/o neutros do `fonemas()` como /e/ /o/ (antes apareciam "E"/"O" em letra e "bola" virava questão falsa). Limite: e/o aberto vira fechado (festa sai /e/), -o final sai /o/; os exemplos do bloco evitam esses casos.
- Testes de sinais usam a trilha sem o bloco (`test/soSinais.js`); 176 testes.

### Banco de palavras (2026-12-12)
Cada lição Gregg ganhou um `banco` de até 300 palavras extras (`app/src/trilhas/gregg-banco.json`, 7.707 no total, sem repetição), só com sinais e regras já vistos; a lição 1 tem ~200 (poucos sinais). As sessões, desafios, ditado e revisão sorteiam de `palavras` + banco; o treino de escrita livre e a tela de reconhecimento usam só `palavras`. Como refazer: `app/tools/gregg-banco/README.md`. Limites: palavras escolhidas por dicionário + minhas listas, sem revisão humana; verbos irregulares só no infinitivo; palavras com ei/ie ficam de fora (sinais não ensinados).

### Rodada no scan (2026-12-12)
O scan está em `docs/material/gregg/estenografia-gregg.pdf` (fora do git, sem camada de texto: ler como imagem; página do PDF = página do livro + 6). Conferidos os §56, §58, §59, §135 e §143–144.
- **Feito:** fichas EA, IA, EI, IE, IEI e ÃO (esquerda) conferidas e `revisado`; ÃO (esquerda) redesenhado pela figura de calarão. Detalhes na 19ª rodada de [revisão dos sinais](ferramentas/revisao-sinais.md).
- **Correções:** a intersecção é o §135 (o §136 é exercício); horas e medidas (§144) já estão no motor, os §145–146 são exercícios.
- **Medidas (§144), feito:** "reais" e "real" usam o R embaixo, como o livro faz com réis (adaptação nossa); singulares (hora, litro, metro, quilo, centavo); horas com o R um pouco afastado, como na figura. Lição 20 ganhou 20 reais, 5 litros, 2 metros, 16 horas e 50 centavos (só algarismos 0–6, os ensinados). Contos e escudos ficam no motor, fora da lição.
- **Maiúscula inicial (§13), feito:** palavra com maiúscula ganha os dois risquinhos (sinal INICIAL) embaixo e não entra em frase; lição 20 ganhou "Dina" e "Lena".
- **Intersecção (§135), feito:** posição CRUZA no motor e 4 locuções nossas na lição 19 (nota fiscal, custo de vida, mercado de trabalho, taxa de juros).
- **Atalhos opcionais do cap. V, feito (só como dica, decisão do dono):** sinais EI (oval), IA (ângulo) e AU (gancho) no catálogo e texto na regra da lição 8b; o motor não muda.
- **Rodada no scan fechada:** os 6 blocos estão feitos.
- **Pontuação (§13), feito:** novo grupo "Pontuação" no catálogo (ponto, parágrafo, travessão, hífen, interrogação, vírgula, parênteses com dois risquinhos). A tela Escrever aceita os sinais em cartões próprios: Enter = fim de parágrafo, "--" ou " - " = travessão, hífen só entre letras. Regra resumida na lição 1. No começo da frase (início do texto ou depois de . ? ¶) a maiúscula não leva a marca, como no exercício do §14; limite: nome próprio no começo da frase também fica sem ela.
- **Cap. VIII (§83), feito:** em frase, depois de os/as, a palavra em -as/-os perde o S (as casa); lição 19 ganhou "as casas" e "os gatos". Os §81–82 dependem da lista de abreviaturas (fora).
- **Conferido:** indicações ao estudante (cartão "Como estudar") e ditado por seção já existiam; a tabela de cobertura estava desatualizada.
- **Decisões do dono (2026-12-12):** wiki toda `revisado`; descrição do GitHub só com Gregg.

### Abreviaturas, frases, estados, dias e meses (decisão 2026-12-12) — PRÓXIMO TRABALHO
**Decisão do dono:** reverter "listas do Harter ficam fora". Haverá capítulos de **material adicional nosso** (fora do original, marcados como tal na trilha), com: (1) princípio da abreviatura e lotes de palavras frequentes; (2) §81 coerência de formas e §82 plural; (3) frases comerciais (frases nossas); (4) estados, dias e meses; (5) "Crie as suas" (regra + exercício na tela Escrever). Lista própria por frequência do português, sinais gerados pelo motor (desenho à mão só onde preciso); **nada copiado** do Harter. O §83 já está feito.

**O que o scan mostra** (`docs/material/gregg/estenografia-gregg.pdf`; PDF = livro + 6): cap. VIII nas p. 48–53 do livro (PDF 54–59). Lista de ~230 palavras gerais/comerciais (não jurídicas) nas p. 43–51, §79 chave de leitura (p. 47), §80 lista adicional (p. 48), §81 coerência (p. 51), §82 plural (p. 52), §84 exercício, §85 exercício para escrever (p. 54). Lógica deduzida em [abreviaturas-logica-gregg](tecnicas/abreviaturas-logica-gregg.md) (frequência; forma encurtada com consoantes marcantes; homófonas dividem sinal; família mantém a abreviatura; S ligado no plural; diferenciação por tamanho/posição/pontos).

**As 4 pontas em aberto (começar por aqui):**
1. **Fonte da tabela de frequência** do português com licença aberta (a pesquisar).
2. **Como o motor gera a forma abreviada:** regra por palavra ou lista manual de exceções (`app/src/motor/gregg.js`, `app/src/trilhas/gregg.json`, motor com nível por capítulo `cap`).
3. **Como marcar na trilha** que o conteúdo é "adicional, nosso, fora do original" (seção/etiqueta no mapa).
4. **Direitos:** Eugênio Cláudio Harter morreu em 27/07/1969 (informado pelo dono; ⚠️ a confirmar em fonte). Pela Lei 9.610 (70 anos, contados do 1º de janeiro seguinte) a obra dele entra em domínio público em **01/01/2040**; até lá segue protegida e continuamos sem copiar texto, figuras nem listas. O sistema de J. R. Gregg (morto em 1948) é livre desde 2019. A lista própria é segura nos dois casos.

**Retirados da lista de pendências por decisão do dono (2026-12-12):** revisão visual por quem estuda; revisão humana do banco de 7.707 palavras e verbos irregulares só no infinitivo. Não vão acontecer.

### Melhorias e limites (2026-12-12, 178 testes)
- **Feito:** pauta alinhada no Contornar (`Quadro` desenha a pauta dentro do grupo do modelo); Parear só culpa o sinal em que a pessoa errou (`falhas`); distratores do "ler" ordenados por `semelhanca` (começo, fim e tamanho); `CAIXA_DOMINADO` nomeada em `progresso.js`; `LIMITE` da correção 0,13 → **0,15** por simulação (`app/tools/calibrar-limite.js`: com tremido forte rejeita 10,5% em vez de 13,8% e aceita sinal errado 6,7% em vez de 5,6%; é simulação, não uso real); botão "só o som" (`ANCORA`); motor com `TIMBRE` (estrela, melhor, pior, maior, menor, mulher, colher, qualquer, espelho), `NAO_VERBO` (lugar, altar, azar…), `SEM_PREFIXO` (antigo, antena, paraíso…) e õe singular ("põe" = P O N, adaptação nossa). Iniciais C, Q, W, Z seguem o nome da letra; Y = IA vem do §138.
- **Conferido no celular (375 px):** Contornar com pauta, sem erro de console. Completar e Regra não foram reabertos nesta rodada.
- **Não feito:** banco de palavras com verbos irregulares conjugados e ei/ie. O gerador (`app/tools/gregg-banco`) precisa do dicionário pt_BR do LibreOffice, que não está instalado nesta máquina. Quando houver, seguir `app/tools/gregg-banco/README.md`.

## O que existe
- **Wiki** em `docs/` (páginas `revisado` desde 2026-12-12, por decisão do dono: guiam o projeto e a pesquisa). Índice: [index.md](index.md).
- **Referências:** 120 fontes verificadas (✅/🔒/❌/⚠️/❓) em [referencias/index.md](referencias/index.md). Editar as tabelas diretamente (o script gerador era temporário e não está no repo).
- **Sistemas documentados:** Brasil (Leite Alves, Maron, Taylor, Nelson de Oliveira), Gregg, Pitman, Teeline, Forkner, Speedwriting, Dutton Speedwords, Plover, teoria BR.
- **Material estudado a fundo:**
  - Maron: 19 lições lidas → [maron-licoes.md](sistemas/brasil/maron-licoes.md).
  - Gregg em português (Harter, 1942) → [gregg-harter-licoes.md](sistemas/geometricos/gregg-harter-licoes.md).
  - Comparativo → [comparativo-harter-maron.md](sistemas/comparativo-harter-maron.md).
- **Trilhas em papel:** [Maron 8 semanas](trilhas/maron.md), [Gregg/Harter ~15 semanas](trilhas/gregg-harter.md), [velocidade](trilhas/velocidade.md). Prazos são sugestões nossas.
- **Glossário:** [fundamentos/glossario.md](fundamentos/glossario.md).

## Decisões e fatos importantes
- Foco **pt-BR**. Taquigrafia (papel) ≠ estenotipia (máquina, Plover).
- Maron: curso gratuito do Prof. Waldir Cury (Taquigrafia em Foco). Estrutura: 2 sinais por lição; vogal já embutida no sinal consonantal; vogal no meio = ponto; terminais (ar/er…, as/es…, al/el…, ão, ção); posição na pauta carrega informação.
- Gregg (Harter): foi o estilo que o dono mais gostou. Só existe o scan (Internet Archive); **OCR não traz os sinais**.
- **Direitos (decidido pelo dono em 2026-12-11):** não vamos usar nenhum material do Taquigrafia em Foco nem do Harter, e não vamos pedir licença. As fontes servem só de inspiração: ler as regras e desenhar tudo do zero (sinais, palavras, textos). Não reproduzir sinais, exercícios nem listas.
- Datas em conflito (Leite Alves 1923×1936, Silva Velho 1844×1854, Harter 1927×1942) estão no [roadmap](roadmap.md).
- Verificação de links: PowerShell `Invoke-WebRequest`, não curl do Git Bash (ver CLAUDE.md).

## Fontes brutas (fora do repo, em pasta temporária; podem sumir)
- Curso Maron em PDF: http://www.taquigrafiaemfoco.com.br/curso_de_taquigrafia_online_em_pdf.htm (links `curso_online/pdf_curso_de_taquigrafia_online/...`).
- Harter e Livro do Mestre: Internet Archive (links em gregg-harter-licoes.md).
- Extração de texto: `pypdf`; renderização de página: `pymupdf` (`fitz`).

## Pendências humanas
- Páginas da wiki: `revisado` (2026-12-12).
- Contatar a UNATAQ: **descartado** pelo dono (2026-12-11).

## Sinais
- Há um [estúdio para desenhar e animar sinais](ferramentas/criar-sinais.md) com arte própria.

## Site (decidido em 2026-12-10)
- Design aprovado: [subprojeto 1](superpowers/specs/2026-12-10-app-trilhas-design.md). Vite + React, estilo Duolingo, trilhas Maron e Gregg, progresso no navegador, celular primeiro, sem PWA.
- Ordem: 1 casca/trilhas/progresso → 2 sinais SVG → 3 motor Gregg → 5 revisão espaçada → 4 escrita na tela.
- Plano de implementação do subprojeto 1: [2026-12-10-app-trilhas.md](superpowers/plans/2026-12-10-app-trilhas.md) (7 tarefas).
- **Subprojeto 1 pronto (2026-12-10)** em `app/`: 41 testes Vitest, build ok, lições Maron e Gregg testadas no navegador em tamanho de celular.
  - Rodar: `cd app`, `npm install`, `npm run dev` (abre em http://localhost:5173). Testes: `npm test`.
  - Revisão por encontros: `docs/ferramentas/sinais.html` tem, na aba Gregg / Encontros, o catálogo de encontros (918 cartões, 803 com figura da apostila). A revisão do dono fica no `localStorage` do navegador; exportar o JSON/lista e colar na conversa para corrigir o motor. Regenerar: ver `docs/ferramentas/index.md`.
  - O motor em `app/src/motor/` é cópia de `sinais.html`. Se mudar um, mudar o outro.
- **Subprojeto 2 pronto (2026-12-10)**: [spec](superpowers/specs/2026-12-10-sinais-revisados-design.md), [plano](superpowers/plans/2026-12-10-sinais-revisados.md). 52 testes, build ok.
  - Sinais conferidos com as fontes: [revisão dos sinais](ferramentas/revisao-sinais.md). A ficha de cada sinal fica em `app/src/motor/fichas.json`.
  - Na lição, os sinais novos aparecem em cartões antes das questões.
  - Há uma tela de catálogo em `#/sinais/maron` e `#/sinais/gregg`.
  - Gregg: as vogais-círculo seguem as regras de ligação de Harter (dentro da curva; sentido horário entre retas).
  - Limites conhecidos:
    - em "lata", o T é curto e os dois círculos A se encostam;
    - os ganchos O/U e o RR/LH/NH com ponto ainda não têm regra de ligação.
- **Subprojetos 3, 4 e 5 prontos (2026-12-10)**: [decisões](superpowers/specs/2026-12-10-subprojetos-3-4-5-design.md). 74 testes, build ok, testados no navegador.
  - 3: `motorGregg` escreve qualquer palavra em Gregg. Tela **Escrever** em `#/escrever`. Lições Gregg 4 (S) e 5 (RR, LH, NH, nasal) feitas pelo motor.
  - 4: exercício "tela": desenhar com o dedo; `correcao.js` confere forma e sentido do traço.
  - 5: revisão espaçada (Leitner) em `progresso.revisao`; botão "Revisar" no Início; rota `#/revisao/<sistema>`.
  - Limites conhecidos:
    - o motor não sabe se o e/o sem acento é aberto ou fechado (usa Ê e O neutros);
    - o -o final cai sempre;
    - ão/ãe saem aproximados;
    - a correção mede só a forma da linha inteira; o limite 0,13 pode precisar de ajuste com uso real.
- **Mais conteúdo e ditado (2026-12-10)**: 80 testes, build ok.
  - Maron com 9 lições: entraram L/Z/J, -al, nasal, -ão/-ção. As palavras e os textos das regras são próprios.
  - Gregg com 6 lições: entrou o sinal ÇÃO (reta pequena, §45) e as regras do S vírgula (§40–42). A §39 (ângulo agudo) fica de fora.
  - **Ditado cronometrado** em `#/ditado/<sistema>` (link no mapa da trilha):
    - 10 palavras das lições liberadas, a 10, 20 ou 30 por minuto, lidas pela voz do navegador;
    - no fim, a pessoa marca o que acertou, e isso conta para o XP e para a revisão.
- **Sinais Gregg refeitos (2026-12-11)**: 97 testes. Detalhes em [revisão dos sinais](ferramentas/revisao-sinais.md), da 2ª à 4ª rodada.
  - P, B, F, V e os S foram redesenhados.
  - As vogais viraram ovais inclinadas ~30°. Nas palavras, cada vogal é um laço: entra na direção do traço anterior e sai noutro ponto, na direção do seguinte.
  - 5ª rodada: a oval do A diminuiu para 20×13 (~1/3 do L). Cada vogal testa laços com e sem quina e dos dois lados, e fica com o que menos cobre os traços. "pata", "vaca", "papa" e "sapo" ficaram legíveis. São 103 testes.
  - Limite: em "mapa" o P ainda fica espremido entre as duas ovais.
- **Publicado (2026-12-11)**: repositório público [AugustoBosa/shorthand](https://github.com/AugustoBosa/shorthand), branch `main`.
  - Site no ar: https://augustobosa.github.io/shorthand/.
  - A cada push na `main`, o workflow `.github/workflows/pages.yml` roda os testes, faz o build e publica.
- **Gregg cap. V (2026-12-11)**: lições 7 (vogais combinadas) e 8 (-ão). São 107 testes.
  - Sinais novos: AI, EA, IA, AIA e ÃO. O motor junta *ai/ãe*, *ea*, *ia* e *aia* nesses sinais. O -ão tônico usa o ÃO, o -am átono vira N e no plural só se acrescenta S.
  - Em "caixas" o motor agora usa o AI, que só é ensinado na lição 7. Por isso, na lição 6, "caixas" virou "chás".
  - No §56 o texto e as figuras discordam: seguimos as figuras (EA = ponto dentro, IA = risquinho dentro).
  - Fora por enquanto: §58 e o ÃO para a esquerda depois de L/R. Detalhes em [revisão dos sinais](ferramentas/revisao-sinais.md).
- **Gregg cap. VI (2026-12-11)**: lições 9 e 10 (consoantes combinadas). São 110 testes.
  - Sinais novos: TEN, TEM, ENT, MEN, TED, DEF, JENT e SES. O E do meio não se escreve, e o -e final depois de -nte/-nde cai.
  - Na lição 5, "canta" virou "banco", porque "canta" agora usa o ENT, ensinado só na lição 9.
- **Limites do motor Gregg resolvidos (2026-12-11)**: 114 testes.
  - "lapa", "vaca", "bala": a oval não esconde mais a consoante vizinha. O custo do laço agora mede quanto da consoante anterior e da seguinte fica coberto pela borda da oval. Um teste mede a parte visível de cada traço.
  - "mapa": o P fica com ~53% visível, igual a "papa" e "capa". É o limite com as proporções do Harter (P ≈ K, A ≈ 2/3 do K).
  - e/o sem acento: a tônica ganha timbre pelas regras que quase não falham (antes de M/N, -or, -er, -ez, -eza, -esa, -oso = fechada; -ol, -el, -ela, -ola, -osa = aberta). O resto fica neutro. Erro conhecido: "estrela" sai aberta.
  - -o final (§30): fica quando, sem ele, a palavra igualaria outra ("solo"/"sol", "rolo"/"rol"). Usa uma lista curta de palavras (`SEM_O` em `gregg.js`).
  - §58: ei, ie e iei num círculo só; o E antes vira ponto e o I vira risco ("leis", "fiel", "crieis"). Sinais EI, IE e IEI.
  - §59: o ÃO vira para a esquerda depois de L ou R ("calarão", "melão").
  - Continuam de fora: "õe" singular ("põe"), que o Harter não trata; a oval opcional do ei inicial ou final (nota do §58).
  - O limite 0,13 da correção do desenho só pode ser ajustado com uso real.
- **Fechar o Gregg (concluído, 2026-12-11)**: um capítulo por volta, commits locais, sem push (o push fica para o dono). Listas do Harter (abreviaturas, frases, estados, vocabulário) ficam de fora por decisão do dono.
  - O motor tem nível por capítulo: cada lição tem `cap` em `gregg.json` e o motor só aplica as regras até ele. Um snapshot em `test/__snapshots__` acusa qualquer mudança nas palavras das lições.
  - Caps. XVII e XVIII (lições 20: iniciais e números; 21: revisão final). **Gregg fechado.**
  - Cap. XVI (lição 19: frases; a tela Escrever liga as palavras).
  - Cap. XV (lição 18: sufixos desunidos).
  - Cap. XIV (lição 17: sufixos unidos).
  - Cap. XIII (lição 16: per/pro/por, consoantes leves).
  - Caps. XI e XII (lições 14 e 15: prefixos desunidos).
  - Cap. X (lição 13: prefixos unidos).
  - Cap. IX (lição 12: terminações de verbos). Cap. VIII fora (só abreviaturas e sentido da frase).
  - Cap. VII completo (lição 11: o R no círculo). O cap. VI já existia.
  - Cap. V completo (lição 8b: aí, aé, u átono).
  - Caps. III e IV completos: lições 3b (ganchos deitados, LD), 6b (S junto de reta, US, um), 6c (NG, NK, prefixos) e 6d (sufixos). Detalhes na 7ª rodada de [revisão dos sinais](ferramentas/revisao-sinais.md).
- Próximos passos possíveis (2026-12-11, depois de fechar o Gregg):
  - ~~revisar as páginas de `docs/`~~ feito: `revisado` em 2026-12-12;
  - limites conhecidos do motor Gregg (sem dicionário): não sabe o que é verbo nem prefixo de verdade ("lugar" perde o A, "antigo" vira prefixo ant-); iniciais C, Q, W, Y, Z aproximadas. Lista completa em [revisão dos sinais](ferramentas/revisao-sinais.md).
- Decisões do dono que valem daqui em diante: UNATAQ descartada (não contatar); nada do Harter/Taquigrafia em Foco é copiado ou licenciado ("se inspire mas não copie"); listas do Harter ficam fora; push só quando o dono mandar.
- Pauta, traço fino e IPA (2026-12-12, no ar; as pendências desta linha foram resolvidas, ver "Melhorias e limites (2026-12-12)"): `Desenho` (`app/src/Sinal.jsx`) usa escala fixa `k` (px por unidade: 0,9 sinal grande, 0,55 miniaturas, 0,65 em "qual forma segue a regra") e desenha a pauta atrás (`LINHA`=60; base = início do 1º sinal, `montar().base`; não distingue vogal inicial). Espessura `--fio` ≈ 1,8 px, pontos 2,2×; `Quadro` com guia de 3 linhas na tela de escrever. Sons em IPA entre barras (`/k/`, `/ʃ/`) com fonte serifada e cor `--fonetica`, via componente `app/src/Fon.jsx` e classe `.ipa`: `simbolo()`/`rotulo()` de `fonetica/sons.js` devolvem IPA e `letra()` o nome em letra; nomes de sinais (K, A, M) seguem em letras. No exercício "Como esta palavra soa?", a opção letra a letra vira o som óbvio de cada letra.
