---
status: rascunho
atualizado: 2026-12-13
fontes: [metodo-duolingo, plano-para-o-app, base-cientifica, blog Duolingo, EDM 2021]
---

# Adaptação do método Duolingo ao nosso app

> O app já segue a maior parte do método. Faltam adaptação de dificuldade na sessão, prática dos erros, teste para pular e uma medida de progresso. Mesma tabela na guia **Método Duolingo** de [progressao-do-curso.html](progressao-do-curso.html).

Base: [método Duolingo](metodo-duolingo.md), [base científica](base-cientifica.md), [plano para o app](plano-para-o-app.md) e pesquisa online de 2026-12-13. As propostas **não estão aprovadas**.

## Mecânica por mecânica

| Área | Duolingo | App hoje | Situação | Adaptação / próximo passo |
|---|---|---|---|---|
| Ensino | Aprender fazendo: sem aula antes, o aluno já responde | Cartão do sinal aparece na hora em que o sinal entra; regra só nas lições de regra | ✔ já temos | Manter. Texto de regra só quando o aluno não percebe sozinho |
| Ensino | Poucos objetivos por lição (mini-unidades) | Etapas de até 3 sinais novos dentro de cada lição | ✔ já temos | A lição 1 ainda tem 12 sinais (4 etapas). Avaliar partir em lições menores no re-planejamento |
| Ensino | Contraste entre pares parecidos | Alternativas erradas parecidas em Ler e Reconhecer | ◐ parcial | Falta lista explícita de pares mínimos (#9) e exercício só de contraste (K×G, T×D) |
| Ensino | Destaque visual no que importa (sinalização) | Sinal novo animado e cartão com dica | ◐ parcial | Colorir o sinal novo dentro da palavra (#92 parcial) |
| Ensino | Rampa fácil → difícil dentro da lição | Ler → montar → escrever; difícil no fim | ✔ já temos | Manter |
| Ensino | Níveis: mesmo conteúdo, exercícios mais difíceis | 3 níveis por lição; só o nível 1 libera a próxima | ✔ já temos | O nível 3 (escrever de memória) é o objetivo do curso: dar peso maior a ele (XP, domínio) |
| Ensino | Tabela de todos os caracteres que acende com o domínio | Tela Sinais com cor de domínio | ✔ já temos | Manter |
| Ensino | Traçar sobre guia que vai sumindo | Contornar (guia esmaecido) e Tela (modelo ajustado) | ◐ parcial | Guia que some por etapas (#18): evidência fraca, só se o custo for baixo |
| Feedback | Erro volta no fim da lição | Sim, só a 1ª tentativa conta | ✔ já temos | Manter |
| Feedback | Dica/explicação do erro (diagnóstico do conceito) | Mostra o motivo: descrição do sinal certo e do escolhido | ◐ parcial | Agregar: “você confunde T e D em 4 palavras” e levar à revisão desse par |
| Feedback | Revisão de um item antigo no meio da lição | Uma questão de revisão entra no meio | ✔ já temos | Manter |
| Adaptação | Birdbrain: ajusta a dificuldade à pessoa, até dentro da lição | Rampa fixa; modo em movimento troca desenho por escolha | — falta | Versão barata sem modelo: após 2–3 erros seguidos, trocar o próximo item por um mais fácil (reconhecer). Proposta |
| Adaptação | Pular o que já sabe (teste para avançar) | Não há | — falta | Teste curto no início de uma seção para liberar sem refazer (precisa de decisão do dono) |
| Memória | Revisão espaçada (Leitner → half-life regression) | Leitner 1–30 dias para palavras, sinais e sons | ✔ já temos | Manter Leitner: HLR exige milhões de respostas e não compensa para nós |
| Memória | Prática dos erros (Practice Hub, 2025) | Revisão traz pendentes; erro volta a pendente hoje | ◐ parcial | Botão “Praticar meus erros” (sessão só dos sinais e palavras fracos; #110) |
| Memória | Aprendizes sem metacognição continuam treinando o que já sabem | Início mostra revisões pendentes | ◐ parcial | Sugestão do dia: o app escolhe a prática (fraco primeiro) em vez de deixar livre |
| Avaliação | Desafio/teste de unidade (checkpoint, pré e pós) | Desafio e ditado da seção | ✔ já temos | Falta o pré-teste (primeira vez) para medir ganho de verdade |
| Avaliação | Duolingo Score: um número de progresso | Registro semanal de ditados e melhor ppm; domínio por sinal | ◐ parcial | “Nível de taquigrafia” = sinais dominados + ppm confiável. Proposta |
| Hábito | Sequência separada da meta diária | Meta de XP e sequência de dias separadas | ✔ já temos | Manter |
| Hábito | Proteção da sequência | 1 a cada 7 dias seguidos, até 2 | ✔ já temos | Manter |
| Hábito | Vidas → Energia (2025): gasta por exercício, revisar erros é grátis | Sem vidas nem energia | ✖ fora (decisão) | Decisão do dono: sem punição. A revisão de erros no fim já é livre, como na Energia |
| Hábito | Ligas semanais e ranking | Não há | ✖ fora (decisão) | Decisão do dono (individual, sem servidor) |
| Hábito | Personagens, humor, elogio ao esforço | Não verificado no app | — falta | Baixa prioridade; texto de elogio ao esforço é barato |
| Sistema de escrita | Duolingo Music: ler símbolo → tocar; teclado antes da pauta | Sons antes dos sinais; ler antes de escrever | ◐ parcial | “Leitura rápida”: ler frases em Gregg cronometradas (#13), o equivalente a ler partitura. O app não vê o papel (limite como no Music, que não cobra técnica física) |

## Novidades da pesquisa online (2024–2026)

- **Energia substituiu vidas:** Cada exercício gasta energia (25 para grátis), acertos seguidos ganham, revisar erros no fim é grátis. Críticas: pune quem estuda mais e favorece quem paga. [fonte](https://blog.duolingo.com/duolingo-energy/)
- **Caminho em mini-unidades:** Unidades menores e mais focadas; após pontuação 60 a unidade é dividida em partes menores. Duolingo Score vira medida de progresso. [fonte](https://blog.duolingo.com/intermediate-mini-units)
- **Practice Hub:** Lugar central para praticar os erros anteriores, nascido de entrevistas: aluno quer treinar o que erra. Hoje é recurso pago. [fonte](https://blog.duolingo.com/how-duolingo-works-with-learners/)
- **Birdbrain:** Estima dificuldade do exercício e nível do aluno a cada resposta; se o aluno erra muito, passa a dar itens mais fáceis. [fonte](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain)
- **Checkpoint e revisão (EDM 2021):** Avaliação holística na plataforma autodirigida; alunos têm metacognição fraca e, livres, treinam o que já dominam. [fonte](https://educationaldatamining.org/EDM2021/virtual/static/pdf/EDM21_paper_230.pdf)
- **Duolingo Music:** Lições curtas em jogo, do teclado à pauta; ler, ouvir e tocar antes de músicas inteiras. Não cobra técnica física. [fonte](https://blog.duolingo.com/p/fc0b9772-e1f6-4223-9a9f-ebf76b94b047/)

Busca sem resultado: Video Call e um estudo de 2025 sobre prática mista ou teste de unidade; os efeitos de eficácia vêm quase todos da empresa.

## Próximas adaptações, por ordem sugerida

1. Dificuldade adaptativa na sessão (2–3 erros seguidos → item mais fácil)
2. “Praticar meus erros” e sugestão do dia
3. Diagnóstico agregado do erro (pares confundidos) com treino do par
4. Peso maior ao nível 3 (escrever de memória) no XP e no domínio
5. Pré-teste/pular seção e um “nível de taquigrafia” (sinais dominados + ppm)

## Cuidados

- Gamificação pode virar caça a pontos; XP mede lições feitas, não aprendizado ([críticas](base-cientifica.md#críticas)).
- O método é forte em reconhecimento; aqui o objetivo é **produzir à mão**.
- O app não vê o papel: autoavaliação e ditado dependem da pessoa.

## Fontes

- Ver [referências](../referencias/index.md#metodologia-de-ensino) e os links acima.
