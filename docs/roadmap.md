---
status: revisado
atualizado: 2026-12-25
---

# Roadmap

## Feito
- [x] 1ª–3ª rodadas de referências (2026-12-09); todas as URLs testadas por HTTP (ver legenda em [referencias/index.md](referencias/index.md)).
- [x] Canais/playlists de YouTube em PT identificados (Bapo Conselheiro, Navide, walcury).
- [x] Canal e Instagram do Let's Love Teeline Together confirmados.

## Feito em 2026-12-09 (4ª rodada)
- [x] Datas: Leite Alves (1926/1929; 1936 segundo o CEST), Silva Velho (c. 1854), Harter (copyright 1942; 1927 é só o catálogo do Internet Archive).
- [x] ⚠️ reconfirmados: Intitula, Revista Apartes, thread ploversteno, página do Maron.
- [x] 🔒 abertos no navegador: geocities (2), Wikipedia, Britannica, Superprof, Scribd (Métodos), SlideShare.
- [x] Redes em PT: páginas no Facebook encontradas.
- [x] Vídeos listados: [youtube-aulas.md](referencias/youtube-aulas.md).
- [x] Tabela de sinais do Taylor localizada (livro INESP, p. 53–54 do PDF).
- [x] Ferramentas para sinais pesquisadas e [estúdio próprio](ferramentas/criar-sinais.md) criado.

## Pendente: pesquisa
- Nenhuma em aberto para o Gregg.

## Pendente: nova trilha (decidida em 2026-12-13)
- [x] Fase 1: spec em [metodologia/nova-trilha.md](metodologia/nova-trilha.md).
- [x] Dono revisou a lista de módulos, unidade por unidade (2026-12-13): ~200 módulos do Gregg + 12 de fonética.
- [x] Fase 2 (mesclada na main local em 2026-12-13, não enviada): motor de módulos, histórico (IndexedDB), Fonética, regras travadas por capítulo. Plano: [2026-12-13-nova-trilha-fase-2.md](superpowers/plans/2026-12-13-nova-trilha-fase-2.md) (10 tarefas).
  - [x] Módulos F.01, F.04 e F.11 repetiam perguntas: ganharam perguntas novas (Fase 3b).
  - [x] Estilo do botão "rever explicação" (Fase 3b).
  - [x] Reabrir o guia no meio de um passo pausa o cronômetro (Fase 3b).
  - [x] Importação do histórico valida tipo, módulo e passo, e pede confirmação (Fase 3b).
  - [x] Plural -ão, ditongos e ent/end: resolvido na Fase 3a sem mexer no motor; palavra com sinal ainda não ensinado (ÃO, AI, ENT…) fica fora dos exercícios.
  - [x] Histórico: filtro por sinal (Fase 3b).
- [x] Fase 3a (mesclada na main local em 2026-12-13, não enviada): módulos do Gregg (sinal, par, regra) e Unidade I (21 módulos). Plano: [2026-12-13-nova-trilha-fase-3a.md](superpowers/plans/2026-12-13-nova-trilha-fase-3a.md).
  - [x] Figura da elipse no I.01 (Fase 3b).
  - [x] Traço animado na guia: o sinal e até 2 palavras de exemplo do módulo, tocando para repetir.
  - [ ] Dono revisa os textos das guias de I.05, I.16 e I.21 (rascunho nosso).
  - [x] Exercício "com e sem a regra" nos módulos de regra do motor (Fase 3b).
  - [x] I.02 e I.03 sem palavras inventadas: escrevem o próprio sinal. O "ler" não oferece opção com a mesma forma escrita (a, à, há).
  - [x] O módulo é montado inteiro de uma vez: nenhuma pergunta se repete entre passos; passo sem material sai; distratores só de sinais já apresentados; reforço não repete.
  - [x] I.01 corrigido pelo §2 do Harter: só as consoantes saem da elipse (curvas = arcos, retas = linhas que a cortam); as vogais são círculos à parte.
- [x] Fase 3b (branch `nova-trilha-fase-3b`, 2026-12-13): Unidades II a XX (238 módulos no curso todo), regras ensinadas por módulo (`app/src/regras.js`: palavra só entra se cada mudança do motor até o capítulo tem regra ensinada), frases, números, iniciais e abreviaturas com itens explícitos; XVIII–XX com o selo "fora do livro"; a trilha antiga saiu do Início. Plano: [2026-12-13-nova-trilha-fase-3b.md](superpowers/plans/2026-12-13-nova-trilha-fase-3b.md).
  - [ ] Dono revisa os textos das guias novas (II a XX; atenção a XVII–XX, que são nossos).
  - [x] Algarismos 7–9 entram no XVI.02 (decisão do dono, 2026-12-13).
  - [x] XVIII e XIX com 8 itens por módulo.
  - [x] F.02, F.07 e F.12 com perguntas novas: nenhum passo repete.
  - [x] Trilha antiga removida: telas Mapa e Sessão, rotas `#/trilha`, `#/licao`, `#/revisao`, `#/desafio`, `trilhas/index.js` e o banco. As palavras viraram `app/src/trilhas/palavras.json`; as lições antigas ficaram só como corpus de teste do motor (`app/test/fixtures/gregg-licoes.json`). Ditado e escrita livre usam o vocabulário do último módulo concluído.
- [x] Motor do Gregg: leituras falsas corrigidas (2026-12-13): -am átono (casam), parar e posto sem prefixo, decido sem des-, ouro/jaula/Paulo/pular sem sufixo, cansa/melancia/influencia sem -ança/-ância, pratica (verbo) sem -tica, vinte sem -inte.
  - [ ] caríssimo: o R some pela regra do §73a (R depois do círculo, antes de consoante) depois de o -íssimo encolher. Conferir no livro se é isso mesmo.

