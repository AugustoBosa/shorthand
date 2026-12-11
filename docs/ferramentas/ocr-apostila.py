"""OCR da apostila do Harter para achar as "etiquetas de figura": a palavra impressa
ao lado de cada desenho (listas e exercícios gerais).

Uso: python ocr-apostila.py
Lê  docs/material/gregg/estenografia-gregg.pdf  (material interno, fora do git)
Grava docs/material/gregg/ocr.json  {pagina_pdf: [{p, x, y, w, h}, ...]}  (px a 300 dpi)

Precisa de PyMuPDF e do Tesseract (idioma eng; sem acentos, o que basta para achar a palavra).
"""
import json, subprocess, sys, unicodedata
from pathlib import Path
import fitz

RAIZ = Path(__file__).resolve().parents[1] / "material" / "gregg"
TESS = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
DPI = 300


def dobra(t):
    return unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode().lower()


def palavras(png):
    out = subprocess.run([TESS, "stdin", "stdout", "-l", "eng", "--psm", "11", "tsv"],
                         input=png, capture_output=True, check=True).stdout.decode("utf-8", "ignore")
    res = []
    for ln in out.splitlines()[1:]:
        c = ln.split("\t")
        if len(c) < 12 or not c[11].strip():
            continue
        try:
            conf = float(c[10])
        except ValueError:
            continue
        res.append(dict(t=c[11].strip(), x=int(c[6]), y=int(c[7]), w=int(c[8]), h=int(c[9]), conf=conf))
    return res


def etiquetas(pix, ws):
    """palavras soltas com um desenho (tinta) à direita, sem outra palavra impressa no meio"""
    from PIL import Image
    import numpy as np
    img = np.array(Image.frombytes("RGB", (pix.width, pix.height), pix.samples).convert("L"))
    W = pix.width
    out = []
    for w in ws:
        t = dobra(w["t"]).strip(".,;:!?()[]*\"'")
        if not (2 <= len(t) <= 14 and t.isalpha() and w["conf"] >= 50):
            continue
        x0, x1 = w["x"] + w["w"] + 12, min(W, w["x"] + w["w"] + int(W * 0.30))
        y0, y1 = max(0, w["y"] - int(w["h"] * 0.6)), w["y"] + int(w["h"] * 1.8)
        if x1 - x0 < 40:
            continue
        outras = [o for o in ws if o is not w and o["x"] >= x0 - 4 and o["x"] < x1 and o["y"] < y1 and o["y"] + o["h"] > y0 and o["conf"] >= 50 and len(o["t"]) > 1]
        if outras:
            continue
        tinta = (img[y0:y1, x0:x1] < 140).mean()
        if tinta > 0.012:
            out.append(dict(p=t, x=w["x"], y=w["y"], w=w["w"], h=w["h"]))
    return out


def main():
    pdf = fitz.open(RAIZ / "estenografia-gregg.pdf")
    dest = RAIZ / "ocr.json"
    dados = json.loads(dest.read_text(encoding="utf-8")) if dest.exists() else {}
    for n in range(1, pdf.page_count + 1):
        if str(n) in dados:
            continue
        pix = pdf[n - 1].get_pixmap(dpi=DPI)
        dados[str(n)] = etiquetas(pix, palavras(pix.tobytes("png")))
        print(n, len(dados[str(n)]), flush=True)
        if n % 10 == 0:
            dest.write_text(json.dumps(dados, ensure_ascii=False), encoding="utf-8")
    dest.write_text(json.dumps(dados, ensure_ascii=False), encoding="utf-8")
    print("pronto:", sum(len(v) for v in dados.values()), "etiquetas")


if __name__ == "__main__":
    sys.exit(main())
