# Nova trilha, Fase 3a: módulos do Gregg e Unidade I — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** o curso novo passa a ter módulos do Gregg (tipos `sinal`, `par` e `regra`, com os passos Guia → Ver → Distinguir → Montar → Escrever (meta) → Ritmo) e a Unidade I inteira (21 módulos), sem nenhuma palavra que use sinal ainda não ensinado.

**Architecture:** `app/src/palavras.js` escolhe palavras do banco que só usam sinais já ensinados (pelo motor em modo estrito, sem geometria). `curso.js` ganha `contexto(m)` (sinais ensinados até o módulo, sinais da unidade, capítulo). `modulo.js` ganha os passos e geradores do Gregg, reaproveitando os construtores de questão de `sessao.js` (`perguntaSinal`, `perguntaParear`, `pergunta`). A tela `Modulo.jsx` passa a ler os passos pelo tipo do módulo e mostra o cartão do sinal na guia.

**Tech Stack:** Vite 8, React 19, Vitest 5 (node). Sem dependências novas.

**Spec:** [docs/metodologia/nova-trilha.md](../../metodologia/nova-trilha.md) (seções 3, 6 Unidade I, 8)

## Global Constraints

- Tudo em pt-BR. Textos de guia são nossos; nada copiado do Harter nem do Taquigrafia em Foco.
- Nenhuma dependência nova.
- A trilha antiga (`gregg.json`, `Sessao.jsx`, `sessao.js`) continua funcionando igual: em `sessao.js` só se acrescentam exports.
- Nenhum módulo do Gregg usa palavra com sinal ainda não ensinado (spec §8): conferido por teste.
- Meta: ≥ 80% na 1ª tentativa do passo Escrever (módulos do Gregg) ou Aplicar (sons).
- Papel fora da trilha.
- Push só quando o dono mandar; commits locais ao fim de cada tarefa; `cd app; npm test` verde (hoje 234).

## Decisões deste plano (o dono pode rever)

- **Palavras com regra ainda não ensinada:** em vez de travar no motor o plural -ão, os ditongos e o ent/end, a palavra é **excluída** quando o motor usa um sinal que ainda não foi ensinado (ÃO, AI, ENT, TEN…). Isso cobre a pendência do roadmap sem mexer no motor. O -am e o -o final continuam travados pelo modo estrito (Fase 2).
- **Distratores:** nos primeiros módulos há poucos sinais ensinados; os distratores podem vir dos sinais da unidade ainda não vistos (reconhecer um desenho desconhecido como errado é fácil e não ensina errado).
- **S:** o motor escolhe o lado do S pela geometria; para filtrar palavras, "S (esquerdo)" e "S (vírgula)" contam como um sinal só (não afeta a Unidade I).
- **Figura da elipse (I.01):** só texto nesta fase; a figura fica no roadmap.
- **Textos das regras de ligação (I.05, I.16):** rascunho nosso; o dono revisa no navegador.

## Mapa de arquivos

| Arquivo | Papel |
|---|---|
| `app/src/sessao.js` (mod.) | exporta `perguntaSinal`, `perguntaParear` e `perguntaPalavra` |
| `app/src/palavras.js` (novo) | candidatas, sinais de uma palavra (cache), `palavrasCom` |
| `app/src/curso.js` (mod.) | `contexto(m)`, `SINAIS_DO_CURSO` |
| `app/src/modulo.js` (mod.) | `passosDe`, `passoMeta`, geradores do Gregg, desafio e reforço por tipo |
| `app/src/trilhas/curso.json` (mod.) | Unidade I |
| `app/src/telas/Modulo.jsx`, `App.jsx`, `telas/Curso.jsx` (mod.) | passos por tipo, cartão do sinal na guia, reforço de sinais |

---

### Task 1: Exports de `sessao.js` e `palavras.js`

**Files:**
- Modify: `app/src/sessao.js` (linhas 40–70: só acrescentar `export`)
- Create: `app/src/palavras.js`
- Test: `app/test/palavras.test.js`

**Interfaces:**
- Produces:
  - `perguntaSinal(sinal, modo: "nome"|"desenho", saber: string[], rng) → { tipo: "sinal", sinal, modo, opcoes }`
  - `perguntaParear(novos: string[], saber: string[], rng) → { tipo: "parear", sinais, nomes }`
  - `perguntaPalavra(item, tipo: "ler"|"montar"|"tela", pool: string[], aprendidos: string[], rng)` → para "ler" `{ tipo, item, opcoes }`; senão `{ tipo, item, pecas, comSom }`
  - `sinaisDe(palavra, cap) → string[]` (ids do motor em modo estrito; `[]` se o motor falhar)
  - `palavrasCom(ensinados: string[], cap: number, { foco = [], max = 40 } = {}) → string[]` (curtas primeiro)
  - `CANDIDATAS: string[]`

