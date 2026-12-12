// voz do navegador (pt-BR); sem voz, quem chama mostra o texto
export const fala = typeof speechSynthesis !== "undefined";
export function dizer(texto) {
  if (!fala) return;
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
