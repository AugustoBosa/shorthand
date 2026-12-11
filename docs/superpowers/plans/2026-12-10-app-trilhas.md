---
status: rascunho
atualizado: 2026-12-10
fontes: [docs/superpowers/specs/2026-12-10-app-trilhas-design.md]
---

# App de taquigrafia (subprojeto 1): plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: usar `superpowers:subagent-driven-development` (recomendado) ou `superpowers:executing-plans` para executar este plano tarefa por tarefa. Os passos usam caixas (`- [ ]`) para acompanhamento.

**Objetivo:** site React, celular primeiro, com as trilhas Maron e Gregg. Tem lições de exercícios "ler" e "papel", XP, sequência de dias e progresso salvo no navegador.

**Arquitetura:** Vite + React, só JavaScript, sem servidor. O motor de escrita vem do protótipo `docs/ferramentas/sinais.html` e é copiado para módulos ES em `app/src/motor/`. A lógica pura (motor, sessão, progresso) tem testes no Vitest. As telas usam navegação por `location.hash`.

**Stack:** Node 24, React 19, Vite 8, @vitejs/plugin-react 6, Vitest 5.

**Spec:** [docs/superpowers/specs/2026-12-10-app-trilhas-design.md](../specs/2026-12-10-app-trilhas-design.md)

## Regras globais
- Tudo em pt-BR: código (nomes), textos da interface, comentários.
- **Direitos:** não copiar sinais, exercícios nem listas do Maron ou do Harter. As regras são escritas com palavras nossas e as listas de palavras são nossas. Os sinais vêm só das tabelas de `sinais.html`, que são arte nossa.
- Sem biblioteca de UI e sem react-router. Os únicos pacotes são `react`, `react-dom`, `vite`, `@vitejs/plugin-react` e `vitest`.
- Progresso no `localStorage`, na chave `taquigrafia:v1`.
- Celular primeiro: tela de 375 px de largura e alvos de toque com ao menos 44 px.
- Sem PWA e sem service worker.
- **O projeto não é repositório git:** os passos não têm commit. Se o dono criar o repositório antes, fazer um commit ao fim de cada tarefa.
- `docs/ferramentas/sinais.html` **não muda**. Ele fica como protótipo congelado.
- Todos os comandos rodam dentro de `app/`, salvo quando o passo diz outra pasta.

## Mapa de arquivos
```
app/
  package.json, vite.config.js, index.html
  src/
    main.jsx            # monta o React
    App.jsx             # navegação por hash e estado global (progresso, resultado)
    index.css           # estilo celular primeiro
    Sinal.jsx           # desenha e anima um traçado montado
    motor/
      sinais.js         # tabelas maron e gregg (cópia de sinais.html)
      fala.js           # fonemas, silabas (cópia)
      escrita.js        # escrita() (cópia)
      maron.js          # motorMaron (cópia)
      montar.js         # pontos, caixa, montar (cópia)
      gregg.js          # escreverGregg(ids): novo, pequeno
      index.js          # tracar(sistema, item): fachada usada pela UI
    trilhas/
      maron.json, gregg.json
      index.js          # trilhas, acharLicao
    sessao.js           # itensDa, embaralhar, montarSessao
    progresso.js        # carregar, salvar, concluirLicao, sequência, importar/exportar
    telas/              # Inicio, Mapa, Sessao, Fim, Perfil (.jsx)
    exercicios/         # Ler, Papel, Retorno (.jsx)
  test/
    motor.test.js, conteudo.test.js, progresso.test.js, sessao.test.js
```

---

### Tarefa 1: projeto Vite + motor Maron portado

**Arquivos:**
- Criar: `app/package.json`, `app/vite.config.js`, `app/index.html`, `app/src/main.jsx`, `app/src/App.jsx` (provisório)
- Criar: `app/src/motor/sinais.js`, `fala.js`, `escrita.js`, `maron.js`, `montar.js`
- Modificar: `.gitignore` (raiz)
- Teste: `app/test/motor.test.js`

**Interfaces:**
- Produz: `silabas(palavra)`, `fonemas(palavra)` (fala.js); `escrita(grupos)` → `{itens, marcas, avisos, por(), ponto()}` (escrita.js); `maron`, `gregg`, `circulo`, `ponto` (sinais.js); `motorMaron(palavra)` → objeto de `escrita` (maron.js); `montar({itens, marcas, sublinha})` → `{postos, extras, caixa}` ou `null`, e também `pontos(d)` e `caixa(pts)` (montar.js).

- [ ] **Passo 1: criar o projeto**

Na raiz do repo:
```powershell
New-Item -ItemType Directory -Force app/src/motor, app/test
```
Criar `app/package.json`:
```json
{
  "name": "taquigrafia",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  }
}
```
Dentro de `app/`:
```powershell
npm install react react-dom
```
```powershell
npm install -D vite @vitejs/plugin-react vitest
```
Criar `app/vite.config.js`:
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" deixa o build funcionar em qualquer subpasta de hospedagem estática
export default defineConfig({ plugins: [react()], base: "./", test: { environment: "node" } });
```
Criar `app/index.html`:
```html
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Taquigrafia</title>
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
</body>
</html>
```
Criar `app/src/main.jsx`:
```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
```
Criar `app/src/index.css` vazio e um `app/src/App.jsx` provisório (a Tarefa 5 troca):
```jsx
export default function App() {
  return <p>Taquigrafia</p>;
}
```
Acrescentar ao `.gitignore` da raiz:
```
app/node_modules/
app/dist/
```

- [ ] **Passo 2: escrever o teste do motor (falha)**

Os casos vêm de `docs/ferramentas/testar-motor.js`, só a parte do Maron e das sílabas. Criar `app/test/motor.test.js`:
```js
import { describe, it, expect } from "vitest";
import { silabas } from "../src/motor/fala.js";
import { motorMaron } from "../src/motor/maron.js";
import { montar } from "../src/motor/montar.js";

const sil = w => silabas(w).map(s => s.on.join("") + s.v + (s.nas ? "~" : "") + s.coda).join("-");
const rotulos = w => motorMaron(w).itens.map(i => i.rotulo).join(" ");

describe("sílabas", () => {
  it.each(Object.entries({
    pato: "pa-to", carro: "ka-rro", prato: "pra-to", festa: "fes-ta", porta: "por-ta", dente: "de~-te",
    queijo: "kei-jo", chave: "xa-ve", casa: "ka-za", razão: "rra-zão~", dia: "di-a", saída: "sa-i-da", bom: "bo~",
  }))("%s", (palavra, esperado) => expect(sil(palavra)).toBe(esperado));
});

