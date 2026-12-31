"""Feliz Ano Novo 2027 · Agropet Bichão (feed 1080x1350), no padrão das peças de oferta.

Uso: python3 agropet-bichao/tools/gerar_ano_novo.py
Saída: agropet-bichao/ano-novo/feliz-ano-novo-feed.png
"""
import os
import pathlib
import subprocess
import tempfile

import gerar_natal_ofertas as n
import gerar_story_uau as u

ROOT = n.ROOT
OUT = ROOT / "ano-novo"
PETS = n.uri(OUT / "assets/pets-beagle-gato.png")
H = 1350

CSS = u.CSS.replace("height:1920px", f"height:{H}px") + """
.tit{top:196px}
.tit .l1{font-size:64px;letter-spacing:3px;color:#fff}
.tit .l2{font-size:176px;margin-top:4px;letter-spacing:2px;color:var(--amarelo);
  background:linear-gradient(180deg,#FFF1C4 0%,var(--amarelo) 40%,var(--laranja) 100%);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 8px 0 rgba(0,10,60,.35))}
.pets{position:absolute;left:50%;transform:translateX(-50%);z-index:2}
.pets img{display:block;height:100%;filter:drop-shadow(0 3px 4px rgba(2,8,40,.35)) drop-shadow(0 24px 28px rgba(2,8,40,.45))}
.msg{position:absolute;left:52px;right:52px;background:#fff;border-radius:34px;box-shadow:0 24px 60px rgba(3,10,50,.5);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:var(--tinta);padding:0 50px}
.msg .h{font-family:'Alfa Slab One',serif;font-size:42px;line-height:1.1;color:var(--azul)}
.msg .h b{font-weight:400;color:var(--laranja-esc)}
.msg .p{font-weight:600;font-size:25px;line-height:1.4;color:var(--cinza);margin-top:12px}
"""


def brilho(x, y, s, cor, op):
    p = f"M0,-{s} C{s*.18},-{s*.18} {s*.18},-{s*.18} {s},0 C{s*.18},{s*.18} {s*.18},{s*.18} 0,{s} C-{s*.18},{s*.18} -{s*.18},{s*.18} -{s},0 C-{s*.18},-{s*.18} -{s*.18},-{s*.18} 0,-{s}Z"
    return f'<path d="{p}" transform="translate({x},{y})" fill="{cor}" opacity="{op}"/>'


def html():
    disco, dsz, chao, ph = 450, 520, 968, 452
    pw = round(ph * 976 / 733)
    stars = [(96, 250, 26, "#FFD56F", .95), (990, 214, 20, "#FFD56F", .9), (150, 520, 16, "#fff", .7), (942, 470, 30, "#FFD56F", .95),
             (60, 760, 22, "#FFD56F", .8), (1020, 720, 16, "#fff", .7), (210, 380, 10, "#fff", .6), (872, 352, 12, "#fff", .6),
             (128, 900, 12, "#FFD56F", .7), (958, 900, 18, "#FFD56F", .8)]
    deco = (f'<svg class="a" style="left:0;top:0" width="1080" height="{H}">'
            + "".join(brilho(*s) for s in stars) + "</svg>")
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s">
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:64px;height:104px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="tit slab"><div class="l1">FELIZ ANO NOVO</div><div class="l2">2027</div></div>
<div class="disco" style="top:{disco}px;width:{dsz}px;height:{dsz}px"></div>
<div class="chao" style="top:{chao - 30}px;width:620px"></div>
<div class="pets" style="top:{chao - ph}px;height:{ph}px;width:{pw}px"><img src="{PETS}" alt="Cachorro e gato"></div>
<div class="msg" style="top:1000px;height:220px"><div class="h">Obrigado por fazer parte<br>da <b>nossa história!</b></div>
  <div class="p">Que 2027 venha cheio de boas novidades para você e seu pet.</div></div>
<div class="rod" style="top:1262px">{n.icon("wa", 34, "#fff")}{n.WHATS}<span class="sep"></span>{n.icon("insta", 32, "#fff")}@agropetbichao</div>
</div></body></html>"""


def main():
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "feed.html"
        src.write_text(html(), encoding="utf-8")
        subprocess.run(["node", str(pathlib.Path(__file__).with_name("render.js")), f"{src}|{OUT / 'feliz-ano-novo-feed.png'}"],
                       check=True, env={**os.environ, "H": str(H)})


if __name__ == "__main__":
    main()
