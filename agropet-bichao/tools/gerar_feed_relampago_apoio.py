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

ROOT = n.ROOT
DATA = sys.argv[1] if len(sys.argv) > 1 else "09/12"
LOTE = sys.argv[2] if len(sys.argv) > 2 else ""
OUT = ROOT / "relampago-apoio" / f"oferta-relampago-{DATA.replace('/', '-')}{('-' + LOTE) if LOTE else ''}.png"
RAIO = '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'

# (slug, altura, centro x, z)
PRODS = [
    ("mustache", 300, 128, 1), ("apolo-carne", 340, 306, 2), ("golden-special-20", 420, 540, 4),
    ("special-dog", 360, 768, 2), ("primogato-castrados", 310, 950, 1),
    ("gp-sache-gatos", 158, 412, 6), ("faro-gatos", 146, 672, 6),
]
LOTES = {"d": [
    ("monello-go-caes", 430, 250, 1), ("monello-tradicional", 480, 540, 3), ("monello-go-gatos", 430, 830, 1),
], "c": [
    ("golden-gatos-adultos-carne", 340, 150, 1), ("monello-tradicional", 410, 392, 2), ("birbo-rp", 420, 690, 2),
    ("golden-gatos-castrados-frango", 340, 932, 1),
    ("seresto-p", 158, 462, 6), ("seresto-g", 158, 622, 6),
], "b": [
    ("mimo-cat", 300, 118, 1), ("granplus-menu-mini", 360, 318, 2), ("golden-gatos-castrados-sp", 430, 540, 4),
    ("birbo-tradicional", 370, 762, 2), ("nexgard-25-50", 170, 975, 1),
    ("nexgard-10-25", 138, 262, 6), ("nexgard-4-10kg", 138, 818, 6),
]}
if LOTE in LOTES:
    PRODS = LOTES[LOTE]
