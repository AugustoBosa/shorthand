import { describe, it, expect } from "vitest";
import { abreviar, esqueleto } from "../src/motor/abrev.js";
import licoes from "./fixtures/gregg-licoes.json"; // lições da 1ª trilha: corpus de regressão do motor
const trilhas = { gregg: licoes };
import { tracar } from "../src/motor/index.js";

const adicionais = trilhas.gregg.licoes.filter(l => l.adicional);

describe("abreviaturas (material adicional)", () => {
  it("a regra: sem vogais, só as primeiras consoantes; a vogal inicial fica", () => {
    expect(abreviar({ palavra: "governo" })).toEqual(["G", "V"]);
    expect(abreviar({ palavra: "primeiro", abrev: 3 })).toEqual(["P", "R", "M"]);
    expect(esqueleto("abril").join(" ")).toBe("A B R");
    expect(abreviar({ palavra: "que" })).toEqual(["K"]);
  });

  it("a família usa o sinal da base e o plural liga o S (§81–82)", () => {
    expect(abreviar({ palavra: "trabalhadores", base: "trabalho" })).toEqual([...abreviar({ palavra: "trabalho" }), "S (vírgula)"]);
    expect(abreviar({ palavra: "trabalhar", base: "trabalho" })).toEqual(abreviar({ palavra: "trabalho" }));
  });

  it("nas frases, palavra curta fica inteira e a longa abrevia", () => {
    const f = abreviar({ palavra: "o valor da conta" });
    expect(f.join(" ")).toContain("V L");
    expect(f.length).toBeGreaterThan(abreviar({ palavra: "valor" }).length + abreviar({ palavra: "conta" }).length); // o e da entram inteiros
  });

  it.each(adicionais.map(l => [l.id, l]))("%s: nenhuma abreviatura repete outra da mesma lição", (_, l) => {
    const vistos = new Map();
    for (const item of l.palavras) {
      if (item.base || /\s/.test(item.palavra)) continue; // família repete de propósito; frases são outro tipo
      const f = abreviar(item).join(" ");
      expect(vistos.get(f), `${item.palavra} = ${f} igual a ${vistos.get(f)}`).toBeUndefined();
      vistos.set(f, item.palavra);
    }
  });

  it("toda palavra das lições desenha", () => {
    for (const l of adicionais) for (const item of l.palavras) expect(tracar("gregg", { ...item, cap: l.cap }).montado, item.palavra).not.toBeNull();
  });
});
