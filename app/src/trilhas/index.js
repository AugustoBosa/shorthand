import gregg from "./gregg.json";
import banco from "./gregg-banco.json";

// banco: palavras a mais de cada lição, escolhidas e conferidas por app/tools/gregg-banco (meta: sinais usados e se a regra do capítulo muda a palavra)
const comBanco = trilha => ({
  ...trilha,
  licoes: trilha.licoes.map(l => ({ ...l, banco: (banco.licoes[l.id] ?? []).map(w => ({ palavra: w, rotulos: banco.meta[w][0], regra: !!banco.meta[w][1] })) })),
});

// Maron desativado por enquanto: para reativar, importar ./maron.json e incluir aqui.
export const trilhas = { gregg: comBanco(gregg) };

export function acharLicao(id) {
  for (const trilha of Object.values(trilhas)) {
    const indice = trilha.licoes.findIndex(l => l.id === id);
    if (indice >= 0) return { trilha, licao: trilha.licoes[indice], indice };
  }
  return null;
}