- [ ] **Step 1: teste que falha** (`app/test/palavras.test.js`)

```js
import { describe, it, expect } from "vitest";
import { CANDIDATAS, sinaisDe, palavrasCom } from "../src/palavras.js";

const I = ["A", "K", "M", "G", "N", "R", "L", "T", "D", "Ê", "É", "I"];

describe("palavras", () => {
  it("candidatas são palavras soltas, minúsculas e sem repetição", () => {
    expect(CANDIDATAS.length).toBeGreaterThan(1000);
    expect(new Set(CANDIDATAS).size).toBe(CANDIDATAS.length);
    CANDIDATAS.slice(0, 200).forEach(w => expect(w).toMatch(/^\p{Ll}+$/u));
  });
  it("sinaisDe usa o motor estrito", () => {
    expect(sinaisDe("cama", 1)).toEqual(["K", "A", "M", "A"]);
    expect(sinaisDe("dado", 1).at(-1)).toMatch(/^[OÓÔ]/); // -o só cai no cap. III
  });
  it("palavrasCom só devolve palavras com sinais ensinados", () => {
    const ws = palavrasCom(["A", "K", "M"], 1);
    expect(ws).toContain("cama");
    ws.forEach(w => sinaisDe(w, 1).forEach(s => expect(["A", "K", "M"]).toContain(s)));
  });
  it("foco: a palavra precisa ter ao menos um sinal do foco; curtas primeiro", () => {
    const ws = palavrasCom(I, 1, { foco: ["G"] });
    expect(ws.length).toBeGreaterThanOrEqual(3);
    ws.forEach(w => expect(sinaisDe(w, 1)).toContain("G"));
    expect(ws[0].length).toBeLessThanOrEqual(ws.at(-1).length);
  });
  it("ENT e ditongos ainda não ensinados excluem a palavra", () => {
    expect(palavrasCom(I, 1)).not.toContain("canta");
    expect(palavrasCom(I, 1)).not.toContain("pai");
  });
});
```

- [ ] **Step 2:** `cd app; npx vitest run test/palavras.test.js` → FAIL (módulo não existe).

- [ ] **Step 3: implementação**

Em `app/src/sessao.js`, pôr `export` em `perguntaSinal` (linha 52) e `perguntaParear` (linha 66), e acrescentar depois de `perguntaParear`:

```js
// para o curso novo: a mesma pergunta de palavra, sempre no Gregg
export const perguntaPalavra = (item, tipo, pool, aprendidos, rng) => pergunta({ id: "gregg" }, item, tipo, pool, aprendidos, rng);
```

`app/src/palavras.js`:

```js
import gregg from "./trilhas/gregg.json";
import banco from "./trilhas/gregg-banco.json";
import { sinaisGregg } from "./motor/gregg.js";

// palavras soltas das lições e do banco (sem espaço, número ou maiúscula), sem repetir
export const CANDIDATAS = [...new Set([
  ...gregg.licoes.flatMap(l => (l.palavras ?? []).map(p => (typeof p === "string" ? p : p.palavra))),
  ...Object.values(banco.licoes).flat(),
])].filter(w => typeof w === "string" && /^\p{Ll}+$/u.test(w));

// o lado do S é escolha da geometria: para filtrar, os dois contam como um sinal só
const S = id => (id.startsWith("S (") ? "S" : id);
const cache = new Map();
export function sinaisDe(palavra, cap) {
  const k = `${palavra}|${cap}`;
  if (!cache.has(k)) {
    let ids = [];
    try { ids = sinaisGregg(palavra, { ate: cap, estrito: true }).ids; } catch { ids = []; }
    cache.set(k, ids);
  }
  return cache.get(k);
}

// palavras que só usam sinais já ensinados (e, se houver foco, ao menos um sinal do foco); curtas primeiro
export function palavrasCom(ensinados, cap, { foco = [], max = 40 } = {}) {
  const ok = new Set(ensinados.map(S)), f = foco.map(S);
  return CANDIDATAS.filter(w => {
    const s = sinaisDe(w, cap).map(S);
    return s.length > 0 && s.every(x => ok.has(x)) && (!f.length || s.some(x => f.includes(x)));
  }).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, max);
}
```

Se o motor devolver para "dado" no cap. 1 algo que não termina em O/Ó/Ô, conferir `sinaisGregg` (o -o final só cai a partir do cap. III no modo estrito) antes de mexer no teste.