FLOOR = 948

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Poppins:wght@600;700;800;900&display=block');
:root{--azul:#00238B;--azul-esc:#00185F;--laranja:#FFA800;--laranja-esc:#DB8F00;--amarelo:#FFD56F;--verde:#A9CF45;--vermelho:#E2231A;--vermelho-esc:#B3131B}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1080px;overflow:hidden;font-family:'Poppins',sans-serif;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1080px;height:1080px;overflow:hidden;color:#fff;
  background:radial-gradient(circle,rgba(255,255,255,.14) 0 2px,transparent 3px) 0 0/54px 54px,
             radial-gradient(900px 760px at 50% 30%,#1243D0 0%,var(--azul) 48%,var(--azul-esc) 100%)}
.a{position:absolute}
.slab{font-family:'Alfa Slab One',serif;font-weight:400}
.raios{position:absolute;left:50%;top:330px;width:1700px;height:1700px;transform:translate(-50%,-50%);opacity:.16;
  background:repeating-conic-gradient(from 0deg,#FFD56F 0 6deg,transparent 6deg 18deg);
  -webkit-mask:radial-gradient(circle,#000 0,#000 30%,transparent 62%);mask:radial-gradient(circle,#000 0,#000 30%,transparent 62%)}
.fita{position:absolute;left:50%;transform:translateX(-50%) rotate(-2deg);top:136px;display:flex;align-items:center;gap:14px;white-space:nowrap;
  background:linear-gradient(180deg,#FF3B30,var(--vermelho) 55%,var(--vermelho-esc));padding:13px 54px 17px;font-size:36px;line-height:1;
  box-shadow:0 12px 26px rgba(0,0,0,.4);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)}
.fita b{color:var(--amarelo);font-weight:400}
.tit{position:absolute;left:0;right:0;top:206px;text-align:center;line-height:.9}
.tit .l1{font-size:112px;color:#fff;text-shadow:0 7px 0 #00104A,0 14px 30px rgba(0,0,0,.35)}
.tit .l2{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:112px;color:var(--amarelo);
  text-shadow:0 7px 0 #8A4B00,0 14px 30px rgba(0,0,0,.35)}
.palco{position:absolute;left:-80px;right:-80px;top:640px;height:700px;border-radius:50% 50% 0 0/40% 40% 0 0;
  background:radial-gradient(ellipse 60% 55% at 50% 20%,#FFF3C9 0%,var(--amarelo) 32%,var(--laranja) 66%,var(--laranja-esc) 100%);
  box-shadow:0 0 0 14px rgba(255,213,111,.25),0 -24px 60px rgba(0,8,40,.55)}
.it{position:absolute;filter:drop-shadow(0 2px 2px rgba(60,25,0,.45)) drop-shadow(0 16px 18px rgba(60,25,0,.38))}
.cs{position:absolute;height:34px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,30,0,.62),rgba(70,30,0,.3) 55%,rgba(70,30,0,0))}
.burst{position:absolute;right:26px;top:24px;width:196px;height:196px;z-index:9;transform:rotate(10deg);display:flex;flex-direction:column;
  align-items:center;justify-content:center;text-align:center;line-height:.95;filter:drop-shadow(0 12px 18px rgba(0,0,0,.45))}
.burst::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 40% 35%,#FF4A3D,var(--vermelho) 60%,#9E0F16);
  clip-path:polygon(50% 0,59% 12%,73% 5%,76% 20%,91% 18%,87% 33%,100% 40%,90% 51%,100% 62%,86% 68%,90% 83%,75% 81%,71% 96%,58% 88%,50% 100%,42% 88%,29% 96%,25% 81%,10% 83%,14% 68%,0 62%,10% 51%,0 40%,13% 33%,9% 18%,24% 20%,27% 5%,41% 12%)}
.burst small{font-weight:900;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:var(--amarelo)}
.burst b{font-family:'Alfa Slab One',serif;font-weight:400;font-size:46px;color:#fff}
.bar{position:absolute;left:0;right:0;bottom:0;height:108px;z-index:10;display:flex;align-items:center;justify-content:center;gap:20px;
  background:linear-gradient(180deg,#0B2FA8,var(--azul-esc));border-top:6px solid var(--laranja);font-weight:800;font-size:28px;white-space:nowrap}
.bar .sep{width:8px;height:8px;border-radius:50%;background:var(--laranja)}
.bar .t{color:var(--amarelo)}
"""


def card():
    deco = ('<svg class="a" style="left:0;top:0;z-index:1" width="1080" height="1080">'
            + n.guirlanda(1080, "e", .78) + "".join(n.floco(x, y, s, o) for x, y, s, o in [(60, 470, 1, .35), (1020, 520, .9, .3)])
            + "</svg>")
    raio = f'<svg width="88" height="88" viewBox="0 0 24 24" fill="#FFD56F" stroke="#8A4B00" stroke-width=".7">{RAIO}</svg>'
    itens = []
    for slug, h, cx, z in PRODS:
        w0, h0 = Image.open(ROOT / "produtos" / f"{slug}.png").size
        w = h * w0 / h0
        x = cx - w / 2
        itens.append(f'<div class="cs" style="left:{x - w * .02:.0f}px;width:{w * 1.04:.0f}px;top:{FLOOR - 20}px;z-index:{2 + z}"></div>')
        itens.append(f'<img class="it" src="{n.foto(slug)}" style="left:{x:.0f}px;top:{FLOOR - h}px;height:{h}px;z-index:{3 + z}">')
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s">
<div class="raios"></div>
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:30px;height:96px;z-index:3;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="burst"><small>Só hoje</small><b>{DATA}</b></div>
<div class="fita slab" style="z-index:4">• Somente hoje, <b>{DATA}</b> •</div>
<div class="tit slab" style="z-index:3"><div class="l1">OFERTA</div><div class="l2">{raio}RELÂMPAGO</div></div>
<div class="palco"></div>
{''.join(itens)}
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
