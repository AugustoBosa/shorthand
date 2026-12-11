// Confere os motores de escrita de sinais.html. Uso: node docs/ferramentas/testar-motor.js
const assert = require("node:assert");
const html = require("node:fs").readFileSync(__dirname + "/sinais.html", "utf8");
const codigo = html.split("<script>")[1].split("const main = document")[0];
const { silabas, motores, montar } = new Function(codigo + "; return { silabas, motores, montar };")();

const sil = w => silabas(w).map(s => s.on.join("") + s.v + (s.nas ? "~" : "") + s.coda).join("-");
for (const [palavra, esperado] of Object.entries({
  pato: "pa-to", carro: "ka-rro", prato: "pra-to", festa: "fes-ta", porta: "por-ta", dente: "de~-te",
  queijo: "kei-jo", chave: "xa-ve", casa: "ka-za", razão: "rra-zão~", dia: "di-a", saída: "sa-i-da", bom: "bo~",
})) assert.strictEqual(sil(palavra), esperado, palavra);

const sinais = (nome, w) => Object.fromEntries(motores)[nome](w).itens.map(i => i.rotulo).join(" ");
assert.strictEqual(sinais("Maron", "meta"), "M T"); // lição 2
assert.strictEqual(sinais("Maron", "menino"), "M N N"); // lição 2
assert.strictEqual(sinais("Maron", "falar"), "F L -ar -er -ir");
assert.strictEqual(sinais("Maron", "mar"), "M terminal R inclinado"); // lição 14
assert.strictEqual(sinais("Maron", "ação"), "A -ção -são");
assert.strictEqual(sinais("Leite Alves", "pato"), "P · B A T · D O");
assert.strictEqual(sinais("Leite Alves", "festa"), "F · V T · D A"); // S antes de consoante não se escreve
assert.strictEqual(sinais("Martí", "bobo"), "B · V · W B · V · W");
assert.strictEqual(sinais("Martí", "rosa"), "R inicial S meio e fim");
assert.strictEqual(sinais("Taylor", "prato"), "PA haste do R TA");
assert.strictEqual(sinais("Taylor", "natal"), "NA TA laço AL");

// nenhuma entrada pode quebrar a montagem
const palavras = "a é eu arte estado algo antes cantor tarde gosto bolas compro aflito sigla argola urso arma alto emulsão coração foram mensão exame táxi banho palha guerra quilo hoje psicologia apto Brasil São".split(" ");
for (const [nome, motor] of motores) for (const w of [...palavras, "123", ""]) {
  const m = montar(motor(w));
  if (m) assert(m.caixa.every(Number.isFinite), `${nome}: ${w}`);
}
console.log("ok");