- [ ] **Step 4:** `npm test` → passa (234 + novos).
- [ ] **Step 5:** commit `git add app/src/palavras.js app/test/palavras.test.js app/src/sessao.js; git commit -m "curso: palavras só com sinais ensinados; exports das perguntas de sinal"`

---

### Task 2: Contexto do módulo e passos do Gregg em `modulo.js`

**Files:**
- Modify: `app/src/curso.js`, `app/src/modulo.js`
- Test: `app/test/modulo.test.js` (acrescentar), `app/test/curso.test.js` (acrescentar)

**Interfaces:**
- Consumes: Task 1; `qOuvir` etc. (já usados); `SONS`.
- Produces:
  - `curso.js`: `contexto(m) → { ensinados: string[], daUnidade: string[], cap: number, foco: string[] }`; `SINAIS_DO_CURSO: Set<string>`
  - `modulo.js`: `PASSOS_DE`, `passosDe(m) → string[]`, `passoMeta(m) → string`; `montarPasso(m, passo, opts)` passa a servir os quatro tipos; `montarDesafioUnidade` usa `passoMeta(m)`; `montarReforco([a, b], rng)` aceita par de sons **ou** de sinais.
  - Mantém `PASSOS`, `PASSO_META`, `META`, `taxa` (compatíveis com os módulos de som).
- Formato de módulo do Gregg no JSON: `{ id, tipo: "sinal"|"par"|"regra", titulo, guia: { textos }, sinais?: string[], par?: string[], perguntas?: Pergunta[] }`. `sinais` = sinais **novos** do módulo; `par` = sinais contrastados (já vistos). Unidade do Gregg tem `cap`.

- [ ] **Step 1: testes que falham**

Em `app/test/curso.test.js`, acrescentar:

```js
import { contexto, SINAIS_DO_CURSO } from "../src/curso.js";

describe("contexto do módulo", () => {
  it("acumula os sinais ensinados até o módulo, inclusive", () => {
    const u = curso.unidades.find(x => x.id === "I");
    if (!u) return; // a Unidade I entra na Task 3
    const c = contexto(u.modulos.find(m => m.id === "I.04"));
    expect(c.ensinados).toEqual(expect.arrayContaining(["A", "K", "M"]));
    expect(c.ensinados).not.toContain("G");
    expect(c.cap).toBe(1);
    expect(c.foco).toEqual(["M"]);
  });
  it("SINAIS_DO_CURSO junta os sinais de todos os módulos", () => {
    curso.unidades.flatMap(u => u.modulos).forEach(m => (m.sinais ?? []).forEach(s => expect(SINAIS_DO_CURSO.has(s)).toBe(true)));
  });
});
```

Em `app/test/modulo.test.js`, acrescentar (a constante `fakeU` testa sem depender da Task 3):

```js
import { passosDe, passoMeta, montarPasso as mp } from "../src/modulo.js";
import { sinaisDe } from "../src/palavras.js";

describe("passos por tipo", () => {
  it("som, sinal, par e regra", () => {
    expect(passosDe({ tipo: "som" })).toEqual(["guia", "ver", "distinguir", "aplicar", "ritmo"]);
    expect(passosDe({ tipo: "sinal" })).toEqual(["guia", "ver", "distinguir", "montar", "escrever", "ritmo"]);
    expect(passosDe({ tipo: "par" })).toEqual(["guia", "distinguir", "montar", "escrever", "ritmo"]);
    expect(passosDe({ tipo: "regra" })).toEqual(["guia", "ver", "distinguir", "escrever", "ritmo"]);
    expect(passoMeta({ tipo: "som" })).toBe("aplicar");
    expect(passoMeta({ tipo: "par" })).toBe("escrever");
  });
});

const GREGG = ["sinal", "par", "regra"];
const TIPOS_G = ["sinal", "parear", "ler", "contornar", "montar", "tela", "digitar", "escolha", "som"];
describe("módulos do Gregg", () => {
  const ms = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos.map(m => [m.id, m, u]));
  it.each(ms.length ? ms : [["(nenhum ainda)", null, null]])("%s: passos com 3+ questões e só sinais ensinados", (_, m) => {
    if (!m) return;
    const { ensinados, cap } = contexto(m);
    for (const passo of passosDe(m).slice(1)) {
      const qs = mp(m, passo, { rng: rng(), limiteMs: 9000 });
      expect(qs.length, `${m.id} ${passo}`).toBeGreaterThanOrEqual(3);
      qs.forEach(q => expect(TIPOS_G, `${m.id} ${passo} ${q.tipo}`).toContain(q.tipo));
      qs.filter(q => q.item).forEach(q => sinaisDe(q.item.palavra, cap).forEach(s =>
        expect(ensinados.map(x => (x.startsWith("S (") ? "S" : x)), `${m.id}: ${q.item.palavra}`).toContain(s.startsWith("S (") ? "S" : s)));
      qs.filter(q => q.tipo === "montar").forEach(q => expect(q.pecas, `${m.id} montar sem peças`).toBeTruthy());
      if (passo === "ver") qs.filter(q => q.tipo === "sinal").forEach(q => expect(q.opcoes).toHaveLength(2));
    }
  });
});

describe("reforço de sinais", () => {
  it("par de sinais vira reconhecer só entre os dois", () => {
    const qs = montarReforco(["K", "G"], rng());
    expect(qs.length).toBe(8);
    qs.forEach(q => { expect(q.tipo).toBe("sinal"); expect([...q.opcoes].sort()).toEqual(["G", "K"]); });
  });
});
```