describe("motor Maron", () => {
  it.each([
    ["meta", "M T"], ["menino", "M N N"], ["falar", "F L -ar -er -ir"],
    ["mar", "M terminal R inclinado"], ["ação", "A -ção -são"],
  ])("%s", (palavra, esperado) => expect(rotulos(palavra)).toBe(esperado));

  it("montar nunca quebra", () => {
    const palavras = "a é eu arte estado algo antes cantor tarde gosto bolas compro aflito sigla argola urso arma alto emulsão coração foram mensão exame táxi banho palha guerra quilo hoje psicologia apto Brasil São 123".split(" ");
    for (const w of [...palavras, ""]) {
      const m = montar(motorMaron(w));
      if (m) expect(m.caixa.every(Number.isFinite), w).toBe(true);
    }
  });
});
```

- [ ] **Passo 3: rodar e ver falhar**

Rodar: `npm test`
Esperado: FAIL com "Failed to resolve import ../src/motor/fala.js".

- [ ] **Passo 4: portar o motor (cópia literal)**

Copiar trechos de `docs/ferramentas/sinais.html` **sem mudar a lógica**. As únicas mudanças são `import` no topo e `export` nas declarações.

`app/src/motor/sinais.js`:
```js
// copiado de docs/ferramentas/sinais.html; arte própria, ainda rascunho
```
Depois do comentário: linhas 46–91 (de `// cada sinal:` até o fim de `const gregg = [...]`) e linhas 178–222 (`// ---------- Maron` até o fim de `const maron = [...]`). Pôr `export` antes de `const circulo`, `const ponto`, `const gregg` e `const maron`.

`app/src/motor/fala.js`: linhas 306–369 (de `// fala:` até o fim de `function silabas`). Pôr `export` antes de `const VOGAL`, `function fonemas` e `function silabas`.

`app/src/motor/escrita.js`: linhas 371–386 (`sinaisDe` e `function escrita`). Pôr `export` antes de `function escrita`.

`app/src/motor/maron.js`: linhas 417–465. Topo:
```js
import { escrita } from "./escrita.js";
import { maron } from "./sinais.js";
import { silabas } from "./fala.js";
```
Pôr `export` antes de `function motorMaron`.

`app/src/motor/montar.js`: linhas 530–576 (`pontos`, `caixa`, `montar`). Topo:
```js
import { ponto } from "./sinais.js";
```
Pôr `export` antes de `function pontos`, `const caixa` e `function montar`.

- [ ] **Passo 5: rodar e ver passar**

Rodar: `npm test`
Esperado: PASS, 19 testes (13 de sílabas, 5 do Maron e 1 de montagem).

- [ ] **Passo 6: conferir o servidor**

Rodar: `npm run build`
Esperado: termina sem erro e cria `app/dist/index.html`.

---

### Tarefa 2: Gregg por lista de sinais + fachada `tracar`

**Arquivos:**
- Criar: `app/src/motor/gregg.js`, `app/src/motor/index.js`
- Teste: `app/test/motor.test.js` (acrescentar)

**Interfaces:**
- Consome: `escrita`, `gregg`, `motorMaron`, `montar` (Tarefa 1).
- Produz: `escreverGregg(ids: string[])` → objeto de `escrita`; `tracar(sistema: "maron"|"gregg", item: {palavra, sinais?})` → `{ montado, avisos: string[], rotulos: string[] }`.

- [ ] **Passo 1: teste (falha)**

Acrescentar ao fim de `app/test/motor.test.js`:
```js
import { tracar } from "../src/motor/index.js";

describe("tracar", () => {
  it("Maron usa o motor", () => {
    const t = tracar("maron", { palavra: "meta" });
    expect(t.rotulos).toEqual(["M", "T"]);
    expect(t.montado).not.toBeNull();
  });
  it("Gregg usa a lista de sinais", () => {
    const t = tracar("gregg", { palavra: "cama", sinais: ["K", "A", "M", "A"] });
    expect(t.rotulos).toEqual(["K", "A", "M", "A"]);
    expect(t.avisos).toEqual([]);
    expect(t.montado.caixa.every(Number.isFinite)).toBe(true);
  });
  it("Gregg avisa sinal desconhecido", () => {
    expect(tracar("gregg", { palavra: "x", sinais: ["Q"] }).avisos).toEqual(["Sem desenho para Q."]);
  });
});
```
(Os `import` podem subir para o topo do arquivo.)

- [ ] **Passo 2: rodar e ver falhar**

Rodar: `npm test`
Esperado: FAIL com "Failed to resolve import ../src/motor/index.js".

- [ ] **Passo 3: implementar**

`app/src/motor/gregg.js`:
```js
import { escrita } from "./escrita.js";
import { gregg } from "./sinais.js";

// ponytail: sem motor Gregg em PT ainda (subprojeto 3); a palavra traz os sinais escritos à mão no JSON
export function escreverGregg(ids) {
  const e = escrita(gregg);
  for (const id of ids) e.por(id, `sinal ${id}`);
  return e;
}
```
`app/src/motor/index.js`:
```js
import { motorMaron } from "./maron.js";
import { escreverGregg } from "./gregg.js";
import { montar } from "./montar.js";

export function tracar(sistema, item) {
  const e = sistema === "maron" ? motorMaron(item.palavra) : escreverGregg(item.sinais);
  return { montado: montar(e), avisos: [...e.avisos], rotulos: e.itens.map(i => i.rotulo) };
}
```

- [ ] **Passo 4: rodar e ver passar**

Rodar: `npm test`
Esperado: PASS (22 testes).

---

### Tarefa 3: conteúdo das trilhas

**Arquivos:**
- Criar: `app/src/trilhas/maron.json`, `app/src/trilhas/gregg.json`, `app/src/trilhas/index.js`
- Teste: `app/test/conteudo.test.js`

**Interfaces:**
- Consome: `tracar` (Tarefa 2).
- Produz: formato da trilha `{ id, nome, descricao, licoes: [{ id, titulo, regra, sinaisNovos: string[], palavras: (string | {palavra, sinais})[] }] }`; `trilhas` (objeto `{maron, gregg}`); `acharLicao(id)` → `{ trilha, licao, indice }` ou `null`.

- [ ] **Passo 1: teste (falha)**

