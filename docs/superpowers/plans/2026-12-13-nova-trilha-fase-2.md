# Nova trilha, Fase 2: motor de módulos, histórico e Fonética — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** pôr no ar o "Curso" novo com o Bloco Fonética (12 módulos de 1 conceito, guia antes, passos Ver → Distinguir → Aplicar → Ritmo), histórico completo de cada resposta em IndexedDB, reforço automático dos erros, desafio de unidade e teste de nivelamento, deixando a infraestrutura pronta para as unidades do Gregg (Fase 3).

**Architecture:** o curso é um JSON novo (`app/src/trilhas/curso.json`) lido por `app/src/curso.js` (busca, liberação e estado no `progresso.curso`). `app/src/modulo.js` monta as questões de cada passo reaproveitando os geradores de `fonetica/questoes.js`. Uma tela genérica `Rodada.jsx` toca qualquer lista de questões (passo, desafio, nivelamento, reforço, praticar), mede o tempo e devolve cada resposta; `historico.js` transforma a resposta em evento, grava no IndexedDB e calcula confusões e pontos fracos. A trilha antiga continua no ar até a Fase 3.

**Tech Stack:** Vite 8, React 19, Vitest 5 (ambiente node; nada de DOM nos testes). Sem dependências novas: IndexedDB nativo.

**Spec:** [docs/metodologia/nova-trilha.md](../../metodologia/nova-trilha.md)

## Global Constraints

- Tudo em pt-BR: textos da interface, nomes, comentários e commits.
- Nenhuma dependência nova no `package.json`.
- Nada copiado do Harter nem do Taquigrafia em Foco: textos de guia são nossos.
- Sem vidas e sem ligas. XP e sequência de dias continuam (`concluirLicao` de `progresso.js`).
- Papel fica fora da trilha: o curso novo não usa o exercício `Papel`.
- Conclusão do módulo: ≥ 80% de acertos na 1ª tentativa do passo de meta; abaixo disso, os itens errados repetem antes de liberar.
- Tempo só no passo Ritmo e no desafio; estourar o tempo = erro leve (conta como erro na meta, não repete).
- Histórico no navegador (IndexedDB), exportar/importar JSON, sem servidor.
- Push só quando o dono mandar. Commits locais ao fim de cada tarefa.
- Testes: `cd app; npm test` precisa passar ao fim de cada tarefa (hoje: 195 testes).

## Mapa de arquivos

| Arquivo | Papel |
|---|---|
| `app/src/motor/gregg.js` (mod.) | opção `estrito`: -am e -o final travados por capítulo |
| `app/src/motor/index.js` (mod.) | `tracar` passa `estrito` ao motor |
| `app/src/exercicios/index.js` (novo) | mapa tipo → componente, `tipoDe`, contexto `Cronometro` |
| `app/src/exercicios/Escolha.jsx` (novo) | questão de múltipla escolha escrita no JSON |
| `app/src/exercicios/*.jsx` (mod.) | `aoResponder(certo, { dada, falhas })` |
| `app/src/historico.js` (novo) | evento, confusões, fracos, reduzir traço, validação, IndexedDB |
| `app/src/trilhas/curso.json` (novo) | unidades e módulos (só Fonética nesta fase) |
| `app/src/curso.js` (novo) | busca de módulo, estado, liberação, limite de tempo |
| `app/src/modulo.js` (novo) | questões de cada passo, desafio, nivelamento, reforço, praticar |
| `app/src/telas/Rodada.jsx` (novo) | toca uma lista de questões, mede tempo, repete erros, item fácil após 2 erros |
| `app/src/telas/Modulo.jsx` (novo) | guia → passos → meta → conclusão |
| `app/src/telas/Curso.jsx` (novo) | mapa do curso, reforço sugerido, praticar erros |
| `app/src/telas/Historico.jsx` (novo) | lista das respostas, filtros, exportar/importar |
| `app/src/App.jsx`, `telas/Inicio.jsx`, `telas/Fim.jsx`, `telas/Perfil.jsx`, `telas/Treino.jsx`, `telas/Sessao.jsx`, `progresso.js` (mod.) | rotas, entradas e ajustes pequenos |

---

### Task 0: Guardar o trabalho pendente

Hoje há trabalho não commitado da rodada anterior (`adiantadas()`, `Nota.jsx`, docs da metodologia e a spec). **Perguntar ao dono** antes de commitar; se ele aprovar:

- [ ] **Step 1:** `cd app; npm test` → esperado: 195 testes passam.
- [ ] **Step 2:** commit

```bash
git add app/src app/test app/tools docs
git commit -m "app e docs: formas curtas aceitas com nota, regras antecipadas, pesquisa e spec da nova trilha"
```

---

### Task 1: Motor estrito (-am e -o final travados por capítulo)

Hoje o -am átono vira N e o -o final cai desde a lição 1. No modo `estrito` (só o curso novo usa) essas regras só valem a partir do capítulo delas (§59 cap. V; §30 cap. III). A trilha antiga não muda: o banco de palavras dela foi gerado sem trava.

**Files:**
- Modify: `app/src/motor/gregg.js:182` (assinatura), `:196-204` (-am), `:335` (-o final), `:517-518` (`motorGregg` repassa a opção)
- Modify: `app/src/motor/index.js:14-16`
- Test: `app/test/estrito.test.js` (novo)

**Interfaces:**
- Produces: item com `estrito: true` em `tracar(sistema, item)`; `sinaisGregg(palavra, { ate, estrito })`.

- [ ] **Step 1: teste que falha**

```js
// app/test/estrito.test.js
import { describe, it, expect } from "vitest";
import { tracar } from "../src/motor/index.js";

const r = (palavra, cap, estrito) => tracar("gregg", { palavra, cap, estrito }).rotulos.join(" ");

describe("motor estrito", () => {
  it("-am átono só vira N a partir do cap. V", () => {
    expect(r("falam", 1, true)).not.toBe(r("falam", 5, true));
    expect(r("falam", 1, true).endsWith("A N")).toBe(true);
  });
  it("-o final só cai a partir do cap. III", () => {
    expect(r("dado", 1, true).split(" ").at(-1)).toMatch(/^[OÓÔ]/);
    expect(r("dado", 3, true).split(" ").at(-1)).toBe("D");
  });
  it("sem estrito nada muda (trilha antiga)", () => {
    expect(r("falam", 1, false)).toBe(r("falam", 5, false));
    expect(r("dado", 1, false)).toBe(r("dado", 3, false));
  });
});
```

- [ ] **Step 2:** `cd app; npx vitest run test/estrito.test.js` → esperado: FAIL nos dois primeiros.

- [ ] **Step 3: implementação**

Em `gregg.js`, linha 182:

```js
export function sinaisGregg(palavra, { ate = 99, estrito = false } = {}) {
```

Trocar **só a linha 198** (`const atono = …`) por estas quatro (as linhas 200–204, do `cao` e do `else if (atono)`, ficam como estão; como o corte vem antes do `cao`, "falam" no cap. I sai F A L A N):

```js
  const atono0 = f.at(-1) === "o" && f.at(-2) === "ã" && (/am$/.test(w) || /[áéíóúâêô]/.test(w));
  // modo estrito: antes do cap. V o -am se escreve completo (A + N), sem o glide
  const atono = atono0 && (!estrito || ate >= 5);
  if (atono0 && !atono) f = f.slice(0, -1);
```


Linha 335, acrescentar a trava:

```js
      if ((!estrito || ate >= 3) && fim && !acento && base === "o" && f[i - 1] && !ehVogal(f[i - 1]) && !par) continue; // §30: -o final cai
```

Em `motorGregg` (linha 517), achar a chamada a `sinaisGregg(p, …)` e passar `{ ate, estrito: opcoes?.estrito }`.

Em `motor/index.js`, linhas 14 e 16:

```js
  const chave = JSON.stringify([sistema, item.palavra, item.cap, item.sinais, item.abrev, item.base, item.estrito]);
  …
  : motorGregg(item.palavra, { ate: item.cap, estrito: item.estrito });
```

- [ ] **Step 4:** `cd app; npm test` → esperado: todos passam (o snapshot da trilha antiga não muda, porque ela não usa `estrito`).
- [ ] **Step 5:** commit `git commit -am "motor: modo estrito trava o -am e o -o final pelo capítulo"`

---

### Task 2: Exercícios devolvem a resposta dada; registro único de exercícios; questão Escolha

**Files:**
- Create: `app/src/exercicios/index.js`, `app/src/exercicios/tipo.js`, `app/src/exercicios/cronometro.js`, `app/src/exercicios/Escolha.jsx`
- Modify: `Ler.jsx`, `Digitar.jsx`, `Reconhecer.jsx`, `Completar.jsx`, `Regra.jsx`, `Som.jsx`, `Montar.jsx`, `Parear.jsx`, `Tela.jsx`, `Contornar.jsx`, `Retorno.jsx`, `telas/Sessao.jsx`
- Test: `app/test/exercicios.test.js` (novo)

**Interfaces:**
- Produces: `aoResponder(certo: boolean, extra: { dada?: any, falhas?: string[] })`; `EXERCICIOS` (tipo → componente); `tipoDe(q, movimento) → string`; `Cronometro` (React context, valor = função chamada uma vez quando a resposta é verificada).
- Escolha: questão `{ tipo: "escolha", pergunta, opcoes: string[], resposta, ouvir?, explica?, conceitos? }`.

- [ ] **Step 1: teste que falha**

