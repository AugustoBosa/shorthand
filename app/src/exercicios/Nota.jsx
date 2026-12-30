// nota curta depois da resposta: a palavra ganha forma mais curta num capítulo que o aluno ainda não estudou
// outra: o segundo timbre da palavra (variacoes, em motor/index.js); variou = a pessoa escreveu outra pronúncia
const TIMBRE = { "É": "E aberto", "Ê": "E fechado", "Ó": "O aberto", "Ô": "O fechado" };
export default function Nota({ ad, usouCurta, outra, variou }) {
  const som = outra ? <p className="nota-adiante">Também se diz com {TIMBRE[outra]}: as duas formas valem.</p> : variou ? <p className="nota-adiante">Você escreveu com outro sotaque. Também vale.</p> : null;
  if (!ad?.nota) return som;
  const { romano, regra } = ad.nota;
  return (
    <>{som}<p className="nota-adiante">
      {usouCurta
        ? <>Você escreveu a forma curta do cap. {romano} ({regra}). Também vale.</>
        : <>Mais à frente (cap. {romano}, {regra}) esta palavra fica mais curta. Por enquanto, escreva completa.</>}
    </p></>
  );
}
