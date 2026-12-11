import maron from "./maron.json";
import gregg from "./gregg.json";

export const trilhas = { maron, gregg };

export function acharLicao(id) {
  for (const trilha of Object.values(trilhas)) {
    const indice = trilha.licoes.findIndex(l => l.id === id);
    if (indice >= 0) return { trilha, licao: trilha.licoes[indice], indice };
  }
  return null;
}
