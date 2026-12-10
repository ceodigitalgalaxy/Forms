"""Separa os cards de Natal 16:9 em camadas PNG transparentes para animar no Canva.

Uso: python3 santuario-pet/gerar_natal_yt_camadas.py
Saída: santuario-pet/natal-ofertas/youtube/camadas/<slug>/NN-<nome>.png + layout.json (posições em px)
Camadas por card: fundo (verde + enfeites + arco + sombra de chão), cada produto (com sombra), texto.
"""
import json
import pathlib
import re
import subprocess
import tempfile

from PIL import Image

import gerar_natal_ofertas as g
import gerar_natal_ofertas_yt as y

OUT = y.OUT / "camadas"
JS = """
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const job of process.argv.slice(2)) {
    const [src, out, transp] = job.split('|');
    await p.goto('file://' + src, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out, omitBackground: transp === '1' });
  }
  await b.close();
})();
"""


def camadas(c):
    html = y.card(c)
    head, body = html.split("<body>", 1)
    imgs = re.findall(r'<img class="it"[^>]*>', body)
    chao = re.search(r'<div class="chao"[^>]*></div>', body).group(0)
    col = re.search(r'<div class="col">.*?\n</div>', body, re.S).group(0)
    transp = head.replace("</style>", "html,body{background:transparent!important}.s{background:transparent!important}</style>", 1)
    fundo = html
    for im in imgs:
        fundo = fundo.replace(im, "")
    fundo = fundo.replace(col, "")
    out = [("01-fundo", fundo, "0")]
    for i, im in enumerate(imgs, 1):
        out.append((f"{i + 1:02d}-produto-{i}", f'{transp}<body><div class="s">{im}</div></body></html>', "1"))
    out.append((f"{len(imgs) + 2:02d}-texto", f'{transp}<body><div class="s">{col}</div></body></html>', "1"))
    return out


def main():
    with tempfile.TemporaryDirectory() as tmp:
        js = pathlib.Path(tmp) / "r.js"
        js.write_text(JS)
        jobs, metas = [], []
        for c in g.CARDS:
            d = OUT / c["slug"]
            d.mkdir(parents=True, exist_ok=True)
            for nome, html, t in camadas(c):
                src = pathlib.Path(tmp) / f"{c['slug']}-{nome}.html"
                src.write_text(html, encoding="utf-8")
                jobs.append(f"{src}|{d / nome}.png|{t}")
                metas.append((d, nome, t))
        subprocess.run(["node", str(js), *jobs], check=True)
    layouts = {}
    for d, nome, t in metas:
        p = d / f"{nome}.png"
        im = Image.open(p)
        if t == "1":
            bb = im.getbbox()
            im.crop(bb).save(p)
            box = dict(left=bb[0], top=bb[1], width=bb[2] - bb[0], height=bb[3] - bb[1])
        else:
            box = dict(left=0, top=0, width=1920, height=1080)
        layouts.setdefault(d.name, []).append(dict(arquivo=f"{nome}.png", **box))
    for slug, lay in layouts.items():
        (OUT / slug / "layout.json").write_text(json.dumps(lay, indent=1, ensure_ascii=False))
    print(json.dumps(layouts, ensure_ascii=False))


if __name__ == "__main__":
    main()
