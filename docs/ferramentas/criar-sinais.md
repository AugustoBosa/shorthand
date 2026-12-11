---
status: rascunho
atualizado: 2026-12-09
fontes: [GitHub API (licença e atividade dos repositórios), READMEs dos projetos]
---

# Criar e animar sinais

> Como produzir os sinais com arte própria (sem copiar PDFs ou scans) e animar o caminho da escrita.

## Recomendação
Desenhar cada sinal no **[Estúdio de sinais](sinais.html#estudio/desenhar)** (aba Estúdio de `sinais.html`). Não usa biblioteca nem internet.

1. Abra `docs/ferramentas/sinais.html` e vá à aba Estúdio no navegador.
2. Desenhe com dedo, caneta ou mouse. A ordem e o sentido dos traços são gravados.
3. Toque em **Animar** para conferir.
4. **Salvar** guarda no navegador; **Baixar todos (JSON)** é a cópia de segurança.
5. **Baixar SVG animado** gera um arquivo que anima sozinho, pronto para o site.

Limites: não há importação de JSON, edição de curvas ponto a ponto nem traço grosso/fino (necessário para Pitman).

Como a animação funciona: cada traço é um `path` SVG com `pathLength="1"`, revelado por `stroke-dashoffset`.

## Alternativas prontas

### Específicas de taquigrafia

| Projeto | O que faz | Licença | Observação |
|---|---|---|---|
| [derekwyatt/shorthand](https://github.com/derekwyatt/shorthand) | Treinador de Gregg (manual de 1929): mostra o sinal, compara com o seu traçado e corrige | não padrão, conferir | Melhor referência para a correção de exercícios. Em inglês |
| [grascii/editor](https://github.com/grascii/editor) | Transforma texto Grascii em desenho Gregg | MIT | Gregg inglês |
| [PreethamReddy333/gregg-shorthand-ocr](https://github.com/PreethamReddy333/gregg-shorthand-ocr) | Escreve Gregg a partir da pronúncia, juntando arcos pelas regras do manual | MIT | Ideia útil para gerar palavras em português |
| [marcelmaci/vsteno](https://github.com/marcelmaci/vsteno) | Motor de taquigrafia vetorial para definir sistemas próprios | sem licença declarada | Último commit em 2024. Sem licença, não reutilizar o código |
| [Facofra/taquigrafia-gregg](https://github.com/Facofra/taquigrafia-gregg) | Traça palavras em Gregg espanhol | sem licença declarada | Só como inspiração |

### Genéricas (traço e animação)

| Biblioteca | Para quê | Licença |
|---|---|---|
| [perfect-freehand](https://github.com/steveruizok/perfect-freehand) | Traço com espessura variável pela pressão da caneta (útil para Pitman) | MIT |
| [signature_pad](https://github.com/szimek/signature_pad) | Captura de escrita à mão | MIT |
| [vivus](https://github.com/maxwellito/vivus) | Animação de desenho em SVG (sem atualização desde 2022) | MIT |
| [hanzi-writer](https://github.com/chanind/hanzi-writer) | Animação por ordem de traço e **quiz de escrita** (feito para chinês; bom modelo de dados) | MIT |
| [tegaki](https://github.com/gkurt/tegaki) | Anima a escrita de fontes comuns | MIT |

## Direitos
Desenhe a partir das **regras** (direção, tamanho, curvatura). Não decalque por cima das imagens do Maron ou do Harter: decalque é cópia. Ver [Gregg](../sistemas/geometricos/gregg.md).

## Fontes

- Links nas tabelas acima; ver [referências](../referencias/index.md).
