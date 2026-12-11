import { describe, it, expect } from "vitest";
import { vazio, registrarResposta, concluirLicao, pendentes, valido } from "../src/progresso.js";
import { montarRevisao } from "../src/sessao.js";
import { trilhas } from "../src/trilhas/index.js";

const resp = (p, palavra, acertou, dia) => registrarResposta(p, { palavra, sistema: "maron", acertou }, dia);

describe("revisão espaçada", () => {
  it("acerto empurra a próxima revisão: 1, 2, 4 dias", () => {
    let p = resp(vazio(), "bata", true, "2026-01-01");
    expect(p.revisao["maron:bata"]).toEqual({ caixa: 1, proxima: "2026-01-02" });
    p = resp(p, "bata", true, "2026-01-02");
    expect(p.revisao["maron:bata"]).toEqual({ caixa: 2, proxima: "2026-01-04" });
    p = resp(p, "bata", true, "2026-01-04");
    expect(p.revisao["maron:bata"].proxima).toBe("2026-01-08");
  });

  it("erro volta para a caixa 0 e fica pendente no mesmo dia", () => {
    let p = resp(vazio(), "bata", true, "2026-01-01");
    p = resp(p, "bata", false, "2026-01-02");
    expect(p.revisao["maron:bata"]).toEqual({ caixa: 0, proxima: "2026-01-02" });
  });

  it("pendentes: só as vencidas, do sistema pedido, as mais atrasadas primeiro", () => {
    let p = resp(vazio(), "bata", true, "2026-01-01"); // vence 01-02
    p = resp(p, "dado", false, "2026-01-01"); // vence 01-01
    p = registrarResposta(p, { palavra: "cama", sistema: "gregg", acertou: false }, "2026-01-01");
    expect(pendentes(p, "maron", "2026-01-01")).toEqual(["dado"]);
    expect(pendentes(p, "maron", "2026-01-02")).toEqual(["dado", "bata"]);
  });

  it("progresso antigo sem revisao continua válido", () => {
    const p = vazio();
    delete p.revisao;
    expect(valido(p)).toBe(true);
    expect(pendentes(p, "maron", "2026-01-01")).toEqual([]);
    expect(resp(p, "bata", true, "2026-01-01").revisao["maron:bata"].caixa).toBe(1);
  });

  it("revisar dá XP e sequência sem marcar lição", () => {
    const { progresso, xpGanho } = concluirLicao(vazio(), null, 5, "2026-01-01");
    expect(xpGanho).toBe(15);
    expect(progresso.licoes).toEqual({});
    expect(progresso.sequencia.dias).toBe(1);
  });

  it("montarRevisao usa os itens da trilha (com sinais) e alterna ler/tela", () => {
    const q = montarRevisao(trilhas.gregg, ["cama", "sala", "sumiu"], () => 0.3);
    expect(q.map(x => x.item.palavra)).toEqual(["cama", "sala"]); // palavra fora da trilha é ignorada
    expect(q[0].item.sinais).toEqual(["K", "A", "M", "A"]);
    expect(q.map(x => x.tipo)).toEqual(["ler", "tela"]);
    expect(q[0].opcoes).toContain("cama");
    expect(q[0].opcoes).toHaveLength(4);
  });
});
