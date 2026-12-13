// uso (a partir de app/tools): node regras-antecipadas.mjs saida.json
// para cada palavra do banco e das lições, acha o 1º capítulo em que a forma muda (regra que a lição ainda não ensinou)
import fs from "fs";
import { sinaisGregg } from "../src/motor/gregg.js";
const g = JSON.parse(fs.readFileSync("../src/trilhas/gregg.json","utf8"));
const b = JSON.parse(fs.readFileSync("../src/trilhas/gregg-banco.json","utf8")).licoes;
const ids = (w, ate) => { try { return JSON.stringify(sinaisGregg(w,{ate}).ids); } catch(e){ return "ERR"; } };
const out = { porLicao: [], regras: {} };
for (const l of g.licoes) {
  if (!l.cap || l.fonetica) continue;
  const lista = [...l.palavras.map(p => typeof p === "string" ? p : p.palavra).filter(Boolean).map(p => [p,"lição"]), ...(b[l.id]||[]).map(x => [typeof x==="string"?x:x.palavra,"banco"])];
  let n=0, diff=0; const porCap = {};
  for (const [w,o] of lista) {
    if (!/^[\p{L}]+$/u.test(w)) continue; n++;
    const base = ids(w, l.cap);
    for (let k = l.cap+1; k <= 18; k++) {
      if (ids(w,k) !== base) { (porCap[k] ||= []).push([w,o]); diff++; break; }
    }
  }
  out.porLicao.push({ id:l.id, cap:l.cap, n, diff, porCap: Object.fromEntries(Object.entries(porCap).map(([k,v])=>[k,{n:v.length, lic:v.filter(x=>x[1]==="lição").map(x=>x[0]).slice(0,8), ex:v.filter(x=>x[1]==="banco").map(x=>x[0]).slice(0,8)}])) });
}
fs.writeFileSync(process.argv[2], JSON.stringify(out,null,1));
console.log(out.porLicao.map(x=>`${x.id} cap${x.cap}: ${x.diff}/${x.n} -> ${Object.entries(x.porCap).map(([k,v])=>k+":"+v.n).join(" ")}`).join("\n"));
