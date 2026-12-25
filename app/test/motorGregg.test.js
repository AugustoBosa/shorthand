import { describe, it, expect } from "vitest";
import { motorGregg, sinaisGregg, frasesGregg } from "../src/motor/gregg.js";
import licoes from "./fixtures/gregg-licoes.json"; // lições da 1ª trilha: corpus de regressão do motor
const trilhas = { gregg: licoes };
import { tracar } from "../src/motor/index.js";

import { gregg } from "../src/motor/sinais.js";
const sinaisO = gregg.flatMap(g => g[2]).find(x => x[0] === "Ó")[2][0];
const ids = (w, ate) => motorGregg(w, { ate }).itens.map(i => i.rotulo);
// o motor não sabe se o e/o sem acento é aberto ou fechado: compara sem a qualidade
const sem = l => l.map(s => (/^[ÉÊ]$/.test(s) ? "E" : /^[ÓÔO]$/.test(s) ? "O" : s));

describe("motor Gregg", () => {
  it("reproduz as palavras escolhidas à mão (sem a qualidade da vogal)", () => {
    for (const l of trilhas.gregg.licoes.filter(l => !l.adicional))
      for (const p of l.palavras.filter(p => p.sinais)) expect(sem(ids(p.palavra, l.cap)), p.palavra).toEqual(sem(p.sinais));
  });

  it("regras de capítulos novos não mudam as lições antigas (snapshot)", () => {
    const todas = Object.fromEntries(trilhas.gregg.licoes.filter(l => !l.adicional).flatMap(l => l.palavras.map(p => p.palavra ?? p).map(w => [`${l.id} ${w}`, ids(w, l.cap).join(" ")])));
    expect(todas).toMatchSnapshot();
  });

  it("ganchos deitados e LD (cap. III, §26–27, §31)", () => {
    expect(ids("come", 3)).toEqual(["K", "Ô (deitado)", "M", "I"]); // antes de M
    expect(ids("fome")).toEqual(["F", "Ô", "M", "I"]); // depois de traço que desce, não deita
    expect(ids("teor")).toEqual(["T", "Ê", "Ô", "R"]); // §27: depois de círculo, antes de R
    expect(ids("nuca")).toEqual(["N", "U (deitado)", "K", "A"]);
    expect(ids("gula")).toEqual(["G", "U (deitado)", "L", "A"]);
    expect(ids("molde")).toEqual(["M", "Ó (deitado)", "LD", "I"]);
    expect(ids("lona", 2)).toEqual(["L", "Ô", "N", "A"]); // antes do cap. III, não deita
  });

  it("§13: pontuação", () => {
    expect(frasesGregg("Vi o guarda-chuva, a casa -- e você? Sim.\nFim (20.)"))
      .toEqual(["vi", "o guarda", "-", "chuva", ",", "a casa", "—", "e", "você", "?", "sim", ".", "¶", "fim", "(", "20", ".", ")"]);
    expect(frasesGregg("A casa de Ana.")).toEqual(["a casa", "de", "Ana", "."]); // começo de frase sem a marca
    const rot = t => motorGregg(t).itens.map(i => i.rotulo);
    expect([".", "?", "¶", "—", "-", ","].map(t => rot(t)[0])).toEqual(["PONTO", "INTERROGAÇÃO", "PARÁGRAFO", "TRAVESSÃO", "HÍFEN", "VÍRGULA"]);
  });

  it("cap. XVII: iniciais e números (§138, §143–144)", () => {
    const rot = t => motorGregg(t).itens.map(i => i.rotulo);
    expect(frasesGregg("A. F. Torres")).toEqual(["A.", "F.", "Torres"]);
    expect(rot("A.")).toEqual(["A", "INICIAL"]);
    expect(rot("400")).toEqual(["4", "N"]); // cento embaixo
    expect(rot("700.000")).toEqual(["7", "N", "I"]); // cento e mil
    expect(rot("5.000.000")).toEqual(["5", "M"]); // milhão ao lado
    expect(rot("6%")).toEqual(["6", "S (vírgula)"]);
    expect(frasesGregg("36 kg")).toEqual(["36 kg"]);
    expect(motorGregg("400").itens[1].pos).toBe("abaixo");
    // §144: reais (adaptação de réis) = R embaixo; horas = R depois; centavos = S no alto
    expect(rot("20 reais")).toEqual(rot("20 réis"));
    expect(rot("16 horas")).toEqual(["1", "6", "R"]);
    expect(rot("50 centavos")).toEqual(["5", "0", "S (vírgula)"]);
    expect(rot("1 litro")).toEqual(rot("1 litros"));
  });

  it("ganchos O/U: raso e inclinado; depois de P ou B só a ponta que sobe; marca longe da tinta", () => {
    expect(motorGregg("pó").itens[1].t[0]).toBe("M100 70 C105 79 112 80 118 66"); // §25: pó, bota
    expect(motorGregg("dó").itens[1].t[0]).toBe(sinaisO);
    const lob = motorGregg("lôba"), risco = lob.itens[1].t[1]; // risco do Ô à esquerda do B
    expect(+risco.match(/M(-?[\d.]+)/)[1]).toBeLessThan(100);
  });

  it("números: N, I, M e unidades saem pequenos junto dos algarismos (§143–144)", () => {
    const it = motorGregg("36 kg").itens;
    expect(it.filter(x => /^\d$/.test(x.rotulo)).every(x => x.s === 1)).toBe(true);
    expect(it.filter(x => !/^\d$/.test(x.rotulo)).every(x => x.s < 1)).toBe(true);
  });

  it("§13: maiúscula inicial ganha os dois risquinhos embaixo; a palavra não entra em frase", () => {
    const rot = t => motorGregg(t).itens.map(i => i.rotulo);
    expect(rot("Dina")).toEqual([...rot("dina"), "INICIAL"]);
    expect(rot("dina")).not.toContain("INICIAL");
    expect(frasesGregg("casa de Dina")).toContain("Dina");
  });

  it("inicial Y = círculo com risco dentro (IA, §138)", () => {
    expect(motorGregg("Y.").itens.map(i => i.rotulo)).toEqual(["IA", "INICIAL"]);
  });

  it("§135: intersecção, a 2ª palavra corta a 1ª (locuções nossas)", () => {
    expect(frasesGregg("o custo de vida subiu")).toContain("custo de vida");
    const e = motorGregg("nota fiscal");
    expect(e.itens.map(i => i.rotulo)).toEqual(["N", "F"]);
    expect(e.itens[1].pos).toBe("cruza");
    expect(motorGregg("nota fiscal", { ate: 15 }).itens.map(i => i.rotulo)).not.toEqual(["N", "F"]); // só a partir do cap. XVI
  });

  it("cap. XVI: frases num traço só", () => {
    const r = t => motorGregg(t).itens.map(i => i.rotulo);
    expect(r("as casas")).toEqual(r("as casa")); // §83: o artigo já diz o plural
    expect(r("as nações")).not.toEqual(r("as naçõe"));
    expect(frasesGregg("casa de pedra, eu moro")).toEqual(["casa", "de pedra", ",", "eu moro"]);
    expect(frasesGregg("pode pagar hoje")).toEqual(["pode pagar", "hoje"]); // auxiliar + infinitivo
    expect(frasesGregg("planta-se")).toEqual(["planta-se"]);
    expect(ids("de formar")).toEqual(["D", "I", "F", "M"]); // §132: infinitivo sem a terminação
    expect(ids("lava-se").at(-1)).not.toBe(ids("lavasse").at(-2)); // §127: S contrário
    expect(ids("se lava")[0]).toBe("S (vírgula)");
  });

  it("cap. XV: sufixos desunidos (§121)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("habilidade")).toEqual(["A", "SEPARA", "B"]); // bilidade = B
    expect(sg("telegrama").slice(-2)).toEqual(["SEPARA", "G"]);
    expect(sg("verificação").slice(-2)).toEqual(["SEPARA", "F"]); // ficação
    expect(sg("verifica").at(-1)).toBe("F"); // fica, ligado
    expect(sg("vertical").slice(-2)).toEqual(["SEPARA", "K"]); // ical
    expect(sg("felicidade").slice(-2)).toEqual(["SEPARA", "S (esquerdo)"]); // cidade
    expect(sg("político").slice(-2)).toEqual(["SEPARA", "A"]); // tic = círculo grande
    expect(sg("telégrafo").slice(-2)).toEqual(["SOBE", "I"]); // egraf: círculo pequeno acima
    expect(sg("análogo").slice(-2)).toEqual(["SEPARA", "O (deitado)"]); // log
    expect(motorGregg("telégrafo").itens.at(-1).pos).toBe("acima");
  });

  it("cap. XIV: sufixos unidos (§117)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("falante")).toEqual(["F", "A", "L", "ENT"]); // ante = NT
    expect(sg("medidor")).toEqual(["M", "Ê", "D", "Ê", "O"]); // idor = EO
    expect(sg("bragança")).toEqual(["B", "R", "A", "G", "N", "S (esquerdo)"]); // ança = NS
    expect(sg("armário").slice(-2)).toEqual(["R", "I"]); // ário = RI
    expect(sg("natal")).toEqual(["N", "A", "T", "L"]); // al = L
    expect(sg("amável")).toEqual(["A", "M", "V"]); // ável = V
    expect(sg("atitude")).toEqual(["A", "T", "I", "T"]); // tude = T
    expect(sg("fatura")).toEqual(["F", "A", "T", "R", "A"]); // tur = TR
    expect(sg("computação")).toEqual(["K", "P", "U", "ÇÃO"]); // putação
    expect(sg("composição")).toEqual(["K", "P", "O", "ÇÃO"]); // posição
  });

  it("cap. XIII: per/pro/por = PR (§109) e consoantes leves (§110)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("perseguir").slice(0, 2)).toEqual(["P", "R"]);
    expect(sg("porta")).toEqual(["P", "Ó", "T", "A"]); // palavra curta: não é prefixo
    expect(sg("advogado").slice(0, 2)).toEqual(["A", "V"]); // D leve
    expect(sg("digno")).toEqual(["D", "I", "N"]); // G leve
    expect(sg("admirar")).toEqual(["A", "M", "I", "R"]); // R do radical antes do -ar (§73a)
  });

  it("caps. XI e XII: prefixos desunidos acima da linha (§98, §103)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("contrato")).toEqual(["K", "DESUNE", "T"]); // contr + a
    expect(sg("construir")).toEqual(["K", "S (vírgula)", "DESUNE", "I", "R"]);
    expect(sg("intriga")).toEqual(["N", "DESUNE", "G", "A"]);
    expect(sg("elétrico").slice(0, 3)).toEqual(["Ê", "L", "DESUNE"]);
    expect(sg("transpor").slice(0, 2)).toEqual(["T", "DESUNE"]); // §103
    expect(sg("suspeito").slice(0, 3)).toEqual(["S (vírgula)", "S (vírgula)", "DESUNE"]);
    expect(sg("postal").slice(0, 2)).toEqual(["P", "SEPARA"]); // pos: na linha
    expect(sg("antes")[1]).toBe("ENT"); // resto curto: não é prefixo
    expect(motorGregg("contrato").itens[1].pos).toBe("abaixo");
    expect(sinaisGregg("contrato", { ate: 10 }).ids).not.toContain("DESUNE");
  });

  it("cap. X: prefixos unidos (§92–94)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("comédia").slice(0, 2)).toEqual(["K", "M"]); // com + vogal = KM
    expect(sg("conrado").slice(0, 2)).toEqual(["K", "N"]);
    expect(sg("candidato").slice(0, 2)).toEqual(["K", "D"]); // can antes de D
    expect(sg("forte")).toEqual(["F", "T", "I"]); // for = F
    expect(sg("oxigênio").slice(0, 2)).toEqual(["O", "S (vírgula)"]); // ox = OS
    expect(sg("último").slice(0, 2)).toEqual(["U", "T"]); // ul = U
    expect(sg("imortal").slice(0, 2)).toEqual(["I", "M"]); // vogal do prefixo fica antes de vogal
    expect(sg("subeditor").slice(0, 2)).toEqual(["S (vírgula)", "SEPARA"]); // sub desligado antes de círculo
    expect(motorGregg("subeditor").itens[1].pos).toBe("lado");
    expect(sg("desprevenido").slice(0, 3)).toEqual(["D", "S (esquerdo)", "P"]); // §94: des
  });

  it("cap. IX: terminações de verbos em -ar sem o A (§86) e dizer, fazer, poder (§89)", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("calar")).toEqual(["K", "A", "L", "R"]);
    expect(sg("calamos")).toEqual(["K", "A", "L", "M"]);
    expect(sg("calava")).toEqual(["K", "A", "L", "V"]);
    expect(sg("calavam")).toEqual(["K", "A", "L", "V", "N"]);
    expect(sg("amar")).toEqual(["A", "M", "A", "R (círculo)"]); // raiz curta: fica
    expect(sg("fazer")).toEqual(["F", "A", "R"]); // §89: sem o ZE
    expect(sg("dizer")[0]).toBe("D"); // sem o IZ
    expect(sg("fazenda")).toContain("ENT"); // não é forma de fazer
    expect(sinaisGregg("calar", { ate: 8 }).ids).toEqual(["K", "A", "L", "A", "R"]);
  });

  it("cap. VII: círculo ao contrário = R, S contrário = ser, R omitido", () => {
    const sg = w => sinaisGregg(w).ids;
    expect(sg("arte")).toEqual(["A", "R (círculo)", "T", "I"]); // §71a antes da reta
    expect(sg("mar")).toEqual(["M", "A", "R (círculo)"]); // §71a depois
    expect(sg("tarde").slice(0, 4)).toEqual(["T", "A", "R (círculo)", "D"]); // entre retas no mesmo sentido
    expect(sg("mártir")[2]).toBe("R (círculo)"); // §71b
    expect(sg("perdão")[2]).toBe("R (círculo)"); // §71c
    expect(sg("sermão")).toEqual(["S (esquerdo)", "M", "ÃO"]); // §72
    expect(sg("termo")).toEqual(["T", "Ê", "M"]); // §73a: retas em sentidos diferentes
    expect(sg("porta")).toEqual(["P", "Ó", "T", "A"]); // §73b
    expect(sg("lar")).toEqual(["L", "A", "R"]); // sem reta: R escrito
    expect(sinaisGregg("mar", { ate: 6 }).ids).toEqual(["M", "A", "R"]); // lições antigas: sem a regra
    expect(motorGregg("mar").itens[1].regra).toMatch(/§71/);
  });

  it("cap. IV: S junto de reta, US, um, NG/NK, começo e fim da palavra", () => {
    expect(ids("seta")[0]).toBe("S (vírgula)"); // §39: volta fechada com o T
    expect(ids("das").at(-1)).toBe("S (esquerdo)");
    expect(ids("doce")).toEqual(["D", "Ô", "S (vírgula)", "I"]); // gancho no meio: §39 não vale
    expect(ids("custo")).toEqual(["K", "US", "T"]); // §43
    expect(ids("uma")).toEqual(["UM", "A"]); // §46
    expect(ids("sanga")).toEqual(["S (vírgula)", "A", "NG", "A"]); // §47
    expect(ids("manque")).toEqual(["M", "A", "NK", "I"]);
    expect(ids("complicar")[0]).toBe("K"); // §48
    expect(ids("embalar").slice(0, 2)).toEqual(["M", "B"]);
    expect(ids("escada")[0]).toMatch(/^S /); // nota do §38: E inicial cai
    expect(ids("notando").at(-1)).toBe("-ANDO"); // §49
    expect(ids("trocado").at(-1)).toBe("D");
    expect(ids("somente")).toEqual(["S (vírgula)", "O", "M"]);
    expect(ids("coragem").at(-1)).toBe("J");
    expect(ids("lado")).toEqual(["L", "A", "D"]); // raiz curta: não é sufixo
  });

  it("o acento escolhe a qualidade", () => {
    expect(ids("café")).toEqual(["K", "A", "F", "É"]);
    expect(ids("vovô")).toEqual(["V", "O", "V", "Ô"]);
    expect(ids("avó")).toEqual(["A", "V", "Ó"]);
  });

  it("sem acento, a tônica ganha o timbre da lista conferida; palavra fora dela, só pelas regras seguras", () => {
    expect(ids("bola")[1]).toBe("Ó"); // -ola
    expect(ids("tela")[1]).toBe("É"); // -ela
    expect(ids("mesa")[1]).toBe("Ê"); // -esa
    expect(ids("nome")[1]).toBe("Ô (deitado)"); // antes de M ou N
    expect(ids("amor")).toEqual(["A", "M", "Ô (deitado)", "R"]); // -or
    expect(ids("farol").at(-2)).toBe("Ó (deitado)"); // -ol (e deitado antes de L)
    expect(ids("nota")[1]).toBe("Ó"); // lista
    expect(ids("bolo")[1]).toBe("Ô");
    expect(ids("novo")[1]).toBe("Ô");
    expect(ids("novos")[1]).toBe("Ó"); // o plural abre
    expect(sinaisGregg("transporto").ids).toContain("Ó"); // não o do pedaço "porto"
    expect(ids("zota")[1]).toBe("O"); // fora da lista e das regras: neutro
  });

  it("exceções às regras sem dicionário: timbre, não-verbo em -ar, não-prefixo, õe", () => {
    expect(ids("estrela")).not.toContain("É"); // -ela diria aberta; estrela é fechada
    expect(ids("estrela")).toContain("Ê");
    expect(ids("melhor")).toContain("Ó (deitado)"); // -or diria fechada
    expect(ids("melhor")).not.toContain("É"); // o e é da sílaba fraca
    expect(ids("lugar").at(-1)).toBe("R"); // não é verbo: o A de -ar fica (L G A R)
    expect(ids("lugar")).toContain("A");
    expect(ids("antigo")).not.toContain("DESUNE"); // não é o prefixo desunido ant-
    expect(ids("põe")).toEqual(["P", "O", "N"]); // õe singular: o N traz o glide, como o ãe (§57)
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
    expect(ids("banco", 3)).toEqual(["B", "A", "N", "K"]);
    expect(ids("banco")).toEqual(["B", "A", "NK"]); // §47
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
    expect(ids("lua")).toEqual(["L", "U", "A"]); // u tônico: escrito
    // nota do §54: u átono = risco embaixo da vogal seguinte (não vira item do desenho)
    expect(sinaisGregg("guarani").ids.slice(0, 3)).toEqual(["G", "U (átono)", "A"]);
    expect(sinaisGregg("possuir").ids.slice(-3)).toEqual(["U (átono)", "I", "R"]);
    expect(motorGregg("guarani").itens[1].regra).toMatch(/§54/);
  });

  it("AI e ÃE: o traço entra no círculo grande (§55); hiato com acento fica separado", () => {
    expect(ids("pai")).toEqual(["P", "AI"]);
    expect(ids("baile")).toEqual(["B", "AI", "L", "I"]);
    expect(ids("mãe")).toEqual(["M", "AI", "N"]); // figura do §55: a nasal fica
    expect(ids("Maria")).toEqual(["M", "A", "R", "IA", "INICIAL"]); // §13: maiúscula inicial // sem acento não é o sufixo -ária (§117)
    expect(ids("pó")).toEqual(["P", "Ó"]);
    expect(ids("país", 4).slice(0, 3)).toEqual(["P", "A", "I"]);
    expect(ids("país")).toEqual(["P", "AÍ", "S (esquerdo)"]); // §55: aí com a marca do I embaixo
    expect(ids("saé").at(-1)).toBe("AÉ");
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
    expect(ids("tenor")).toEqual(["TEN", "Ô (deitado)", "R"]);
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
    expect(ids("dedal", 6)).toEqual(["TED", "A", "L"]);
    expect(ids("dedal")).toEqual(["TED", "L"]); // §117: al = L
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
