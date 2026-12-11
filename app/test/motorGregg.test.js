import { describe, it, expect } from "vitest";
import { motorGregg } from "../src/motor/gregg.js";
import { trilhas } from "../src/trilhas/index.js";
import { tracar } from "../src/motor/index.js";

const ids = (w, ate) => motorGregg(w, { ate }).itens.map(i => i.rotulo);
// o motor não sabe se o e/o sem acento é aberto ou fechado: compara sem a qualidade
const sem = l => l.map(s => (/^[ÉÊ]$/.test(s) ? "E" : /^[ÓÔO]$/.test(s) ? "O" : s));

describe("motor Gregg", () => {
  it("reproduz as palavras escolhidas à mão (sem a qualidade da vogal)", () => {
    for (const l of trilhas.gregg.licoes)
      for (const p of l.palavras.filter(p => p.sinais)) expect(sem(ids(p.palavra, l.cap)), p.palavra).toEqual(sem(p.sinais));
  });

  it("regras de capítulos novos não mudam as lições antigas (snapshot)", () => {
    const todas = Object.fromEntries(trilhas.gregg.licoes.flatMap(l => l.palavras.map(p => p.palavra ?? p).map(w => [`${l.id} ${w}`, ids(w, l.cap).join(" ")])));
    expect(todas).toMatchSnapshot();
  });

  it("o acento escolhe a qualidade", () => {
    expect(ids("café")).toEqual(["K", "A", "F", "É"]);
    expect(ids("vovô")).toEqual(["V", "O", "V", "Ô"]);
    expect(ids("avó")).toEqual(["A", "V", "Ó"]);
  });

  it("sem acento, a tônica ganha timbre só pelas regras seguras; o resto fica neutro", () => {
    expect(ids("bola")[1]).toBe("Ó"); // -ola
    expect(ids("tela")[1]).toBe("É"); // -ela
    expect(ids("mesa")[1]).toBe("Ê"); // -esa
    expect(ids("nome")[1]).toBe("Ô"); // antes de M ou N
    expect(ids("amor")).toEqual(["A", "M", "Ô", "R"]); // -or
    expect(ids("farol").at(-2)).toBe("Ó"); // -ol
    expect(ids("nota")[1]).toBe("O"); // sem regra: neutro
  });

  it("-e final vira I; -o final depois de consoante cai", () => {
    expect(ids("leite")).toEqual(["L", "EI", "T", "I"]);
    expect(ids("gato")).toEqual(["G", "A", "T"]);
    expect(sem(ids("solo"))).toEqual(["S (vírgula)", "O", "L", "O"]); // §30: sem o -o seria "sol"
    expect(sem(ids("rolo")).at(-1)).toBe("O");
  });

  it("nasal com N, e M antes de P e B", () => {
    expect(ids("lã")).toEqual(["L", "A", "N"]);
    expect(ids("tampa")).toEqual(["T", "A", "M", "P", "A"]);
    expect(ids("banco")).toEqual(["B", "A", "N", "K"]);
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

  it("ei, ie e iei num círculo só, com ponto (E) e risco (I) (§58)", () => {
    expect(ids("leis")).toEqual(["L", "EI", "S (esquerdo)"]);
    expect(ids("fiel")).toEqual(["F", "IE", "L"]);
    expect(ids("crieis")).toEqual(["K", "R", "IEI", "S (esquerdo)"]);
    expect(ids("cliente")).toEqual(["K", "L", "I", "ENT"]); // o E de -ente continua no ENT
  });

  it("-ão para a esquerda depois de L ou R (§59)", () => {
    expect(ids("calarão").at(-1)).toBe("ÃO (esquerda)");
    expect(ids("melão").at(-1)).toBe("ÃO (esquerda)");
    expect(ids("limão").at(-1)).toBe("ÃO");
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

  it("consoantes combinadas: o E do meio some e o ângulo vira curva (§65)", () => {
    expect(ids("tenor")).toEqual(["TEN", "Ô", "R"]);
    expect(ids("temer")).toEqual(["TEM", "Ê", "R"]);
    expect(ids("vento")).toEqual(["V", "ENT"]);
    expect(ids("canta")).toEqual(["K", "A", "ENT", "A"]);
    expect(ids("manda")).toEqual(["M", "A", "ENT", "A"]);
  });

  it("D com F ou V, e J ou P com ent, num só movimento (§66)", () => {
    expect(ids("dever")).toEqual(["DEF", "Ê", "R"]);
    expect(ids("motivo")).toEqual(["M", "O", "DEF"]);
    expect(ids("gente")).toEqual(["JENT"]); // -nte: o -e final cai, como nas figuras de ente, dente e gente
    expect(ids("pentear")).toEqual(["JENT", "EA", "R"]);
  });

  it("men/mem, ted/ded/det e ses (§67)", () => {
    expect(ids("menino")).toEqual(["MEN", "I", "N"]);
    expect(ids("dedal")).toEqual(["TED", "A", "L"]);
    expect(ids("meses")).toEqual(["M", "Ê", "SES"]);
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
