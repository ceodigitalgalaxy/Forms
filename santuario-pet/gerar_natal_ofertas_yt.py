"""Ofertas de Natal Santuário Pet em 16:9 (1920x1080) para vídeo do YouTube.

Uso: python3 santuario-pet/gerar_natal_ofertas_yt.py
Saída: santuario-pet/natal-ofertas/youtube/NN-<slug>.png
Mesmo conteúdo dos cards de feed/A4 (gerar_natal_ofertas.py), em layout horizontal:
texto à esquerda e produtos no palco em arco à direita.
"""
import pathlib
import subprocess
import tempfile

import gerar_natal_ofertas as g

OUT = g.OUT / "youtube"
L = dict(W=1920, H=1080, dpr=1, k=1.2, logo_top=0, logo_h=0, kick_top=0, tit_top=0, tit_fs=118, arco_top=0, floor=0, rod_bottom=0)
CX, FLOOR, MAXW = 1400, 960, 860

EXTRA = """
.col{position:absolute;left:160px;top:110px;bottom:0;width:740px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;z-index:5}
.col .logo{height:104px;display:block}
.col .kick{position:static;display:block;margin-top:46px}
.col .tit{position:static;text-align:left;margin-top:26px;left:auto;right:auto}
.col .desc{position:static;display:block;margin-top:40px}
.col .rod2{margin-top:52px;font-family:'Quicksand',sans-serif;font-weight:700;font-size:28px;color:#C9D6CC;display:flex;gap:16px;align-items:center}
.col .rod2 b{color:#F3D27A}
.col .rod2 .sep{width:8px;height:8px;border-radius:50%;background:#E3B04B}
.arco{left:930px;right:110px;top:190px;bottom:0}
.imp small{white-space:nowrap;font-size:22px!important}
.col .box{max-width:700px}
.col .tit{white-space:nowrap}
"""


def produtos(c):
    base = []
    for slug, h, dx, z in c["itens"]:
        src, ar = g.foto(slug)
        base.append((src, ar, h * 1.45, dx * 1.55, z))
    a = min(CX + dx - hh * ar / 2 for _, ar, hh, dx, _ in base)
    b = max(CX + dx + hh * ar / 2 for _, ar, hh, dx, _ in base)
    f = min(1, MAXW / (b - a))
    shift = (a + b) / 2 * f + CX * (1 - f) - CX
    out, xs = [], []
    for src, ar, hh, dx, z in base:
        hh *= f
        w = hh * ar
        x = CX + dx * f - w / 2 - shift
        xs += [x, x + w]
        out.append(f'<img class="it" src="{src}" style="left:{x:.0f}px;top:{FLOOR - hh:.0f}px;height:{hh:.0f}px;z-index:{2 + z}">')
    chao = (f'<div class="chao" style="left:{(min(xs) + max(xs)) / 2:.0f}px;top:{FLOOR - 38}px;'
            f'width:{(max(xs) - min(xs)) * 1.05:.0f}px"></div>')
    return chao + "".join(out)


def card(c):
    k = L["k"]
    if c.get("pct"):
        desc = (f'<div class="box"><div class="num">{c["pct"]}<small>%</small></div>'
                f'<div class="lbl">de<b>desconto</b></div></div>')
    else:
        desc = (f'<div class="box" style="padding:{18 * k:.0f}px {44 * k:.0f}px {20 * k:.0f}px"><div class="imp">'
                f'<small>{c["sub"]}</small>Descontos imperdíveis</div></div>')
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{g.css(L)}{EXTRA}</style></head><body><div class="s">
{g.enfeites({**L, 'k': .85})}
<div class="arco"></div>
{produtos(c)}
<div class="col">
  <img class="logo" src="{g.LOGO}" alt="Santuário Pet Center">
  <div class="kick"><span><i></i>Ofertas de Natal<i></i></span></div>
  <div class="tit"{' style="font-size:100px"' if c['slug'] == 'formula-natural' else ''}>{c['titulo'].replace('Rações<br>Fórmula Natural', 'Rações Fórmula<br>Natural')}</div>
  <div class="desc">{desc}</div>
  <div class="rod2"><b>@santuariopet</b><span class="sep"></span>Consulte os produtos participantes</div>
</div>
</div></body></html>"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        js = pathlib.Path(tmp) / "r.js"
        js.write_text(g.JS)
        jobs = []
        for i, c in enumerate(g.CARDS, 1):
            src = pathlib.Path(tmp) / f"{i}.html"
            src.write_text(card(c), encoding="utf-8")
            jobs.append(f"{src}|{OUT / f'{i:02d}-{c['slug']}.png'}")
        subprocess.run(["node", str(js), "1920", "1080", "1", *jobs], check=True)
    print(len(jobs))


if __name__ == "__main__":
    main()
