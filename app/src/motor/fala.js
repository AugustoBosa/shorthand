// copiado de docs/ferramentas/sinais.html
// fala: palavra -> sílabas {on: consoantes, v: vogais, nas: nasal, coda: "r"|"s"|"l"|""}
// ponytail: fonética por regras de grafia; sem dicionário, erra o X e hiatos raros.
export const VOGAL = "aeiouãõ";
export function fonemas(palavra) {
  let w = palavra.toLowerCase().normalize("NFC").replace(/[^a-záàâãéêíóôõúüç]/g, "");
  w = w.replace(/([a-zç]{2})am$/, "$1ão"); // foram, falam: som de ão
  const tonica = w.replace(/[íú]/g, c => c === "í" ? "I" : "U"); // acento separa o hiato
  w = tonica.replace(/[áàâ]/g, "a").replace(/[éê]/g, "e").replace(/[óô]/g, "o").replace(/ü/g, "u");
  const vog = c => !!c && (VOGAL + "IU").includes(c);
  const f = [];
  for (let i = 0; i < w.length; i++) {
    const c = w[i], p = w[i - 1], n = w[i + 1], nn = w[i + 2], ei = n && "eiI".includes(n);
    if (c === "c" && n === "h") { f.push("x"); i++; }
    else if ((c === "l" || c === "n") && n === "h") { f.push(c + "h"); i++; }
    else if (c === "r" && n === "r") { f.push("rr"); i++; }
    else if (c === "s" && n === "s") { f.push("s"); i++; }
    else if ((c === "s" || c === "x") && n === "c" && nn && "eiI".includes(nn)) { f.push("s"); i++; }
    else if (c === "q") { f.push("k"); if (n === "u" && nn && "eiI".includes(nn)) i++; }
    else if (c === "g" && n === "u" && nn && "eiI".includes(nn)) { f.push("g"); i++; }
    else if (c === "c") f.push(ei ? "s" : "k");
    else if (c === "ç") f.push("s");
    else if (c === "g") f.push(ei ? "j" : "g");
    else if (c === "h") continue;
    else if (c === "y") f.push("i");
    else if (c === "w") f.push("v");
    else if (c === "s") f.push(vog(p) && vog(n) ? "z" : "s");
    else if (c === "z") f.push(vog(n) ? "z" : "s");
    else if (c === "r") f.push(!p || "nls".includes(p) ? "rr" : "r");
    else if (c === "x") f.push(!p ? "x" : !vog(n) ? "s" : (i === 1 && p === "e") ? "z" : "x");
    else f.push(c);
  }
  return f;
}
export function silabas(palavra) {
  const f = fonemas(palavra), vog = c => !!c && (VOGAL + "IU").includes(c);
  const sil = [];
  let cons = [];
  for (let i = 0; i < f.length; i++) {
    if (!vog(f[i])) { cons.push(f[i]); continue; }
    // reparte as consoantes entre a coda anterior e o ataque desta sílaba
    let k = cons.length - 1;
    if (k >= 1 && "rl".includes(cons[k]) && "pbtdkgfv".includes(cons[k - 1])) k--;
    const on = cons.slice(Math.max(k, 0)), antes = cons.slice(0, Math.max(k, 0));
    fechar(antes);
    cons = [];
    let v = f[i];
    // ditongo: i/u átono em seguida, ou ão/ãe/õe
    while (f[i + 1] && (("ãõ".includes(v) && "oe".includes(f[i + 1])) ||
           ("iu".includes(f[i + 1]) && f[i + 1] !== v.slice(-1) && f[i + 2] !== "nh" &&
            !(["r", "l", "n", "m", "s"].includes(f[i + 2]) && !vog(f[i + 3]) && f[i + 2] !== "s")))) v += f[++i];
    v = v.toLowerCase();
    sil.push({ on, v, nas: /[ãõ]/.test(v), coda: "" });
  }
  fechar(cons);
  function fechar(sobra) {
    for (const c of sobra) {
      const s = sil.at(-1);
      if (s && !s.coda && (c === "m" || c === "n") && !s.nas) s.nas = true;
      else if (s && !s.coda && ["r", "rr", "s", "l"].includes(c)) s.coda = c === "rr" ? "r" : c;
      else sil.push({ on: [c], v: "", nas: false, coda: "" });
    }
  }
  return sil;
}
