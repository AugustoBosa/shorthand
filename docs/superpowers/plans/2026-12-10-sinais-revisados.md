---
status: rascunho
atualizado: 2026-12-10
fontes: [docs/superpowers/specs/2026-12-10-sinais-revisados-design.md]
---

# Subprojeto 2 (sinais revisados): plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: `superpowers:executing-plans`. Os passos usam caixas (`- [ ]`).

**Objetivo:** sinais do Maron e do Gregg conferidos com as fontes, cada um com sua ficha. As lições ganham cartões de "sinal novo", o app ganha um catálogo, e as vogais-círculo do Gregg passam a ser ligadas pela regra de Harter.

**Arquitetura:**
- As fichas ficam num JSON separado das tabelas, cujo formato não muda.
- `tracarSinal` monta um sinal isolado para os cartões e o catálogo.
- No Gregg, as vogais-círculo são geradas na hora a partir da tangente do traço vizinho.
- `montar` ganha só um campo opcional, `fimNo`.

**Stack:** a mesma do subprojeto 1.

**Spec:** [2026-12-10-sinais-revisados-design.md](../specs/2026-12-10-sinais-revisados-design.md)

## Regras globais
- Direitos: a fonte só serve para conferir direção, tamanho relativo, curvatura e ponto de início. Não decalcar e não copiar coordenadas. As imagens geradas das fontes ficam só no scratchpad, nunca no repositório.
- Toda correção de path em `app/src/motor/sinais.js` é repetida em `docs/ferramentas/sinais.html`. `node docs/ferramentas/testar-motor.js` precisa continuar passando.
- Os testes do subprojeto 1 precisam continuar passando.
- Sem commits: o projeto não é git.

---

### Tarefa 1 (A): fichas e revisão dos sinais

**Arquivos:**
- Criar: `app/src/motor/fichas.json`, `app/test/fichas.test.js`, `docs/ferramentas/revisao-sinais.md`
- Modificar: `app/src/motor/sinais.js`, `docs/ferramentas/sinais.html` (só os paths corrigidos)

**Interfaces:** produz `fichas.json` no formato `{ maron: { [nome]: { status: "revisado"|"rascunho"|"divergente", fonte, nota } }, gregg: {...} }`.

- [ ] **Passo 1: teste (falha)**

`app/test/fichas.test.js`:
```js
import { describe, it, expect } from "vitest";
import fichas from "../src/motor/fichas.json";
import { maron, gregg } from "../src/motor/sinais.js";

const nomes = tabela => tabela.flatMap(g => g[2]).map(s => s[0]);

describe.each([["maron", maron], ["gregg", gregg]])("fichas %s", (sistema, tabela) => {
  it("uma ficha por sinal, nem mais nem menos", () => {
    expect(Object.keys(fichas[sistema]).sort()).toEqual(nomes(tabela).sort());
  });
  it("ficha completa", () => {
    for (const [nome, f] of Object.entries(fichas[sistema])) {
      expect(["revisado", "rascunho", "divergente"], nome).toContain(f.status);
      expect(f.fonte.length, nome).toBeGreaterThan(3);
      expect(f.nota.length, nome).toBeGreaterThan(3);
    }
  });
});
```
Rodar `npm test`. Esperado: FAIL (fichas.json não existe).

- [ ] **Passo 2: gerar as imagens das fontes (scratchpad)**

Gerar com o `pymupdf` as páginas, em 150 dpi, numa pasta nova do scratchpad:
- Maron: lições 1 a 7 (B D T V K F G P, M N, LH NH, R, Ç CH, L Z J, vogais) e 14 a 19 (terminais), a partir de `%TEMP%\maron\licao_*.pdf`.
- Gregg: as páginas dos capítulos I a IV do Harter, que já estão em PNG no scratchpad antigo (`...\140945718424\scratchpad\harter-png`).

- [ ] **Passo 3: conferir sinal por sinal**

Para cada sinal das tabelas `maron` e `gregg`, olhar a página e responder:
1. A direção do traço (onde começa e onde termina) confere?
2. O tamanho relativo confere (curto × longo; vogal = 1/3 no Maron)?
3. A curvatura e a abertura conferem (para que lado abre)?
4. A posição em relação à pauta confere?

Se algo não confere, reescrever o path com coordenadas próprias que obedeçam à regra. Gravar a ficha: `revisado` se tudo confere depois do ajuste, `divergente` se a fonte é ambígua, `rascunho` se não foi possível ver na fonte.

- [ ] **Passo 4: repetir as correções em `sinais.html` e rodar os testes**

Rodar: `npm test` (em `app/`) e `node docs/ferramentas/testar-motor.js`.
Esperado: tudo PASS. Os testes de conteúdo garantem que as palavras ainda desenham.

- [ ] **Passo 5: registrar a revisão**