`app/test/conteudo.test.js`:
```js
import { describe, it, expect } from "vitest";
import { trilhas, acharLicao } from "../src/trilhas/index.js";
import { tracar } from "../src/motor/index.js";

const itens = l => l.palavras.map(p => (typeof p === "string" ? { palavra: p } : p));

describe.each(Object.values(trilhas))("trilha $id", trilha => {
  it("ids de lição únicos e com prefixo da trilha", () => {
    const ids = trilha.licoes.map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith(trilha.id + "-")).toBe(true);
  });

  it("cada lição tem regra e ao menos 6 palavras", () => {
    for (const l of trilha.licoes) {
      expect(l.regra.length).toBeGreaterThan(20);
      expect(l.palavras.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("toda palavra desenha sem aviso e só com sinais já ensinados", () => {
    const ensinados = new Set();
    for (const l of trilha.licoes) {
      l.sinaisNovos.forEach(s => ensinados.add(s));
      for (const item of itens(l)) {
        const t = tracar(trilha.id, item);
        expect(t.montado, item.palavra).not.toBeNull();
        expect(t.avisos, item.palavra).toEqual([]);
        for (const r of t.rotulos) expect(ensinados.has(r), `${l.id} ${item.palavra}: ${r}`).toBe(true);
      }
    }
  });
});

it("acharLicao", () => {
  expect(acharLicao("maron-2").indice).toBe(1);
  expect(acharLicao("nada-1")).toBeNull();
});
```

- [ ] **Passo 2: rodar e ver falhar**

Rodar: `npm test`
Esperado: FAIL com "Failed to resolve import ../src/trilhas/index.js".

- [ ] **Passo 3: escrever o conteúdo**

Os textos das regras são nossos. As listas de palavras são nossas, feitas só com os sinais da lição e das anteriores.

`app/src/trilhas/maron.json`:
```json
{
  "id": "maron",
  "nome": "Maron",
  "descricao": "Método brasileiro. Cada sinal já carrega a vogal.",
  "licoes": [
    {
      "id": "maron-1",
      "titulo": "B, D, T, V, K, F, G, P e vogais",
      "regra": "Cada sinal de consoante já traz a vogal: o B vale para ba, be, bi, bo e bu. A vogal no começo ou no fim da palavra tem um sinal pequeno.",
      "sinaisNovos": ["B", "D", "T", "V", "K", "F", "G", "P", "A", "E", "I", "O", "U"],
      "palavras": ["pato", "bode", "gato", "dedo", "faca", "vida", "peteca", "cubo", "ovo", "uva"]
    },
    {
      "id": "maron-2",
      "titulo": "M e N",
      "regra": "M e N são curvas longas e abertas. O M desce; o N sobe.",
      "sinaisNovos": ["M", "N"],
      "palavras": ["meta", "menino", "mapa", "nome", "mito", "nada", "cama", "tomate"]
    },
    {
      "id": "maron-3",
      "titulo": "LH e NH",
      "regra": "LH e NH também são curvas longas e abertas. O NH vai de cima para baixo; o LH vai de baixo para cima.",
      "sinaisNovos": ["LH", "NH"],
      "palavras": ["banho", "vinho", "ninho", "manha", "filho", "folha", "milho", "unha"]
    },
    {
      "id": "maron-4",
      "titulo": "R fraco, R forte e o terminal -ar",
      "regra": "O R começa com um círculo pequeno. Com haste vertical é o R fraco (caro); com haste horizontal é o R forte (carro, rato). No fim da palavra, -ar, -er, -ir, -or e -ur viram um tracinho vertical. Depois de F, M ou P, o tracinho fica inclinado.",
      "sinaisNovos": ["R fraco", "RR (forte)", "-ar -er -ir", "terminal R inclinado"],
      "palavras": ["caro", "carro", "rato", "roda", "fera", "muro", "dar", "comer", "mar", "ver"]
    },
    {
      "id": "maron-5",
      "titulo": "Ç, CH e o terminal -as",
      "regra": "Ç e CH começam com um círculo. Todo som de S usa o sinal do Ç (sapo, doce, massa). No fim da palavra, -as, -es, -is, -os e -us viram um tracinho inclinado. Depois de K ou Ç, o tracinho sobe.",
      "sinaisNovos": ["Ç", "CH", "-as -es -is", "terminal S subindo"],
      "palavras": ["sapo", "chave", "bicho", "doce", "massa", "caça", "gatos", "peças", "chato", "sopa"]
    }
  ]
}
```
`app/src/trilhas/gregg.json`:
```json
{
  "id": "gregg",
  "nome": "Gregg",
  "descricao": "Sistema de curvas e círculos, na adaptação de Harter ao português.",
  "licoes": [
    {
      "id": "gregg-1",
      "titulo": "Consoantes horizontais, T, D e vogais-círculo",
      "regra": "Escreve-se pelo som. K, G, R, L, N e M vão da esquerda para a direita; T e D sobem. As vogais são círculos: grande é A, pequeno é Ê, pequeno com ponto embaixo é É e pequeno com risquinho é I.",
      "sinaisNovos": ["K", "G", "R", "L", "N", "M", "T", "D", "A", "Ê", "É", "I"],
      "palavras": [
        { "palavra": "cama", "sinais": ["K", "A", "M", "A"] },
        { "palavra": "dama", "sinais": ["D", "A", "M", "A"] },
        { "palavra": "nata", "sinais": ["N", "A", "T", "A"] },
        { "palavra": "lata", "sinais": ["L", "A", "T", "A"] },
        { "palavra": "mala", "sinais": ["M", "A", "L", "A"] },
        { "palavra": "tela", "sinais": ["T", "É", "L", "A"] },
        { "palavra": "dica", "sinais": ["D", "I", "K", "A"] },
        { "palavra": "canela", "sinais": ["K", "A", "N", "É", "L", "A"] }
      ]
    },
    {
      "id": "gregg-2",
      "titulo": "P, B, F, V, X e J",
      "regra": "P, B, F, V, X (som de ch) e J descem, de cima para baixo. O comprimento separa os pares: B é um P mais longo, V é um F mais longo, J é um X mais longo.",
      "sinaisNovos": ["P", "B", "F", "V", "X (som de ch)", "J"],
      "palavras": [
        { "palavra": "pata", "sinais": ["P", "A", "T", "A"] },
        { "palavra": "vaca", "sinais": ["V", "A", "K", "A"] },
        { "palavra": "faca", "sinais": ["F", "A", "K", "A"] },
        { "palavra": "jaca", "sinais": ["J", "A", "K", "A"] },
        { "palavra": "chá", "sinais": ["X (som de ch)", "A"] },
        { "palavra": "bife", "sinais": ["B", "I", "F", "I"] },
        { "palavra": "fila", "sinais": ["F", "I", "L", "A"] },
        { "palavra": "beca", "sinais": ["B", "É", "K", "A"] }
      ]
    },
    {
      "id": "gregg-3",
      "titulo": "Ganchos O e U",
      "regra": "O e U são ganchos. O gancho com ponto é Ó; com risquinho é Ô. O -o final com som de U, em substantivos e adjetivos, costuma ser omitido.",
      "sinaisNovos": ["Ó", "Ô", "U"],
      "palavras": [
        { "palavra": "bola", "sinais": ["B", "Ó", "L", "A"] },
        { "palavra": "nota", "sinais": ["N", "Ó", "T", "A"] },
        { "palavra": "uva", "sinais": ["U", "V", "A"] },
        { "palavra": "lua", "sinais": ["L", "U", "A"] },
        { "palavra": "muda", "sinais": ["M", "U", "D", "A"] },
        { "palavra": "povo", "sinais": ["P", "Ô", "V"] },
        { "palavra": "bolo", "sinais": ["B", "Ô", "L"] },
        { "palavra": "gato", "sinais": ["G", "A", "T"] }
      ]
    }
  ]
}
```
`app/src/trilhas/index.js`:
```js
import maron from "./maron.json";
import gregg from "./gregg.json";

export const trilhas = { maron, gregg };

export function acharLicao(id) {
  for (const trilha of Object.values(trilhas)) {
    const indice = trilha.licoes.findIndex(l => l.id === id);
    if (indice >= 0) return { trilha, licao: trilha.licoes[indice], indice };
  }
  return null;
}
```

