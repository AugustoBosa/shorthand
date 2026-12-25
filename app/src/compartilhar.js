import { linhasDe } from "./motor/leitura.js";
import { tracar } from "./motor/index.js";

export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return "Link copiado."; } catch { return texto; }
}
export function baixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: nome }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// texto em Gregg como SVG, em linhas de até `larg` unidades. Traços como linhas: abre em qualquer programa
export function paraSvg(palavras, { larg = 900, legenda = true, cap } = {}) {
  let x = 30, y = 90, corpo = "";
  for (const palavra of palavras) {
    const m = tracar("gregg", { palavra, cap }).montado;
    if (!m) continue;
    const [x0, y0, x1, y1] = m.caixa, w = Math.max(x1 - x0, palavra.length * 9);
    if (x + w > larg - 30 && x > 30) { x = 30; y += 170; }
    const dx = x - x0, dy = y - (y0 + y1) / 2, pts = [...linhasDe(m), ...m.postos.flatMap(p => p.t.filter(d => /h0\.1$/.test(d)).map(d => { const [a, b] = d.match(/-?[\d.]+/g).map(Number); return [[a * p.s + p.dx, b * p.s + p.dy], [a * p.s + p.dx + 0.1, b * p.s + p.dy]]; }))];
    corpo += pts.map(l => `<polyline points="${l.map(([a, b]) => `${(a + dx).toFixed(1)},${(b + dy).toFixed(1)}`).join(" ")}"${l.length === 2 ? ' stroke-width="5"' : ""}/>`).join("");
    if (legenda) corpo += `<text x="${x}" y="${y + 78}" fill="#5a6b62" stroke="none" font-family="sans-serif" font-size="15">${palavra.replace(/[<&]/g, c => (c === "<" ? "&lt;" : "&amp;"))}</text>`;
    x += w + 34;
  }
  const h = y + 100;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${larg} ${h}" width="${larg}" height="${h}"><rect width="100%" height="100%" fill="#fff"/><g fill="none" stroke="#16243b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${corpo}</g></svg>`;
}
export function baixarPng(svg, nome) {
  const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  img.onload = () => { const c = document.createElement("canvas"); c.width = img.width * 2; c.height = img.height * 2; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); c.toBlob(b => { baixar(b, nome); URL.revokeObjectURL(url); }); };
  img.src = url;
}
