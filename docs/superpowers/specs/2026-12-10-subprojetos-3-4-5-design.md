# Subprojetos 3, 4 e 5 do app (decisões)

> Feitos em 2026-12-10 sem rodada de perguntas, a pedido do dono ("implemente tudo, não pare para perguntar"). Este arquivo registra as decisões tomadas.

## 3. Motor de escrita Gregg em PT

- `motorGregg(palavra)` (`app/src/motor/gregg.js`) converte a palavra em sinais Gregg pelo som. Usa `fonemas()` de `fala.js`, a mesma base do Maron.
- Regras de Harter aplicadas:
  - O -o final sem acento depois de consoante cai (§30). O motor não sabe a classe da palavra, então a regra vale sempre.
  - O -e final sem acento vira I.
  - A nasal se escreve com N; antes de P ou B, com M.
  - O S gira no mesmo sentido da curva vizinha, mesmo com vogal no meio (§37–38). Sem curva vizinha, usa a vírgula.
- Qualidade das vogais:
  - o acento escolhe: é→É, ê→Ê, ó→Ó, ô→Ô;
  - sem acento, sai neutro: Ê e o novo sinal **O** (gancho sem marca, §25).
- Ditongo nasal (ão, ãe) sai aproximado, com aviso.
- Os itens com `sinais` no JSON continuam valendo como escolha à mão. Os outros passam pelo motor.
- Teste: o motor reproduz todas as palavras feitas à mão, sem contar a qualidade da vogal.
- Telas e lições novas:
  - tela **Escrever** (`#/escrever`): texto livre em Gregg ou Maron, com os sinais usados;
  - lições Gregg 4 (S) e 5 (RR, LH, NH e nasal), feitas só pelo motor.

## 4. Escrita na tela com correção

- O exercício "tela" tem uma área SVG onde se desenha com o dedo ou o mouse (pointer events).
- Correção em `app/src/correcao.js`:
  1. junta os traços na ordem em que foram feitos;
  2. reamostra em 32 pontos;
  3. normaliza: centra e escala pelo lado maior;
  4. mede a distância média até o modelo, ponto a ponto.
- Resultado da correção:
  - abaixo de 0,13, conta como certo;
  - se só o sentido inverso confere, aponta que o traçado foi feito ao contrário.
- O modelo aparece depois da correção. Se a correção errar contra a pessoa, há o botão "Contar como certo".
- Na sessão, as questões seguem a ordem ler, tela, ler, papel.

## 5. Revisão espaçada

- Usa caixas de Leitner, guardadas em `progresso.revisao` com a chave `"<sistema>:<palavra>"`.
- Acertar sobe uma caixa: a próxima revisão fica para daqui a 1, 2, 4, 7, 15 ou 30 dias.
- Errar volta para a caixa 0, e a palavra fica pendente no mesmo dia.
- O Início mostra "Revisar <trilha>: N palavras" quando há palavras vencidas.
  - A sessão de revisão (`#/revisao/<sistema>`) pega até 10 palavras, as mais atrasadas primeiro.
  - Dá XP e conta para a sequência de dias, mas não marca lição.
- Progresso antigo, sem `revisao`, continua válido.

## Depois: mais conteúdo e ditado

- Gregg, sinal ÇÃO:
  - -ção, -são e -sião finais viram uma reta pequena que desce para a esquerda (§45);
  - um círculo logo antes do ÇÃO vai para cima, para a reta não ficar escondida dentro dele.
- Regras do S vírgula aplicadas, nesta ordem:
  1. começa com so (§42);
  2. só S e vogais (§41);
  3. junto de X ou J (§40);
  4. a curva vizinha (§38).
- Ditado:
  - 10 palavras das lições liberadas, lidas por `speechSynthesis` (pt-BR) a 10, 20 ou 30 palavras por minuto;
  - sem voz no navegador, a palavra aparece na tela;
  - a pessoa confere no papel e marca o que acertou, e isso entra na revisão espaçada.