```js
// app/test/exercicios.test.js
import { describe, it, expect } from "vitest";
import { tipoDe } from "../src/exercicios/tipo.js";

describe("tipoDe", () => {
  it("escolha e som passam direto", () => {
    expect(tipoDe({ tipo: "escolha" }, false)).toBe("escolha");
    expect(tipoDe({ tipo: "som" }, true)).toBe("som");
  });
  it("em movimento, tela com peças vira montar e contornar vira sinal", () => {
    expect(tipoDe({ tipo: "tela", pecas: [] }, true)).toBe("montar");
    expect(tipoDe({ tipo: "contornar" }, true)).toBe("sinal");
  });
  it("montar sem peças vira papel (trilha antiga)", () => {
    expect(tipoDe({ tipo: "montar", pecas: null }, false)).toBe("papel");
  });
});
```

(`tipoDe` fica num arquivo sem JSX, `exercicios/tipo.js`, para o teste rodar em node.)

- [ ] **Step 2:** `npx vitest run test/exercicios.test.js` → FAIL (arquivo não existe).

- [ ] **Step 3: implementação**

`app/src/exercicios/tipo.js` (é a linha 112 de `Sessao.jsx`, com `escolha`):

```js
// qual componente mostra a questão. Em movimento não dá para desenhar: tela/papel viram montar, contornar vira "qual sinal é este?"
const DIRETOS = ["sinal", "regra", "parear", "completar", "digitar", "som", "escolha"];
export const tipoDe = (q, movimento) =>
  q.tipo === "contornar" ? (movimento ? "sinal" : "contornar")
  : DIRETOS.includes(q.tipo) ? q.tipo
  : movimento && q.pecas ? "montar"
  : q.tipo === "montar" && !q.pecas ? "papel"
  : q.tipo;
```

`app/src/exercicios/index.js`:

```js
import Ler from "./Ler.jsx";
import Papel from "./Papel.jsx";
import Tela from "./Tela.jsx";
import Montar from "./Montar.jsx";
import Reconhecer from "./Reconhecer.jsx";
import Regra from "./Regra.jsx";
import Parear from "./Parear.jsx";
import Contornar from "./Contornar.jsx";
import Completar from "./Completar.jsx";
import Digitar from "./Digitar.jsx";
import Som from "./Som.jsx";
import Escolha from "./Escolha.jsx";
export { tipoDe } from "./tipo.js";
export { Cronometro } from "./cronometro.js";

export const EXERCICIOS = { ler: Ler, tela: Tela, papel: Papel, montar: Montar, sinal: Reconhecer, regra: Regra, parear: Parear, contornar: Contornar, completar: Completar, digitar: Digitar, som: Som, escolha: Escolha };
```

`app/src/exercicios/Escolha.jsx`:

```jsx
import { useEffect, useState } from "react";
import { dizer, fala } from "../dizer.js";
import Retorno from "./Retorno.jsx";
import Fon from "../Fon.jsx";

// múltipla escolha escrita à mão no curso.json (compreensão da guia, ditongo × hiato…)
export default function Escolha({ questao, aoResponder }) {
  const { pergunta, opcoes, resposta, ouvir, explica } = questao;
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  useEffect(() => { if (ouvir) dizer(ouvir); }, [ouvir]);
  const certo = escolha === resposta;
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === resposta ? "certa" : o === escolha ? "errada" : "";
  return (
    <section className="exercicio">
      <h2><Fon>{pergunta}</Fon></h2>
      {ouvir && fala && <button onClick={() => dizer(ouvir)}>🔊 Ouvir “{ouvir}”</button>}
      <div className="opcoes">
        {opcoes.map(o => <button key={o} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)}><Fon>{o}</Fon></button>)}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={resposta} motivo={explica} aoContinuar={() => aoResponder(certo, { dada: escolha })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}
```

`app/src/exercicios/cronometro.js` (arquivo à parte para não criar ciclo de import entre `index.js` e os exercícios):

```js
import { createContext } from "react";
// a Rodada mede o tempo até a resposta ser verificada (não até "Continuar"): quem mostra o resultado chama esta função
export const Cronometro = createContext(null);
```

`Retorno.jsx`: avisar o cronômetro ao aparecer.

```jsx
import { useContext, useEffect } from "react";
import Fon from "../Fon.jsx";
import { Cronometro } from "./cronometro.js";

export default function Retorno({ certo, resposta, motivo, nota, aoContinuar }) {
  const marcar = useContext(Cronometro);
  useEffect(() => { marcar?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  …(resto igual)
```

Cada exercício passa a resposta dada no 2º argumento (só a linha do `aoResponder` muda):

| Arquivo | Nova chamada |
|---|---|
| `Ler.jsx:25` | `aoResponder(certo, { dada: escolha })` |
| `Digitar.jsx:23` | `aoResponder(certo, { dada: texto.trim() })` |
| `Reconhecer.jsx:33` | `aoResponder(certo, { dada: escolha })` |
| `Completar.jsx:37` | `aoResponder(escolha === certo0, { dada: escolha })` |
| `Regra.jsx:27` | `aoResponder(certo, { dada: escolha === 0 ? "com a regra" : "sem a regra" })` |
| `Som.jsx:120` | `aoResponder(certo, { dada: multi ? [...marcadas].sort() : marcadas[0] })` |
| `Montar.jsx:51` | `aoResponder(certo, { dada: nomes })` |
| `Parear.jsx:47` | `aoResponder(erros === 0, { falhas, dada: falhas })` |
| `Tela.jsx:52,54,55` | `aoResponder(x, { dada: reduzirTracos(tracos) })` (import de `../historico.js`, Task 3) |
| `Contornar.jsx:38,40,41` | `aoResponder(x, { dada: reduzirTracos(tracos) })` |

Em `Tela.jsx` e `Contornar.jsx` (import `{ useContext, useEffect }` e `{ Cronometro } from "./cronometro.js"`), avisar o cronômetro quando o resultado aparece:

```jsx
const marcar = useContext(Cronometro);
useEffect(() => { if (resultado) marcar?.(); }, [resultado]); // eslint-disable-line react-hooks/exhaustive-deps
```

Para a Task 2 compilar antes da Task 3, criar já `app/src/historico.js` só com `reduzirTracos` (código na Task 3, Step 3) e completar o arquivo na Task 3.

`telas/Sessao.jsx`: trocar os imports dos exercícios por `import { EXERCICIOS, tipoDe } from "../exercicios/index.js";`, a linha 112–113 por

```js
  const tipo = tipoDe(q, movimento);
  const Exercicio = EXERCICIOS[tipo];
```

e a assinatura de `responder` por `function responder(acertou, { falhas } = {})`.

- [ ] **Step 4:** `npm test` → tudo passa. `npm run build` → sem erro.
- [ ] **Step 5:** commit `git commit -am "exercícios: devolvem a resposta dada; registro único; questão de escolha"` (com `git add` dos arquivos novos).

---

### Task 3: Histórico (eventos, confusões, pontos fracos, IndexedDB)

**Files:**
- Create/complete: `app/src/historico.js`
- Test: `app/test/historico.test.js`

**Interfaces:**
- Produces:
  - `reduzirTracos(tracos: number[][][], n = 50) → number[][][]`
  - `resumo(q) → { tipo, modo, pergunta, opcoes, gabarito, conceitos }`
  - `eventoDe(q, r, ctx) → Evento`, com `r = { certo, dada, tempoMs, estourou, tentativa }` e `ctx = { sessao, unidade, modulo, passo, viuGuia }`
  - `Evento = { ts, sessao, unidade, modulo, passo, tipo, modo, pergunta, opcoes, gabarito, dada, certo, tempoMs, limiteMs, estourou, tentativa, viuGuia, conceitos }`
  - `confusoes(eventos) → [{ par: [a, b], vezes }]` (só pares ativos, mais vezes primeiro)
  - `fracos(eventos, min = 2) → string[]` (conceitos com ≥ `min` erros nas 5 últimas 1ªs tentativas)
  - `historicoValido(lista) → boolean`
  - IndexedDB: `gravar(evento)`, `listar() → Promise<Evento[]>`, `substituir(lista)`

- [ ] **Step 1: teste que falha**

```js
// app/test/historico.test.js
import { describe, it, expect } from "vitest";
import { reduzirTracos, resumo, eventoDe, confusoes, fracos, historicoValido } from "../src/historico.js";

const ev = (gabarito, dada, certo, extra = {}) => ({ ts: 1, tentativa: 1, gabarito, dada, certo, conceitos: [gabarito], ...extra });

describe("histórico", () => {
  it("reduzirTracos guarda no máximo ~n pontos inteiros, com o último de cada traço", () => {
    const linha = Array.from({ length: 100 }, (_, i) => [i + 0.4, i * 2 + 0.6]);
    const r = reduzirTracos([linha, linha, linha], 50);
    expect(r.flat().length).toBeLessThanOrEqual(56);
    expect(r[0].at(-1)).toEqual([100, 199]);
    expect(Number.isInteger(r[1][3][0])).toBe(true);
  });

  it("resumo de uma questão de som e de uma de palavra", () => {
    expect(resumo({ tipo: "som", modo: "som", sons: ["p"], resposta: "p", ex: "pato", opcoes: ["p", "b"] }))
      .toEqual({ tipo: "som", modo: "som", pergunta: "pato", opcoes: ["p", "b"], gabarito: "p", conceitos: ["p"] });
    expect(resumo({ tipo: "tela", item: { palavra: "cama" } }).gabarito).toBe("cama");
  });

  it("eventoDe junta questão, resposta e contexto", () => {
    const e = eventoDe({ tipo: "som", modo: "som", sons: ["p"], resposta: "p", ex: "pato", opcoes: ["p", "b"], limiteMs: 9000 },
      { certo: false, dada: "b", tempoMs: 1200, estourou: false, tentativa: 1 },
      { sessao: "s1", unidade: "F", modulo: "F.05", passo: "ver", viuGuia: true });
    expect(e).toMatchObject({ modulo: "F.05", passo: "ver", gabarito: "p", dada: "b", certo: false, limiteMs: 9000, conceitos: ["p"] });
    expect(Number.isFinite(e.ts)).toBe(true);
  });

  it("confusoes: par ativo com 3+ trocas nas 10 últimas", () => {
    const l = [ev("p", "b", false), ev("b", "p", false), ev("p", "b", false), ev("t", "d", false)];
    expect(confusoes(l)).toEqual([{ par: ["b", "p"], vezes: 3 }]);
  });

  it("confusoes: acertos depois apagam o par", () => {
    const l = [ev("p", "b", false), ev("b", "p", false), ev("p", "b", false), ...Array.from({ length: 10 }, () => ev("p", "p", true))];
    expect(confusoes(l)).toEqual([]);
  });

  it("fracos: 2 erros nas 5 últimas 1ªs tentativas; repetições não contam", () => {
    const l = [ev("p", "b", false), ev("p", "b", false), ev("t", "d", false), ev("t", "t", false, { tentativa: 2 }), ev("t", "t", true)];
    expect(fracos(l)).toEqual(["p"]);
  });

  it("historicoValido recusa lixo", () => {
    expect(historicoValido([ev("p", "p", true)])).toBe(true);
    expect(historicoValido([{ ts: "x" }])).toBe(false);
    expect(historicoValido({})).toBe(false);
  });
});
```