`docs/ferramentas/revisao-sinais.md` (com o modelo `_template.md`): uma tabela com sinal, o que mudou e por quê, e a lista dos sinais `divergente` ou `rascunho`. Pôr o link em `docs/ferramentas/index.md`.

---

### Tarefa 2 (B + C): `tracarSinal`, cartões e catálogo

**Arquivos:**
- Modificar: `app/src/motor/index.js`, `app/src/Sinal.jsx`, `app/src/exercicios/Ler.jsx`, `app/src/exercicios/Papel.jsx`, `app/src/telas/Sessao.jsx`, `app/src/telas/Mapa.jsx`, `app/src/telas/Inicio.jsx`, `app/src/App.jsx`, `app/src/index.css`
- Criar: `app/src/CartaoSinal.jsx`, `app/src/telas/Sinais.jsx`
- Teste: `app/test/motor.test.js` (acrescentar)

**Interfaces:**
- Produz: `tabelas = { maron, gregg }` e `tracarSinal(sistema, nome)` → `{ montado, dica, ficha }` em `motor/index.js`.
- `<Sinal montado />` substitui `<Sinal sistema item />`.
- `<CartaoSinal sistema nome />`.
- Rota `#/sinais/<sistema>`.

- [ ] **Passo 1: teste (falha)**

Acrescentar a `app/test/motor.test.js`:
```js
import { tracarSinal, tabelas } from "../src/motor/index.js";

describe("tracarSinal", () => {
  it.each(["maron", "gregg"])("todo sinal de %s monta sozinho, com dica e ficha", sistema => {
    for (const [nome] of tabelas[sistema].flatMap(g => g[2])) {
      const s = tracarSinal(sistema, nome);
      expect(s.montado, nome).not.toBeNull();
      expect(s.dica.length, nome).toBeGreaterThan(0);
      expect(s.ficha, nome).not.toBeNull();
    }
  });
});
```
Rodar `npm test`. Esperado: FAIL (`tracarSinal` não existe).

- [ ] **Passo 2: implementar `tracarSinal`**

Em `app/src/motor/index.js`, acrescentar:
```js
import { escrita } from "./escrita.js";
import { maron, gregg } from "./sinais.js";
import fichas from "./fichas.json";

export const tabelas = { maron, gregg };

export function tracarSinal(sistema, nome) {
  const tabela = tabelas[sistema];
  const sinal = tabela.flatMap(g => g[2]).find(s => s[0] === nome);
  const e = escrita(tabela);
  e.por(nome, "");
  return { montado: montar(e), dica: sinal?.[1] ?? "", ficha: fichas[sistema]?.[nome] ?? null };
}
```
Rodar `npm test`. Esperado: PASS.

- [ ] **Passo 3: `Sinal` recebe o traçado montado**

Em `app/src/Sinal.jsx`, trocar a assinatura e o `useMemo`:
```jsx
export default function Sinal({ montado: m }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) animar(ref.current); }, [m]);
```
(Remover o import de `tracar` e o `useMemo`.) Em `Ler.jsx` e `Papel.jsx`:
```jsx
import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
// dentro do componente:
const montado = useMemo(() => tracar(sistema, questao.item).montado, [sistema, questao.item]);
// e no JSX: <Sinal montado={montado} />
```

- [ ] **Passo 4: `CartaoSinal`**

`app/src/CartaoSinal.jsx`:
```jsx
import { useMemo } from "react";
import { tracarSinal } from "./motor/index.js";
import Sinal from "./Sinal.jsx";

export default function CartaoSinal({ sistema, nome }) {
  const { montado, dica, ficha } = useMemo(() => tracarSinal(sistema, nome), [sistema, nome]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={montado} />
      <figcaption>
        <strong>{nome}</strong>
        <span>{dica}</span>
        {ficha?.status !== "revisado" && <small className="selo">em revisão</small>}
      </figcaption>
    </figure>
  );
}
```

- [ ] **Passo 5: cartões na sessão**

Em `app/src/telas/Sessao.jsx`, acrescentar o estado `const [cartao, setCartao] = useState(0);` e, antes do `return` atual:
```jsx
const novos = licao.sinaisNovos;
if (cartao < novos.length) {
  const ultimo = cartao === novos.length - 1;
  return (
    <main className="sessao">
      <header className="topo">
        <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
        <span>Sinal novo {cartao + 1} de {novos.length}</span>
      </header>
      <p>{licao.regra}</p>
      <CartaoSinal key={novos[cartao]} sistema={trilha.id} nome={novos[cartao]} />
      <footer className="retorno">
        <button className="principal" onClick={() => setCartao(cartao + 1)}>{ultimo ? "Começar" : "Próximo"}</button>
      </footer>
    </main>
  );
}
```
O hook `useState` fica junto dos outros, antes de qualquer `return`.

