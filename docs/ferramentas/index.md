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
| Sinais, motores e estúdio | Página única com abas: **Gregg** (sinais e encontros), **Escrever** (motores Maron, Leite Alves, Martí e Taylor; teste: `node docs/ferramentas/testar-motor.js`), **Outros sistemas** e **Estúdio** (desenhar e animar sinais próprios). Seções colapsáveis, uma aberta por vez | [abrir](sinais.html) |

**Catálogo de encontros do Gregg** (aba "Gregg", sub-aba "Encontros", em `sinais.html`): cada encontro vogal/consoante (C–V, V–C, C–V–C, V–C–V, C–V–V…) com o desenho do nosso motor e, ao lado, a figura da apostila. Dá para marcar ok/corrigir/dúvida, comentar e exportar. Para refazer: `node docs/ferramentas/gerar-encontros.mjs` (desenhos), e, só se a apostila mudar, `python docs/ferramentas/ocr-apostila.py` (índice por OCR) e `python docs/ferramentas/recortar-referencias.py` (recortes). As apostilas e os recortes ficam em `docs/material/` (interno, fora do git); sem eles a página mostra "sem referência".

Como produzir os sinais: [criar e animar sinais](criar-sinais.md). Conferência contra as fontes: [revisão dos sinais](revisao-sinais.md).
