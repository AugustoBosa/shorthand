import { describe, it, expect } from "vitest";
import { tracar } from "../src/motor/index.js";

const r = (palavra, cap, estrito) => tracar("gregg", { palavra, cap, estrito }).rotulos.join(" ");

describe("motor estrito", () => {
  it("-am átono só vira N a partir da lição 5", () => {
    expect(r("falam", 1, true)).not.toBe(r("falam", 5, true));
    expect(r("falam", 1, true).endsWith("A N")).toBe(true);
  });
  it("-o final só cai a partir da lição 3", () => {
    expect(r("dado", 1, true).split(" ").at(-1)).toMatch(/^[OÓÔ]/);
    expect(r("dado", 3, true).split(" ").at(-1)).toBe("D");
  });
  it("sem estrito nada muda (trilha antiga)", () => {
    expect(r("falam", 1, false)).toBe(r("falam", 5, false));
    expect(r("dado", 1, false)).toBe(r("dado", 3, false));
  });
});
