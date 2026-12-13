// nota curta depois da resposta: a palavra ganha forma mais curta num capítulo que o aluno ainda não estudou
export default function Nota({ ad, usouCurta }) {
  if (!ad?.nota) return null;
  const { romano, regra } = ad.nota;
  return (
    <p className="nota-adiante">
      {usouCurta
        ? <>Você escreveu a forma curta do cap. {romano} ({regra}). Também vale.</>
        : <>Mais à frente (cap. {romano}, {regra}) esta palavra fica mais curta. Por enquanto, escreva completa.</>}
    </p>
  );
}