(importar `contexto` de `../src/curso.js` no topo do arquivo, junto do `curso` que já é importado.)

- [ ] **Step 2:** `npx vitest run test/modulo.test.js test/curso.test.js` → FAIL (`passosDe`, `contexto` não existem).

- [ ] **Step 3: implementação**

`app/src/curso.js`, no fim:

```js
// o que um módulo do Gregg pode usar: sinais ensinados até ele (inclusive), sinais da unidade (distratores) e o capítulo
export function contexto(m) {
  const a = acharModulo(m.id);
  const antes = curso.unidades.slice(0, a.iu + 1).flatMap(u => u.modulos);
  const ate = antes.slice(0, antes.findIndex(x => x.id === m.id) + 1);
  return {
    ensinados: [...new Set(ate.flatMap(x => x.sinais ?? []))],
    daUnidade: [...new Set(a.unidade.modulos.flatMap(x => [...(x.sinais ?? []), ...(x.par ?? [])]))],
    cap: a.unidade.cap ?? 99,
    foco: m.par ?? m.sinais ?? [],
  };
}
export const SINAIS_DO_CURSO = new Set(curso.unidades.flatMap(u => u.modulos.flatMap(m => [...(m.sinais ?? []), ...(m.par ?? [])])));
```

`app/src/modulo.js` — imports novos no topo:

```js
import { perguntaSinal, perguntaParear, perguntaPalavra } from "./sessao.js";
import { palavrasCom } from "./palavras.js";
import { contexto } from "./curso.js";
```

Passos por tipo (logo abaixo de `PASSOS`/`PASSO_META`, que ficam):

```js
export const PASSOS_DE = {
  som: PASSOS,
  sinal: ["guia", "ver", "distinguir", "montar", "escrever", "ritmo"],
  par: ["guia", "distinguir", "montar", "escrever", "ritmo"],
  regra: ["guia", "ver", "distinguir", "escrever", "ritmo"],
};
export const passosDe = m => PASSOS_DE[m.tipo] ?? PASSOS;
export const passoMeta = m => (m.tipo === "som" || !PASSOS_DE[m.tipo] ? PASSO_META : "escrever");
```

`TAMANHO` ganha `montar: 6, escrever: 6`.

Geradores do Gregg (nova função, antes de `colher`):

```js
// Gregg: sinal sozinho → palavra curta. Palavras só com sinais já ensinados (palavras.js)
function geradoresGregg(m, passo, rng) {
  const { ensinados, daUnidade, cap, foco } = contexto(m);
  const saber = [...new Set([...ensinados, ...daUnidade])];
  const ws = palavrasCom(ensinados, cap, { foco }), pool = palavrasCom(ensinados, cap);
  const item = () => ws.length ? { palavra: ws[Math.floor(rng() * ws.length)], cap, estrito: true } : null;
  const comItem = fazer => () => { const it = item(); return it && fazer(it); };
  const ps = (m.perguntas ?? []).map(p => () => escolha(p, rng));
  const modo = () => (rng() < 0.5 ? "nome" : "desenho");
  const ver = s => () => { const q = perguntaSinal(s, modo(), saber, rng); return { ...q, opcoes: embaralhar([s, q.opcoes.find(o => o !== s)], rng) }; };
  const reconhecer = s => () => perguntaSinal(s, modo(), saber, rng);
  const ler = comItem(it => (pool.length >= 2 ? perguntaPalavra(it, "ler", pool, ensinados, rng) : null));
  const montar = comItem(it => { const q = perguntaPalavra(it, "montar", pool, ensinados, rng); return q.pecas ? q : null; });
  const tela = comItem(it => { const q = perguntaPalavra(it, "tela", pool, ensinados, rng); return q.pecas ? q : null; });
  const digitar = comItem(it => ({ tipo: "digitar", item: it }));
  const contornar = s => () => ({ tipo: "contornar", sinal: s });
  const parear = () => (foco.length && saber.length >= 4 ? perguntaParear(foco, saber, rng) : null);
  if (passo === "ver") return [...foco.map(ver), ...ps.slice(0, 2)];
  if (passo === "distinguir") return [...foco.map(reconhecer), parear, ler, ...ps];
  if (passo === "montar") return [...foco.map(contornar), montar];
  if (passo === "escrever") return [tela, digitar, tela, ...(ws.length ? [] : [...foco.map(contornar), ...ps])];
  if (passo === "ritmo") return [...foco.map(reconhecer), ler, montar, ...ps];
  return [];
}
```

