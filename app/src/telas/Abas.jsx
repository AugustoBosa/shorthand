// as formas de escrever: à mão (o app lê) e digitando (o app escreve em Gregg)
export default function Abas({ atual }) {
  return <nav className="abas" aria-label="Forma de escrever">{[["#/treino", "À mão"], ["#/escrever", "Digitando"], ["#/postal", "Cartão"]].map(([h, n]) => <a key={h} href={h} aria-current={h === atual ? "page" : undefined}>{n}</a>)}</nav>;
}
