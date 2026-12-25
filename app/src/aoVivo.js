import { useEffect, useRef, useState } from "react";

// roda um cálculo sobre o traço enquanto a pessoa escreve, no máximo a cada `cada` ms (e uma vez depois do último ponto)
export function useAoVivo(tracos, calcular, { cada = 260, ligado = true } = {}) {
  const [valor, setValor] = useState(null), timer = useRef(null), ultimo = useRef(0), f = useRef(calcular), t = useRef(tracos);
  f.current = calcular; t.current = tracos;
  useEffect(() => {
    if (!ligado) return;
    if (!tracos.length) { clearTimeout(timer.current); timer.current = null; setValor(null); return; }
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      const t0 = performance.now(), v = t.current.length ? f.current(t.current) : null;
      ultimo.current = performance.now() - t0; // aparelho lento: espera mais entre um cálculo e outro
      setValor(v);
    }, Math.max(cada, ultimo.current * 2));
  }, [tracos, ligado, cada]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return valor;
}