- [ ] **Step 2:** `npx vitest run test/historico.test.js` → FAIL.

- [ ] **Step 3: implementação** (`app/src/historico.js`)

```js
// Histórico completo: um evento por resposta. Funções puras + IndexedDB (só no navegador; os testes não tocam nele).

// traço do dedo reduzido a ~n pontos inteiros (o suficiente para redesenhar no histórico)
export function reduzirTracos(tracos, n = 50) {
  const total = tracos.reduce((s, t) => s + t.length, 0), passo = Math.max(1, Math.ceil(total / n));
  return tracos.map(t => t.filter((_, i) => i % passo === 0 || i === t.length - 1).map(([x, y]) => [Math.round(x), Math.round(y)]));
}

// o que a questão perguntou, ofereceu e esperava
export function resumo(q) {
  return {
    tipo: q.tipo,
    modo: q.modo ?? null,
    pergunta: q.pergunta ?? q.item?.palavra ?? q.palavra ?? q.ex ?? q.alvo ?? q.sinal ?? q.sinais?.join(" ") ?? "",
    opcoes: q.opcoes ?? null,
    gabarito: q.resposta ?? q.item?.palavra ?? q.sinal ?? q.sinais?.join(" ") ?? null,
    conceitos: q.conceitos ?? (q.tipo === "som" ? q.sons : q.sinal ? [q.sinal] : q.sinais ?? []),
  };
}

export const eventoDe = (q, r, ctx) => ({
  ts: Date.now(), ...ctx, ...resumo(q),
  dada: r.dada ?? null, certo: !!r.certo, tempoMs: r.tempoMs ?? null, limiteMs: q.limiteMs ?? null,
  estourou: !!r.estourou, tentativa: r.tentativa ?? 1,
});

// pares que a pessoa troca (deu b quando era p). Ativo = 3+ trocas entre as 10 últimas 1ªs tentativas daquele par
export function confusoes(eventos) {
  const primeiras = eventos.filter(e => e.tentativa === 1);
  const pares = new Map();
  for (const e of primeiras) {
    if (!e.certo && typeof e.gabarito === "string" && typeof e.dada === "string" && e.dada !== e.gabarito && e.conceitos?.length === 1) {
      const par = [e.gabarito, e.dada].sort();
      pares.set(par.join("|"), par);
    }
  }
  return [...pares.values()]
    .map(par => ({ par, vezes: primeiras.filter(e => par.includes(e.gabarito)).slice(-10).filter(e => !e.certo && par.includes(e.dada)).length }))
    .filter(c => c.vezes >= 3)
    .sort((a, b) => b.vezes - a.vezes);
}

// conceitos (sons, sinais, regras) com `min` erros ou mais nas 5 últimas 1ªs tentativas
export function fracos(eventos, min = 2) {
  const por = new Map();
  for (const e of eventos) if (e.tentativa === 1) for (const c of e.conceitos ?? []) por.set(c, [...(por.get(c) ?? []), e.certo]);
  return [...por].filter(([, l]) => l.slice(-5).filter(x => !x).length >= min).map(([c]) => c);
}

// o arquivo importado vem de fora: confere a forma antes de aceitar
export const historicoValido = l => Array.isArray(l) && l.every(e => !!e && Number.isFinite(e.ts) && typeof e.certo === "boolean" && Number.isInteger(e.tentativa));

// IndexedDB: um banco, uma loja, chave automática
const BANCO = "taquigrafia-historico", LOJA = "eventos";
function abrir() {
  return new Promise((ok, falha) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LOJA, { autoIncrement: true });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falha(r.error);
  });
}
async function transacao(modo, fazer) {
  const db = await abrir();
  return new Promise((ok, falha) => {
    const t = db.transaction(LOJA, modo), pedido = fazer(t.objectStore(LOJA));
    t.oncomplete = () => ok(pedido?.result);
    t.onerror = () => falha(t.error);
  });
}
export const gravar = e => transacao("readwrite", s => s.add(e));
export const listar = () => transacao("readonly", s => s.getAll());
export const substituir = lista => transacao("readwrite", s => { s.clear(); lista.forEach(e => s.add(e)); });
```

- [ ] **Step 4:** `npm test` → passa.
- [ ] **Step 5:** commit `git add app/src/historico.js app/test/historico.test.js; git commit -m "histórico: eventos, confusões, pontos fracos e IndexedDB"`

---

### Task 4: Curso (JSON da Fonética, estado e liberação)

**Files:**
- Create: `app/src/trilhas/curso.json`, `app/src/curso.js`
- Modify: `app/src/progresso.js:28-42` (`valido` aceita `curso`)
- Test: `app/test/curso.test.js`

**Interfaces:**
- Produces:
  - JSON: `{ id, nome, unidades: [{ id, nome, guia, fonetica?, opcional?, modulos: [Modulo] }] }`, `Modulo = { id, tipo: "som", titulo, guia: { textos: [{ titulo, texto, palavra?, sons? }] }, sons: string[], armadilhas?: string[], exemplos?: string[], perguntas?: Pergunta[] }`, `Pergunta = { pergunta, opcoes, resposta, ouvir?, explica? }`
  - `curso`, `acharModulo(id) → { unidade, iu, modulo, j, indice } | null`, `estado(p, id)`, `estadoUnidade(p, id)`, `marcarModulo(p, id, dados)`, `marcarUnidade(p, id, dados)`, `moduloLiberado(unidade, p, j)`, `unidadeLiberada(p, iu)`, `unidadeFeita(unidade, p)`, `limiteMs(indice)`

- [ ] **Step 1: o JSON** (`app/src/trilhas/curso.json`)

