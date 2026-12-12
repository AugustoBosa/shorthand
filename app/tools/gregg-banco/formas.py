# Gera candidatas.json: formas (plural, feminino, conjugações comuns) das palavras de verbos/nomes/adjetivos/outros.txt
# que o dicionário Hunspell pt_BR (VERO, instalado com o LibreOffice) aceita. Uso: python formas.py
import re, json, collections, pathlib
HERE = pathlib.Path(__file__).parent
D = pathlib.Path(r"C:\Program Files\LibreOffice\share\extensions\dict-pt-BR")
ler = lambda f: (HERE / f"{f}.txt").read_text(encoding="utf-8").split()

# 1. todas as formas que o dicionário aceita (entrada + sufixos)
aff = (D / "pt_BR.aff").read_text(encoding="utf-8-sig").splitlines()
sfx = collections.defaultdict(list)
i = 0
while i < len(aff):
    p = aff[i].split()
    if len(p) >= 4 and p[0] in ("PFX", "SFX") and p[3].isdigit():
        n = int(p[3])
        if p[0] == "SFX":
            for j in range(n):
                q = aff[i + 1 + j].split()
                strip = "" if q[2] == "0" else q[2]
                add = q[3].split("/")[0]
                sfx[p[1]].append((strip, "" if add == "0" else add, re.compile((q[4] if len(q) > 4 else ".") + "$")))
        i += n + 1
    else:
        i += 1
aceitas = set()
for linha in (D / "pt_BR.dic").read_text(encoding="utf-8-sig").splitlines()[1:]:
    w, _, flags = linha.partition("/")
    if not w or not w[0].islower(): continue
    aceitas.add(w)
    for f in flags:
        for strip, add, rx in sfx.get(f, ()):
            if rx.search(w) and w.endswith(strip): aceitas.add(w[: len(w) - len(strip)] + add)

# 2. propostas
def nome(w, fem_ok=False):
    pl = []
    if w.endswith("ão"): pl = [w[:-2] + s for s in ("ões", "ãos", "ães")]
    elif re.search(r"[aeiouáéíóúâêôãõ]$", w): pl = [w + "s"]
    elif w.endswith("al"): pl = [w[:-2] + "ais"]
    elif w.endswith("el"): pl = [w[:-2] + "éis", w[:-2] + "eis"]
    elif w.endswith("ol"): pl = [w[:-2] + "óis"]
    elif w.endswith("ul"): pl = [w[:-2] + "uis"]
    elif w.endswith("m"): pl = [w[:-1] + "ns"]
    elif w.endswith(("r", "z")): pl = [w + "es"]
    elif w.endswith("s"): pl = []
    else: pl = [w + "s"]
    fem = []
    if not fem_ok: return [w] + pl
    if w.endswith("o"): fem = [w[:-1] + "a"]
    elif w.endswith("or"): fem = [w + "a"]
    elif w.endswith("ês"): fem = [w[:-2] + "esa"]
    fem += [f + "s" for f in fem]
    return [w] + pl + fem
SUF = {
    "ar": "ar o a e as es amos am em ou ei aram ava avam ando ado ada ados adas ará arão aria".split(),
    "er": "er o e a em emos eu eram ia iam endo ido ida idos idas erá erão eria i".split(),
    "ir": "ir o e a em imos iu iram ia iam indo ido ida idos idas irá irão iria i".split(),
}
IRREGULARES = set("querer saber poder caber fazer dizer trazer ver ter vir dar estar ler ir ser pôr valer perder crer rir sair cair ouvir pedir medir subir fugir dormir seguir sentir servir vestir mentir cobrir ferir repetir preferir sugerir conseguir despedir odiar".split())
def verbo(w):
    r, fim = w[:-2], w[-2:]
    if fim not in SUF: return [w]
    # irregulares e verbos que mudam a grafia da raiz (agir/ajo, vencer/venço): só o infinitivo
    if w in IRREGULARES or re.search(r"(gir|ger|guir|quir|cer|uir|air|oer)$", w) or w.endswith("ir") and w[-3] in "ln" and False: return [w]
    out = []
    for s in SUF[fim]:
        x = r + s
        if fim == "ar" and s in ("e", "es", "em"): continue  # e/em do ar = subjuntivo; fica só o regular de er/ir
        out.append(x)
    return out
saida = {}
for tipo, arq, f in (("v", "verbos", verbo), ("v", "verbos2", verbo), ("n", "nomes", nome), ("n", "adjetivos", lambda w: nome(w, True)), ("n", "regras", nome), ("n", "nomes3", nome), ("o", "outros", lambda w: [w])):
    for w in ler(arq):
        for x in f(w):
            if x in aceitas and re.match(r"^[a-záàâãéêíóôõúüç]+$", x): saida.setdefault(x, tipo)
(HERE / "candidatas.json").write_text(json.dumps(saida, ensure_ascii=False), encoding="utf-8")
print(len(saida), collections.Counter(saida.values()))
