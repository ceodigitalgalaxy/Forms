"""Fecha-mês até 31/12: Monello Go Cães 15 kg, de R$ 149,99 por R$ 136,99.

Uso: python3 agropet-bichao/tools/gerar_fecha_mes_monello_go.py
Saídas: agropet-bichao/fecha-mes/monello-go-story.png (1080x1920) e monello-go-feed.png (1080x1350)
"""
import os
import pathlib
import subprocess
import tempfile

import gerar_natal_ofertas as n
import gerar_story_uau as u

ROOT = n.ROOT
OUT = ROOT / "fecha-mes"

CSS = u.CSS + """
.fita{top:var(--fita)}
.tit{top:var(--tit)}
.tit .l1{font-size:var(--t1)}
.tit .l2{font-size:var(--t2);margin-top:18px;letter-spacing:1px}
.preco{width:450px}
.preco .de{font-weight:700;font-size:28px;color:#FFE6E4;line-height:1;margin-top:8px}
.preco .de s{text-decoration-thickness:3px}
.preco .rot{font-size:22px;margin-top:6px}
.preco .val{margin-top:2px}
.selo .t{font-size:62px}
"""

V = {
    "story": dict(H=1920, logo=160, logoH=132, fita=330, tit=420, t1=100, t2=112, disco=740, dsz=700, chao=1420, ph=620,
                  selo=(770, 770, 230), card=1462, cardH=250, prazo=1748, rod=1838),
    "feed": dict(H=1350, logo=70, logoH=104, fita=208, tit=286, t1=74, t2=84, disco=470, dsz=520, chao=980, ph=470,
                 selo=(780, 470, 200), card=1000, cardH=224, prazo=None, rod=1262),
}


def html(k):
    c = V[k]
    H = c["H"]
    css = CSS.replace("height:1920px", f"height:{H}px")
    sx, sy, ss = c["selo"]
    flocos = [(70, c["disco"] - 40, 1.2, .35), (1010, c["disco"] - 100, 1, .3), (110, c["chao"] - 140, .9, .25), (985, c["chao"] - 90, 1.1, .3)]
    deco = (f'<svg class="a" style="left:0;top:0" width="1080" height="{H}">'
            + "".join(n.floco(x, y, s, o) for x, y, s, o in flocos)
            + n.guirlanda(1080, "e", .95 if k == "story" else .7) + n.guirlanda(1080, "d", .95 if k == "story" else .7) + "</svg>")
    ph = c["ph"]
    prazo = (f'<div class="prazo" style="top:{c["prazo"]}px"><span>{n.icon("truck", 40, "#00185F")}Tele-entrega grátis · consulte condições</span></div>'
             if c["prazo"] else "")
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{css}
:root{{--fita:{c['fita']}px;--tit:{c['tit']}px;--t1:{c['t1']}px;--t2:{c['t2']}px}}</style></head><body><div class="s">
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:{c['logo']}px;height:{c['logoH']}px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="fita slab">• Ofertas <b>imperdíveis</b> •</div>
<div class="tit slab"><div class="l1">FECHA-MÊS</div><div class="l2">BICHÃO</div></div>
<div class="disco" style="top:{c['disco']}px;width:{c['dsz']}px;height:{c['dsz']}px"></div>
<div class="chao" style="top:{c['chao'] - 30}px"></div>
<div class="prod" style="top:{c['chao'] - ph}px;bottom:auto;height:{ph}px"><img src="{n.foto('monello-go-caes')}" alt="Ração Monello Go 15 kg"></div>
<div class="selo" style="left:{sx}px;top:{sy}px;width:{ss}px;height:{ss}px"><div class="k">Só até</div><div class="t">31/12</div></div>
<div class="card" style="top:{c['card']}px;height:{c['cardH']}px"><div class="info"><div class="nome">Ração Monello Go</div>
  <div class="sub">Cães adultos · carne</div><div class="chips"><span>15 kg</span></div></div>
  <div class="preco"><div class="de">de <s>R$ 149,99</s></div><div class="rot">por apenas</div>
  <div class="val"><span class="rs">R$</span><span class="int">136</span><span class="cent">,99</span></div></div></div>
{prazo}
<div class="rod" style="top:{c['rod']}px">{n.icon("wa", 34, "#fff")}{n.WHATS}<span class="sep"></span>{n.icon("insta", 32, "#fff")}@agropetbichao</div>
</div></body></html>"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for k in V:
            src = pathlib.Path(tmp) / f"{k}.html"
            src.write_text(html(k), encoding="utf-8")
            subprocess.run(["node", str(pathlib.Path(__file__).with_name("render.js")), f"{src}|{OUT / f'monello-go-{k}.png'}"],
                           check=True, env={**os.environ, "H": str(V[k]["H"])})


if __name__ == "__main__":
    main()