- [ ] **Passo 4: rodar e ver passar**

Rodar: `npm test`
Esperado: PASS. Se uma palavra do Maron falhar ("aviso" ou "sinal não ensinado"), **troque a palavra** por outra que use só os sinais já ensinados. Não mude o motor.

---

### Tarefa 4: progresso e sessão (lógica pura)

**Arquivos:**
- Criar: `app/src/progresso.js`, `app/src/sessao.js`
- Teste: `app/test/progresso.test.js`, `app/test/sessao.test.js`

**Interfaces:**
- Consome: formato da trilha (Tarefa 3).
- Produz (progresso.js): `vazio()`, `hoje(data?)` → `"AAAA-MM-DD"`, `valido(p)` → bool, `carregar(armazem?)`, `salvar(p, armazem?)`, `registrarResposta(p, {palavra, sistema, acertou}, dia?)` → novo p, `concluirLicao(p, licaoId, acertos, dia?)` → `{ progresso, xpGanho }`, `sequenciaAtual(p, dia?)` → número, `liberada(trilha, p, indice)` → bool, `exportar(p)` → string, `importar(texto)` → p (lança erro se inválido).
- Produz (sessao.js): `itensDa(licao)` → `{palavra, sinais?}[]`, `embaralhar(lista, rng?)`, `montarSessao(trilha, indice, rng?, total = 10)` → `[{ tipo: "ler", item, opcoes: string[4] } | { tipo: "papel", item }]`.

- [ ] **Passo 1: testes (falham)**

`app/test/progresso.test.js`:
```js
import { describe, it, expect } from "vitest";
import { vazio, hoje, carregar, salvar, registrarResposta, concluirLicao, sequenciaAtual, liberada, exportar, importar } from "../src/progresso.js";

const armazem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe("progresso", () => {
  it("hoje usa a data local", () => expect(hoje(new Date(2026, 0, 5))).toBe("2026-01-05"));

  it("carregar sem dados ou com lixo devolve vazio", () => {
    const a = armazem();
    expect(carregar(a)).toEqual(vazio());
    a.setItem("taquigrafia:v1", "{lixo");
    expect(carregar(a)).toEqual(vazio());
  });

  it("salvar e carregar", () => {
    const a = armazem(), p = { ...vazio(), xp: 7 };
    salvar(p, a);
    expect(carregar(a)).toEqual(p);
  });

  it("concluir soma XP e marca a lição com o melhor resultado", () => {
    let { progresso, xpGanho } = concluirLicao(vazio(), "maron-1", 8, "2026-12-10");
    expect(xpGanho).toBe(18);
    expect(progresso.xp).toBe(18);
    ({ progresso } = concluirLicao(progresso, "maron-1", 5, "2026-12-10"));
    expect(progresso.licoes["maron-1"]).toEqual({ concluida: true, melhor: 8 });
  });

  it("sequência: mesmo dia mantém, dia seguinte soma, dia pulado volta a 1", () => {
    let p = concluirLicao(vazio(), "a", 0, "2026-11-30").progresso;
    expect(p.sequencia.dias).toBe(1);
    p = concluirLicao(p, "a", 0, "2026-11-30").progresso;
    expect(p.sequencia.dias).toBe(1);
    p = concluirLicao(p, "a", 0, "2026-12-01").progresso; // virada de mês
    expect(p.sequencia.dias).toBe(2);
    p = concluirLicao(p, "a", 0, "2026-12-03").progresso;
    expect(p.sequencia.dias).toBe(1);
  });

  it("sequenciaAtual mostra 0 depois de um dia sem lição", () => {
    const p = concluirLicao(vazio(), "a", 0, "2026-12-01").progresso;
    expect(sequenciaAtual(p, "2026-12-02")).toBe(1);
    expect(sequenciaAtual(p, "2026-12-03")).toBe(0);
  });

  it("registrarResposta guarda a resposta e não muda o original", () => {
    const p = vazio(), q = registrarResposta(p, { palavra: "pato", sistema: "maron", acertou: true }, "2026-12-10");
    expect(q.respostas).toEqual([{ palavra: "pato", sistema: "maron", acertou: true, data: "2026-12-10" }]);
    expect(p.respostas).toEqual([]);
  });

  it("liberada: a primeira sempre; as outras depois da anterior concluída", () => {
    const trilha = { licoes: [{ id: "x-1" }, { id: "x-2" }] };
    expect(liberada(trilha, vazio(), 0)).toBe(true);
    expect(liberada(trilha, vazio(), 1)).toBe(false);
    expect(liberada(trilha, concluirLicao(vazio(), "x-1", 0).progresso, 1)).toBe(true);
  });

  it("exportar e importar ida e volta; importar recusa forma errada", () => {
    const p = concluirLicao(vazio(), "maron-1", 3, "2026-12-10").progresso;
    expect(importar(exportar(p))).toEqual(p);
    expect(() => importar('{"xp":"muito"}')).toThrow("inválido");
    expect(() => importar("[]")).toThrow();
    expect(() => importar("não é json")).toThrow();
  });
});
```
`app/test/sessao.test.js`:
```js
import { describe, it, expect } from "vitest";
import { montarSessao, itensDa } from "../src/sessao.js";
import { trilhas } from "../src/trilhas/index.js";

// gerador fixo para o teste dar sempre o mesmo resultado
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe("sessão", () => {
  it("itensDa aceita texto e objeto", () => {
    expect(itensDa({ palavras: ["pato", { palavra: "cama", sinais: ["K"] }] }))
      .toEqual([{ palavra: "pato" }, { palavra: "cama", sinais: ["K"] }]);
  });

  it.each(Object.values(trilhas))("10 questões alternadas na trilha $id", trilha => {
    trilha.licoes.forEach((licao, indice) => {
      const q = montarSessao(trilha, indice, rng());
      const daLicao = itensDa(licao).map(i => i.palavra);
      const ate = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
      expect(q).toHaveLength(10);
      q.forEach((x, k) => {
        expect(x.tipo).toBe(k % 2 === 0 ? "ler" : "papel");
        expect(daLicao).toContain(x.item.palavra);
        if (x.tipo === "ler") {
          expect(new Set(x.opcoes).size).toBe(4);
          expect(x.opcoes).toContain(x.item.palavra);
          x.opcoes.forEach(o => expect(ate).toContain(o));
        }
      });
    });
  });
});
```

