"""Recorta da apostila a figura de cada exemplo do catálogo de encontros (material interno, fora do git).

Uso: node gerar-encontros.mjs && python recortar-referencias.py
Lê  docs/material/gregg/mapa-refs.json  (feito por gerar-encontros.mjs) e o PDF
Grava docs/material/gregg/ref/*.png e docs/material/gregg/refs.js  (window.REFS[id][indice] = {pagina, palavra, arquivo})
"""
import json, re
from pathlib import Path
import fitz
from PIL import Image

RAIZ = Path(__file__).resolve().parents[1] / "material" / "gregg"
DPI = 300


def main():
    mapa = json.loads((RAIZ / "mapa-refs.json").read_text(encoding="utf-8"))
    pdf = fitz.open(RAIZ / "estenografia-gregg.pdf")
    (RAIZ / "ref").mkdir(exist_ok=True)
    refs, cache = {}, {}
    for cid, por_indice in mapa.items():
        for idx, r in por_indice.items():
            n = r["pdf"]
            if n not in cache:
                cache[n] = pdf[n - 1].get_pixmap(dpi=DPI)
            pix = cache[n]
            x0 = max(0, r["x"] - 8)
            y0 = max(0, r["y"] - int(r["h"] * 1.2))
            x1 = min(pix.width, r["x"] + r["w"] + int(pix.width * 0.32))
            y1 = min(pix.height, r["y"] + int(r["h"] * 2.4))
            arq = re.sub(r"[^a-z0-9-]", "_", cid.lower()) + f"-{idx}.png"
            img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples).crop((x0, y0, x1, y1))
            img.save(RAIZ / "ref" / arq, optimize=True)
            refs.setdefault(cid, {})[idx] = dict(pagina=n - 6, palavra=r["palavra"], arquivo=arq)
    (RAIZ / "refs.js").write_text("window.REFS = " + json.dumps(refs, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(sum(len(v) for v in refs.values()), "recortes")


if __name__ == "__main__":
    main()