```json
{
  "id": "curso",
  "nome": "Curso de Gregg",
  "unidades": [
    {
      "id": "F",
      "nome": "Sons: antes dos sinais",
      "fonetica": true,
      "opcional": true,
      "guia": "Opcional e recomendado. A taquigrafia escreve o som, não a letra. Se você já ouve bem os sons do português, faça o teste de nivelamento e pule o que já sabe.",
      "modulos": [
        { "id": "F.01", "tipo": "som", "titulo": "Letra não é som",
          "guia": { "textos": [
            { "titulo": "Letra não é som", "texto": "A taquigrafia escreve o que você ouve, não o que está escrito. Antes de escrever, diga a palavra em voz alta e escute os sons, um por um.", "palavra": "casa", "sons": "/k/ /a/ /z/ /a/" },
            { "titulo": "Um símbolo para cada som", "texto": "Para não confundir som com letra, cada som ganha um símbolo entre barras, de um alfabeto fonético usado no mundo todo. Quando vir /…/, leia o som, não a letra. O símbolo vale sempre o mesmo som, em qualquer palavra.", "palavra": "nada", "sons": "/n/ /a/ /d/ /a/" }
          ] },
          "sons": [],
          "exemplos": ["pássaro", "assado", "cidade", "nascer", "cabeça", "caça", "mesa", "cebola", "gesso"],
          "perguntas": [
            { "pergunta": "Quantos sons tem “hora”?", "opcoes": ["3", "4"], "resposta": "3", "ouvir": "hora", "explica": "O h não tem som: /ɔ/ /ɾ/ /a/." },
            { "pergunta": "Em “casa”, o s soa como…", "opcoes": ["/s/ de sapo", "/z/ de zebra"], "resposta": "/z/ de zebra", "ouvir": "casa", "explica": "Entre vogais, o s soa /z/." },
            { "pergunta": "O x de “táxi” é…", "opcoes": ["um som", "dois sons: /k/ e /s/"], "resposta": "dois sons: /k/ e /s/", "ouvir": "táxi", "explica": "Uma letra pode valer dois sons." }
          ] },
        { "id": "F.02", "tipo": "som", "titulo": "Vogais /a/, /i/, /u/",
          "guia": { "textos": [{ "titulo": "Três vogais que não mudam", "texto": "O a, o i e o u quase sempre soam igual, em qualquer palavra. São o ponto de partida para ouvir as outras vogais.", "palavra": "uva", "sons": "/u/ /v/ /a/" }] },
          "sons": ["a", "i", "u"], "exemplos": ["uva", "ilha", "pura", "vida"] },
        { "id": "F.03", "tipo": "som", "titulo": "E e O: abertos e fechados",
          "guia": { "textos": [{ "titulo": "Aberto ou fechado?", "texto": "Compare avô e avó: a única diferença é a boca mais aberta no fim. A escrita comum às vezes nem marca isso (festa tem e aberto, mesa tem e fechado). Escute antes de escrever.", "palavra": "avó", "sons": "/a/ /v/ /ɔ/" }] },
          "sons": ["ê", "é", "ô", "ó"], "exemplos": ["pé", "ipê", "avó", "avô", "café", "vovô"] },
        { "id": "F.04", "tipo": "som", "titulo": "Vogais nasais",
          "guia": { "textos": [{ "titulo": "O som que sai pelo nariz", "texto": "O til marca a vogal nasal: o ar sai também pelo nariz. Diga “lá” e “lã” e sinta a diferença.", "palavra": "lã", "sons": "/l/ /ã/" }] },
          "sons": ["ã", "õ"], "exemplos": ["manhã", "limões", "lã", "mãe"] },
        { "id": "F.05", "tipo": "som", "titulo": "Pares: /p/ /b/, /t/ /d/, /k/ /g/",
          "guia": { "textos": [{ "titulo": "Sons parecidos andam em par", "texto": "Diga /p/ e /b/ com a mão na garganta: a boca faz o mesmo movimento, mas no /b/ a garganta vibra. O mesmo vale para /t/ e /d/ e para /k/ e /g/. Esses pares são os que mais se confundem.", "palavra": "bala", "sons": "/b/ /a/ /l/ /a/" }] },
          "sons": ["p", "b", "t", "d", "k", "g"], "exemplos": ["pato", "bato", "tia", "dia", "quilo", "guerra"] },
        { "id": "F.06", "tipo": "som", "titulo": "Pares: /f/ /v/, /s/ /z/, /ʃ/ /ʒ/",
          "guia": { "textos": [{ "titulo": "Mais três pares", "texto": "Faca e vaca, selo e zelo, chá e já: a boca é a mesma, só a garganta muda. O /ʃ/ é o som de ch; o /ʒ/ é o de j.", "palavra": "chave", "sons": "/ʃ/ /a/ /v/ /i/" }] },
          "sons": ["f", "v", "s", "z", "x", "j"], "exemplos": ["faca", "vaca", "zebra", "chave", "gelo", "mesa"] },
        { "id": "F.07", "tipo": "som", "titulo": "/m/, /n/, /ɲ/",
          "guia": { "textos": [{ "titulo": "Sons pelo nariz", "texto": "M, N e NH soam com o ar pelo nariz. O NH são duas letras e um som só, o /ɲ/.", "palavra": "ninho", "sons": "/n/ /i/ /ɲ/ /u/" }] },
          "sons": ["m", "n", "nh"], "exemplos": ["ninho", "sonho", "manhã"] },
        { "id": "F.08", "tipo": "som", "titulo": "/l/, /ʎ/, /ɾ/, /ʁ/",
          "guia": { "textos": [{ "titulo": "L e R, fracos e fortes", "texto": "O r entre vogais é fraco, /ɾ/ (cara); no começo da palavra ou dobrado é forte, /ʁ/ (rato, carro). O LH é um som só, o /ʎ/ (filho).", "palavra": "carro", "sons": "/k/ /a/ /ʁ/ /u/" }] },
          "sons": ["l", "lh", "r", "rr"], "exemplos": ["filho", "carro", "rosa", "honra", "ilha"] },
        { "id": "F.09", "tipo": "som", "titulo": "Uma letra, vários sons",
          "guia": { "textos": [{ "titulo": "Uma letra, vários sons", "texto": "A mesma letra pode soar de jeitos diferentes, e sons iguais vêm de letras diferentes: o c de “cera” soa como o s de “sapo”. Vale o som, nunca a letra.", "palavra": "cera", "sons": "/s/ /e/ /ɾ/ /a/" }] },
          "sons": ["k", "s", "z", "ks"], "armadilhas": ["c", "g", "s", "x"],
          "exemplos": ["casa", "quilo", "queijo", "cera", "cidade", "caça", "cabeça", "nascer", "exame", "rosa", "assado"] },
        { "id": "F.10", "tipo": "som", "titulo": "Duas letras, um som",
          "guia": { "textos": [{ "titulo": "Duas letras, um som só", "texto": "Às vezes duas letras fazem um som só: o ch de “chá” é um único som, o /ʃ/. Também lh, nh, rr, ss, qu e gu. E o h sozinho não faz som nenhum.", "palavra": "chá", "sons": "/ʃ/ /a/" }] },
          "sons": ["x", "lh", "nh", "rr", "k", "g"], "armadilhas": ["h"],
          "exemplos": ["chave", "filho", "ninho", "carro", "queijo", "guerra", "hoje"] },
        { "id": "F.11", "tipo": "som", "titulo": "Ditongos e hiatos",
          "guia": { "textos": [{ "titulo": "Juntas ou separadas?", "texto": "Duas vogais podem caber numa sílaba só (pai, mau: ditongo) ou ficar em sílabas separadas (país, baú: hiato). No Gregg, ditongo e hiato às vezes têm sinais diferentes, então é preciso ouvir a diferença.", "palavra": "país", "sons": "/p/ /a/ /i/ /s/" }] },
          "sons": [],
          "perguntas": [
            { "pergunta": "“pai” tem quantas sílabas?", "opcoes": ["1", "2"], "resposta": "1", "ouvir": "pai", "explica": "a e i na mesma sílaba: ditongo." },
            { "pergunta": "“país” tem quantas sílabas?", "opcoes": ["1", "2"], "resposta": "2", "ouvir": "país", "explica": "pa-ís: cada vogal na sua sílaba (hiato)." },
            { "pergunta": "“mau”: ditongo ou hiato?", "opcoes": ["ditongo", "hiato"], "resposta": "ditongo", "ouvir": "mau" },
            { "pergunta": "“baú”: ditongo ou hiato?", "opcoes": ["ditongo", "hiato"], "resposta": "hiato", "ouvir": "baú" },
            { "pergunta": "“ouro”: ditongo ou hiato?", "opcoes": ["ditongo", "hiato"], "resposta": "ditongo", "ouvir": "ouro" },
            { "pergunta": "“saída”: ditongo ou hiato?", "opcoes": ["ditongo", "hiato"], "resposta": "hiato", "ouvir": "saída" }
          ] },
        { "id": "F.12", "tipo": "som", "titulo": "Ponte: o Gregg escreve o som",
          "guia": { "textos": [{ "titulo": "Agora, os sinais", "texto": "Daqui em diante, cada sinal do Gregg escreve um som. Antes de escrever, pergunte: que sons eu ouço? É esse o sinal, seja qual for a letra.", "palavra": "gelo", "sons": "/ʒ/ /e/ /l/ /u/" }] },
          "sons": [], "exemplos": ["queijo", "gelo", "hora", "exame"],
          "perguntas": [
            { "pergunta": "“gelo” começa com o sinal de…", "opcoes": ["G", "J"], "resposta": "J", "ouvir": "gelo", "explica": "Vale o som: g antes de e soa /ʒ/." },
            { "pergunta": "“queixa” começa com o sinal de…", "opcoes": ["Q", "K"], "resposta": "K", "ouvir": "queixa" },
            { "pergunta": "“hora” começa com…", "opcoes": ["o sinal do H", "a vogal"], "resposta": "a vogal", "ouvir": "hora", "explica": "O h não tem som, então não tem sinal." },
            { "pergunta": "Em “exame”, o x soa como…", "opcoes": ["/ʃ/", "/z/"], "resposta": "/z/", "ouvir": "exame" }
          ] }
      ]
    }
  ]
}
```

- [ ] **Step 2: teste que falha** (`app/test/curso.test.js`)

```js
import { describe, it, expect } from "vitest";
import { curso, acharModulo, marcarModulo, marcarUnidade, moduloLiberado, unidadeLiberada, unidadeFeita, limiteMs, estado } from "../src/curso.js";
import { SONS, ARMADILHAS } from "../src/fonetica/sons.js";
import { vazio, valido } from "../src/progresso.js";

describe("curso", () => {
  it("ids únicos, sons e armadilhas existem", () => {
    const ms = curso.unidades.flatMap(u => u.modulos);
    expect(new Set(ms.map(m => m.id)).size).toBe(ms.length);
    ms.forEach(m => (m.sons ?? []).forEach(s => expect(SONS[s], `${m.id}: ${s}`).toBeTruthy()));
    ms.forEach(m => (m.armadilhas ?? []).forEach(l => expect(ARMADILHAS.some(a => a.letra === l), `${m.id}: ${l}`).toBe(true)));
    ms.forEach(m => (m.perguntas ?? []).forEach(p => expect(p.opcoes).toContain(p.resposta)));
  });

  it("acharModulo e índice global", () => {
    expect(acharModulo("F.03")).toMatchObject({ iu: 0, j: 2, indice: 2 });
    expect(acharModulo("nada")).toBe(null);
  });

  it("liberação linear dentro da unidade; unidade opcional sempre livre", () => {
    const u = curso.unidades[0];
    let p = vazio();
    expect(moduloLiberado(u, p, 0)).toBe(true);
    expect(moduloLiberado(u, p, 1)).toBe(false);
    p = marcarModulo(p, "F.01", { concluido: true });
    expect(moduloLiberado(u, p, 1)).toBe(true);
    expect(unidadeLiberada(p, 0)).toBe(true);
    expect(unidadeFeita(u, p)).toBe(false);
  });

  it("estado entra no progresso e continua válido", () => {
    const p = marcarUnidade(marcarModulo(vazio(), "F.01", { guiaVista: true }), "F", { desafio: true });
    expect(estado(p, "F.01")).toEqual({ guiaVista: true });
    expect(valido(p)).toBe(true);
    expect(valido({ ...p, curso: "lixo" })).toBe(false);
  });

  it("limite de tempo cai ao longo do curso, até 5 s", () => {
    expect(limiteMs(0)).toBe(12000);
    expect(limiteMs(10)).toBeLessThan(limiteMs(0));
    expect(limiteMs(500)).toBe(5000);
  });
});
```

