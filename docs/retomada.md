---
status: revisado
atualizado: 2026-12-25
fontes: []
---

# Retomada — estado do projeto (2026-12-25)

> Leia este arquivo primeiro ao retomar. Fim da fase "base de estudo"; próxima fase: **desenvolvimento do site** (a pedido do dono).

## Exercícios dentro do curso (2026-12-25, publicado na main)
Pedido do dono: completar os 10 parciais, tirar a aba Praticar e distribuir os exercícios no curso por dificuldade.
- **Onde:** passos dos módulos (com o passo novo **Usar**) e **paradas** ★ entre os módulos. Tabela em `app/src/progressao.js`; resumo em [nova trilha](metodologia/nova-trilha.md). Textos, Vocabulário, Ditado, Folhas e Em dupla também abrem em "Material do curso", no fim da tela Curso.
- **Item 75:** o que é igual para todos é o quebra-cabeça do dia (usa só a Unidade I); o treino do dia segue o nível da pessoa.
- **Revisão:** um sinal só fica "dominado" com acertos em 3 dias distintos; quem erra muito o sinal o revê antes.
- **Motor:** número que começa com zero (CEP) sai algarismo por algarismo. Perguntas "ler" não desenham mais o vocabulário inteiro para achar 3 opções (a parada de 60 s levava 15 s para abrir).
- **Não verificado:** a dificuldade de cada formato é julgamento nosso, sem medir com alunos.

## Reforma do app (2026-12-25, publicada na main)
Pedido do dono: todos os exercícios dos estudos, visual e fluxo novos, revisão do conteúdo e motor que traduz ao vivo.
- **Motor de leitura** (`app/src/motor/leitura.js`): `diagnosticar` alinha o traço com o modelo e diz, sinal por sinal, o que saiu certo, trocado, faltando ou fora do tamanho; `traduzir` acha a palavra enquanto a pessoa escreve, dentro do vocabulário do nível. Forma curta com sinal trocado não passa mais (0 de 39 falsos aceitos; 53 de 53 formas curtas certas aceitas).
- **Exercícios:** geradores em `app/src/variantes.js`, catálogo em `app/src/praticas.js`, telas novas em `app/src/exercicios/` e `app/src/telas/`. Dos 227 itens válidos dos estudos, 226 prontos e 1 fora (tutor/personagem, 108). Situação item a item em [analise-exercicios.html](metodologia/analise-exercicios.html).
- **Visual:** bloco de estenografia (papel verde-claro, tinta azul, margem vermelha), menu Hoje / Curso / Escrever / Sinais, temas claro, escuro e contraste, impressão. Tudo em `app/src/index.css` e `app/src/Casca.jsx`.
- **Fluxo:** Hoje mostra o próximo passo, missões, revisão e erros; "Já sei isto: fazer só o teste" pula um módulo com 80%; o fim de cada treino mostra os sinais a rever.
- **Conteúdo:** todas as guias e perguntas do curso lidas; corrigidos VI.09 (variei), V.03 (NK), VI.05, III.03, I.01, XVIII.01/02, XVII.01/03 e XX.03. `test/guias.test.js` compara os exemplos das guias com o motor.
- **Limites:** o diagnóstico foi calibrado com traço simulado, não com escrita real de muitas pessoas; a tradução ao vivo só conhece as palavras do nível (fora delas mostra os sinais); a letra "de outra pessoa" é simulada; os textos e listas novos são nossos e o dono ainda não revisou.

## Nova trilha (2026-12-13, decisão do dono)
A trilha será **refeita do zero** em módulos de 1 conceito (guia antes, passos Ver → Distinguir → Montar → Escrever → Ritmo), com Fonética opcional antes, histórico completo das respostas (IndexedDB, exportar/importar), reforço automático dos erros e papel fora da trilha (área Treino). Spec e lista de módulos: [metodologia/nova-trilha.md](metodologia/nova-trilha.md). Lista de módulos revisada pelo dono (2026-12-13, ~200 do Gregg + 12 de fonética). Plano da Fase 2: [superpowers/plans/2026-12-13-nova-trilha-fase-2.md](superpowers/plans/2026-12-13-nova-trilha-fase-2.md).

