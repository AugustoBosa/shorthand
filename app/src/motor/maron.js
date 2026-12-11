import { escrita } from "./escrita.js";
import { maron } from "./sinais.js";
import { silabas } from "./fala.js";

// copiado de docs/ferramentas/sinais.html
// ---------- Maron ----------
const MA = { b: "B", p: "P", d: "D", g: "G", m: "M", n: "N", nh: "NH", lh: "LH", t: "T", f: "F", v: "V", k: "K",
  r: "R fraco", rr: "RR (forte)", s: "Ç", x: "CH", j: "J", l: "L", z: "Z" };
const TERMINAL = { r: "-ar -er -ir", s: "-as -es -is", l: "-al -el -il" };
export function motorMaron(palavra) {
  const e = escrita(maron), sil = silabas(palavra);
  let prox = null; // como a sílaba anterior (com N, S, R ou L) desloca esta
  sil.forEach((s, i) => {
    const fim = i === sil.length - 1, mod = prox || {};
    prox = null;
    const efeito = s.nas ? { s: .6, pos: "abaixo" } : s.coda === "s" ? { s: .6, pos: "acima" }
      : s.coda === "r" ? { s: .6, pos: "abaixo" } : s.coda === "l" ? { s: .6, pos: "cruza" } : null;
    const porque = s.nas ? "nasal" : s.coda.toUpperCase();
    if (!s.on.length && s.v) {
      if (i === 0 && !fim && efeito) {
        if (sil.length === 2 && (s.coda === "r" || s.coda === "l")) e.por(TERMINAL[s.coda], "terminal usado no começo");
        else prox = { ...efeito, s: sil.length === 2 ? 1 : .6, regra: `começo com ${porque} não se escreve` };
        return;
      }
      if (i > 0 && !fim) { e.ponto(1, `vogal ${s.v} no meio vira ponto`); return; }
      e.por({ ã: "A", õ: "O" }[s.v[0]] || s.v[0].toUpperCase(), `vogal ${fim ? "final" : "inicial"}`, mod);
      if (s.v.length > 1) e.ponto(s.v.length - 1, `${s.v}: ponto`);
    } else if (s.on.length) {
      if (fim && s.v === "ão" && s.on[0] === "s") { e.por("-ção -são", "terminação -ção/-são: dois pontos", mod); return; }
      if (s.on.length > 1) {
        e.por(["laço do encontro", ["M100 76 a5 5 0 1 0 0.1 0"]], `encontro ${s.on.join("")}: círculo antes do sinal (forma aproximada)`, mod);
        e.por(MA[s.on[0]], `sinal do ${s.on[0].toUpperCase()}`, mod.s ? { s: mod.s } : {});
        e.avisos.add("Encontro consonantal (lição 8): forma aproximada.");
      } else e.por(MA[s.on[0]], mod.regra ? `${s.on[0].toUpperCase()} pequeno: ${mod.regra}` : `sinal do ${s.on[0].toUpperCase()} (já inclui a vogal)`, mod);
    }
    if (fim) {
      if (s.v === "ão") e.por("-ão", "terminal -ão");
      else if (s.nas) e.por("Nasal", "terminal nasal");
      else if (s.coda) {
        // lições 14 e 15: o terminal muda quando teria a mesma direção do sinal anterior
        const antes = e.itens.at(-1)?.rotulo;
        if (s.coda === "r" && ["F", "M", "P"].includes(antes)) e.por(["terminal R inclinado", ["M96 74 L108 90"]], "terminal com R, inclinado para não sumir no sinal anterior");
        else if (s.coda === "s" && ["K", "Ç"].includes(antes)) e.por(["terminal S subindo", ["M94 90 L106 78"]], "terminal com S, sobe para não sumir no sinal anterior");
        else e.por(TERMINAL[s.coda], `terminal com ${s.coda.toUpperCase()}`);
      }
      else if (s.on.length && s.v.length > 1) e.ponto(s.v.length - 1, `${s.v}: ponto`);
    } else {
      if (s.v.length > 1 && !s.nas && s.on.length) e.ponto(s.v.length - 1, `${s.v}: ponto`);
      if (efeito) prox = { ...efeito, regra: `sílaba depois de ${porque}` };
    }
  });
  if (/^\p{Lu}/u.test(palavra)) e.sublinha = "nome próprio sublinhado";
  return e;
}