Em `geradores(m, passo, rng)`, primeira linha: `if (m.tipo !== "som") return geradoresGregg(m, passo, rng);`

Em `montarPasso`, o reforço passa a aceitar sinais (só nos módulos do Gregg; nos de som continua como está):

```js
  const extra = reforco.slice(0, 2).map(id =>
    SONS[id] ? (passo === "ver" ? ouvir2(id, rng) : qOuvir(id, rng))
    : m.tipo !== "som" && contexto(m).ensinados.includes(id) ? perguntaSinal(id, "nome", contexto(m).ensinados, rng)
    : null).filter(Boolean).map(q => ({ ...q, reforco: true }));
```

(substitui a construção atual de `extra`; manter o `filter(id => SONS[id])` antigo só se os testes de som exigirem a mesma ordem — os testes atuais pedem `["p","b"]` a partir de `["p","b","t"]`, o que este código também dá.)

`montarDesafioUnidade`: trocar `"aplicar"` por `passoMeta(m)`.

`montarReforco`:

```js
export const montarReforco = ([a, b], rng = Math.random) =>
  embaralhar([a, a, a, a, b, b, b, b].map(id => SONS[id]
    ? ouvirEntre(id, id === a ? b : a, rng)
    : { tipo: "sinal", sinal: id, modo: rng() < 0.5 ? "nome" : "desenho", opcoes: embaralhar([a, b], rng) }), rng);
```

Ciclo de import: `modulo.js` importa `curso.js` e `sessao.js`; nenhum dos dois importa `modulo.js`. Conferir `sessao.js`: se importar algo que importe `modulo.js`, avisar no relatório.

Notas: `colher` (já existe) repete os geradores em ciclo e pula `null`, por isso um módulo com poucas palavras (I.02, só A) completa o passo com `contornar` e reconhecer. A Unidade I já abre sem a Fonética (`unidadeLiberada` pula unidade `opcional`).

- [ ] **Step 4:** `npm test` → passa. Os testes de "módulos do Gregg" só rodam de verdade depois da Task 3 (hoje não há unidade do Gregg).
- [ ] **Step 5:** commit `git commit -am "módulo: passos e questões do Gregg por tipo; reforço de sinais"`

---

### Task 3: Unidade I no `curso.json`

**Files:**
- Modify: `app/src/trilhas/curso.json` (acrescentar a unidade depois da `F`)
- Test: `app/test/curso.test.js` (acrescentar)

**Interfaces:**
- Consumes: formato da Task 2.

- [ ] **Step 1: teste que falha** (`app/test/curso.test.js`)

```js
import { tracarSinal } from "../src/motor/index.js";
describe("Unidade I", () => {
  const u = () => curso.unidades.find(x => x.id === "I");
  it("existe, com 21 módulos e cap. 1", () => {
    expect(u()).toBeTruthy();
    expect(u().cap).toBe(1);
    expect(u().modulos).toHaveLength(21);
  });
  it("todo sinal do curso existe no motor", () => {
    u().modulos.flatMap(m => [...(m.sinais ?? []), ...(m.par ?? [])]).forEach(s => expect(tracarSinal("gregg", s).montado, s).toBeTruthy());
  });
  it("par só usa sinais já ensinados antes dele", () => {
    u().modulos.filter(m => m.par).forEach(m => {
      const c = contexto(m);
      m.par.forEach(s => expect(c.ensinados, `${m.id}: ${s}`).toContain(s));
    });
  });
});
```

(`contexto` já importado na Task 2.)

- [ ] **Step 2:** `npx vitest run test/curso.test.js` → FAIL.

- [ ] **Step 3: o conteúdo.** Acrescentar a `unidades`, depois da unidade `F`:

