import { describe, it, test, expect } from "vitest";
import { diagnosticar, ler, traduzir, linhaDoPath, compr, base, linhasDe } from "../src/motor/leitura.js";
import { tracar, ligar, adiantadas } from "../src/motor/index.js";

const gerador = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
// mão simulada: tremor suave (ondas de período longo), escala, posição e leve inclinação
export function mao(montado, rnd, { tremor = 1.6, escala = 1.07, giro = 0 } = {}) {
  const principais = montado.postos.flatMap(p => p.t.map((d, j) => ({ j, l: linhaDoPath(d).map(([x, y]) => [x * p.s + p.dx, y * p.s + p.dy]), liga: p.pos === "liga" && j === 0 })));
  const marcas = principais.filter(x => x.j > 0 || compr(x.l) < 9).map(x => x.l), tracos = [];
  for (const x of principais.filter(x => x.j === 0 && compr(x.l) >= 9)) x.liga && tracos.length ? tracos.at(-1).push(...x.l.slice(1)) : tracos.push([...x.l]);
  const f = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6], c = Math.cos(giro), s = Math.sin(giro);
  let ac = 0;
  return [...tracos, ...marcas].map(t => t.map(([x, y], i) => {
    if (i) ac += Math.hypot(x - t[i - 1][0], y - t[i - 1][1]);
    const X = x + tremor * (Math.sin(ac / 17 + f[0]) + Math.sin(ac / 41 + f[1])), Y = y + tremor * (Math.sin(ac / 19 + f[2]) + Math.sin(ac / 37 + f[3]));
    return [(X * c - Y * s) * escala + 40, (X * s + Y * c) * escala + 30];
  }));
}
const w = (palavra, cap = 18) => tracar("gregg", { palavra, cap });
const PALAVRAS = "casa mala gato lata pata bala faca vaca dama tela mel dica bola lua uva muda gato calda tampa mesa escola nação filho banho carro manga banco contar falando ligado somente garagem pai saia leite mão melão país água tenda tempo vento menino dedo gente meses carta porta cantar comer forma subir desligar contrato interno superar jogador vendedor criança canal amável possível cultura telegrama político fotógrafo".split(" ");

describe("diagnóstico por sinal", () => {
  it("palavra bem escrita: todos os sinais certos, em vários tamanhos e com tremor", () => {
    const rnd = gerador(3); let total = 0, certas = 0; const falhas = [];
    for (const p of PALAVRAS) for (const escala of [0.8, 1.07, 1.6]) {
      const m = w(p).montado, d = diagnosticar(mao(m, rnd, { escala, giro: (rnd() - 0.5) * 0.16 }), m);
      total += d.partes.length; certas += d.partes.filter(x => x.ok).length;
      if (!d.certo) falhas.push(`${p}@${escala}: ${d.partes.filter(x => !x.ok).map(x => `${x.rotulo} ${x.texto} ${x.erro ?? ""}`).join("; ")} ${d.avisos}`);
    }
    if (process.env.VER) console.error(certas, total, falhas.length, falhas.slice(0, 60).join("\n"));
    expect(certas / total).toBeGreaterThan(0.97);
  });
  it("um sinal trocado: aponta esse sinal e não culpa os outros", () => {
    const TROCA = { K: "G", G: "K", R: "L", L: "R", N: "M", M: "N", T: "D", D: "T", P: "B", B: "P", F: "V", V: "F", A: "Ê", "Ê": "A", K2: "R", T2: "N", P2: "F" };
    const rnd = gerador(5); let n = 0, achou = 0, inocentes = 0, culpados = 0; const falhas = [];
    for (const p of PALAVRAS) {
      const { rotulos, montado } = w(p);
      rotulos.forEach((r, i) => {
        const novo = TROCA[r]; if (!novo || rotulos.length < 3 || montado.postos.some(x => x.pos !== "liga")) return;
        const outro = ligar(rotulos.map((x, k) => (k === i ? novo : x)));
        const d = diagnosticar(mao(outro, rnd), montado);
        n++; if (!d.partes[i].ok) achou++; else falhas.push(`${p}: ${r}->${novo} passou (${d.partes[i].erro}) ${d.sobras.length}`);
        d.partes.forEach((x, k) => { if (k !== i) { inocentes++; if (!x.ok) { culpados++; falhas.push(`${p}: ${r}->${novo} culpou ${x.rotulo} ${x.texto} ${x.erro}`); } } });
      });
    }
    if (process.env.VER) console.error(n, achou, inocentes, culpados, falhas.slice(0, 60).join("\n"));
    expect(achou / n).toBeGreaterThan(0.9);
    expect(culpados / inocentes).toBeLessThan(0.08);
  });
  it("sinal que falta e sinal a mais", () => {
    const rnd = gerador(8); let n = 0, achou = 0, exato = 0, m = 0, extra = 0; const falhas = [];
    for (const p of PALAVRAS) {
      const { rotulos, montado } = w(p);
      if (rotulos.length < 3 || montado.postos.some(x => x.pos !== "liga") || montado.postos.length !== rotulos.length) continue;
      rotulos.forEach((r, i) => {
        const d = diagnosticar(mao(ligar(rotulos.filter((_, k) => k !== i)), rnd), montado);
        n++; if (!d.certo) achou++;
        if (!d.partes[i].ok && d.partes.filter(x => !x.ok).length === 1) exato++; else if (rotulos[i - 1] !== r && rotulos[i + 1] !== r) falhas.push(`${p} sem ${r}: ${d.partes.map(x => x.rotulo + (x.ok ? "" : "✗")).join(" ")}`);
      });
      const d = diagnosticar(mao(ligar([...rotulos, "K"]), rnd), montado);
      m++; if (!d.certo) extra++; else falhas.push(`${p} + K passou`);
    }
    if (process.env.VER) console.error("falta", n, achou, exato, "extra", m, extra, falhas.slice(0, 40).join("\n"));
    expect(achou / n).toBeGreaterThan(0.93);
    expect(exato / n).toBeGreaterThan(0.75);
    expect(extra / m).toBeGreaterThan(0.95);
  });
});

