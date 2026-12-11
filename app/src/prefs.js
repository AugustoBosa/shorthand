import { useState } from "react";

// preferência simples (liga/desliga) guardada no aparelho
export function usePref(chave, padrao) {
  const k = `taquigrafia:pref:${chave}`;
  const [valor, set] = useState(() => { try { const x = localStorage.getItem(k); return x === null ? padrao : x === "1"; } catch { return padrao; } });
  return [valor, v => { set(v); try { localStorage.setItem(k, v ? "1" : "0"); } catch { /* sem armazenamento: vale só nesta visita */ } }];
}