- [ ] **Passo 2: rodar e ver falhar**

Rodar: `npm test`
Esperado: FAIL com "Failed to resolve import ../src/progresso.js" e "../src/sessao.js".

- [ ] **Passo 3: implementar**

`app/src/progresso.js`:
```js
const CHAVE = "taquigrafia:v1";
const LIMITE = 2000; // ponytail: guarda só as últimas respostas; a revisão espaçada (subprojeto 5) pode resumir por palavra

export const vazio = () => ({ xp: 0, sequencia: { dias: 0, ultimoDia: null }, licoes: {}, respostas: [] });

export function hoje(d = new Date()) {
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function ontemDe(dia) {
  const [a, m, d] = dia.split("-").map(Number);
  return hoje(new Date(a, m - 1, d - 1));
}

// o arquivo importado vem de fora: confere a forma antes de aceitar
export function valido(p) {
  return !!p && typeof p === "object" && !Array.isArray(p)
    && Number.isFinite(p.xp) && p.xp >= 0
    && !!p.sequencia && Number.isInteger(p.sequencia.dias) && p.sequencia.dias >= 0
    && (p.sequencia.ultimoDia === null || /^\d{4}-\d{2}-\d{2}$/.test(p.sequencia.ultimoDia))
    && !!p.licoes && typeof p.licoes === "object" && !Array.isArray(p.licoes)
    && Array.isArray(p.respostas);
}

export function carregar(armazem = localStorage) {
  try {
    const p = JSON.parse(armazem.getItem(CHAVE));
    return valido(p) ? p : vazio();
  } catch {
    return vazio();
  }
}
export const salvar = (p, armazem = localStorage) => armazem.setItem(CHAVE, JSON.stringify(p));

export function registrarResposta(p, { palavra, sistema, acertou }, dia = hoje()) {
  return { ...p, respostas: [...p.respostas, { palavra, sistema, acertou, data: dia }].slice(-LIMITE) };
}

export function concluirLicao(p, licaoId, acertos, dia = hoje()) {
  const xpGanho = 10 + acertos;
  const { dias, ultimoDia } = p.sequencia;
  const novosDias = ultimoDia === dia ? dias : ultimoDia === ontemDe(dia) ? dias + 1 : 1;
  const melhor = Math.max(acertos, p.licoes[licaoId]?.melhor ?? 0);
  return {
    xpGanho,
    progresso: {
      ...p,
      xp: p.xp + xpGanho,
      sequencia: { dias: novosDias, ultimoDia: dia },
      licoes: { ...p.licoes, [licaoId]: { concluida: true, melhor } },
    },
  };
}

export function sequenciaAtual(p, dia = hoje()) {
  const { dias, ultimoDia } = p.sequencia;
  return ultimoDia === dia || ultimoDia === ontemDe(dia) ? dias : 0;
}

export const liberada = (trilha, p, indice) => indice === 0 || !!p.licoes[trilha.licoes[indice - 1].id]?.concluida;

export const exportar = p => JSON.stringify(p, null, 2);
export function importar(texto) {
  const p = JSON.parse(texto);
  if (!valido(p)) throw new Error("Arquivo de progresso inválido.");
  return p;
}
```
`app/src/sessao.js`:
```js
export const itensDa = licao => licao.palavras.map(p => (typeof p === "string" ? { palavra: p } : p));

export function embaralhar(lista, rng = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// questões pares = ler (sinal → palavra), ímpares = papel; distratores vêm desta lição e das anteriores
export function montarSessao(trilha, indice, rng = Math.random, total = 10) {
  const itens = itensDa(trilha.licoes[indice]);
  const pool = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
  const ordem = [];
  while (ordem.length < total) ordem.push(...embaralhar(itens, rng));
  return ordem.slice(0, total).map((item, k) => k % 2 === 0
    ? { tipo: "ler", item, opcoes: embaralhar([item.palavra, ...embaralhar(pool.filter(w => w !== item.palavra), rng).slice(0, 3)], rng) }
    : { tipo: "papel", item });
}
```
(O teste de conteúdo garante pelo menos 6 palavras por lição, então o `while` sempre termina e sempre há 3 distratores.)

- [ ] **Passo 4: rodar e ver passar**

Rodar: `npm test`
Esperado: PASS em todos os arquivos.

---

### Tarefa 5: casca do app — Início, Mapa, Perfil e estilo

**Arquivos:**
- Modificar: `app/src/App.jsx` (trocar o provisório)
- Criar: `app/src/telas/Inicio.jsx`, `app/src/telas/Mapa.jsx`, `app/src/telas/Perfil.jsx`, `app/src/index.css` (preencher)
- Criar (provisórios, a Tarefa 6 troca): `app/src/telas/Sessao.jsx`, `app/src/telas/Fim.jsx`

**Interfaces:**
- Consome: `trilhas`, `acharLicao` (Tarefa 3); funções de `progresso.js` (Tarefa 4).
- Produz: rotas `#/`, `#/trilha/<id>`, `#/licao/<id>`, `#/fim`, `#/perfil`. Props: `Sessao({ trilha, licao, indice, progresso, atualizar, aoTerminar })`, `Fim({ resultado, progresso })`, sendo `resultado = { trilhaId, titulo, acertos, total, xpGanho }`; `atualizar(p)` salva e troca o estado.

