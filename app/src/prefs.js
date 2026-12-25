import { useState } from "react";

// preferência simples guardada no aparelho (liga/desliga ou texto, conforme o padrão)
const chaveDe = k => `taquigrafia:pref:${k}`;
export function lerPref(chave, padrao) {
  try { const x = localStorage.getItem(chaveDe(chave)); return x === null ? padrao : typeof padrao === "boolean" ? x === "1" : x; } catch { return padrao; }
}
export function usePref(chave, padrao) {
  const [valor, set] = useState(() => lerPref(chave, padrao));
  return [valor, v => { set(v); try { localStorage.setItem(chaveDe(chave), typeof v === "boolean" ? (v ? "1" : "0") : v); } catch { /* sem armazenamento: vale só nesta visita */ } aplicarAparencia(); }];
}

// tema, contraste, grossura do traço e animação valem para a página toda
export function aplicarAparencia() {
  const r = document.documentElement;
  r.dataset.tema = lerPref("tema", "auto");
  r.dataset.traco = lerPref("traco", "normal");
  r.dataset.parado = parado() ? "1" : "0";
}
export const parado = () => lerPref("parado", false) || (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

// som curto e vibração no resultado, só para quem ligou
let audio = null;
export function avisar(certo) {
  if (lerPref("vibrar", false)) navigator.vibrate?.(certo ? 25 : [40, 60, 40]);
  if (!lerPref("sons", false)) return;
  bip(certo ? 880 : 220, certo ? 0.09 : 0.18);
}
export function bip(hz = 660, s = 0.05) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = hz; g.gain.setValueAtTime(0.12, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + s);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + s);
  } catch { /* navegador sem áudio */ }
}
