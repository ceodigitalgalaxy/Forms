"""Stories 1080x1920: Oferta Relâmpago Agropet Bichão, somente hoje 08/12 (clima de Natal).

Uso: python3 agropet-bichao/tools/gerar_relampago_0812.py
Saída: agropet-bichao/relampago-0812/NN-<slug>.png
Reaproveita o CSS do story da Uauu! (gerar_story_uau.py) e os enfeites de gerar_natal_ofertas.py.
"""
import os
import pathlib
import subprocess
import tempfile

import gerar_natal_ofertas as n
import gerar_story_uau as u

ROOT = n.ROOT
OUT = ROOT / "relampago-0812"
DATA = "08/12"
CAES, GATOS, OUTROS = "Ração para cães", "Ração para gatos", "Oferta"

CSS = u.CSS + """
.cat{position:absolute;left:56px;top:700px;z-index:3;font-weight:800;font-size:24px;letter-spacing:2px;text-transform:uppercase;
  background:var(--verde);color:var(--azul-esc);padding:12px 22px;border-radius:999px;box-shadow:0 8px 18px rgba(0,0,0,.25)}
.card .nome{font-size:44px}
.preco .de{font-weight:700;font-size:26px;color:rgba(255,255,255,.88);line-height:1}
.preco .de s{text-decoration-thickness:3px}
.preco .rot{margin-top:6px}
.off{font-family:'Alfa Slab One',serif;font-size:150px;line-height:.9;letter-spacing:-3px;text-shadow:0 5px 0 rgba(90,0,0,.28)}
.off small{font-size:.5em;letter-spacing:0}
.tiers{position:absolute;left:52px;right:52px;top:1724px;display:flex;gap:16px;z-index:3}
.tiers div{flex:1;background:#fff;color:var(--azul);border-radius:22px;padding:14px 18px;text-align:center;box-shadow:0 12px 30px rgba(3,10,50,.4)}
.tiers small{display:block;font-weight:800;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:var(--cinza)}
.tiers b{font-family:'Alfa Slab One',serif;font-weight:400;font-size:46px;line-height:1.1;color:var(--vermelho)}
.tiers b span{font-family:'Poppins';font-weight:700;font-size:22px;color:var(--cinza)}
"""

ITENS = [
    dict(f=["birbo-tradicional"], cat=CAES, nome="Birbo Premium Tradicional", sub="Cães adultos · frango", chips=["10 kg"], de="98,99", p="79,99"),
    dict(f=["apolo-carne"], cat=CAES, nome="Apolo Carne", sub="Cães adultos · todas as raças", chips=["20 kg"], de="129,99", p="104,99"),
    dict(f=["monello-rp"], cat=CAES, nome="Monello Raças Pequenas", sub="Cães adultos · frango", chips=["7 kg"], de="114,99", p="101,99"),
    dict(f=["three-dogs-rmg"], cat=CAES, nome="Three Dogs Raças Médias e Grandes", sub="Cães adultos", chips=["15 kg"], de="149,99", p="136,99"),
    dict(f=["golden-special-20"], cat=CAES, nome="Golden Special", sub="Cães adultos · frango e carne", chips=["20 kg"], de="189,99", p="174,99"),
    dict(f=["special-dog"], cat=CAES, nome="Special Dog Premium", sub="Cães adultos · carne", chips=["20 kg"], de="149,99", p="139,99",
         tiers=[("Leve 2", "129,99"), ("Leve 3", "119,99")]),
    dict(f=["premier-rgg"], cat=CAES, nome="PremieR Raças Grandes e Gigantes", sub="Cães adultos", chips=["15 kg"], de="264,99", p="234,99"),
    dict(f=["primogato-castrados"], cat=GATOS, nome="Primogato Castrados", sub="Gatos castrados · frango", chips=["10,1 kg"], de="149,99", p="139,99"),
    dict(f=["golden-gatos-fc"], cat=GATOS, nome="Golden Special Gatos Adultos", sub="Frango e carne", chips=["10,1 kg"], de="147,99", p="138,99"),
    dict(f=["bio-carne", "bio-peixe"], cat=GATOS, nome="Bionatural Gatos Castrados", sub="Carne ou peixe branco", chips=["7,5 kg"], de="197,99", p="169,99"),
    dict(f=["mimo-cat"], cat="Higiene para gatos", nome="Granulado Mimo Cat", sub="Tradicional · extra refinado", chips=["12 kg"], de="29,99", p="24,99"),
    dict(f=["gp-sache-caes", "gp-sache-gatos"], cat="Sachês", nome="Sachê GranPlus Gourmet", sub="Cães ou gatos", chips=["Cães ou gatos"], p="2,79", rot="Apenas"),
    dict(f=["faro-gatos"], cat="Sachês", nome="Sachê Faro Gato Adulto", sub="Para gatos adultos", chips=["85 g"], p="2,39", rot="Apenas"),
    dict(f=["casinha", "pata-forte"], cat="Acessórios", nome="Casinhas e caixas de transporte", sub="Para cães e gatos", chips=["Cães e gatos"], off="20"),
    dict(f=["seresto-p"], cat="Antipulgas", nome="Coleira Seresto", sub="Cães até 8 kg ou gatos", chips=["Até 8 kg"], p="144,99", rot="Apenas"),
]