**Fase 2 implementada (2026-12-13, mesclada na main local, não enviada).** Existe o curso novo ("em construção") em `#/curso`, com o bloco de Fonética F.01–F.12 (opcional). Módulo: Guia → Ver → Distinguir → Aplicar → Ritmo; Aplicar exige ≥80% na primeira tentativa, e os itens errados são refeitos uma vez. O guia aparece na primeira vez, tem o botão "rever explicação" e volta após ≥3 erros num passo. Histórico completo no IndexedDB (`#/historico`, com filtros e exportar/importar JSON). Pares de confusão viram o cartão "Reforço sugerido"; há "Praticar meus erros", desafio da unidade (≥80% marca a unidade) e teste de nivelamento na Fonética. O modo estrito do motor (`estrito`) vale só para o curso novo. A trilha antiga não mudou.
- **Verificado no navegador a 375 px:** módulo F.01 de ponta a ponta, guia na 1ª e na 2ª visita, item mais fácil após 2 erros, refazer pela meta, Ritmo com cronômetro, histórico mantido após recarregar, nivelamento marcando módulos, reforço com ids acentuados, sem erro de console.
- **Não verificado no navegador:** desafio da unidade (precisa dos 12 módulos) e exportar/importar pelo seletor de arquivo.
- **Pendências:** ver [roadmap](roadmap.md), seção "Pendente: nova trilha".
- Fase 2 mesclada na main local (2026-12-13).

**Fase 3a implementada (2026-12-13, mesclada na main local, não enviada).** O curso novo tem a Unidade I (I.01–I.21): módulos de sinal (Guia → Ver → Distinguir → Montar → Escrever → Ritmo), de par (sem Ver) e de regra (Ver → Distinguir → Escrever → Ritmo, com perguntas). Meta de 80% no Escrever. As palavras vêm do banco e de `palavras` no módulo, só com sinais já ensinados (`app/src/palavras.js`); vogal nasal só depois do I.21. Reforço sugerido também para pares de sinais (ex.: `#/reforco/K/G`).
- **Verificado no navegador a 375 px:** I.01 a I.04 de ponta a ponta, contornar, montar e escrever na tela, modo "em movimento", guia de volta após erros, reforço K × G, histórico.

**Fase 3b implementada (2026-12-13, branch `nova-trilha-fase-3b`, não enviada).** O curso cobre o livro todo: Unidades I–XVII (XVII = revisão) e material adicional nosso em XVIII–XX (selo "fora do livro"), 238 módulos. Cada regra do motor é ensinada num módulo (`app/src/regras.js`); uma palavra só entra num exercício se toda mudança que o motor faz nela até o capítulo é explicada por regra já ensinada. Módulos de regra têm o exercício "com e sem a regra". Frases, números, iniciais, pontuação e abreviaturas usam `itens` explícitos. A trilha antiga saiu do Início (o código continua). Também: figura da elipse no I.01, cronômetro pausa ao rever o guia, filtro por sinal no histórico, importação com confirmação.
- **Verificado no navegador a 375 px:** Início, elipse, I.07 (par), III.10 (regra "com e sem"), XV.01 (frases), XVI.02 (números), desafio da Unidade I.
- **Não verificado no navegador:** as demais unidades uma a uma (cobertas pelos testes: 490).
- **Palavras que o motor lê errado** ficam fora do curso; lista no [roadmap](roadmap.md).
- **Próximo passo:** dono revisa os textos das guias novas.