- [ ] **Step 3:** `npx vitest run test/curso.test.js` → FAIL.

- [ ] **Step 4: implementação** (`app/src/curso.js`)

```js
import curso from "./trilhas/curso.json";
export { curso };

const todos = curso.unidades.flatMap(u => u.modulos);

export function acharModulo(id) {
  for (const [iu, unidade] of curso.unidades.entries()) {
    const j = unidade.modulos.findIndex(m => m.id === id);
    if (j >= 0) return { unidade, iu, modulo: unidade.modulos[j], j, indice: todos.findIndex(m => m.id === id) };
  }
  return null;
}

// estado no progresso: curso.modulos[id] = { guiaVista, concluido, meta, nivelamento }; curso.unidades[id] = { desafio }
export const estado = (p, id) => p.curso?.modulos?.[id] ?? {};
export const estadoUnidade = (p, id) => p.curso?.unidades?.[id] ?? {};
const comCurso = (p, modulos, unidades) => ({ ...p, curso: { modulos: modulos ?? { ...p.curso?.modulos }, unidades: unidades ?? { ...p.curso?.unidades } } });
export const marcarModulo = (p, id, dados) => comCurso(p, { ...p.curso?.modulos, [id]: { ...estado(p, id), ...dados } });
export const marcarUnidade = (p, id, dados) => comCurso(p, undefined, { ...p.curso?.unidades, [id]: { ...estadoUnidade(p, id), ...dados } });

// dentro da unidade: um depois do outro (módulo já feito continua aberto)
export const moduloLiberado = (unidade, p, j) => j === 0 || !!estado(p, unidade.modulos[j - 1].id).concluido || !!estado(p, unidade.modulos[j].id).concluido;
// unidade opcional (Fonética) nunca trava nem é trava; as outras abrem com o desafio da anterior não opcional
export function unidadeLiberada(p, iu) {
  if (curso.unidades[iu].opcional) return true;
  const antes = curso.unidades.slice(0, iu).filter(u => !u.opcional);
  return !antes.length || !!estadoUnidade(p, antes.at(-1).id).desafio;
}
export const unidadeFeita = (unidade, p) => unidade.modulos.every(m => estado(p, m.id).concluido);

// tempo por item no Ritmo e no desafio: 12 s no começo, 0,25 s a menos por módulo, até 5 s
export const limiteMs = indice => Math.max(5000, 12000 - 250 * indice);
```

Em `progresso.js`, função `valido`, acrescentar antes do `;` final:

```js
    && (p.curso === undefined || (!!p.curso && typeof p.curso === "object" && !!p.curso.modulos && typeof p.curso.modulos === "object" && !!p.curso.unidades && typeof p.curso.unidades === "object"))
```

- [ ] **Step 5:** `npm test` → passa.
- [ ] **Step 6:** commit `git add app/src/curso.js app/src/trilhas/curso.json app/test/curso.test.js; git commit -am "curso: bloco Fonética em módulos, estado e liberação"`

---

### Task 5: Questões de cada passo, desafio, nivelamento, reforço e praticar

**Files:**
- Create: `app/src/modulo.js`
- Test: `app/test/modulo.test.js`

**Interfaces:**
- Consumes: `qOuvir, qLetras, qArmadilha, qSons, armadilhaDo` (`fonetica/questoes.js`), `SONS` (`fonetica/sons.js`), `embaralhar` (`util.js`), `curso` (Task 4).
- Produces: `PASSOS = ["guia", "ver", "distinguir", "aplicar", "ritmo"]`, `PASSO_META = "aplicar"`, `META = 0.8`, `montarPasso(modulo, passo, { rng, reforco, limiteMs }) → Questao[]`, `montarDesafioUnidade(unidade, { rng, limiteMs })`, `montarNivelamento(unidade, rng)` (cada questão leva `modulo`), `montarReforco([a, b], rng)`, `montarPraticar(conceitos, rng)`, `taxa(resultados) → number` (`resultados = [{ q, certo }]`).

- [ ] **Step 1: teste que falha** (`app/test/modulo.test.js`)

```js
import { describe, it, expect } from "vitest";
import { curso } from "../src/curso.js";
import { montarPasso, montarDesafioUnidade, montarNivelamento, montarReforco, montarPraticar, taxa, PASSOS } from "../src/modulo.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const TIPOS = ["som", "escolha"];
const F = curso.unidades[0];

describe("módulo", () => {
  it.each(F.modulos.map(m => [m.id, m]))("%s: todo passo tem 3+ questões válidas", (_, m) => {
    for (const passo of PASSOS.slice(1)) {
      const qs = montarPasso(m, passo, { rng: rng(), limiteMs: 9000 });
      expect(qs.length, `${m.id} ${passo}`).toBeGreaterThanOrEqual(3);
      qs.forEach(q => expect(TIPOS).toContain(q.tipo));
      qs.forEach(q => expect(q.opcoes.length).toBeGreaterThanOrEqual(2));
    }
  });

  it("ver usa 2 opções; ritmo leva o limite de tempo", () => {
    const m = F.modulos.find(x => x.id === "F.05");
    montarPasso(m, "ver", { rng: rng() }).filter(q => q.modo === "som").forEach(q => expect(q.opcoes).toHaveLength(2));
    montarPasso(m, "ritmo", { rng: rng(), limiteMs: 9000 }).forEach(q => expect(q.limiteMs).toBe(9000));
  });

  it("reforço mistura até 2 sons fracos, fora do ritmo", () => {
    const m = F.modulos.find(x => x.id === "F.02");
    const qs = montarPasso(m, "distinguir", { rng: rng(), reforco: ["p", "b", "t"] });
    expect(qs.filter(q => q.reforco).map(q => q.sons[0])).toEqual(["p", "b"]);
    expect(montarPasso(m, "ritmo", { rng: rng(), reforco: ["p"], limiteMs: 9000 }).some(q => q.reforco)).toBe(false);
  });

  it("desafio: até 12, todas com tempo", () => {
    const qs = montarDesafioUnidade(F, { rng: rng(), limiteMs: 8000 });
    expect(qs.length).toBeGreaterThanOrEqual(10);
    expect(qs.length).toBeLessThanOrEqual(12);
    qs.forEach(q => expect(q.limiteMs).toBe(8000));
  });

  it("nivelamento: 2 questões por módulo, marcadas com o módulo", () => {
    const qs = montarNivelamento(F, rng());
    expect(qs).toHaveLength(F.modulos.length * 2);
    expect(new Set(qs.map(q => q.modulo)).size).toBe(F.modulos.length);
  });

  it("reforço de par só oferece os dois sons", () => {
    montarReforco(["p", "b"], rng()).filter(q => q.modo === "som").forEach(q => expect(q.opcoes.sort()).toEqual(["b", "p"]));
  });

  it("praticar ignora conceitos que não são sons", () => {
    expect(montarPraticar(["p", "K", "xyz"], rng()).every(q => q.sons.includes("p"))).toBe(true);
  });

  it("taxa só conta questões normais", () => {
    expect(taxa([{ q: {}, certo: true }, { q: {}, certo: false }, { q: { facil: true }, certo: false }])).toBe(0.5);
    expect(taxa([])).toBe(1);
  });
});
```

- [ ] **Step 2:** `npx vitest run test/modulo.test.js` → FAIL.

- [ ] **Step 3: implementação** (`app/src/modulo.js`)

