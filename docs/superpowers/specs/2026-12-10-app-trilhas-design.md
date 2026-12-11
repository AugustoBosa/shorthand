---
status: rascunho
atualizado: 2026-12-10
fontes: [brainstorm com o dono em 2026-12-10]
---

# App web — subprojeto 1: casca, trilhas e progresso

> Design aprovado em 2026-12-10. Próximo passo: plano de implementação.

## Decisões do brainstorm
- **Público:** todos (do iniciante ao profissional), em pt-BR.
- **Experiência:** estilo Duolingo: trilha de lições, sessões curtas, XP, sequência de dias.
- **Trilhas:** Maron e Gregg (Harter), em paralelo.
- **Exercícios desejados:** ler (sinal → palavra), escrever no papel e conferir, escrever na tela com correção, revisão espaçada.
- **Progresso:** só no navegador. Sem login e sem servidor.
- **Aparelho:** celular primeiro. Site online responsivo, **sem instalação (sem PWA)**.
- **Stack:** Vite + React, em JavaScript. Gera site estático.

## Subprojetos
| # | Subprojeto | Estado |
|---|---|---|
| 1 | Casca + motor de trilhas + progresso | **este documento** |
| 2 | Biblioteca de sinais em SVG próprio (Maron e Gregg), revisada | depois |
| 3 | Motor de escrita Gregg em PT | depois |
| 4 | Escrita na tela com correção | depois |
| 5 | Revisão espaçada | depois |

## O que o subprojeto 1 entrega
Um site que abre no celular e mostra as duas trilhas. A pessoa faz lições com dois tipos de exercício (**ler** e **papel**). O site soma XP e a sequência de dias e guarda tudo no navegador.

### Telas
1. **Início:** escolher a trilha (Maron ou Gregg); mostra XP total e sequência.
2. **Mapa da trilha:** caminho vertical de lições. Cada lição está concluída, disponível ou bloqueada. As lições liberam em ordem.
3. **Sessão:** cerca de 10 questões, barra de progresso, botão **Verificar**, retorno de certo ou errado com a resposta.
4. **Fim de lição:** XP ganho, acertos, sequência atualizada.
5. **Perfil:** XP, sequência, exportar e importar progresso (JSON), apagar progresso (pede confirmação).

Navegação por `location.hash`, com um `switch` simples. Sem react-router.

### Exercícios
- **Ler:** mostra o traçado animado e 4 opções de palavra.
- **Papel:** mostra a palavra. A pessoa escreve no papel, toca **Revelar**, vê o traçado animado e marca **Acertei** ou **Errei**.
- Cada resposta grava `{palavra, sistema, acertou, data}`. A revisão espaçada (subprojeto 5) vai usar esses dados.

### Conteúdo
- Um arquivo por trilha: `app/src/trilhas/maron.json` e `app/src/trilhas/gregg.json`.
- Formato: `{ id, nome, licoes: [{ id, titulo, regra, sinaisNovos, palavras }] }`.
- **Maron:** o motor gera os sinais de cada palavra. Conteúdo inicial: lições 1 a 5.
- **Gregg:** ainda não há motor em PT. Cada palavra traz a lista de sinais escrita à mão: `{ palavra, sinais: ["K", "A"] }`. Conteúdo inicial: lições 1 a 3 do Harter.
- **Direitos:** as regras são resumidas com palavras nossas e as listas de palavras são nossas. Nada é copiado do Maron nem do Harter. Ver [retomada](../../retomada.md).

### Código reaproveitado
Vem de [sinais.html](../../ferramentas/sinais.html), o protótipo com motores testados:
- tabelas de sinais `maron` e `gregg` (arte própria, ainda rascunho);
- `fonemas`, `silabas`, `motorMaron`, `pontos`, `caixa`, `montar`;
- a animação de `animar` (`pathLength="1"` + `stroke-dashoffset`).

Esse código é copiado para módulos em `app/src/motor/`. O `sinais.html` fica como protótipo congelado, porque abre por `file://` e não carrega módulos importados. Os testes de [testar-motor.js](../../ferramentas/testar-motor.js) passam para o Vitest.

### Estrutura
```
app/
  index.html, package.json, vite.config.js
  src/
    main.jsx, App.jsx          # navegação por hash
    telas/                     # Inicio, Mapa, Sessao, Fim, Perfil
    exercicios/                # Ler.jsx, Papel.jsx
    Sinal.jsx                  # desenha e anima um traçado montado
    motor/                     # código vindo de sinais.html
    trilhas/                   # maron.json, gregg.json
    progresso.js               # localStorage, XP, sequência, exportar/importar
    sessao.js                  # monta as questões de uma lição
  test/ motor.test.js, progresso.test.js
```
Sem biblioteca de componentes. CSS próprio, celular primeiro.

### Progresso
- Chave no `localStorage`: `taquigrafia:v1`.
- Dados: `{ xp, sequencia: { dias, ultimoDia }, licoes: { id: { concluida, melhor } }, respostas: [...] }`.
- Sequência: conta dias seguidos com ao menos 1 lição. Volta a 1 se a pessoa pulou um dia. Usa a data local.
- Importar confere a forma do JSON antes de gravar, porque o arquivo vem de fora.

## Fora deste subprojeto
Corações (vidas), ligas, sons, login, PWA, escrita na tela, revisão espaçada, motor Gregg, publicação da wiki. A hospedagem (GitHub Pages ou Cloudflare Pages) será escolhida quando houver o que publicar. O projeto ainda não é repositório git.

## Como verificar
- `npm test` (Vitest): testes do motor vindos de `testar-motor.js`, mais testes de sequência, XP e importação.
- `npm run dev` no navegador em tamanho de celular (375×812):
  1. Fazer 1 lição Maron e 1 lição Gregg do começo ao fim.
  2. Recarregar a página e conferir XP, sequência e lição concluída.
  3. Exportar, apagar e importar o progresso.