- [ ] **Passo 1: App com navegação por hash**

`app/src/App.jsx`:
```jsx
import { useEffect, useState } from "react";
import { trilhas, acharLicao } from "./trilhas/index.js";
import { carregar, salvar, liberada } from "./progresso.js";
import Inicio from "./telas/Inicio.jsx";
import Mapa from "./telas/Mapa.jsx";
import Sessao from "./telas/Sessao.jsx";
import Fim from "./telas/Fim.jsx";
import Perfil from "./telas/Perfil.jsx";

const rota = () => location.hash.replace(/^#\/?/, "").split("/");

export default function App() {
  const [[tela, id], setRota] = useState(rota);
  const [progresso, setProgresso] = useState(() => carregar());
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    const mudou = () => { setRota(rota()); scrollTo(0, 0); };
    addEventListener("hashchange", mudou);
    return () => removeEventListener("hashchange", mudou);
  }, []);

  const atualizar = p => { salvar(p); setProgresso(p); };

  if (tela === "trilha" && trilhas[id]) return <Mapa trilha={trilhas[id]} progresso={progresso} />;
  if (tela === "licao") {
    const achado = acharLicao(id);
    if (achado && liberada(achado.trilha, progresso, achado.indice)) {
      return <Sessao key={id} {...achado} progresso={progresso} atualizar={atualizar}
        aoTerminar={r => { setResultado(r); location.hash = "#/fim"; }} />;
    }
  }
  if (tela === "fim" && resultado) return <Fim resultado={resultado} progresso={progresso} />;
  if (tela === "perfil") return <Perfil progresso={progresso} atualizar={atualizar} />;
  return <Inicio progresso={progresso} />;
}
```
Provisórios:
```jsx
// app/src/telas/Sessao.jsx
export default function Sessao({ licao }) { return <main><p>{licao.titulo}</p></main>; }
```
```jsx
// app/src/telas/Fim.jsx
export default function Fim() { return <main><p>Fim</p></main>; }
```

- [ ] **Passo 2: Início e Mapa**

`app/src/telas/Inicio.jsx`:
```jsx
import { trilhas } from "../trilhas/index.js";
import { sequenciaAtual } from "../progresso.js";

export default function Inicio({ progresso }) {
  return (
    <main>
      <header className="topo">
        <h1>Taquigrafia</h1>
        <a href="#/perfil" aria-label="Perfil">🔥 {sequenciaAtual(progresso)} · ⭐ {progresso.xp} XP</a>
      </header>
      <p>Escolha uma trilha.</p>
      {Object.values(trilhas).map(t => {
        const feitas = t.licoes.filter(l => progresso.licoes[l.id]?.concluida).length;
        return (
          <a key={t.id} className="cartao" href={`#/trilha/${t.id}`}>
            <h2>{t.nome}</h2>
            <p>{t.descricao}</p>
            <small>{feitas} de {t.licoes.length} lições</small>
          </a>
        );
      })}
      <p className="aviso">Os sinais foram desenhados por nós e ainda estão em revisão.</p>
    </main>
  );
}
```
`app/src/telas/Mapa.jsx`:
```jsx
import { liberada } from "../progresso.js";