```json
{
  "id": "I",
  "nome": "Consoantes e vogais-círculo",
  "cap": 1,
  "guia": "Os primeiros sinais: consoantes que correm para a direita ou sobem, e as vogais em forma de círculo. Cada módulo ensina uma coisa só.",
  "modulos": [
    { "id": "I.01", "tipo": "regra", "titulo": "Por quê: a elipse e o som",
      "guia": { "textos": [
        { "titulo": "De onde vêm os sinais", "texto": "Os sinais do Gregg são pedaços de uma elipse inclinada, com a mesma inclinação da letra cursiva. As consoantes são arcos e retas tirados dessa figura; as vogais são a figura fechada, em círculos." },
        { "titulo": "Escreve-se o som", "texto": "Como no bloco de sons, vale o que se ouve. “Queijo” começa com o sinal do K, porque o qu soa /k/. Duas palavras que soam igual são escritas igual." }
      ] },
      "perguntas": [
        { "pergunta": "Os sinais do Gregg vêm de…", "opcoes": ["uma elipse inclinada", "um quadrado"], "resposta": "uma elipse inclinada" },
        { "pergunta": "As vogais do Gregg têm forma de…", "opcoes": ["círculo", "traço reto"], "resposta": "círculo" },
        { "pergunta": "“Queijo” começa com o sinal de…", "opcoes": ["K", "Q"], "resposta": "K", "ouvir": "queijo", "explica": "O qu soa /k/." },
        { "pergunta": "Duas palavras que soam igual se escrevem…", "opcoes": ["igual", "diferente, pela letra"], "resposta": "igual" }
      ] },
    { "id": "I.02", "tipo": "sinal", "titulo": "A: o círculo grande", "sinais": ["A"],
      "guia": { "textos": [{ "titulo": "O A", "texto": "A vogal A é um círculo grande. Quase sempre fica entre consoantes; por enquanto, só reconheça o desenho." }] } },
    { "id": "I.03", "tipo": "sinal", "titulo": "K", "sinais": ["K"],
      "guia": { "textos": [{ "titulo": "O K", "texto": "O K é uma curva curta que vai da esquerda para a direita. Ele escreve o som /k/: c de “casa”, qu de “queijo”." }] } },
    { "id": "I.04", "tipo": "sinal", "titulo": "M", "sinais": ["M"],
      "guia": { "textos": [{ "titulo": "O M", "texto": "O M é uma reta longa para a direita. Com A e K você já escreve “cama” e “maca”." }] } },
    { "id": "I.05", "tipo": "regra", "titulo": "O círculo dentro da curva",
      "guia": { "textos": [{ "titulo": "Por dentro da curva", "texto": "Quando o círculo da vogal encosta numa curva, ele fica do lado de dentro dela. Olhe o A de “cama” junto do K." }] },
      "perguntas": [
        { "pergunta": "Junto de uma curva, o círculo fica…", "opcoes": ["do lado de dentro", "do lado de fora"], "resposta": "do lado de dentro" },
        { "pergunta": "O lado do círculo muda o som da vogal?", "opcoes": ["não", "sim"], "resposta": "não", "explica": "O lado só serve para ligar bem; o som vem do tamanho e da marca do círculo." },
        { "pergunta": "Em “maca”, o círculo do A entre o M e o K encosta em…", "opcoes": ["uma reta e uma curva", "duas retas"], "resposta": "uma reta e uma curva" }
      ] },
    { "id": "I.06", "tipo": "sinal", "titulo": "G: o K longo", "sinais": ["G"],
      "guia": { "textos": [
        { "titulo": "O G", "texto": "O G tem o mesmo jeito do K, só que longo. Escreve o som /g/: g de “gato”, gu de “guerra”." },
        { "titulo": "Por quê: pares pelo comprimento", "texto": "No Gregg, sons parecidos ganham sinais parecidos, e o comprimento separa um do outro. Aprendeu a forma de um, sabe a do outro." }
      ] } },
    { "id": "I.07", "tipo": "par", "titulo": "K × G", "par": ["K", "G"],
      "guia": { "textos": [{ "titulo": "Curto ou longo?", "texto": "K e G têm a mesma curva; o K é curto e o G é longo. Olhe o tamanho antes de responder." }] } },
    { "id": "I.08", "tipo": "sinal", "titulo": "N", "sinais": ["N"],
      "guia": { "textos": [{ "titulo": "O N", "texto": "O N é uma reta curta para a direita: o M curto." }] } },
    { "id": "I.09", "tipo": "par", "titulo": "M × N", "par": ["M", "N"],
      "guia": { "textos": [{ "titulo": "Curta ou longa?", "texto": "M e N são a mesma reta; o N é curto e o M é longo." }] } },
    { "id": "I.10", "tipo": "sinal", "titulo": "R", "sinais": ["R"],
      "guia": { "textos": [{ "titulo": "O R", "texto": "O R é uma curva curta para a direita, curvada para o lado contrário do K. Escreve o r fraco de “cara” e o de “mar”." }] } },
    { "id": "I.11", "tipo": "sinal", "titulo": "L: o R longo", "sinais": ["L"],
      "guia": { "textos": [{ "titulo": "O L", "texto": "O L tem o jeito do R, só que longo." }] } },
    { "id": "I.12", "tipo": "par", "titulo": "R × L", "par": ["R", "L"],
      "guia": { "textos": [{ "titulo": "Curta ou longa?", "texto": "R e L são a mesma curva; o R é curto e o L é longo." }] } },
    { "id": "I.13", "tipo": "sinal", "titulo": "T: o primeiro que sobe", "sinais": ["T"],
      "guia": { "textos": [{ "titulo": "O T", "texto": "O T é uma reta curta que sobe, inclinada para a direita. Até aqui os sinais corriam para a direita; o T e o D sobem." }] } },
    { "id": "I.14", "tipo": "sinal", "titulo": "D: o T longo", "sinais": ["D"],
      "guia": { "textos": [{ "titulo": "O D", "texto": "O D tem o jeito do T, só que longo." }] } },
    { "id": "I.15", "tipo": "par", "titulo": "T × D", "par": ["T", "D"],
      "guia": { "textos": [{ "titulo": "Curta ou longa?", "texto": "T e D sobem pela mesma reta; o T é curto e o D é longo." }] } },
    { "id": "I.16", "tipo": "regra", "titulo": "O círculo junto de reta",
      "guia": { "textos": [{ "titulo": "Junto de reta", "texto": "Junto de uma reta, o círculo da vogal gira no sentido do relógio. Entre duas curvas que se dobram para lados contrários, observe nos exemplos de que lado ele fica: o app desenha a forma certa." }] },
      "perguntas": [
        { "pergunta": "Junto de uma reta, o círculo gira…", "opcoes": ["no sentido do relógio", "contra o relógio"], "resposta": "no sentido do relógio" },
        { "pergunta": "Em “data”, o A fica junto de…", "opcoes": ["retas", "curvas"], "resposta": "retas", "explica": "D e T são retas que sobem." },
        { "pergunta": "Mudar o lado do círculo muda a vogal?", "opcoes": ["não", "sim"], "resposta": "não" }
      ] },
    { "id": "I.17", "tipo": "sinal", "titulo": "Ê: o círculo pequeno", "sinais": ["Ê"],
      "guia": { "textos": [{ "titulo": "O Ê", "texto": "O e fechado, de “mesa” e “ipê”, é um círculo pequeno." }] } },
    { "id": "I.18", "tipo": "sinal", "titulo": "É: círculo pequeno com ponto", "sinais": ["É"],
      "guia": { "textos": [{ "titulo": "O É", "texto": "O e aberto, de “pé” e “mel”, é o círculo pequeno com um ponto embaixo." }] } },
    { "id": "I.19", "tipo": "sinal", "titulo": "I: círculo pequeno com risquinho", "sinais": ["I"],
      "guia": { "textos": [{ "titulo": "O I", "texto": "O I é o círculo pequeno com um risquinho." }] } },
    { "id": "I.20", "tipo": "par", "titulo": "A × Ê × É × I", "par": ["A", "Ê", "É", "I"],
      "guia": { "textos": [{ "titulo": "Quatro círculos", "texto": "Grande é A; pequeno é Ê; pequeno com ponto é É; pequeno com risquinho é I. Olhe primeiro o tamanho, depois a marca." }] } },
    { "id": "I.21", "tipo": "regra", "titulo": "Vogal nasal: a vogal e o N",
      "guia": { "textos": [{ "titulo": "O som pelo nariz", "texto": "Por enquanto, a vogal nasal se escreve com o círculo da vogal e depois o N, como se ouve: vogal e um n fraco no fim." }] },
      "perguntas": [
        { "pergunta": "A vogal nasal se escreve com…", "opcoes": ["a vogal e o N", "só a vogal"], "resposta": "a vogal e o N" },
        { "pergunta": "O til de “lã” tem sinal próprio?", "opcoes": ["não: vira vogal e N", "sim"], "resposta": "não: vira vogal e N", "ouvir": "lã" },
        { "pergunta": "O que vale para escrever: a letra ou o som?", "opcoes": ["o som", "a letra"], "resposta": "o som" }
      ] }
  ]
}
```

