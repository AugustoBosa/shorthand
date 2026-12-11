---
status: rascunho
atualizado: 2026-12-10
fontes: [brainstorm com o dono em 2026-12-10, curso Maron (PDF), Harter 1942 (scan)]
---

# App web — subprojeto 2: sinais revisados, fichas, cartões, catálogo e ligações do Gregg

> Design aprovado em 2026-12-10. Continua o [subprojeto 1](2026-12-10-app-trilhas-design.md).

## Decisões do brainstorm
- **Quem revisa:** o Claude sozinho, comparando os sinais com as fontes locais: PDFs do Maron em `%TEMP%\maron` e o scan do Harter, já convertido em PNG.
- **Direitos:** a fonte serve só para conferir a direção, o tamanho relativo, a curvatura e o ponto de início. O path é reescrito a partir dessas regras. Não se decalca a imagem e não se copiam coordenadas dela. Nenhuma imagem das fontes entra no repositório.
- **Escopo:** quatro partes, nesta ordem: A → B → C → D.

## A. Revisão e fichas
- Os paths continuam em `app/src/motor/sinais.js`, no formato atual `[nome, dica, traços, classe?]`.
- Arquivo novo `app/src/motor/fichas.json`:
  ```json
  { "maron": { "B": { "status": "revisado", "fonte": "Maron, lição 1", "nota": "tigela; começa à esquerda" } }, "gregg": { } }
  ```
  - `status`: `revisado` (confere com a fonte), `rascunho` (não deu para conferir) ou `divergente` (a fonte é ambígua; a nota explica).
  - `fonte`: lição ou página onde o sinal foi conferido.
  - `nota`: o que foi conferido ou corrigido, em uma linha.
- Teste: todo sinal das tabelas `maron` e `gregg` tem ficha, e toda ficha corresponde a um sinal da tabela.
- Cada path corrigido em `sinais.js` é corrigido também em `docs/ferramentas/sinais.html`, para os dois não divergirem. `docs/ferramentas/testar-motor.js` continua passando.
- O resultado da revisão (o que mudou e por quê) é registrado em `docs/ferramentas/revisao-sinais.md`.

## B. Cartões "sinal novo"
- Ao abrir uma lição, antes das questões, a sessão mostra um cartão para cada item de `sinaisNovos`:
  - o sinal sozinho, animado, com o ponto de início;
  - a dica da tabela;
  - o selo "em revisão" quando a ficha não está `revisado`.
- Botão **Próximo**; no último cartão, **Começar**. O ✕ continua saindo da lição.
- Função nova em `app/src/motor/index.js`: `tracarSinal(sistema, nome)` → `{ montado, dica, ficha }`.
- Os cartões não contam para XP nem para acertos.

## C. Tela "Sinais"
- Rota `#/sinais/<sistema>`, com links no Início (um por trilha) e no Mapa.
- Mostra os grupos da tabela (título e subtítulo) e, em cada grupo, uma grade de cartões com o sinal animado, o nome e a dica.
- Tocar num cartão repete a animação. Tem o mesmo selo "em revisão" de B.

## D. Ligações do Gregg
- Hoje cada vogal-círculo é um círculo fixo desenhado depois do traço anterior.
- Novo comportamento: em `escreverGregg`, o círculo (A, Ê, É, I) é **gerado na hora**:
  - tangente ao traço no ponto de junção, com início e fim nesse ponto, para o traço seguinte continuar dali;
  - lado conforme Harter: **dentro da curva** quando a vogal encosta numa curva (o lado côncavo da consoante vizinha); entre retas ou com reta, **sentido horário**, por fora do ângulo;
  - no começo da palavra, a referência é a consoante seguinte.
- Os ganchos O e U (Ó, Ô, U) mantêm o desenho da tabela nesta etapa. A ligação dos ganchos fica para o subprojeto 3.
- O ponto e o risquinho de É e I continuam marcados embaixo do círculo.
- Testes de geometria em `app/test/gregg.test.js`:
  - o círculo começa e termina no ponto de junção;
  - o centro do círculo fica do lado côncavo de K, G, R e L;
  - em "dama" (reta D + A + reta M), o círculo gira em sentido horário.
- Os testes de conteúdo do subprojeto 1 continuam passando.

## Fora deste subprojeto
Ligação dos ganchos O e U, motor Gregg a partir do texto (subprojeto 3), traço grosso/fino, edição de sinais pelo usuário.

## Como verificar
- `npm test` e `npm run build` em `app/`.
- No navegador, em tamanho de celular:
  1. Abrir a lição 1 de cada trilha e ver os cartões.
  2. Abrir `#/sinais/maron` e `#/sinais/gregg`.
  3. Conferir no Gregg "cama", "dama" e "lata": o círculo fica dentro da curva ou gira em sentido horário.
- `node docs/ferramentas/testar-motor.js` continua passando.
