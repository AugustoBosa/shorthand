// Traça cada palavra do arquivo nos capítulos pedidos e guarda, por capítulo, os sinais usados e uma impressão do desenho.
// Uso: node --import ./reg.mjs tracar-palavras.mjs <palavras.txt> <tracos.json> [caps separados por vírgula]
// (uma palavra por linha; retoma de onde parou se <tracos.json> existir)
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
const CAPS = (process.argv[4] ?? "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18").split(",").map(Number);
if (isMainThread) {
  const [,, entrada, saida] = process.argv;
  const res = existsSync(saida) ? JSON.parse(readFileSync(saida, "utf8")) : {};
  const todas = [...new Set(readFileSync(entrada, "utf8").split("\n").map(x => x.trim()).filter(Boolean))].filter(w => !res[w]);
  const N = Math.max(1, Math.min(os.cpus().length - 2, 10));
  let feitos = 0;
  const grava = () => writeFileSync(saida, JSON.stringify(res));
  let vivos = N;
  for (let k = 0; k < N; k++) {
    const w = new Worker(new URL(import.meta.url), { workerData: todas.filter((_, i) => i % N === k), execArgv: ["--import", "./reg.mjs"], argv: process.argv.slice(2) });
    w.on("message", m => { const n = Object.keys(m).length; Object.assign(res, m); feitos += n; if (feitos % 1000 < n) { grava(); console.log(feitos, "/", todas.length); } });
    w.on("exit", () => { if (--vivos === 0) { grava(); console.log("pronto", Object.keys(res).length); } });
  }
  if (!todas.length) console.log("nada a fazer");
} else {
  const { tracar } = await import("../../src/motor/index.js");
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  let lote = {};
  const manda = () => { parentPort.postMessage(lote); lote = {}; };
  for (const p of workerData) {
    const o = {};
    for (const cap of CAPS) {
      try { const r = tracar("gregg", { palavra: p, cap }); o[cap] = r.montado && !r.avisos.length ? [r.rotulos, hash(JSON.stringify(r.montado))] : null; } catch { o[cap] = null; }
    }
    lote[p] = o;
    if (Object.keys(lote).length >= 50) manda();
  }
  manda();
}
