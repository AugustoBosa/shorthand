---
status: revisado
atualizado: 2026-12-30
fontes: [Wikipedia (en) — Portuguese phonology, WikiPron (Wikcionário)]
---

# Sons do português (fonética para taquigrafia)

> A taquigrafia escreve o **som**, não a letra. Esta página lista os sons do português do Brasil e as letras que os escrevem. Vale para qualquer sistema; no app, cada sinal novo mostra o som que ele escreve.

## Por que pensar em som

- Uma letra pode ter vários sons (o *x* de *peixe*, *táxi*, *exame*, *texto*) e um som pode vir de várias letras (o som S vem de *s, ss, ç, c, sc, xc*).
- Duas letras podem fazer um som só (*ch*, *lh*, *nh*, *rr*) e uma letra pode não fazer som nenhum (*h*).
- O método de estudo: dizer a palavra em voz alta, ouvir os sons um por um, e só então escrever os sinais.

## Notação usada no app

Símbolo próprio (o mesmo nome do sinal, em maiúsculas) e, ao lado, o símbolo do alfabeto fonético internacional (IPA) entre barras. O IPA é só referência, não precisa ser decorado.

| Símbolo | IPA | Exemplo | Letras que escrevem o som |
|---|---|---|---|
| P · B | /p/ · /b/ | *pato* · *bola* | p · b |
| T · D | /t/ · /d/ | *tela* · *dado* | t · d |
| K | /k/ | *casa*, *queijo* | c (antes de a, o, u ou consoante), qu (antes de e, i), k |
| G | /g/ | *gato*, *guerra* | g (antes de a, o, u ou consoante), gu (antes de e, i) |
| F · V | /f/ · /v/ | *faca* · *vaca* | f · v |
| S | /s/ | *sapo*, *passo*, *cabeça*, *cera*, *nascer*, *exceto* | s, ss, ç, c (antes de e, i), sc, xc |
| Z | /z/ | *zebra*, *casa*, *exame* | z, s entre vogais, x em *ex-* antes de vogal |
| X (som de ch) | /ʃ/ | *chave*, *xícara*, *peixe* | ch, x |
| J | /ʒ/ | *jato*, *gelo* | j, g (antes de e, i) |
| M · N | /m/ · /n/ | *mala* · *nata* | m · n |
| NH · LH | /ɲ/ · /ʎ/ | *ninho* · *filho* | nh · lh |
| L | /l/ | *lata* | l |
| R | /ɾ/ | *cara*, *prato* | r entre vogais, depois de consoante, no fim da sílaba |
| RR | /ʁ/ | *carro*, *rato*, *honra* | rr, r no começo da palavra, r depois de n, l, s (o som varia conforme a região) |
| KS | /ks/ | *táxi* | x (dois sons juntos) |
| A | /a/ | *casa* | a |
| Ê · É | /e/ · /ɛ/ | *mesa* · *pé* | e (fechado) · e/é (aberto) |
| I | /i/ | *vida* | i |
| Ô · Ó | /o/ · /ɔ/ | *avô* · *avó* | o/ô (fechado) · o/ó (aberto) |
| U | /u/ | *uva* | u |
| Ã · Õ | /ã/ · /õ/ | *lã* · *limões* | vogal nasal (ã, õ, ou vogal + m/n) |

## As letras que mais enganam

| Letra | Sons possíveis |
|---|---|
| c | K (*casa*) · S (*cidade*) |
| g | G (*gato*) · J (*gelo*) |
| s | S (*sapo*) · Z (*casa*) |
| r | R (*cara*) · RR (*rato*) |
| x | X (*peixe*) · KS (*táxi*) · Z (*exame*) · S (*texto*) |
| e | Ê (*mesa*) · É (*festa*) |
| o | Ô (*avô*) · Ó (*avó*) |
| h | nenhum (*hora*) |

## Pares que se confundem

Pares de som parecido, que o app usa como distratores: P/B, T/D, K/G, F/V, S/Z, X/J (surdo e sonoro: a garganta vibra no segundo), R/RR, N/NH, L/LH, Ê/É, Ô/Ó.

## Onde isto aparece no app

- Página "Alfabeto fonético" (`#/sons`), fora dos cursos: todos os sons, inclusive os que o curso deixa de fora (vogais fracas, semivogais, nasais *ẽ ĩ ũ* e variações de região), com ditongos e marcas. Cada som aparece entre barras e, embaixo, escrito com letras comuns (/ʃ/ = *ch*). Dados em `app/src/fonetica/alfabeto.js`.
- Seção "Sons: antes dos sinais", a primeira da trilha: 4 lições só de sons, sem sistema nenhum (letra não é som; uma letra, vários sons; duas letras, um som; vogais). Cada lição abre com cartões "Pense em sons", mostra um cartão por som (símbolo, exemplo para ouvir, letras que o escrevem) e cobra só questões de som. Nível 3 e desafio misturam os sons de todo o bloco. Lições marcadas com `fonetica: true` em `gregg.json`; sessão em `montarFonetica` (`app/src/sessao.js`).
- Nas lições de sinais: cada etapa traz questões de som (ouvir → sinal; letras ou armadilha quando a lição pede; senão "como esta palavra soa?" com uma palavra da etapa). No "monte a palavra" as peças não têm letra: alternam só o desenho e desenho + som.
- Cada sinal novo: cartão com o som, a palavra-exemplo (botão de ouvir) e as letras que o escrevem, antes do desenho.
- Questões de som: ouvir e dar o som, ouvir e escolher o sinal, "como esta palavra soa?", marcar as letras de um som, e uma letra com vários sons.
- A tabela de sons mora em `app/src/fonetica/sons.js` e é independente do sistema. O botão "só o som" fala a sílaba-âncora de `ANCORA` (a voz do navegador não diz consoante solta).

