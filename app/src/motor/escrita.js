// copiado de docs/ferramentas/sinais.html
// ---------- peças comuns ----------
const sinaisDe = grupos => Object.fromEntries(grupos.flatMap(g => g[2]).map(s => [s[0], s[2]]));
export function escrita(grupos) {
  const tab = sinaisDe(grupos);
  const itens = [], marcas = [], avisos = new Set();
  return {
    itens, marcas, avisos,
    // põe um sinal; "nome" é o nome na tabela ou [rótulo, traços]
    por(nome, regra, extra = {}) {
      const [rotulo, t] = Array.isArray(nome) ? nome : [nome, tab[nome]];
      if (!t) { avisos.add(`Sem desenho para ${rotulo}.`); return; }
      itens.push({ rotulo, t, regra, s: 1, pos: "liga", ...extra });
    },
    ponto(n, regra) { marcas.push({ i: Math.max(itens.length - 1, 0), n, regra }); },
  };
}
