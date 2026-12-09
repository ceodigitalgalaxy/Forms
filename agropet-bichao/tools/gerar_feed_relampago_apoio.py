"""Card de apoio 1080x1080 (WhatsApp/feed): Oferta Relâmpago, somente hoje, sem preços.

Uso: python3 agropet-bichao/tools/gerar_feed_relampago_apoio.py [DD/MM]
Saída: agropet-bichao/relampago-apoio/oferta-relampago-<DD-MM>.png
"""
import os
import pathlib
import subprocess
import sys
import tempfile

from PIL import Image

import gerar_natal_ofertas as n
import gerar_story_uau as u

ROOT = n.ROOT
DATA = sys.argv[1] if len(sys.argv) > 1 else "09/12"
OUT = ROOT / "relampago-apoio" / f"oferta-relampago-{DATA.replace('/', '-')}.png"

# (slug, altura, deslocamento x a partir do centro, z) — fila de trás e da frente
PRODS = [
    ("mimo-cat", 300, -385, 1), ("apolo-carne", 350, -205, 2), ("golden-special-20", 420, 0, 3),
    ("special-dog", 370, 200, 2), ("primogato-castrados", 330, 382, 1),
    ("gp-sache-gatos", 150, -95, 5), ("faro-gatos", 140, 92, 5),
]
FLOOR = 930

CSS = u.CSS.replace("height:1920px", "height:1080px") + """
html,body,.s{height:1080px}
.fita{top:150px;font-size:32px;padding:13px 46px 16px}
.tit{top:226px}
.tit .l1{font-size:96px}
.tit .l2{font-size:104px;margin-top:12px}
.arco{position:absolute;left:50%;top:600px;width:1240px;height:900px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(ellipse at 50% 30%,#FFF6DC 0%,var(--amarelo) 30%,var(--laranja) 62%,var(--laranja-esc) 100%);
  box-shadow:0 0 0 16px rgba(255,213,111,.22),0 -20px 60px rgba(3,10,50,.45)}
.it{position:absolute;filter:drop-shadow(0 3px 4px rgba(2,8,40,.35)) drop-shadow(0 18px 22px rgba(2,8,40,.45))}
.chao{position:absolute;left:50%;transform:translateX(-50%);height:56px;border-radius:50%;z-index:1;
  background:radial-gradient(closest-side,rgba(60,25,0,.55),rgba(60,25,0,0))}
.selo{left:auto;right:40px;top:330px;width:190px;height:190px}
.selo .k{font-size:20px}.selo .t{font-size:44px}
.bar{position:absolute;left:0;right:0;bottom:0;height:120px;z-index:8;display:flex;align-items:center;justify-content:center;gap:22px;
  background:linear-gradient(180deg,var(--azul),var(--azul-esc));border-top:5px solid var(--laranja);font-weight:800;font-size:28px;color:#fff;white-space:nowrap}
.bar .sep{width:8px;height:8px;border-radius:50%;background:var(--laranja)}
.bar .t{color:var(--amarelo)}
"""


def card():
    deco = ('<svg class="a" style="left:0;top:0" width="1080" height="1080">'
            + "".join(n.floco(x, y, s, o) for x, y, s, o in [(70, 420, 1, .35), (1010, 560, .9, .3)])
            + n.guirlanda(1080, "e", .8) + n.guirlanda(1080, "d", .8) + "</svg>")
    raio = f'<svg width="76" height="76" viewBox="0 0 24 24" fill="#FFD56F" stroke="#B3131B" stroke-width=".6">{u.RAIO}</svg>'
    itens, xs = [], []
    for slug, h, dx, z in PRODS:
        h = round(h * 1.1)
        w0, h0 = Image.open(ROOT / "produtos" / f"{slug}.png").size
        w = h * w0 / h0
        x = 540 + dx * 1.04 - w / 2
        xs += [x, x + w]
        itens.append(f'<img class="it" src="{n.foto(slug)}" style="left:{x:.0f}px;top:{FLOOR - h}px;height:{h}px;z-index:{2 + z}">')
    chao = f'<div class="chao" style="top:{FLOOR - 30}px;width:{max(xs) - min(xs):.0f}px"></div>'
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s">
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:38px;height:100px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="fita slab">• Somente hoje, <b>{DATA}</b> •</div>
<div class="tit slab"><div class="l1">OFERTA</div><div class="l2">{raio}RELÂMPAGO</div></div>
<div class="arco"></div>
{chao}{''.join(itens)}
<div class="bar">{n.icon("wa", 36, "#fff")}{n.WHATS}<span class="sep"></span>{n.icon("truck", 38, "#FFD56F")}<span class="t">Tele-entrega grátis: consulte condições</span></div>
</div></body></html>"""


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "c.html"
        src.write_text(card(), encoding="utf-8")
        subprocess.run(["node", str(pathlib.Path(__file__).with_name("render.js")), f"{src}|{OUT}"], check=True,
                       env={**os.environ, "H": "1080"}, stdout=subprocess.DEVNULL)
    print(OUT)


if __name__ == "__main__":
    main()