export default function Mapa({ trilha, progresso }) {
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{trilha.nome}</h1></header>
      <ol className="mapa">
        {trilha.licoes.map((l, i) => {
          const feita = progresso.licoes[l.id]?.concluida;
          const livre = liberada(trilha, progresso, i);
          return (
            <li key={l.id} className={feita ? "concluida" : livre ? "disponivel" : "bloqueada"}>
              {livre
                ? <a href={`#/licao/${l.id}`}>{feita ? "✓" : i + 1}<span>{l.titulo}</span></a>
                : <span aria-disabled="true">🔒<span>{l.titulo}</span></span>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
```

- [ ] **Passo 3: Perfil**

`app/src/telas/Perfil.jsx`:
```jsx
import { useState } from "react";
import { exportar, importar, vazio, hoje, sequenciaAtual } from "../progresso.js";

export default function Perfil({ progresso, atualizar }) {
  const [msg, setMsg] = useState("");

  function baixar() {
    const url = URL.createObjectURL(new Blob([exportar(progresso)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `taquigrafia-progresso-${hoje()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function abrir(ev) {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    try {
      atualizar(importar(await arquivo.text()));
      setMsg("Progresso importado.");
    } catch {
      setMsg("Arquivo inválido: nada foi alterado.");
    }
  }
  function zerar() {
    if (!confirm("Apagar todo o progresso deste navegador? Isso não pode ser desfeito.")) return;
    atualizar(vazio());
    setMsg("Progresso apagado.");
  }

  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Perfil</h1></header>
      <ul className="numeros">
        <li><strong>{progresso.xp}</strong> XP</li>
        <li><strong>{sequenciaAtual(progresso)}</strong> dias seguidos</li>
      </ul>
      <p>O progresso fica só neste navegador. Para usar em outro aparelho, exporte aqui e importe lá.</p>
      <div className="pilha">
        <button onClick={baixar}>Exportar progresso</button>
        <label className="botao">Importar progresso<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
        <button className="perigo" onClick={zerar}>Apagar progresso</button>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}
```

- [ ] **Passo 4: estilo celular primeiro**

`app/src/index.css` (paleta do protótipo):
```css
:root { --fundo: #faf8f4; --tinta: #1f1d1a; --suave: #6b655c; --borda: #d8d1c4; --destaque: #c2551c; --ok: #2f7d32; --erro: #b3261e; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--fundo); color: var(--tinta); font: 17px/1.45 system-ui, sans-serif; }
main { max-width: 560px; margin: 0 auto; padding: 12px 16px 96px; }
h1 { font-size: 22px; margin: 0; }
h2 { font-size: 19px; margin: 0 0 4px; }
p, small { color: var(--suave); }
a { color: inherit; }
button, .botao { font: inherit; min-height: 48px; padding: 10px 16px; border: 2px solid var(--borda); border-radius: 14px; background: #fff; color: inherit; cursor: pointer; text-align: center; display: block; width: 100%; }
button:disabled { cursor: default; }
.principal { background: var(--destaque); border-color: var(--destaque); color: #fff; font-weight: 600; text-decoration: none; }
.perigo { color: var(--erro); }
.topo { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; }
.topo a { text-decoration: none; min-width: 44px; min-height: 44px; display: flex; align-items: center; }
.cartao { display: block; text-decoration: none; padding: 16px; margin: 12px 0; background: #fff; border: 2px solid var(--borda); border-radius: 16px; }
.aviso { font-size: 14px; }
.mapa { list-style: none; padding: 0; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.mapa li > * { display: flex; flex-direction: column; align-items: center; gap: 6px; text-decoration: none; font-size: 22px; font-weight: 700; }
.mapa li > * > span { font-size: 15px; font-weight: 400; color: var(--suave); text-align: center; max-width: 240px; }
.mapa .bloqueada > * { color: var(--borda); }
.mapa .disponivel > a { color: var(--destaque); }
.mapa .concluida > a { color: var(--ok); }
.mapa li:nth-child(odd) { transform: translateX(-40px); }
.mapa li:nth-child(even) { transform: translateX(40px); }
.numeros { list-style: none; padding: 0; display: flex; gap: 12px; }
.numeros li { flex: 1; padding: 12px; background: #fff; border: 2px solid var(--borda); border-radius: 14px; text-align: center; color: var(--suave); }
.numeros strong { display: block; font-size: 26px; color: var(--tinta); }
.pilha { display: grid; gap: 10px; }
```

- [ ] **Passo 5: conferir no navegador**

Rodar: `npm run dev` e abrir `http://localhost:5173` com tela de 375×812.
Esperado: o Início mostra as duas trilhas com "0 de N lições". O Mapa mostra a lição 1 disponível e as outras com 🔒. Tocar na lição 1 abre a sessão provisória com o título. Abrir `#/licao/maron-3` direto cai no Início, porque a lição está bloqueada. O Perfil exporta um arquivo `.json`; importar um arquivo qualquer mostra "Arquivo inválido: nada foi alterado.".

Rodar também: `npm test`. Esperado: PASS.

---

### Tarefa 6: sinal animado, exercícios, sessão e fim

**Arquivos:**
- Criar: `app/src/Sinal.jsx`, `app/src/exercicios/Ler.jsx`, `app/src/exercicios/Papel.jsx`, `app/src/exercicios/Retorno.jsx`
- Modificar: `app/src/telas/Sessao.jsx`, `app/src/telas/Fim.jsx` (trocar os provisórios), `app/src/index.css` (acrescentar)

**Interfaces:**
- Consome: `tracar` (Tarefa 2), `montarSessao` (Tarefa 4), `registrarResposta`, `concluirLicao`, `sequenciaAtual` (Tarefa 4), props da Tarefa 5.
- Produz: `<Sinal sistema item />`; `<Ler questao sistema aoResponder(acertou) />`; `<Papel questao sistema aoResponder(acertou) />`.

- [ ] **Passo 1: componente Sinal**

`app/src/Sinal.jsx`. A animação vem de `animar` em `sinais.html` (l.578):
```jsx
import { useEffect, useMemo, useRef } from "react";
import { tracar } from "./motor/index.js";

// cada traço é um path com pathLength=1, revelado em ordem por stroke-dashoffset
function animar(svg) {
  let atraso = 0;
  for (const p of svg.querySelectorAll("path")) {
    const dur = Math.max(250, p.getTotalLength() * 8);
    p.getAnimations().forEach(a => a.cancel());
    p.animate([{ strokeDasharray: "1 2", strokeDashoffset: 1, visibility: "visible" },
               { strokeDasharray: "1 2", strokeDashoffset: 0, visibility: "visible" }],
              { duration: dur, delay: atraso, fill: "backwards" });
    if (atraso) p.animate([{ visibility: "hidden" }, { visibility: "hidden" }], { duration: atraso });
    atraso += dur + 200;
  }
}

export default function Sinal({ sistema, item }) {
  const ref = useRef(null);
  const m = useMemo(() => tracar(sistema, item).montado, [sistema, item]);
  useEffect(() => { if (ref.current) animar(ref.current); }, [m]);
  if (!m) return <p>Sem desenho para esta palavra.</p>;

  const [x0, y0, x1, y1] = m.caixa, w = x1 - x0 + 24, h = y1 - y0 + 24;
  const [ix, iy] = m.postos[0].inicio;
  return (
    <button type="button" className="sinal" onClick={() => animar(ref.current)} aria-label="Repetir a animação do traçado">
      <svg ref={ref} viewBox={`${x0 - 12} ${y0 - 12} ${w} ${h}`} aria-hidden="true">
        {m.postos.map((p, i) => (
          <g key={i} transform={`translate(${p.dx} ${p.dy}) scale(${p.s})`}>
            {p.t.map((d, j) => <path key={j} d={d} pathLength="1" />)}
          </g>
        ))}
        {m.extras.map((d, i) => <path key={`e${i}`} d={d} pathLength="1" />)}
        <circle className="inicio" cx={ix} cy={iy} r="4" />
      </svg>
    </button>
  );
}
```

- [ ] **Passo 2: exercícios**

`app/src/exercicios/Retorno.jsx`:
```jsx
export default function Retorno({ certo, resposta, aoContinuar }) {
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{certo ? "Correto!" : `Resposta: ${resposta}`}</strong>
      <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>
    </footer>
  );
}
```
`app/src/exercicios/Ler.jsx`:
```jsx
import { useState } from "react";
import Sinal from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

export default function Ler({ questao, sistema, aoResponder }) {
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  const { item, opcoes } = questao;
  const certo = escolha === item.palavra;
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === item.palavra ? "certa" : o === escolha ? "errada" : "";

  return (
    <section className="exercicio">
      <h2>Que palavra é esta?</h2>
      <Sinal sistema={sistema} item={item} />
      <div className="opcoes">
        {opcoes.map(o => (
          <button key={o} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)}>{o}</button>
        ))}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={item.palavra} aoContinuar={() => aoResponder(certo)} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}
```
`app/src/exercicios/Papel.jsx`:
```jsx
import { useState } from "react";
import Sinal from "../Sinal.jsx";

export default function Papel({ questao, sistema, aoResponder }) {
  const [revelado, setRevelado] = useState(false);
  return (
    <section className="exercicio">
      <h2>Escreva no papel</h2>
      <p className="palavra">{questao.item.palavra}</p>
      {revelado ? (
        <>
          <Sinal sistema={sistema} item={questao.item} />
          <footer className="retorno">
            <p>O seu traçado ficou igual?</p>
            <div className="duplo">
              <button className="errada" onClick={() => aoResponder(false)}>Errei</button>
              <button className="certa" onClick={() => aoResponder(true)}>Acertei</button>
            </div>
          </footer>
        </>
      ) : (
        <footer className="retorno"><button className="principal" onClick={() => setRevelado(true)}>Revelar</button></footer>
      )}
    </section>
  );
}
```

- [ ] **Passo 3: Sessão e Fim de verdade**

`app/src/telas/Sessao.jsx`:
```jsx
import { useState } from "react";
import { montarSessao } from "../sessao.js";
import { registrarResposta, concluirLicao } from "../progresso.js";
import Ler from "../exercicios/Ler.jsx";
import Papel from "../exercicios/Papel.jsx";

export default function Sessao({ trilha, licao, indice, progresso, atualizar, aoTerminar }) {
  const [questoes] = useState(() => montarSessao(trilha, indice));
  const [k, setK] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const q = questoes[k];

  function responder(acertou) {
    const p = registrarResposta(progresso, { palavra: q.item.palavra, sistema: trilha.id, acertou });
    const n = acertos + (acertou ? 1 : 0);
    if (k + 1 < questoes.length) {
      atualizar(p);
      setAcertos(n);
      setK(k + 1);
      return;
    }
    const { progresso: final, xpGanho } = concluirLicao(p, licao.id, n);
    atualizar(final);
    aoTerminar({ trilhaId: trilha.id, titulo: licao.titulo, acertos: n, total: questoes.length, xpGanho });
  }

  const Exercicio = q.tipo === "ler" ? Ler : Papel;
  return (
    <main className="sessao">
      <header className="topo">
        <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
        <progress value={k} max={questoes.length} aria-label={`Questão ${k + 1} de ${questoes.length}`} />
      </header>
      <details className="regra" open={k === 0}>
        <summary>{licao.titulo}</summary>
        <p>{licao.regra}</p>
      </details>
      <Exercicio key={k} questao={q} sistema={trilha.id} aoResponder={responder} />
    </main>
  );
}
```
`app/src/telas/Fim.jsx`:
```jsx
import { sequenciaAtual } from "../progresso.js";

export default function Fim({ resultado, progresso }) {
  const { trilhaId, titulo, acertos, total, xpGanho } = resultado;
  return (
    <main className="fim">
      <h1>Lição concluída!</h1>
      <p>{titulo}</p>
      <ul className="numeros">
        <li><strong>+{xpGanho}</strong> XP</li>
        <li><strong>{acertos}/{total}</strong> acertos</li>
        <li><strong>🔥 {sequenciaAtual(progresso)}</strong> dias seguidos</li>
      </ul>
      <a className="botao principal" href={`#/trilha/${trilhaId}`}>Continuar</a>
    </main>
  );
}
```

- [ ] **Passo 4: estilo dos exercícios**

Acrescentar ao fim de `app/src/index.css`:
```css
.sessao progress { flex: 1; height: 14px; accent-color: var(--destaque); }
.regra { margin: 8px 0 16px; padding: 10px 14px; background: #fff; border: 2px solid var(--borda); border-radius: 14px; }
.regra summary { font-weight: 600; cursor: pointer; min-height: 32px; }
.exercicio h2 { margin: 8px 0 12px; }
.sinal { padding: 16px; margin: 0 0 16px; }
.sinal svg { display: block; margin: 0 auto; width: 100%; max-height: 180px; }
.sinal path { fill: none; stroke: var(--tinta); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.sinal .inicio { fill: var(--destaque); }
.palavra { font-size: 34px; font-weight: 700; color: var(--tinta); text-align: center; margin: 24px 0; }
.opcoes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.escolhida { border-color: var(--destaque); }
.certa { border-color: var(--ok); color: var(--ok); }
.errada { border-color: var(--erro); color: var(--erro); }
.retorno { position: fixed; left: 0; right: 0; bottom: 0; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--fundo); border-top: 2px solid var(--borda); display: grid; gap: 8px; max-width: 560px; margin: 0 auto; }
.retorno.ok { background: #e6f2e6; }
.retorno.erro { background: #f7e3e1; }
.retorno p { margin: 0; text-align: center; }
.duplo { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fim { text-align: center; }
.fim h1 { margin-top: 32px; }
```

- [ ] **Passo 5: conferir no navegador**

Rodar: `npm run dev`, tela de 375×812.
Esperado:
1. Na lição 1 do Maron, a questão 1 é "Que palavra é esta?". O traçado anima, e tocar nele repete a animação.
2. **Verificar** fica desligado até escolher uma opção. Depois de verificar, a opção certa fica verde e a errada fica vermelha.
3. A questão 2 é "Escreva no papel": **Revelar** mostra o traçado, e **Errei**/**Acertei** avançam.
4. Depois de 10 questões, a tela de fim mostra +XP, acertos e 🔥 1.
5. **Continuar** volta ao Mapa com a lição 1 marcada ✓ e a lição 2 liberada.
6. Repetir com a lição 1 do Gregg.

Rodar também: `npm test`. Esperado: PASS.

---

### Tarefa 7: verificação final e documentação

**Arquivos:**
- Criar: `.claude/launch.json` (raiz)
- Modificar: `docs/retomada.md`, `docs/roadmap.md`, `CLAUDE.md`, `README.md`

- [ ] **Passo 1: configuração de preview**

`.claude/launch.json`:
```json
{
  "version": "0.0.1",
  "configurations": [
    { "name": "app", "runtimeExecutable": "npm", "runtimeArgs": ["--prefix", "app", "run", "dev"], "port": 5173 }
  ]
}
```

- [ ] **Passo 2: verificação completa (da spec)**

1. `npm test` em `app/`: tudo PASS.
2. `npm run build` em `app/`: sem erro.
3. `preview_start` com `app`, `resize_window` mobile, e então:
   - fazer 1 lição Maron e 1 lição Gregg do começo ao fim;
   - recarregar a página e conferir que XP, 🔥 e ✓ continuam;
   - no Perfil: exportar, apagar (confirmar), conferir que voltou a 0, importar o arquivo e conferir que XP e lições voltaram.
4. `read_console_messages` com `onlyErrors`: nenhum erro.

- [ ] **Passo 3: documentação**

- `docs/retomada.md`: na seção "Site", registrar que o subprojeto 1 está pronto em `app/`, mostrar como rodar (`cd app`, `npm install`, `npm run dev`, `npm test`) e dizer que o próximo é o subprojeto 2 (sinais SVG).
- `docs/roadmap.md`: marcar `[x]` no subprojeto 1.
- `CLAUDE.md`: trocar "Não há código do site ainda" por "Código do site em `app/` (Vite + React); ver `docs/retomada.md`".
- `README.md`: acrescentar a seção "App" com os mesmos 3 comandos.