```js
import { qOuvir, qLetras, qArmadilha, qSons, armadilhaDo } from "./fonetica/questoes.js";
import { SONS } from "./fonetica/sons.js";
import { embaralhar } from "./util.js";

// Passos de um módulo (spec, seção 3.1). Módulo "som": guia → ver → distinguir → aplicar (meta) → ritmo.
// Fase 3 acrescenta os passos de "sinal", "par" e "regra" (montar, escrever) aqui mesmo.
export const PASSOS = ["guia", "ver", "distinguir", "aplicar", "ritmo"];
export const PASSO_META = "aplicar";
export const META = 0.8;
const TAMANHO = { ver: 5, distinguir: 7, aplicar: 6, ritmo: 8 };

const escolha = (p, rng) => ({ tipo: "escolha", ...p, opcoes: embaralhar(p.opcoes, rng) });
// "que som é?" só entre o som e outro (o par, se houver)
const ouvirEntre = (id, outra, rng) => ({ ...qOuvir(id, rng), opcoes: embaralhar([id, outra], rng) });
const ouvir2 = (id, rng) => { const q = qOuvir(id, rng); return ouvirEntre(id, SONS[id].par ?? q.opcoes.find(o => o !== id), rng); };

// geradores: cada um devolve uma questão nova (ou null quando o som não rende aquele tipo)
function geradores(m, passo, rng) {
  const sons = m.sons ?? [], ps = m.perguntas ?? [], ex = m.exemplos ?? [];
  const arm = [...(m.armadilhas ?? []), ...sons.map(armadilhaDo)].filter((x, i, a) => x && a.indexOf(x) === i);
  const comoSoa = () => embaralhar(ex, rng).map(w => qSons(w, rng)).find(Boolean) ?? null;
  if (passo === "ver") return [...sons.map(id => () => ouvir2(id, rng)), ...ps.slice(0, 2).map(p => () => escolha(p, rng))];
  if (passo === "distinguir") return [...sons.map(id => () => qOuvir(id, rng)), ...arm.map(l => () => qArmadilha(l, rng)), ...ps.map(p => () => escolha(p, rng))];
  if (passo === "aplicar") return [comoSoa, ...sons.map(id => () => qLetras(id, rng)), ...ps.slice(2).map(p => () => escolha(p, rng))];
  if (passo === "ritmo") return [...geradores(m, "distinguir", rng), ...geradores(m, "aplicar", rng)];
  return [];
}
// roda os geradores em ordem até ter n questões (desiste depois de 30 nulos seguidos)
function colher(gs, n) {
  const qs = [];
  for (let k = 0, nulos = 0; qs.length < n && gs.length && nulos < 30; k++) {
    const q = gs[k % gs.length]();
    if (q) { qs.push(q); nulos = 0; } else nulos++;
  }
  return qs;
}

export function montarPasso(m, passo, { rng = Math.random, reforco = [], limiteMs = null } = {}) {
  const n = TAMANHO[passo] ?? 0;
  let qs = colher(geradores(m, passo, rng), n);
  if (qs.length < n) qs = [...qs, ...colher(geradores(m, "distinguir", rng), n - qs.length)]; // som sem "como soa" nem "letras" (a, i, u)
  if (passo === "ritmo") return embaralhar(qs, rng).map(q => ({ ...q, limiteMs }));
  const extra = reforco.filter(id => SONS[id]).slice(0, 2).map(id => ({ ...qOuvir(id, rng), reforco: true }));
  return [...qs, ...extra];
}

// desafio: 1 de distinguir e 1 de aplicar por módulo, embaralhadas, até 12, com tempo
export const montarDesafioUnidade = (u, { rng = Math.random, limiteMs = null } = {}) =>
  embaralhar(u.modulos.flatMap(m => [...colher(geradores(m, "distinguir", rng), 1), ...colher(geradores(m, "aplicar", rng), 1)]), rng)
    .slice(0, 12).map(q => ({ ...q, limiteMs }));

// nivelamento: 2 questões de cada módulo; acertar as duas marca o módulo como feito
export const montarNivelamento = (u, rng = Math.random) =>
  u.modulos.flatMap(m => colher(geradores(m, "distinguir", rng), 2).map(q => ({ ...q, modulo: m.id })));

// reforço de um par confundido: só os dois sons como opção, 4 de cada
export const montarReforco = ([a, b], rng = Math.random) =>
  embaralhar([a, a, a, a, b, b, b, b].map(id => ouvirEntre(id, id === a ? b : a, rng)), rng);

// praticar meus erros: os sons fracos, ouvir e letras
export const montarPraticar = (conceitos, rng = Math.random) =>
  conceitos.filter(id => SONS[id]).slice(0, 5).flatMap(id => [qOuvir(id, rng), qLetras(id, rng) ?? qOuvir(id, rng)]);

// acertos na 1ª tentativa, sem os itens fáceis que a Rodada põe depois de 2 erros
export const taxa = resultados => { const r = resultados.filter(x => !x.q.facil); return r.length ? r.filter(x => x.certo).length / r.length : 1; };
```

- [ ] **Step 4:** `npm test` → passa. Se algum módulo ficar com < 3 questões num passo, ajustar o **conteúdo** do `curso.json` (exemplos ou perguntas), não o teste.
- [ ] **Step 5:** commit `git add app/src/modulo.js app/test/modulo.test.js; git commit -m "módulo: questões por passo, desafio, nivelamento, reforço e praticar"`

---

### Task 6: Telas Rodada e Módulo

**Files:**
- Create: `app/src/telas/Rodada.jsx`, `app/src/telas/Modulo.jsx`
- Modify: `app/src/index.css` (2 regras)

**Interfaces:**
- Consumes: `EXERCICIOS`, `tipoDe`, `Cronometro` (Task 2); `eventoDe`, `fracos` (Task 3); `estado`, `marcarModulo`, `limiteMs` (Task 4); `montarPasso`, `PASSOS`, `PASSO_META`, `META`, `taxa` (Task 5); `concluirLicao`, `registrarSinais` (`progresso.js`); `CartaoSom`.
- Produces:
  - `<Rodada questoes titulo sair aoResponder(q, r) facil={() => Questao|null} aoTerminar(resultados) />` com `r = { certo, dada, falhas, tempoMs, estourou, tentativa }` e `resultados = [{ q, certo }]` (só 1ªs tentativas; estourar o tempo = `certo: false`).
  - `<Modulo achado progresso atualizar eventos anotar aoTerminar />`, onde `anotar(ctx) → (q, r) => void` vem do App (Task 7).

- [ ] **Step 1: Rodada** (`app/src/telas/Rodada.jsx`)

```jsx
import { useEffect, useRef, useState } from "react";
import { EXERCICIOS, tipoDe, Cronometro } from "../exercicios/index.js";
import { usePref } from "../prefs.js";

// Toca uma lista de questões. Erro na 1ª tentativa volta no fim (sem contar de novo); 2 erros seguidos põem
// uma questão mais fácil logo depois; o tempo vai até a resposta ser verificada.
export default function Rodada({ questoes, titulo, sair, aoResponder, facil, aoTerminar }) {
  const [fila, setFila] = useState(questoes);
  const [k, setK] = useState(0);
  const [seguidos, setSeguidos] = useState(0);
  const [movimento, setMovimento] = usePref("movimento", false);
  const inicio = useRef(performance.now()), verificado = useRef(null), resultados = useRef([]);
  const [agora, setAgora] = useState(0);
  const q = fila[k];

  useEffect(() => { inicio.current = performance.now(); verificado.current = null; }, [k]);
  useEffect(() => {
    if (!q?.limiteMs) return;
    const t = setInterval(() => setAgora(performance.now() - inicio.current), 200);
    return () => clearInterval(t);
  }, [k, q?.limiteMs]);

  function responder(certo, extra = {}) {
    const tempoMs = Math.round((verificado.current ?? performance.now()) - inicio.current);
    const estourou = !!q.limiteMs && tempoMs > q.limiteMs;
    const primeira = !q.repeticao;
    aoResponder(q, { certo, dada: extra.dada, falhas: extra.falhas, tempoMs, estourou, tentativa: primeira ? 1 : 2 });
    if (primeira && !q.facil) resultados.current.push({ q, certo: certo && !estourou });
    let nova = !certo && primeira ? [...fila, { ...q, repeticao: true }] : fila;
    const s = primeira && !certo ? seguidos + 1 : 0;
    const extraFacil = s >= 2 ? facil?.() : null;
    if (extraFacil) nova = [...nova.slice(0, k + 1), { ...extraFacil, facil: true }, ...nova.slice(k + 1)];
    setSeguidos(extraFacil ? 0 : s);
    if (k + 1 < nova.length) { setFila(nova); setK(k + 1); setAgora(0); return; }
    aoTerminar(resultados.current);
  }

  if (!q) return <main className="sessao"><p>Nada para fazer aqui.</p><a href={sair}>Voltar</a></main>;
  const tipo = tipoDe(q, movimento), Exercicio = EXERCICIOS[tipo];
  return (
    <main className="sessao">
      <header className="topo">
        <a href={sair} aria-label="Sair">✕</a>
        <progress value={k} max={fila.length} aria-label={`Questão ${k + 1} de ${fila.length}`} />
        {q.repeticao && <span>Tente de novo</span>}
        {q.facil && <span>Mais fácil</span>}
        {q.reforco && <span>Reforço</span>}
      </header>
      {titulo}
      {q.limiteMs && <progress className="tempo" value={Math.max(0, q.limiteMs - agora)} max={q.limiteMs} aria-label="Tempo restante" />}
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento (sem desenhar)</label>
      <Cronometro.Provider value={() => { verificado.current ??= performance.now(); }}>
        <Exercicio key={`${k}-${tipo}`} questao={q} sistema="gregg" aoResponder={responder} palavras={fila.map(x => x.item).filter(Boolean)} />
      </Cronometro.Provider>
    </main>
  );
}
```

- [ ] **Step 2: Módulo** (`app/src/telas/Modulo.jsx`)

