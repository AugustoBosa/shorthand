---
status: rascunho
atualizado: 2026-12-09
fontes: []
---

# Ferramentas

> Software e sites úteis ao estudo.

| Ferramenta | Uso | Link |
|---|---|---|
| Grascii | Busca reversa e dicionários de Gregg | https://github.com/grascii/grascii |
| Plover | Estenotipia em teclado comum | https://github.com/opensteno/plover |
| Steno Jig / Type Type | Treino de teclas e drills de steno | ver wiki do Plover ("Learning Stenography") |
| Teeline.online | Prática de Teeline | https://teeline.online/learn/further-resources |
| Estúdio de sinais | Desenhar e animar sinais próprios | [abrir](estudio-de-sinais.html) |
| Sinais | Gregg, Maron, Leite Alves, Martí, Taylor, Pitman e Teeline desenhados e animados; no topo, motores que escrevem o texto digitado em Maron, Leite Alves, Martí e Taylor (rascunho; teste: `node docs/ferramentas/testar-motor.js`) | [abrir](sinais.html) |

**Catálogo de encontros do Gregg** (seção "Gregg: encontros" no topo de `sinais.html`): cada encontro vogal/consoante (C–V, V–C, C–V–C, V–C–V, C–V–V…) com o desenho do nosso motor e, ao lado, a figura da apostila. Dá para marcar ok/corrigir/dúvida, comentar e exportar. Para refazer: `node docs/ferramentas/gerar-encontros.mjs` (desenhos), e, só se a apostila mudar, `python docs/ferramentas/ocr-apostila.py` (índice por OCR) e `python docs/ferramentas/recortar-referencias.py` (recortes). As apostilas e os recortes ficam em `docs/material/` (interno, fora do git); sem eles a página mostra "sem referência".

Como produzir os sinais: [criar e animar sinais](criar-sinais.md). Conferência contra as fontes: [revisão dos sinais](revisao-sinais.md).
