// texto com sons em IPA (entre barras, ex.: /k/ /a/): os sons ganham fonte e cor próprias, para não parecerem letras
export default function Fon({ children }) {
  if (typeof children !== "string") return children ?? null;
  return children.split(/(\/[^\s/]+\/)/).map((t, i) => (i % 2 ? <span key={i} className="ipa">{t}</span> : t));
}