**Trilha antiga removida e pendências fechadas (2026-12-13, na main, enviada ao GitHub).** Algarismos 7–9 no XVI.02; palavras em I.02/I.03; mais perguntas em F.02/F.07/F.12; 8 itens em XVIII/XIX; a guia mostra o traço animado de até 2 palavras do módulo; motor sem as leituras falsas listadas no roadmap. A trilha antiga saiu do código: palavras em `app/src/trilhas/palavras.json`, lições antigas só como corpus de teste (`app/test/fixtures/gregg-licoes.json`); ditado e escrita livre usam o vocabulário do último módulo concluído.

**Progressão do curso atualizada (2026-12-14).** [`metodologia/progressao-do-curso.html`](metodologia/progressao-do-curso.html) agora descreve o curso novo: 218 módulos em 21 unidades ligados às etapas do livro, questões geradas por módulo e, para os 244 exercícios do brainstorm, o que está ✔ pronto, ◐ parcial ou não implementado (40 / 54 / 143 fora os ❌). Sem módulo no app: E0 (Como estudar) e Cap. VIII (só o §83). A contagem real é 218 módulos, não 238.

## Estado atual (2026-12-13)
App no ar com o **Gregg completo** (26 lições de sinais e regras + 4 de sons + 7 de material adicional, 189 testes). Trilha no método Duolingo, fases 1–5 do [plano](metodologia/plano-para-o-app.md): etapas de 3 sinais, rampa ler → montar → escrever, erro volta no fim, 3 níveis por lição, mapa em seções, desafio e ditado por seção, domínio por sinal, meta diária, proteção da sequência, registro semanal de velocidade. Sem vidas e sem ligas (decisão do dono). Pesquisa em [metodologia](metodologia/index.md); o [brainstorm de exercícios](metodologia/brainstorm-exercicios.md) tem a rodada 2 a triar. **Próximo passo: re-planejar a trilha** a partir de [metodologia/resumo-e-retomada-trilha.md](metodologia/resumo-e-retomada-trilha.md). Limites conhecidos: distratores do "ler" vêm das lições já vistas; limiares de domínio são escolha nossa; fichas dos sinais conferidas por amostra no scan.

### Rodada de limites (2026-12-13, 191 testes)
- **Feito:** pauta passa pela consoante, não pelo círculo de vogal inicial (`montar.js`, `CIRCULOS`); lições a1–a7 ganharam a questão de som; `TIMBRE` ganhou festa, letra, terra, perna, pedra, certo, aberto, perto, gelo, preto, medo, seco, hoje, novo. AÉ/AÍ e U átono já estavam no motor (nota velha corrigida). Telas Completar e Regra conferidas a 375 px: sem overflow.
- **Limite provado:** ganchos O/U e RR/LH/NH (geometria fixa; só trocar o glifo resolveria); o timbre de e/o deixou de ser limite em 2026-12-25 (lista conferida, `app/src/motor/timbre.js`).
- **Aberto, com ressalva:** P de "mapa" chega a ~0,73 com ângulos escolhidos por visibilidade (hoje 0,48), mas o peso simples muda 138 palavras; banco das a1–a7 exige teste de colisão entre lições; grade fina de `QUINAS` melhora carro/mapa mas muda 20 de 48 palavras e custa ~5× de tempo.