describe("leitura livre", () => {
  it("lê os sinais sem saber a palavra", () => {
    const rnd = gerador(9); let n = 0, ok = 0, ms = 0; const falhas = [];
    for (const p of PALAVRAS) {
      const { montado, rotulos } = w(p), t0 = performance.now(), r = ler(mao(montado, rnd));
      ms = Math.max(ms, performance.now() - t0);
      const a = rotulos.filter(x => x !== "-ANDO").map(base), b = r.sinais.map(x => base(x.rotulo));
      const dp = a.map(() => []); const lev = (i, j) => (i < 0 ? j + 1 : j < 0 ? i + 1 : (dp[i][j] ??= Math.min(lev(i - 1, j) + 1, lev(i, j - 1) + 1, lev(i - 1, j - 1) + (a[i] === b[j] ? 0 : 1))));
      const e = lev(a.length - 1, b.length - 1); n += a.length; ok += Math.max(0, a.length - e);
      if (e) falhas.push(`${p}: ${a.join(" ")} | ${b.join(" ")}`);
    }
    if (process.env.VER) console.error(ok, n, "max ms", ms, falhas.join("\n"));
    expect(ok / n).toBeGreaterThan(0.85);
  });
});

describe("ao vivo", () => {
  it("no meio da palavra: o que já foi escrito está certo, o resto espera", () => {
    const rnd = gerador(4); let n = 0, ok = 0; const falhas = [];
    for (const p of "casa mala lata bola faca tela banho vento".split(" ")) {
      const m = w(p).montado, t = mao(m, rnd), corte = Math.round(t[0].length * 0.6), d = diagnosticar([t[0].slice(0, corte)], m, { parcial: true });
      n++; const escritas = d.partes.filter(x => x.tipo !== "espera");
      if (d.partes[0].ok && escritas.filter(x => !x.ok).length <= 1 && d.partes.at(-1).tipo === "espera") ok++; else falhas.push(p + JSON.stringify(d.partes.map(x => [x.rotulo, x.ok, x.tipo, x.texto])));
    }
    if (process.env.VER) console.error(ok, n, falhas.join("\n"));
    expect(ok / n).toBeGreaterThan(0.8);
  });
  it("traduz: a palavra escrita vem em primeiro entre as conhecidas", () => {
    const rnd = gerador(6), nomes = [...new Set(PALAVRAS)];
    const vocab = nomes.map(palavra => ({ palavra, ids: w(palavra).rotulos, montado: () => w(palavra).montado }));
    let ok = 0, ms = 0; const falhas = [];
    for (const p of nomes) { const t0 = performance.now(), r = traduzir(mao(w(p).montado, rnd), vocab); ms = Math.max(ms, performance.now() - t0); if (r.palavras[0]?.palavra === p) ok++; else falhas.push(`${p}: ${r.palavras.map(x => x.palavra + x.custo.toFixed(1))}`); }
    if (process.env.VER) console.error(ok, nomes.length, ms, falhas.join("\n"));
    expect(ok / nomes.length).toBeGreaterThan(0.9);
  });
  it("sinal sozinho: a pauta separa o curto do longo; ao contrário é apontado", () => {
    const T = tracar("gregg", { palavra: "T", sinais: ["T"] }).montado, l = (k, inv) => { const p = [[0, 0], [38 * k * 1.07, -26 * k * 1.07]]; return [inv ? p.reverse() : p]; };
    expect(diagnosticar(l(1), T).certo).toBe(true);
    expect(diagnosticar(l(2), T).partes[0].parece).toBe("D");
    expect(diagnosticar(l(1, true), T).partes[0].tipo).toBe("sentido");
  });
});

// a forma curta de capítulos adiante vale, mas não pode esconder um sinal trocado na forma da lição
test("sinal trocado não passa como forma curta", () => {
  const px = m => [linhasDe(m).flat().map(([x, y]) => [x * 1.07 + 100, y * 1.07 + 100])];
  for (const [palavra, trocado] of [["alargar", "A R A R G A R"], ["carta", "G A R T A"], ["tratar", "D R A T A R"]]) {
    const formas = adiantadas("gregg", { palavra, cap: 1, estrito: true }).formas;
    expect(formas.length).toBeGreaterThan(0);
    for (const f of formas) {
      expect(diagnosticar(px(f.montado), f.montado).certo, palavra).toBe(true);
      expect(diagnosticar(px(ligar(trocado.split(" "))), f.montado).certo, `${palavra} trocada`).toBe(false);
    }
  }
});
