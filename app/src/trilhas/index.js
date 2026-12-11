import gregg from "./gregg.json";

// Maron desativado por enquanto: para reativar, importar ./maron.json e incluir aqui.
export const trilhas = { gregg };

export function acharLicao(id) {
  for (const trilha of Object.values(trilhas)) {
    const indice = trilha.licoes.findIndex(l => l.id === id);
    if (indice >= 0) return { trilha, licao: trilha.licoes[indice], indice };
  }
  return null;
}