## Conferência com fonte (2026-12-12)

O inventário foi cruzado com [Portuguese phonology](https://en.wikipedia.org/wiki/Portuguese_phonology): as consoantes /p b t d k g f v s z ʃ ʒ m n ɲ l ʎ ɾ ʁ/ e as vogais orais /a e ɛ i o ɔ u/ batem com a tabela. Diferenças que a tabela deixa de fora de propósito (o app ensina o som "de dicionário", não o regional):
- Na maior parte do Brasil, /t/ e /d/ antes de /i/ soam [tʃ] e [dʒ] (*tia*, *dia*). Em alguns dialetos não.
- No fim da sílaba, /l/ soa como [w] (*mal*, *Brasil*) na maior parte do país.
- O /ʁ/ e o /s/ ou /z/ no fim de sílaba mudam com a região; o app usa a pronúncia mais neutra.
- As vogais nasais *ẽ ĩ ũ* aparecem na pronúncia das palavras (*dente*, *cinco*, *muito*), mas não têm cartão nem pergunta própria: só *ã* e *õ* têm sinal próprio no Gregg.

## Conferência do alfabeto completo (2026-12-30)

A página "Alfabeto fonético" foi cruzada com [Portuguese phonology](https://en.wikipedia.org/wiki/Portuguese_phonology) e [Brazilian Portuguese](https://en.wikipedia.org/wiki/Brazilian_Portuguese): sons, ditongos e variações batem. A fonte escreve o A nasal como /ɐ̃/; o app mantém /ã/ e avisa. As descrições de como a boca faz cada som são texto nosso, simplificado.

## Conferência palavra por palavra (2026-12-25)

Os sons de cada palavra saem de `app/src/fonetica/pronuncia.js`, separado de `fonemas()` (que serve ao desenho e guarda o que se escreve). Regras: -e e -o finais fracos soam /i/ e /u/ (*leite*, *gato*); vogal antes de M/N no fim da sílaba é nasal (*campo*); S antes de consoante sonora é /z/ (*mesmo*); X tem os quatro sons (*peixe*, *fixo*, *próximo*, *exame*); o U de *tranquilo* e *frequência* soa.

O timbre de e/o tônico (*festa* aberto, *mesa* fechado) vem de uma lista conferida à mão, `app/src/motor/timbre.js`, que cobre todas as palavras do app. Nos pares de mesma grafia o app mostra a palavra mais comum (*jogo*, *gosto*: substantivos) e aceita as duas, como explica a próxima seção.

A lista e as regras foram cruzadas com as transcrições do Brasil do [WikiPron](https://github.com/CUNY-CL/wikipron): 4.223 palavras do app estão lá. Sem contar sotaque (t/d antes de i, L e R no fim da sílaba, e/i e o/u fracos, vogal de apoio), sobram poucas diferenças: nenhuma nas vogais do dia a dia, só siglas, palavras de fora e variantes (*donas*, *topos*, *moro* do verbo morar). Em 2026-12-30 a conferência passou a incluir também os textos, temas e frases do app, e 31 formas mudaram de som (*perde*, *parece*, *segue*, *escolhe* são abertos; *pela* é fechado). As demais palavras não têm transcrição lá e valem pela lista e pelas regras.

## Palavras com mais de uma pronúncia (2026-12-30)

- **Duas pronúncias reais:** a lista `DUPLAS` de `app/src/motor/timbre.js` guarda as palavras em que o E ou o O forte pode ser aberto ou fechado, por sotaque (*destro*, *poça*) ou porque a mesma grafia é de duas palavras (*sede*, *jogo*, *gosto*). Nos exercícios de montar e escrever, o app aceita as duas formas e avisa: "Também se diz com E fechado". A segunda forma nunca aparece como opção errada.
- **Vogal fraca:** na sílaba fraca, Ê, É e I valem um pelo outro ao montar, e Ô, Ó e U também (*menino*, *recado*).
- **Sem variação:** nas outras palavras o timbre certo continua exigido (*avó* não é *avô*).
- **"Falo diferente":** quem errou só porque fala de outro jeito pode contar a resposta como certa. A palavra vai para o log de correções.
- **Palavra digitada fora das listas:** em Escrever, se o E ou o O forte não tem acento e o app não conhece o som, um aviso mostra as duas grafias que tiram a dúvida (*próle* ou *prôle*).
- **Fora disso:** R, S no fim da sílaba e T/D antes de I mudam com a região, mas o app não separa essas variantes, então elas não causam erro.
