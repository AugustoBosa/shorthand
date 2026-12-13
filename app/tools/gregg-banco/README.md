# Banco de palavras do Gregg

Gera `app/src/trilhas/gregg-banco.json`: até 300 palavras extras por lição, além das palavras de abertura de `gregg.json`.

Regras de escolha (em `selecionar.mjs`):
- só entra palavra que o motor desenha sem aviso, no capítulo da lição, usando apenas sinais já ensinados até ela;
- nenhuma palavra se repete entre lições nem com as palavras de abertura;
- antes das palavras de enchimento, cada lição fica com as que mostram o seu sinal ou a sua regra (prefixo/sufixo nas lições 13–18);
- lição 1: só singular, sem -o final (o O ainda não foi ensinado); por isso fica com ~275 palavras, não 300;
- palavras com ei/ie entram a partir da lição 7, que ensina EI, IE e IEI.

Para refazer (a partir de `app/tools/gregg-banco`; precisa do LibreOffice, que traz o dicionário pt_BR):
0. As formas dos verbos irregulares ficam em `irregulares.txt` (uma lista fixa, sem dicionário): traçar com o passo 4 (`tracos-irregulares.json`) e incluir esse arquivo no passo 5. Lições com `adicional: true` (abreviaturas) não têm banco.
1. editar as listas `verbos.txt`, `verbos2.txt`, `nomes*.txt`, `adjetivos.txt`, `regras.txt`, `outros.txt`, `proprios.txt`, `extras.txt`;
2. `python formas.py` (candidatas.json);
3. `node especiais.mjs` (frases, números e iniciais);
4. `node --import ./reg.mjs tracar-palavras.mjs <lista.txt> tracos-X.json <capítulos>` para as palavras novas (demora: ~50 traços por segundo);
5. `node --import ./reg.mjs selecionar.mjs tracos-a.json,tracos-b.json especiais.json`.

Se o motor mudar, refazer os passos 4–5: o teste `test/banco.test.js` confere uma amostra por lição.