- [ ] **Step 4: conferir com o motor.** Rodar `npx vitest run test/modulo.test.js test/curso.test.js`. Se algum módulo ficar com < 3 questões num passo, ou se o motor desenhar diferente do que a guia diz, **ajustar o conteúdo** (texto, perguntas), não o teste. Pontos a conferir com uma prova rápida (teste descartável, apagado depois):
  - I.21: o motor em `{ ate: 1, estrito: true }` escreve "lã" como `L A N`? Se escrever de outro jeito, reescrever a guia e as perguntas de I.21 para dizer o que o motor faz.
  - I.05 e I.16: o motor escreve "cama", "maca" e "data" com os sinais citados (K A M A; M A K A; D A T A)?
  - I.17/I.18: o motor dá Ê para "mesa"/"ipê" e É para "pé"/"mel"? (só para não contradizer a guia; essas palavras podem ter sinais ainda não ensinados e não aparecem nos exercícios.)
  Anotar no relatório cada ajuste.
- [ ] **Step 5:** `npm test` → passa.
- [ ] **Step 6:** commit `git commit -am "curso: Unidade I (21 módulos) com guias, sinais e pares"`

---

### Task 4: Telas — passos por tipo, cartão do sinal, reforço de sinais

**Files:**
- Modify: `app/src/telas/Modulo.jsx`, `app/src/App.jsx`, `app/src/telas/Curso.jsx`