- [ ] **Passo 6: catálogo e links**

`app/src/telas/Sinais.jsx`:
```jsx
import { tabelas } from "../motor/index.js";
import { trilhas } from "../trilhas/index.js";
import CartaoSinal from "../CartaoSinal.jsx";

export default function Sinais({ sistema }) {
  return (
    <main>
      <header className="topo"><a href={`#/trilha/${sistema}`} aria-label="Voltar">←</a><h1>Sinais: {trilhas[sistema].nome}</h1></header>
      <p className="aviso">Sinais desenhados por nós a partir das regras. Toque para repetir o traçado.</p>
      {tabelas[sistema].map(([titulo, sub, sinais]) => (
        <section key={titulo}>
          <h2>{titulo}</h2>
          {sub && <p>{sub}</p>}
          <div className="grade">{sinais.map(([nome]) => <CartaoSinal key={nome} sistema={sistema} nome={nome} />)}</div>
        </section>
      ))}
    </main>
  );
}
```
Em `App.jsx`, importar `Sinais` e acrescentar antes do `return <Inicio …>`:
```jsx
if (tela === "sinais" && trilhas[id]) return <Sinais sistema={id} />;
```
Em `Mapa.jsx`, no `header`, depois do `h1`: `<a href={`#/sinais/${trilha.id}`}>Sinais</a>`.
Em `Inicio.jsx`, depois da lista de trilhas:
```jsx
<p>Consultar sinais: {Object.values(trilhas).map(t => <a key={t.id} className="link" href={`#/sinais/${t.id}`}>{t.nome}</a>)}</p>
```

- [ ] **Passo 7: estilo**

Acrescentar a `app/src/index.css`:
```css
.grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.cartao-sinal { margin: 0; background: #fff; border: 2px solid var(--borda); border-radius: 14px; }
.cartao-sinal .sinal { border: 0; margin: 0; }
.cartao-sinal figcaption { padding: 0 12px 12px; display: grid; gap: 2px; }
.cartao-sinal span { color: var(--suave); font-size: 14px; }
.selo { justify-self: start; padding: 2px 8px; border-radius: 99px; background: #f3e6d8; color: var(--destaque); font-size: 12px; }
.link { margin-left: 10px; color: var(--destaque); }
```

- [ ] **Passo 8: conferir**

`npm test` PASS. No navegador (375×812):
1. A lição 1 do Maron mostra 13 cartões, depois as questões.
2. `#/sinais/maron` e `#/sinais/gregg` mostram as grades.
3. O console não tem erros.

---

### Tarefa 3 (D): ligações das vogais-círculo no Gregg

**Arquivos:**
- Modificar: `app/src/motor/gregg.js`, `app/src/motor/montar.js` (1 linha)
- Teste: `app/test/gregg.test.js`

**Interfaces:**
- Produz: `circuloLigado(r, direcao, lado)` → `{ d, centro }` (lado `1` = horário, `-1` = anti-horário).
- `escreverGregg(ids)` continua com a mesma assinatura e os mesmos rótulos.
- `montar` aceita `item.fimNo`: o índice do traço onde a pena termina.

- [ ] **Passo 1: testes (falham)**

`app/test/gregg.test.js`:
```js
import { describe, it, expect } from "vitest";
import { escreverGregg, circuloLigado } from "../src/motor/gregg.js";
import { pontos, montar } from "../src/motor/montar.js";

const vogal = (ids, i) => escreverGregg(ids).itens[i];
const centroRel = it => it.centro.map((v, k) => v - pontos(it.t[0])[0][k]); // centro relativo ao ponto de junção

describe("ligações do Gregg", () => {
  it("o círculo começa e termina no ponto de junção", () => {
    const { d } = circuloLigado(22, [1, 0], 1);
    const p = pontos(d);
    expect(p[0]).toEqual([100, 70]);
    expect(p.at(-1)[0]).toBeCloseTo(100);
    expect(p.at(-1)[1]).toBeCloseTo(70);
  });

  it("depois do K (curva por cima), o A fica dentro da curva: para dentro do arco", () => {
    const [cx, cy] = centroRel(vogal(["K", "A", "M", "A"], 1));
    expect(cx).toBeLessThan(0); // o fim do K desce pela direita; o miolo do arco fica à esquerda
  });

  it("depois do R (curva por baixo), o A fica dentro da curva: acima", () => {
    const [, cy] = centroRel(vogal(["R", "A", "T", "A"], 1));
    expect(cy).toBeLessThan(0);
  });

  it("entre retas (D + A + M) o círculo gira em sentido horário", () => {
    expect(vogal(["D", "A", "M", "A"], 1).t[0]).toMatch(/a22 22 0 0 1 /);
  });

  it("a pena sai do ponto de junção, não da marca do É", () => {
    const m = montar(escreverGregg(["T", "É", "L", "A"]));
    const [t, e, l] = m.postos;
    expect(l.inicio[0]).toBeCloseTo(e.inicio[0]);
    expect(l.inicio[1]).toBeCloseTo(e.inicio[1]);
  });
});
```
Rodar `npm test`. Esperado: FAIL (`circuloLigado` não existe).

- [ ] **Passo 2: implementar**

`app/src/motor/montar.js`, na linha que calcula `fim`, trocar `it.t.at(-1)` por `it.t[it.fimNo ?? it.t.length - 1]`.

`app/src/motor/gregg.js`:
```js
import { escrita } from "./escrita.js";
import { gregg } from "./sinais.js";
import { pontos } from "./montar.js";

const SINAL = Object.fromEntries(gregg.flatMap(g => g[2]).map(s => [s[0], s[2]]));
const RAIO = { A: 22, "Ê": 10, "É": 10, I: 10 };
const ehCurva = t => /C/.test(t[0]);

// direção do traço no começo (fim = false) ou no fim (fim = true)
function tangente(d, fim) {
  const p = pontos(d);
  if (p.length < 2) return [1, 0];
  const [a, b] = fim ? [p.at(-2), p.at(-1)] : [p[0], p[1]];
  return [b[0] - a[0], b[1] - a[1]];
}
// 1 = a curva vira para a direita (horário na tela); -1 = para a esquerda
function giro(t) {
  const a = tangente(t[0], false), b = tangente(t[0], true);
  return Math.sign(a[0] * b[1] - a[1] * b[0]) || 1;
}

// círculo tangente à direção no ponto de junção (100, 70); começa e termina ali
export function circuloLigado(r, direcao, lado) {
  const n = Math.hypot(...direcao) || 1, ux = direcao[0] / n, uy = direcao[1] / n;
  const cx = lado > 0 ? -uy * r : uy * r, cy = lado > 0 ? ux * r : -ux * r;
  const qx = +(2 * cx).toFixed(2), qy = +(2 * cy).toFixed(2), s = lado > 0 ? 1 : 0;
  return { d: `M100 70 a${r} ${r} 0 0 ${s} ${qx} ${qy} a${r} ${r} 0 0 ${s} ${-qx} ${-qy}`, centro: [100 + cx, 70 + cy] };
}

function marca(id, [cx, cy], r) {
  if (id === "É") return [`M${cx.toFixed(1)} ${(cy + r + 12).toFixed(1)}h0.1`];
  if (id === "I") return [`M${(cx - 5).toFixed(1)} ${(cy + r + 14).toFixed(1)} L${(cx + 2).toFixed(1)} ${(cy + r + 3).toFixed(1)}`];
  return [];
}

// ponytail: só as vogais-círculo seguem Harter; ganchos O/U e RR/LH/NH com ponto ficam para o subprojeto 3
export function escreverGregg(ids) {
  const e = escrita(gregg);
  ids.forEach((id, i) => {
    const r = RAIO[id];
    if (!r) return e.por(id, `sinal ${id}`);
    const ant = !RAIO[ids[i - 1]] && SINAL[ids[i - 1]], prox = !RAIO[ids[i + 1]] && SINAL[ids[i + 1]];
    let direcao, lado, regra;
    if (ant && ehCurva(ant)) [direcao, lado, regra] = [tangente(ant[0], true), giro(ant), "círculo dentro da curva anterior"];
    else if (prox && ehCurva(prox)) [direcao, lado, regra] = [tangente(prox[0], false), giro(prox), "círculo dentro da curva seguinte"];
    else [direcao, lado, regra] = [ant ? tangente(ant[0], true) : prox ? tangente(prox[0], false) : [1, 0], 1, "círculo em sentido horário (retas)"];
    const { d, centro } = circuloLigado(r, direcao, lado);
    e.por([id, [d, ...marca(id, centro, r)]], regra, { fimNo: 0, centro });
  });
  return e;
}
```

- [ ] **Passo 3: rodar**

Rodar: `npm test`. Esperado: tudo PASS, inclusive os testes de conteúdo e de `tracar`.

- [ ] **Passo 4: conferir no navegador**

Na lição 1 do Gregg, em 375×812, olhar "cama", "dama", "lata" e "canela": o círculo fica dentro da curva ou gira em sentido horário entre retas, e nada se sobrepõe de forma estranha.

---

### Tarefa 4: verificação final e documentação
- [ ] `npm test`, `npm run build` e `node docs/ferramentas/testar-motor.js`: tudo passa.
- [ ] Navegador: cartões, catálogo e ligações do Gregg, com o console sem erros.
- [ ] Atualizar `docs/retomada.md` e `docs/roadmap.md` (subprojeto 2 `[x]`), mais a memória do projeto.