```jsx
import { useMemo, useState } from "react";
import Rodada from "./Rodada.jsx";
import CartaoSom from "../CartaoSom.jsx";
import Fon from "../Fon.jsx";
import { dizer } from "../dizer.js";
import { estado, marcarModulo, limiteMs } from "../curso.js";
import { montarPasso, PASSOS, PASSO_META, META, taxa } from "../modulo.js";
import { fracos } from "../historico.js";
import { concluirLicao } from "../progresso.js";

const NOME = { ver: "Ver", distinguir: "Distinguir", aplicar: "Aplicar", ritmo: "Ritmo" };

function Guia({ modulo, aoFechar, primeira }) {
  return (
    <main className="sessao">
      <header className="topo"><a href="#/curso" aria-label="Sair">✕</a><span>{modulo.id} · {modulo.titulo}</span></header>
      {modulo.guia.textos.map(t => (
        <section key={t.titulo} className="guia-texto">
          <h2>{t.titulo}</h2>
          <p><Fon>{t.texto}</Fon></p>
          {t.palavra && <p className="palavra">{t.palavra} {t.sons && <small>→ <Fon>{t.sons}</Fon></small>} <button onClick={() => dizer(t.palavra)}>🔊</button></p>}
        </section>
      ))}
      {(modulo.sons ?? []).length > 0 && <CartaoSom sons={modulo.sons} />}
      <footer className="retorno"><button className="principal" onClick={aoFechar}>{primeira ? "Começar" : "Voltar aos exercícios"}</button></footer>
    </main>
  );
}

export default function Modulo({ achado, progresso, atualizar, eventos, anotar, aoTerminar }) {
  const { unidade, modulo, indice } = achado;
  const primeira = !estado(progresso, modulo.id).guiaVista;
  const [guia, setGuia] = useState(primeira);
  const [viuGuia, setViuGuia] = useState(primeira);
  const [p, setP] = useState(1); // índice em PASSOS (0 = guia)
  const [refazer, setRefazer] = useState(null); // itens errados do passo de meta
  const [rodada, setRodada] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [metaTaxa, setMetaTaxa] = useState(null);
  const [aviso, setAviso] = useState("");
  const [sessao] = useState(() => `${modulo.id}-${Date.now()}`);
  const reforco = useMemo(() => fracos(eventos), []); // eslint-disable-line react-hooks/exhaustive-deps
  const passo = PASSOS[p];
  const questoes = useMemo(() => refazer ?? montarPasso(modulo, passo, { reforco, limiteMs: limiteMs(indice) }), [p, rodada]); // eslint-disable-line react-hooks/exhaustive-deps

  function fecharGuia() {
    if (primeira) atualizar(ant => marcarModulo(ant, modulo.id, { guiaVista: true }));
    setGuia(false);
  }
  function terminouPasso(res) {
    const t = taxa(res), soma = acertos + res.filter(r => r.certo).length;
    setAcertos(soma);
    if (passo === PASSO_META && !refazer) setMetaTaxa(t);
    // passo de meta abaixo de 80%: refaz só os itens errados, uma vez, antes de seguir
    if (passo === PASSO_META && !refazer && t < META) {
      setRefazer(res.filter(r => !r.certo).map(r => ({ ...r.q, repeticao: false })));
      setRodada(x => x + 1);
      setAviso(`Você acertou ${Math.round(t * 100)}%. A meta é 80%: refaça os itens que errou.`);
      return;
    }
    setRefazer(null);
    setAviso("");
    if (res.filter(r => !r.certo).length >= 3) { setGuia(true); setViuGuia(true); } // muitos erros: a explicação volta
    if (p + 1 < PASSOS.length) { setP(p + 1); setRodada(x => x + 1); return; }
    // atualização por função: a última resposta (registrada pelo App no mesmo instante) não se perde
    atualizar(ant => concluirLicao(marcarModulo(ant, modulo.id, { concluido: true, meta: metaTaxa }), null, soma).progresso);
    aoTerminar({ titulo: `${modulo.id} · ${modulo.titulo}`, cabecalho: "Módulo concluído!", acertos: soma, total: "", xpGanho: 10 + soma, voltar: "#/curso" });
  }

  if (guia) return <Guia modulo={modulo} primeira={primeira} aoFechar={fecharGuia} />;
  return (
    <Rodada key={`${p}-${rodada}`} questoes={questoes} sair="#/curso"
      titulo={<p className="passo"><strong>{modulo.titulo}</strong> · passo {p} de {PASSOS.length - 1}: {NOME[passo]} {aviso && <span className="aviso">{aviso}</span>} <button className="link" onClick={() => setGuia(true)}>rever explicação</button></p>}
      aoResponder={anotar({ sessao, unidade: unidade.id, modulo: modulo.id, passo, viuGuia })}
      facil={p > 1 ? () => montarPasso(modulo, PASSOS[p - 1])[0] ?? null : null}
      aoTerminar={terminouPasso} />
  );
}
```

`atualizar` aceita função a partir da Task 7 (`atualizar(ant => …)`); `xpGanho` = `10 + acertos`, a mesma conta de `concluirLicao`. Fazer a troca do `atualizar` (Task 7, Step 2) já nesta tarefa se for testar no navegador antes.

`index.css`, no fim:

```css
.tempo { width: 100%; height: 6px; accent-color: var(--destaque); }
.passo { font-size: 14px; color: var(--suave); }
```

- [ ] **Step 3:** `npm run build` → sem erro (as telas só ficam acessíveis na Task 7).
- [ ] **Step 4:** commit `git add app/src/telas/Rodada.jsx app/src/telas/Modulo.jsx; git commit -am "telas: rodada genérica e módulo com guia, passos e meta"`

---

### Task 7: Mapa do curso, rotas e registro das respostas

**Files:**
- Create: `app/src/telas/Curso.jsx`
- Modify: `app/src/App.jsx`, `app/src/telas/Inicio.jsx:36`, `app/src/telas/Fim.jsx:17`

**Interfaces:**
- Consumes: tudo das Tasks 3–6; `registrarSinais` (`progresso.js`).
- Produces: rotas `#/curso`, `#/modulo/<id>`, `#/curso-desafio/<unidade>`, `#/nivelamento/<unidade>`, `#/reforco/<a>/<b>`, `#/praticar`, `#/historico` (tela na Task 8).

- [ ] **Step 1: Curso** (`app/src/telas/Curso.jsx`)

```jsx
import { curso, estado, estadoUnidade, moduloLiberado, unidadeLiberada, unidadeFeita } from "../curso.js";
import { confusoes, fracos } from "../historico.js";
import { rotulo } from "../fonetica/sons.js";
import Fon from "../Fon.jsx";

export default function Curso({ progresso, eventos }) {
  const [conf] = confusoes(eventos), fr = fracos(eventos);
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{curso.nome}</h1><a href="#/historico">Histórico</a></header>
      <p className="aviso">Curso novo, em construção: por enquanto só o bloco de sons. A trilha antiga continua no Início.</p>
      {conf && <a className="cartao" href={`#/reforco/${conf.par[0]}/${conf.par[1]}`}><h2>Reforço sugerido</h2><p>Você trocou <Fon>{rotulo(conf.par[0])}</Fon> e <Fon>{rotulo(conf.par[1])}</Fon> {conf.vezes} vezes. Treine só esse par.</p></a>}
      {fr.length > 0 && <a className="botao principal" href="#/praticar">Praticar meus erros ({fr.length})</a>}
      {curso.unidades.map((u, iu) => (
        <section key={u.id} className="secao">
          <h2>{u.nome}{u.opcional && <small className="selo"> opcional</small>}</h2>
          <p className="guia-secao">{u.guia}</p>
          {u.fonetica && <a className="link" href={`#/nivelamento/${u.id}`}>Teste de nivelamento: pule o que já sabe</a>}
          <ol className="mapa">
            {u.modulos.map((m, j) => {
              const e = estado(progresso, m.id), livre = unidadeLiberada(progresso, iu) && moduloLiberado(u, progresso, j);
              return (
                <li key={m.id} className={e.concluido ? "concluida" : livre ? "disponivel" : "bloqueada"}>
                  {livre ? <a href={`#/modulo/${m.id}`}>{e.concluido ? "✓" : "▶"}<span>{m.id} · {m.titulo}</span></a>
                    : <div>🔒<span>{m.id} · {m.titulo}</span></div>}
                </li>
              );
            })}
          </ol>
          {unidadeFeita(u, progresso) && <a className="botao" href={`#/curso-desafio/${u.id}`}>{estadoUnidade(progresso, u.id).desafio ? "Refazer o desafio ✓" : "Desafio da unidade"}</a>}
        </section>
      ))}
    </main>
  );
}
```

- [ ] **Step 2: App** (`app/src/App.jsx`)

Imports novos:

```js
import Curso from "./telas/Curso.jsx";
import Modulo from "./telas/Modulo.jsx";
import Rodada from "./telas/Rodada.jsx";
import Historico from "./telas/Historico.jsx";
import { curso, acharModulo, moduloLiberado, unidadeLiberada, marcarModulo, marcarUnidade, limiteMs } from "./curso.js";
import { montarDesafioUnidade, montarNivelamento, montarReforco, montarPraticar, taxa, META } from "./modulo.js";
import { eventoDe, fracos, gravar, listar } from "./historico.js";
```

(acrescentar `registrarSinais` e `concluirLicao` ao import de `progresso.js` que já existe na linha 3; `Historico.jsx` vem na Task 8 — até lá, criar o arquivo com `export default function Historico() { return null; }`.)

Trocar `atualizar` (linha 30) para aceitar valor ou função (as telas antigas passam valor e continuam funcionando):

```js
  // por função: várias atualizações no mesmo instante (resposta + fim do passo) não se sobrescrevem
  const atualizar = f => setProgresso(ant => { const p = typeof f === "function" ? f(ant) : f; salvar(p); return p; });
```

Depois de `atualizar`:

```js
  const [eventos, setEventos] = useState([]);
  useEffect(() => { listar().then(setEventos).catch(() => {}); }, []);
  // cada resposta vira um evento no histórico; as de som também contam na revisão espaçada dos sons
  const anotar = ctx => (q, r) => {
    const e = eventoDe(q, r, { ...ctx, modulo: ctx.modulo ?? q.modulo ?? null }); // no nivelamento o módulo vem na questão
    setEventos(l => [...l, e]);
    gravar(e).catch(() => {});
    if (r.tentativa === 1 && q.tipo === "som") atualizar(ant => registrarSinais(ant, r.certo ? [...q.sons, ...(q.bonus ?? [])] : q.sons, "som", r.certo));
  };
  const fim = r => { setResultado(r); location.hash = "#/fim"; };
  const rodadaDo = (questoes, titulo, ctx, aoAcabar) => (
    <Rodada key={location.hash} questoes={questoes} sair="#/curso" titulo={<p className="passo"><strong>{titulo}</strong></p>}
      aoResponder={anotar({ sessao: `${ctx.modulo ?? ctx.unidade}-${Date.now()}`, passo: null, viuGuia: false, ...ctx })}
      aoTerminar={res => { const n = res.filter(x => x.certo).length;
        atualizar(ant => concluirLicao(aoAcabar(ant, res), null, n).progresso);
        fim({ titulo, cabecalho: `${Math.round(taxa(res) * 100)}% de acertos`, acertos: n, total: res.length, xpGanho: 10 + n, voltar: "#/curso" }); }} />
  );