**Interfaces:**
- Consumes: `passosDe`, `passoMeta`, `montarPasso` (Task 2); `SINAIS_DO_CURSO` (Task 2); `CartaoSinal` (`{ sistema, nome }`); `SONS`, `rotulo`.

- [ ] **Step 1: `Modulo.jsx`**
  - Trocar o uso de `PASSOS` por `const passos = passosDe(modulo)` e de `PASSO_META` por `const meta = passoMeta(modulo)` (no rótulo "passo X de N", no avanço, no `facil` e na checagem da meta).
  - `NOME` ganha `montar: "Montar", escrever: "Escrever"`.
  - Na `Guia`, depois dos textos: `{(modulo.sinais ?? modulo.par ?? []).map(s => <CartaoSinal key={s} sistema="gregg" nome={s} />)}` (import `CartaoSinal from "../CartaoSinal.jsx"`). O `CartaoSom` continua só quando `modulo.tipo === "som"` e há `sons`.
- [ ] **Step 2: `App.jsx`**
  - Guarda da rota de reforço: `const valido = x => Object.hasOwn(SONS, x) || SINAIS_DO_CURSO.has(x);` e `valido(id) && valido(nv)`.
  - Título do reforço: `const nomeDe = x => (Object.hasOwn(SONS, x) ? rotulo(x) : x);` → `Reforço: ${nomeDe(id)} × ${nomeDe(nv)}`.
- [ ] **Step 3: `Curso.jsx`** — o cartão "Reforço sugerido" usa o mesmo `nomeDe` (sinal do Gregg aparece pelo nome, sem `rotulo`).
- [ ] **Step 4:** `npm test` e `npm run build` → passam.
- [ ] **Step 5:** commit `git commit -am "telas: passos por tipo de módulo, cartão do sinal na guia, reforço de sinais"`

---

### Task 5: Verificação no navegador e documentação

- [ ] **Step 1:** `preview_start` (`app`), 375 px. Limpar antes os dados de teste do curso no navegador do painel (`localStorage` chave `taquigrafia:v1` → apagar só o campo `curso`; IndexedDB `taquigrafia-historico` → apagar), **só com o ok do dono**.
- [ ] **Step 2:** `#/curso`: a Unidade I aparece depois da Fonética, I.01 liberado. Fazer I.01 (regra, só perguntas), I.02 (A), I.03 (K), I.04 (M): guia com cartão do sinal, Ver com 2 opções, Distinguir, Montar (contornar e montar palavra), Escrever (desenhar na tela e digitar), Ritmo com tempo.
- [ ] **Step 3:** I.07 (K × G): errar K/G três vezes → "Reforço sugerido K × G" no mapa → o reforço abre só com K e G.
- [ ] **Step 4:** histórico mostra as respostas de sinal e de palavra (traço desenhado aparece em miniatura).
- [ ] **Step 5:** console sem erros; captura de tela.
- [ ] **Step 6:** docs: `docs/roadmap.md` (Fase 3a feita; pendências: figura da elipse, revisar textos de I.05/I.16/I.21, unidades II em diante), `docs/retomada.md`, `docs/metodologia/nova-trilha.md` (seção 7: Fase 3 começou com a Unidade I; regras de ent/ditongos/plural resolvidas pela exclusão de palavras).
- [ ] **Step 7:** commit `git commit -am "docs: fase 3a (Unidade I) da nova trilha"`. Sem push.

## Fica para depois

- Unidades II a XX, uma por vez (mesmo formato de JSON).
- Figura da elipse no I.01 e traço animado na guia.
- Exercício `Regra` ("com e sem a regra") para regras que mudam a forma entre capítulos (a partir da Unidade III).
- Retirar a trilha antiga quando o curso cobrir tudo.
