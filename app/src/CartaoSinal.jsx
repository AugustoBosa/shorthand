import { useMemo } from "react";
import { tracarSinal } from "./motor/index.js";
import Sinal from "./Sinal.jsx";

export default function CartaoSinal({ sistema, nome }) {
  const { montado, dica, ficha } = useMemo(() => tracarSinal(sistema, nome), [sistema, nome]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={montado} />
      <figcaption>
        <strong>{nome}</strong>
        <span>{dica}</span>
        {ficha?.status !== "revisado" && <small className="selo">em revisão</small>}
      </figcaption>
    </figure>
  );
}
