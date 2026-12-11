import { describe, it, expect } from "vitest";
import { motorGregg } from "../src/motor/gregg.js";
import { trilhas } from "../src/trilhas/index.js";
import { tracar } from "../src/motor/index.js";

const ids = w => motorGregg(w).itens.map(i => i.rotulo);
// o motor não sabe se o e/o sem acento é aberto ou fechado: compara sem a qualidade
const sem = l => l.map(s => (/^[ÉÊ]$/.test(s) ? "E" : /^[ÓÔO]$/.test(s) ? "O" : s));

describe("motor Gregg", () => {
  it("reproduz as palavras escolhidas à mão (sem a qualidade da vogal)", () => {
    for (const l of trilhas.gregg.licoes)
      for (const p of l.palavras.filter(p => p.sinais)) expect(sem(ids(p.palavra)), p.palavra).toEqual(sem(p.sinais));
  });

  it("o acento escolhe a qualidade", () => {
    expect(ids("café")).toEqual(["K", "A", "F", "É"]);
    expect(ids("vovô")).toEqual(["V", "O", "V", "Ô"]);
    expect(ids("avó")).toEqual(["A", "V", "Ó"]);
  });

  it("-e final vira I; -o final depois de consoante cai", () => {
    expect(ids("leite")).toEqual(["L", "Ê", "I", "T", "I"]);
    expect(ids("gato")).toEqual(["G", "A", "T"]);
  });

  it("nasal com N, e M antes de P e B", () => {
    expect(ids("lã")).toEqual(["L", "A", "N"]);
    expect(ids("tampa")).toEqual(["T", "A", "M", "P", "A"]);
    expect(ids("canta")).toEqual(["K", "A", "N", "T", "A"]);
  });

  it("dígrafos e S", () => {
    expect(ids("chave")).toEqual(["X (som de ch)", "A", "V", "I"]);
    expect(ids("carro")).toEqual(["K", "A", "RR"]);
    expect(ids("malha")).toEqual(["M", "A", "LH", "A"]);
    expect(ids("casa")[2]).toMatch(/^S /);
    expect(ids("sala")[0]).toMatch(/^S /);
  });

  it("S segue o giro da curva vizinha (§38)", () => {
    // P gira para a esquerda; F para a direita: o S acompanha
    expect(ids("passa")[2]).not.toEqual(ids("fassa")[2]);
  });

  it("-ção, -são e -sião finais viram a reta pequena (§45)", () => {
    expect(ids("nação")).toEqual(["N", "A", "ÇÃO"]);
    expect(ids("fusão")).toEqual(["F", "U", "ÇÃO"]);
    expect(ids("ocasião")).toEqual(["O", "K", "A", "ÇÃO"]);
  });

  it("vogais combinadas ligam-se na ordem da pronúncia (§54)", () => {
    expect(ids("mau")).toEqual(["M", "A", "U"]);
    expect(ids("deu")).toEqual(["D", "Ê", "U"]);
    expect(ids("lua")).toEqual(["L", "U", "A"]);
  });

  it("AI e ÃE: o traço entra no círculo grande (§55); hiato com acento fica separado", () => {
    expect(ids("pai")).toEqual(["P", "AI"]);
    expect(ids("baile")).toEqual(["B", "AI", "L", "I"]);
    expect(ids("mãe")).toEqual(["M", "AI"]);
    expect(ids("país").slice(0, 3)).toEqual(["P", "A", "I"]);
  });

  it("E ou I antes de A: risco ou ponto dentro do círculo grande (§56); AIA: círculo dentro (§57)", () => {
    expect(ids("dia")).toEqual(["D", "IA"]);
    expect(ids("real")).toEqual(["RR", "EA", "L"]);
    expect(ids("saia")[1]).toBe("AIA");
    expect(ids("praia")).toEqual(["P", "R", "AIA"]);
  });

  it("-ão tônico tem sinal próprio; -am átono é só N; no plural só se acrescenta S (§59–60)", () => {
    expect(ids("pão")).toEqual(["P", "ÃO"]);
    expect(ids("mão")).toEqual(["M", "ÃO"]);
    expect(ids("falam")).toEqual(["F", "A", "L", "N"]);
    expect(ids("cães").slice(0, 2)).toEqual(["K", "ÃO"]);
    expect(ids("cães")[2]).toMatch(/^S /);
    expect(ids("leões").slice(0, 3)).toEqual(["L", "Ê", "ÃO"]);
    expect(ids("nações")).toEqual(["N", "A", "ÇÃO", "S (vírgula)"]);
  });

  it("regras do S vírgula (§40–42)", () => {
    expect(ids("sopa")[0]).toBe("S (vírgula)"); // §42: começa com so
    expect(ids("si")).toEqual(["S (vírgula)", "I"]); // §41: só S e círculo
    expect(ids("peixe").includes("S (esquerdo)")).toBe(false);
    expect(ids("caixas").at(-1)).toBe("S (vírgula)"); // §40: junto do X
  });

  it("tracar usa o motor quando o item não traz sinais", () => {
    const t = tracar("gregg", { palavra: "sala" });
    expect(t.montado).not.toBeNull();
    expect(t.avisos).toEqual([]);
  });
});