```

Rotas (antes do `return <Inicio …>`):

```js
  if (tela === "curso") return <Curso progresso={progresso} eventos={eventos} />;
  if (tela === "historico") return <Historico eventos={eventos} setEventos={setEventos} />;
  if (tela === "modulo") {
    const a = acharModulo(id);
    if (a && unidadeLiberada(progresso, a.iu) && moduloLiberado(a.unidade, progresso, a.j))
      return <Modulo key={id} achado={a} progresso={progresso} atualizar={atualizar} eventos={eventos} anotar={anotar} aoTerminar={fim} />;
  }
  const unidade = curso.unidades.find(u => u.id === id);
  if (tela === "curso-desafio" && unidade) {
    const indice = curso.unidades.slice(0, curso.unidades.indexOf(unidade) + 1).flatMap(u => u.modulos).length - 1;
    return rodadaDo(montarDesafioUnidade(unidade, { limiteMs: limiteMs(indice) }), `Desafio: ${unidade.nome}`, { unidade: unidade.id, modulo: null, passo: "desafio" },
      (p, res) => (taxa(res) >= META ? marcarUnidade(p, unidade.id, { desafio: true }) : p));
  }
  if (tela === "nivelamento" && unidade) {
    return rodadaDo(montarNivelamento(unidade), `Nivelamento: ${unidade.nome}`, { unidade: unidade.id, modulo: null, passo: "nivelamento" },
      (p, res) => unidade.modulos.filter(m => { const r = res.filter(x => x.q.modulo === m.id); return r.length && r.every(x => x.certo); })
        .reduce((acc, m) => marcarModulo(acc, m.id, { concluido: true, guiaVista: true, nivelamento: true }), p));
  }
  if (tela === "reforco" && id && nv) return rodadaDo(montarReforco([id, nv]), `Reforço: ${id} × ${nv}`, { unidade: null, modulo: "reforco", passo: "reforco" }, p => p);
  if (tela === "praticar") return rodadaDo(montarPraticar(fracos(eventos)), "Praticar meus erros", { unidade: null, modulo: "praticar", passo: "praticar" }, p => p);
```

`aoAcabar(p, res)` recebe o progresso mais novo (atualização por função), então a última resposta registrada não se perde. Conferir no navegador que o nivelamento marca os módulos.

- [ ] **Step 3: Fim e Início**

`Fim.jsx` linha 17: `<a className="botao principal" href={resultado.voltar ?? `#/trilha/${trilhaId}`}>Continuar</a>`; e trocar `{acertos}/{total}` por `{total ? `${acertos}/${total}` : acertos}`.

`Inicio.jsx`, antes da linha 36:

```jsx
      <a className="cartao" href="#/curso"><h2>Curso novo (em construção)</h2><p>Módulos curtos, uma coisa por vez, com explicação antes. Começa pelos sons.</p></a>
```

- [ ] **Step 4:** `npm test` e `npm run build` → passam.
- [ ] **Step 5:** commit `git add app/src/telas/Curso.jsx app/src/telas/Historico.jsx; git commit -am "curso: mapa, rotas, desafio, nivelamento, reforço e praticar"`

---

### Task 8: Tela Histórico, exportar/importar, Treino de escrita real

**Files:**
- Modify: `app/src/telas/Historico.jsx` (troca o stub), `app/src/telas/Perfil.jsx:156`, `app/src/telas/Treino.jsx:85`

**Interfaces:**
- Consumes: `historicoValido`, `substituir` (Task 3); `hoje` (`progresso.js`).

- [ ] **Step 1: Histórico**

```jsx
import { useState } from "react";
import { historicoValido, substituir } from "../historico.js";
import { hoje } from "../progresso.js";
import Fon from "../Fon.jsx";

const tracado = d => Array.isArray(d) && Array.isArray(d[0]) && Array.isArray(d[0][0]);
function Resposta({ dada }) {
  if (dada === null || dada === undefined) return "—";
  if (tracado(dada)) return <svg viewBox="0 0 320 200" className="traco-mini" aria-label="Traço">{dada.map((t, i) => <polyline key={i} points={t.map(p => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="3" />)}</svg>;
  return <Fon>{Array.isArray(dada) ? dada.join("; ") : String(dada)}</Fon>;
}

export default function Historico({ eventos, setEventos }) {
  const [soErros, setSoErros] = useState(false);
  const [modulo, setModulo] = useState("");
  const [msg, setMsg] = useState("");
  const modulos = [...new Set(eventos.map(e => e.modulo).filter(Boolean))];
  const lista = eventos.filter(e => (!soErros || !e.certo) && (!modulo || e.modulo === modulo)).slice(-200).reverse();

  function baixar() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(eventos)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `taquigrafia-historico-${hoje()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function abrir(ev) {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    try {
      const l = JSON.parse(await arquivo.text());
      if (!historicoValido(l)) throw new Error();
      await substituir(l);
      setEventos(l);
      setMsg(`${l.length} respostas importadas.`);
    } catch { setMsg("Arquivo inválido: nada foi alterado."); }
  }

  return (
    <main>
      <header className="topo"><a href="#/curso" aria-label="Voltar">←</a><h1>Histórico</h1></header>
      <p>{eventos.length} respostas guardadas neste navegador. {eventos.filter(e => !e.certo).length} erros.</p>
      <label className="marcar"><input type="checkbox" checked={soErros} onChange={e => setSoErros(e.target.checked)} /> Só os erros</label>
      <select value={modulo} onChange={e => setModulo(e.target.value)} aria-label="Módulo">
        <option value="">Todos os módulos</option>
        {modulos.map(m => <option key={m}>{m}</option>)}
      </select>
      <ol className="historico">
        {lista.map(e => (
          <li key={`${e.ts}-${e.pergunta}-${e.tentativa}`} className={e.certo ? "certa" : "errada"}>
            <small>{new Date(e.ts).toLocaleString("pt-BR")} · {e.modulo ?? "—"}{e.passo ? ` · ${e.passo}` : ""}{e.tentativa > 1 ? " · repetição" : ""}{e.tempoMs ? ` · ${(e.tempoMs / 1000).toFixed(1)} s` : ""}{e.estourou ? " · passou do tempo" : ""}</small>
            <div><strong>{e.certo ? "✓" : "✗"}</strong> <Fon>{e.pergunta}</Fon></div>
            <div>Sua resposta: <Resposta dada={e.dada} /></div>
            {!e.certo && <div>Gabarito: <Fon>{Array.isArray(e.gabarito) ? e.gabarito.join("; ") : String(e.gabarito ?? "—")}</Fon></div>}
          </li>
        ))}
      </ol>
      <div className="pilha">
        <button onClick={baixar} disabled={!eventos.length}>Exportar histórico</button>
        <label className="botao">Importar histórico<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}
```

`index.css`:

```css
.historico { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.historico li { border-left: 4px solid var(--borda); padding-left: 8px; }
.historico li.errada { border-color: var(--erro, #c0392b); }
.traco-mini { width: 96px; height: 60px; vertical-align: middle; }
```

(conferir no topo do `index.css` o nome real da variável de cor de erro e usar a mesma.)

- [ ] **Step 2:** `Perfil.jsx` linha 156: acrescentar `<p><a className="link" href="#/historico">Ver o histórico de respostas</a></p>`.
- [ ] **Step 3:** `Treino.jsx` linha 85, logo depois do aviso: `<p><a className="link" href="#/ditado/gregg">Treino de escrita real: ditado em papel, cronometrado</a></p>`.
- [ ] **Step 4:** `npm test` e `npm run build` → passam.
- [ ] **Step 5:** commit `git commit -am "histórico de respostas com exportar e importar; ditado no treino"`

---

### Task 9: Verificação no navegador e documentação

- [ ] **Step 1:** `preview_start` com o servidor `npm run dev` do `app/` (criar `.claude/launch.json` se não houver), tamanho de celular (375 px).
- [ ] **Step 2:** Início → "Curso novo" → F.01: a guia aparece; "Começar"; fazer os passos; conferir a barra de tempo só no Ritmo; errar de propósito 2 seguidas e ver "Mais fácil"; no Aplicar, errar até ficar abaixo de 80% e ver "refaça os itens que errou".
- [ ] **Step 3:** Voltar ao F.01: a guia **não** aparece sozinha; "rever explicação" funciona.
- [ ] **Step 4:** F.05: errar /p/ × /b/ três vezes → no mapa aparece "Reforço sugerido"; fazer o reforço acertando tudo → o cartão some.
- [ ] **Step 5:** Nivelamento da unidade F: acertar tudo → módulos marcados ✓; terminar os 12 → "Desafio da unidade" aparece.
- [ ] **Step 6:** Histórico: as respostas aparecem com pergunta, resposta dada e gabarito; "Só os erros" filtra; exportar e importar o mesmo arquivo; recarregar a página e conferir que o histórico continua (IndexedDB).
- [ ] **Step 7:** `read_console_messages` sem erros; captura de tela do módulo e do histórico.
- [ ] **Step 8:** Docs: `docs/retomada.md` (Fase 2 pronta, o que foi verificado), `docs/roadmap.md` (marcar Fase 2), `docs/metodologia/nova-trilha.md` (seção 7: Fase 2 feita; passos do módulo "som" = Ver, Distinguir, Aplicar, Ritmo).
- [ ] **Step 9:** commit `git commit -am "docs: fase 2 da nova trilha concluída"`. **Sem push** (só quando o dono mandar).

---

## Fica para a Fase 3

- Passos dos módulos `sinal`, `par` e `regra` (Montar, Escrever com `Tela` e `Digitar`, `Regra`) em `modulo.js`; palavras de cada módulo pelo motor estrito, só com sinais e regras já ensinados.
- Trava por **módulo** (não só por capítulo) para as regras de dentro de um mesmo capítulo: o motor marca quais regras usou em cada palavra.
- Cartões "Por quê" com figura (elipse) e o módulo I.01.
- Retirar a trilha antiga quando o curso cobrir tudo.