def slug(it, i):
    return f"{i:02d}-{it['f'][0]}"


def preco(it):
    if it.get("off"):
        return (f'<div class="preco"><div class="rot">Desconto de</div><div class="off">{it["off"]}<small>%</small></div></div>')
    inteiro, cent = it["p"].split(",")
    topo = (f'<div class="de">de <s>R$ {it["de"]}</s></div><div class="rot">por apenas</div>' if it.get("de")
            else f'<div class="rot">{it.get("rot", "Por apenas")}</div>')
    fs = ' style="font-size:112px"' if len(inteiro) >= 3 else ""
    return (f'<div class="preco">{topo}<div class="val"><span class="rs">R$</span><span class="int"{fs}>{inteiro}</span>'
            f'<span class="cent">,{cent}</span></div></div>')


def produto(it):
    imgs = it["f"]
    if len(imgs) == 1:
        from PIL import Image
        w, h = Image.open(ROOT / "produtos" / f"{imgs[0]}.png").size
        H = 560 if w / h > 1 else 640
        return (f'<div class="prod" style="top:{1420 - H}px;bottom:auto;height:{H}px"><img src="{n.foto(imgs[0])}" alt="{it["nome"]}"></div>')
    # dupla: duas imagens lado a lado, levemente sobrepostas
    a, b = imgs
    return (f'<div class="prod" style="top:{1420 - 560}px;bottom:auto;height:560px;display:flex;align-items:flex-end;gap:0">'
            f'<img src="{n.foto(a)}" style="height:560px;max-width:440px;object-fit:contain">'
            f'<img src="{n.foto(b)}" style="height:500px;max-width:440px;object-fit:contain;margin-left:-40px"></div>')


def story(it):
    deco = (f'<svg class="a" style="left:0;top:0" width="1080" height="1920">'
            + "".join(n.floco(x, y, s, o) for x, y, s, o in [(70, 640, 1.2, .35), (1010, 640, 1, .3), (110, 1280, .9, .25), (985, 1330, 1.1, .3)])
            + n.guirlanda(1080, "e", .95) + n.guirlanda(1080, "d", .95) + "</svg>")
    raio = f'<svg width="92" height="92" viewBox="0 0 24 24" fill="#FFD56F" stroke="#B3131B" stroke-width=".6">{u.RAIO}</svg>'
    nome = it["nome"]
    nfs = 44 if len(nome) <= 26 else 38
    chips = "".join(f"<span>{c}</span>" for c in it["chips"])
    tiers = ""
    rod_top = 1838
    if it.get("tiers"):
        rod_top = 1862
        tiers = '<div class="tiers">' + "".join(
            f'<div><small>{t}</small><b>R$ {v} <span>cada</span></b></div>' for t, v in it["tiers"]) + "</div>"
    prazo = "" if it.get("tiers") else f'<div class="prazo"><span>{n.icon("truck", 40, "#00185F")}Consulte as opções de tele-entrega grátis</span></div>'
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s">
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:160px;height:132px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="fita slab">• Somente hoje, <b>{DATA}</b> •</div>
<div class="tit slab"><div class="l1">OFERTA</div><div class="l2">{raio}RELÂMPAGO</div></div>
<div class="disco"></div>
<div class="chao" style="top:{1420 - 30}px"></div>
{produto(it)}
<div class="cat">{it["cat"]}</div>
<div class="selo"><div class="k">Só hoje</div><div class="t">{DATA}</div></div>
<div class="card"><div class="info"><div class="nome" style="font-size:{nfs}px">{nome}</div>
  <div class="sub">{it["sub"]}</div><div class="chips">{chips}</div></div>{preco(it)}</div>
{tiers}{prazo}
<div class="rod" style="top:{rod_top}px">{n.icon("wa", 34, "#fff")}{n.WHATS}<span class="sep"></span>{n.icon("insta", 32, "#fff")}@agropetbichao</div>
</div></body></html>"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.glob("*.png"):
        f.unlink()
    with tempfile.TemporaryDirectory() as tmp:
        jobs = []
        for i, it in enumerate(ITENS, 1):
            src = pathlib.Path(tmp) / f"{i}.html"
            src.write_text(story(it), encoding="utf-8")
            jobs.append(f"{src}|{OUT / slug(it, i)}.png")
        subprocess.run(["node", str(pathlib.Path(__file__).with_name("render.js")), *jobs], check=True,
                       env={**os.environ, "H": "1920"}, stdout=subprocess.DEVNULL)
    print(len(jobs))


if __name__ == "__main__":
    main()