### Fonética e sons (2026-12-12)
- **Feito:** tabela de sons em `app/src/fonetica/sons.js` (símbolo próprio + IPA, grafias, armadilhas, sinal→som), questões em `fonetica/questoes.js`, exercício `Som` (ouvir→som, ouvir→sinal, palavra→sons, marcar letras, letra com vários sons), `CartaoSom` antes de cada sinal novo, 3 cartões "Pense em sons" na lição 1 do Gregg, campo `sons` por lição e revisão de sons (`progresso.sinais` com a chave `som:<id>`). Página [sons do português](fundamentos/fonetica-do-portugues.md). 163 testes.
- **Conferido com fonte (2026-12-13):** [Portuguese phonology](https://en.wikipedia.org/wiki/Portuguese_phonology); ver [sons do português](fundamentos/fonetica-do-portugues.md). O botão "só o som" fala uma sílaba-âncora (`ANCORA` em `fonetica/sons.js`) e depende da voz pt-BR do aparelho.

### Bloco de sons antes dos sinais (2026-12-12, pedido do dono)
- Nova 1ª seção "Sons: antes dos sinais" (lições `gregg-som-1` a `-4`, `fonetica: true`, sem sinais nem palavras): cartões "Pense em sons" (os 3 da lição 1 foram para cá), um cartão por som e só questões de som; níveis 2/3 e desafio sem cartões; sem ditado na seção. Lição já começada continua liberada (`liberada` em `progresso.js`), então quem já fez a lição 1 não fica trancado.
- Lições de sinais: etapa sem `sons` ganha "como esta palavra soa?" com palavra da etapa. "Monte a palavra" sem letras: alterna só desenho e desenho + som (`comSom`, `somDoSinal`); a resposta sai em IPA.
- `qSons` trata e/o neutros do `fonemas()` como /e/ /o/ (antes apareciam "E"/"O" em letra e "bola" virava questão falsa). Desde 2026-12-25 usa `pronuncia()` (`app/src/fonetica/pronuncia.js`): festa sai /ɛ/, -o final sai /u/; ver [fonética](fundamentos/fonetica-do-portugues.md).
- Testes de sinais usam a trilha sem o bloco (`test/soSinais.js`); 176 testes.

### Banco de palavras (2026-12-12)
Cada lição Gregg ganhou um `banco` de até 300 palavras extras (`app/src/trilhas/gregg-banco.json`, 7.775 no total, sem repetição), só com sinais e regras já vistos; a lição 1 tem ~275 (poucos sinais). As sessões, desafios, ditado e revisão sorteiam de `palavras` + banco; o treino de escrita livre e a tela de reconhecimento usam só `palavras`. Como refazer: `app/tools/gregg-banco/README.md`. Limites: palavras escolhidas por dicionário + minhas listas, sem revisão humana. Entraram 127 formas dos verbos irregulares (`irregulares.txt`) e as palavras com ei/ie (EI, IE e IEI passaram a ser ensinados na lição 7).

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

### Abreviaturas, frases, estados, dias e meses (feito em 2026-12-13)
Nova seção do mapa, **"Material adicional (nosso)"**, com a etiqueta "fora do livro" (`adicional: true` na seção e nas lições `gregg-a1` a `gregg-a7`). Nada copiado do Harter: a lista vem da frequência do português e os sinais saem do motor.
- **Fonte da frequência:** [Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/en/download/Portuguese) (CC BY 4.0), corpus `por-br_newscrawl_2011_100K` (notícias do Brasil, 2011). Baixado só para consulta; o repo guarda apenas as palavras escolhidas, nas lições. Notícias subestimam o vocabulário comercial; as palavras comerciais (pedido, preço, prazo…) são escolha nossa.
- **Como o motor gera a forma abreviada:** por regra, não por lista. `app/src/motor/abrev.js`: escreve a palavra pelo motor, tira os sinais de vogal (menos a vogal inicial) e fica com as `abrev` primeiras consoantes (padrão 2). O item da lição diz `{ palavra, abrev: n }`; `base` liga a família (§81) e o S do plural é ligado (§82). Colisão se resolve subindo `abrev` (primeiro = P R M, para = P R). Teste `test/abrev.test.js` falha se duas abreviaturas da mesma lição saírem iguais. Em frase, palavra de até 4 letras fica inteira.
- **Lições:** a1 princípio; a2 mais abreviaturas; a3 família e plural; a4 frases comerciais; a5 meses; a6 dias e estados; a7 "Crie as suas" (regra em 4 passos). Na tela **Escrever** o seletor "Abreviar palavras longas" (1–3 consoantes) mostra a forma de qualquer palavra.
- **Limites:** "março" e "mais" saem iguais (o contexto decide, como no livro); as lições a1–a7 não têm banco nem questões de som; sem revisão humana da lista.
- **Direitos:** Eugênio Cláudio Harter morreu em 27/07/1969 (confirmado pelo dono). Pela Lei 9.610 (70 anos, contados do 1º de janeiro seguinte) a obra dele entra em domínio público em **01/01/2040**; até lá segue protegida e continuamos sem copiar texto, figuras nem listas. O sistema de J. R. Gregg (morto em 1948) é livre desde 2019.

**Retirados da lista de pendências por decisão do dono (2026-12-12):** revisão visual por quem estuda; revisão humana do banco de palavras. Não vai acontecer.

### Melhorias e limites (2026-12-12, 178 testes)
- **Feito:** pauta alinhada no Contornar (`Quadro` desenha a pauta dentro do grupo do modelo); Parear só culpa o sinal em que a pessoa errou (`falhas`); distratores do "ler" ordenados por `semelhanca` (começo, fim e tamanho); `CAIXA_DOMINADO` nomeada em `progresso.js`; `LIMITE` da correção 0,13 → **0,15** por simulação (`app/tools/calibrar-limite.js`: com tremido forte rejeita 10,5% em vez de 13,8% e aceita sinal errado 6,7% em vez de 5,6%; é simulação, não uso real); botão "só o som" (`ANCORA`); motor com `TIMBRE` (estrela, melhor, pior, maior, menor, mulher, colher, qualquer, espelho), `NAO_VERBO` (lugar, altar, azar…), `SEM_PREFIXO` (antigo, antena, paraíso…) e õe singular ("põe" = P O N, adaptação nossa). Iniciais C, Q, W, Z seguem o nome da letra; Y = IA vem do §138.
- **Conferido no celular (375 px):** Contornar com pauta, sem erro de console. Completar e Regra não foram reabertos nesta rodada.
- **Banco de palavras:** feito depois (ver "Banco de palavras" acima).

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
    - palavra fora do banco: o motor só sabe o timbre do e/o sem acento pelas regras (senão usa Ê e O neutros);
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
  - e/o sem acento: a tônica ganha timbre pelas regras que quase não falham (antes de M/N, -or, -er, -ez, -eza, -esa, -oso = fechada; -ol, -el, -ela, -ola, -osa = aberta). Desde 2026-12-25 a lista `timbre.js` vem antes das regras e cobre todas as palavras do app; só palavra de fora fica neutra.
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
- Limites do motor Gregg que continuam (sem dicionário): palavra fora das listas `timbre.js`, `NAO_VERBO` e `SEM_PREFIXO` pode errar timbre, verbo ou prefixo. Lista completa em [revisão dos sinais](ferramentas/revisao-sinais.md).
- Decisões do dono que valem daqui em diante: UNATAQ descartada (não contatar); nada do Harter/Taquigrafia em Foco é copiado ou licenciado ("se inspire mas não copie"); as listas do Harter não são copiadas (as de abreviaturas, frases, meses e estados são nossas); push só quando o dono mandar.
- Pauta, traço fino e IPA (2026-12-12, no ar; as pendências desta linha foram resolvidas, ver "Melhorias e limites (2026-12-12)"): `Desenho` (`app/src/Sinal.jsx`) usa escala fixa `k` (px por unidade: 0,9 sinal grande, 0,55 miniaturas, 0,65 em "qual forma segue a regra") e desenha a pauta atrás (`LINHA`=60; base = início do 1º sinal, `montar().base`; não distingue vogal inicial). Espessura `--fio` ≈ 1,8 px, pontos 2,2×; `Quadro` com guia de 3 linhas na tela de escrever. Sons em IPA entre barras (`/k/`, `/ʃ/`) com fonte serifada e cor `--fonetica`, via componente `app/src/Fon.jsx` e classe `.ipa`: `simbolo()`/`rotulo()` de `fonetica/sons.js` devolvem IPA e `letra()` o nome em letra; nomes de sinais (K, A, M) seguem em letras. No exercício "Como esta palavra soa?", a opção letra a letra vira o som óbvio de cada letra.