## Pendente: reforma do app (2026-12-25)
- [x] Exercícios dos estudos, visual, fluxo, revisão do conteúdo, diagnóstico por sinal e tradução ao vivo: ver [retomada](retomada.md).
- [ ] Dono revisa os textos novos de `app/src/trilhas/conteudo.json` (histórias, provérbios, temas).
- [ ] Ajustar as tolerâncias de `app/src/motor/leitura.js` com escrita real.
- [ ] Parciais: treino do dia igual para todos os níveis (75), humor e tempo na nota do dia (82), voz em toda palavra (96), velocidade da escrita livre (121), linha do tempo e galeria da escrita (160, 161), 3 acertos em dias distintos (177), intervalo pela dificuldade (183), endereço completo (192), cartão-postal (204).
- [ ] Decidir se o app terá um tutor/personagem (108).

## Pendente: conteúdo
- Nenhum item aberto no Gregg.
- [x] Gregg PT: regras conferidas nas imagens do scan (amostra das páginas de regras); nenhuma adaptação PT mais recente que a de Harter encontrada.
- [x] Rascunho dos sinais de Gregg, Maron, Taylor, Pitman e Teeline em [sinais](ferramentas/sinais.html).

## Conteúdo
- [x] 1ª versão das páginas (Maron, Leite Alves, Taylor, Gregg, Teeline etc.), sem revisão humana.
- [x] Comparativo em [sistemas/index.md](sistemas/index.md).
- [x] Lições do Maron lidas e resumidas: [maron-licoes.md](sistemas/brasil/maron-licoes.md); comparativo: [comparativo-harter-maron.md](sistemas/comparativo-harter-maron.md); glossário: [glossario.md](fundamentos/glossario.md).
- [x] Maron: lições 14–17 lidas.
- [x] Maron: todas as 19 lições lidas e resumidas (traçados nos PDFs, conferidos por imagem em amostra).
- [x] Resumo das lições do manual de Harter: [gregg-harter-licoes.md](sistemas/geometricos/gregg-harter-licoes.md).

## Futuro (não iniciar sem pedido)
- Ver plano em [retomada.md](retomada.md).
- [x] Trilhas de estudo em papel: [trilhas/index.md](trilhas/index.md).
- [x] Site: brainstorm feito em 2026-12-10 → [design do subprojeto 1](superpowers/specs/2026-12-10-app-trilhas-design.md) (Vite + React, estilo Duolingo, Maron + Gregg, progresso no navegador).
- [x] Site, subprojeto 1 (pronto em `app/`, 2026-12-10): casca + trilhas + progresso (exercícios ler e papel). Plano: [2026-12-10-app-trilhas.md](superpowers/plans/2026-12-10-app-trilhas.md).
- [x] Site, subprojeto 2 (pronto, 2026-12-10): sinais revisados com fichas, cartões de sinal novo, catálogo e ligações das vogais-círculo do Gregg. Ver [revisão dos sinais](ferramentas/revisao-sinais.md).
  - [x] Conferir os dois S do Gregg (Harter, cap. IV).
- [x] Site, subprojeto 3 (pronto, 2026-12-10): motor de escrita Gregg em PT, tela Escrever, lições Gregg 4 e 5. Ver [decisões](superpowers/specs/2026-12-10-subprojetos-3-4-5-design.md).
- [x] Site, subprojeto 4 (pronto, 2026-12-10): escrita na tela com correção automática.
- [x] Site, subprojeto 5 (pronto, 2026-12-10): revisão espaçada (Leitner).
- [x] Site: Maron lições 6, 14–19 (L/Z/J, -al, nasal, -ão, -ção) e Gregg lição 6 (ÇÃO, S vírgula).
- [x] Site: ditado cronometrado (`#/ditado/<sistema>`).
- [x] Site: sinal Gregg próprio para ÇÃO (Harter, §45).
- [x] Site: capítulos adicionais do Gregg (nossos, fora do original): abreviaturas por frequência, §81–82, frases comerciais, meses, dias e estados, "Crie as suas" (2026-12-13). Estudo: [lógica das abreviaturas](tecnicas/abreviaturas-logica-gregg.md).
- [x] Banco de palavras com verbos irregulares e ei/ie (7.775 palavras); tabela de sons conferida com fonte.
- [x] Site: Gregg cap. V e VI (lições 7 a 10).
- [x] Site: limites do motor Gregg (oval escondendo a consoante, timbre de e/o, -o final do §30, §58, ÃO para a esquerda do §59).
- [x] Site: Gregg completo, caps. III–XVIII (lições 3b, 6b–6d, 8b, 11–21), 2026-12-11. Fora: listas do Harter (decisão do dono) e omissões livres (§108, §111, §133–135). Ver [revisão dos sinais](ferramentas/revisao-sinais.md).
- [x] Site: método Duolingo, fases 1–5 (rampa, exercícios novos, mapa em seções, domínio por sinal, meta diária) e 3 níveis por lição.
- [x] Site: bloco de sons (fonética em IPA) antes dos sinais, banco de palavras, pontuação (§13), maiúscula inicial, medidas (§144), intersecção (§135), §83.
- [x] Site: pauta no Contornar, Parear por sinal, distratores parecidos, limiar da correção por simulação, voz dos sons e exceções do motor (2026-12-12).
- Regra do repo: só o Gregg está ativo; outros sistemas ficam fora das listas até o Gregg estar completo.
