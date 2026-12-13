// traço do dedo reduzido a ~n pontos inteiros (o suficiente para redesenhar no histórico)
export function reduzirTracos(tracos, n = 50) {
  const total = tracos.reduce((s, t) => s + t.length, 0), passo = Math.max(1, Math.ceil(total / n));
  return tracos.map(t => t.filter((_, i) => i % passo === 0 || i === t.length - 1).map(([x, y]) => [Math.round(x), Math.round(y)]));
}
