# shorthand

Página web para **aprendizado de técnicas de shorthand/taquigrafia**, com vários sistemas e estratégias, **foco inicial em português (pt-BR)**.

## Estado atual
- Fase: base de estudo **concluída** (1ª versão); fase atual = **desenvolvimento do site** (Gregg completo no ar; só o Gregg está ativo). **Ler primeiro [`docs/retomada.md`](docs/retomada.md)** (estado, decisões, direitos, próximos passos). Código do site em `app/` (Vite + React; `npm test`, `npm run dev`); ver `docs/retomada.md`.
- Documentação em formato wiki na pasta [`docs/`](docs/index.md) (Markdown, links relativos).

## Regras
- **Só o Gregg está ativo.** Maron, Leite Alves, Taylor, Martí e outros sistemas ficam pausados: não entram em pendências, melhorias nem próximos passos (retomada, roadmap, respostas) até o Gregg estar completo.
- Idioma: tudo em pt-BR (docs, commits, respostas). Termos em inglês só quando for o nome oficial (ex.: Teeline, brief forms).
- Terminologia BR: *taquigrafia/estenografia* = escrita rápida à mão; *estenotipia* = máquina/teclado (Plover).
- Cada página de `docs/` usa o modelo [`docs/_template.md`](docs/_template.md) (frontmatter: `status`, `atualizado`, `fontes`).
- `status`: `rascunho` → `revisado` → `estável`. Stubs nascem como `rascunho`.
- Referências: toda fonte entra na tabela mestra em [`docs/referencias/index.md`](docs/referencias/index.md) com URL, tipo, idioma e status (✅ verificado · ⚠️ a confirmar · ❓ não encontrado). Não inventar URLs: se não achou, marcar ❓/⚠️.
- Ao criar/mover página: atualizar o `index.md` da seção e o `docs/index.md`.
- Pendências vão em [`docs/roadmap.md`](docs/roadmap.md).

## Estrutura
`docs/` → `trilhas/` (planos de estudo), `fundamentos/`, `sistemas/` (brasil, geometricos, alfabeticos, estenotipia), `tecnicas/`, `estrategias/`, `ferramentas/`, `referencias/`, `roadmap.md`.

## Verificação de links (aprendizado)
- `curl` do Git Bash falha em HTTPS neste ambiente (erro 43). Testar URLs com PowerShell `Invoke-WebRequest` (User-Agent de navegador).
- 403/429/desafio anti-bot = status 🔒 (existe, não verificável por robô); 404/410 = ❌.
