"""Cartão digital de Boas Festas (fim de ano, sem tema natalino) da Santuário Pet para enviar aos clientes.

Uso: python3 santuario-pet/gerar_boas_festas.py
Saída: santuario-pet/natal/boas-festas-feed.png (1080x1350, feed e WhatsApp)
       santuario-pet/natal/boas-festas-story.png (1080x1920, stories e status)
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"


def uri(p, mime="image/png"):
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal-sem-fundo.png")
FOTO1 = uri(ROOT / "fotos/festas-samoieda.jpg", "image/jpeg")
FOTO2 = uri(ROOT / "fotos/festas-pastor.jpg", "image/jpeg")
VE, LIME, LIME_CL, CREME, RED = "#0A3F28", "#AED250", "#DCEBB4", "#FBF4E6", "#C8202E"

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,800;0,9..144,900;1,9..144,500;1,9..144,600&family=Pacifico&family=Quicksand:wght@600;700&display=block');
*{box-sizing:border-box;margin:0;padding:0}
.s{position:relative;width:1080px;overflow:hidden;color:#fff;
  background:radial-gradient(900px 760px at 50%% 26%%,#13704A 0%%,#0A4A30 55%%,#05301F 100%%)}
.a{position:absolute}
.veu{position:absolute;left:0;right:0;top:0;background:linear-gradient(180deg,rgba(5,40,26,.9) 0,rgba(5,40,26,.82) 70%%,rgba(5,40,26,0) 100%%)}
.txt{position:absolute;left:80px;right:80px;text-align:center;display:flex;flex-direction:column;align-items:center}
.tag{display:inline-block;background:%(creme)s;color:#0A3F28;font-family:'Quicksand',sans-serif;font-weight:700;font-size:26px;letter-spacing:5px;
  text-transform:uppercase;padding:12px 28px;border-radius:999px;box-shadow:0 8px 20px rgba(0,0,0,.3)}
h1{font-family:'Fraunces',serif;font-weight:900;line-height:.95;letter-spacing:-2px;color:#fff;text-shadow:0 6px 18px rgba(0,0,0,.35)}
.script{font-family:'Pacifico',cursive;color:%(creme)s;line-height:1.2;text-shadow:0 4px 12px rgba(0,0,0,.35)}
.div{width:96px;height:5px;border-radius:3px;background:#AED250}
.msg{font-family:'Fraunces',serif;font-weight:500;line-height:1.38;color:#fff;text-wrap:balance}
.ass{position:absolute;line-height:1}
.ass .c{font-family:'Pacifico',cursive;color:%(creme)s}
.ass .f{font-family:'Quicksand',sans-serif;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff}
.foto{position:absolute;object-fit:cover;border:10px solid #fff;border-radius:999px 999px 36px 36px;box-shadow:0 22px 44px rgba(0,0,0,.4)}
.pet{position:absolute;filter:drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 14px 18px rgba(0,0,0,.35))}
.base{position:absolute;left:0;right:0;bottom:0;height:18px;background:repeating-linear-gradient(90deg,%(red)s 0 22px,#fff 22px 44px);z-index:5}
""" % dict(red=RED, creme=CREME, lime_cl=LIME_CL)

MSG = ("Que o novo ano traga muitos passeios, petiscos, brincadeiras e carinho para o seu pet. "
       "Obrigado por confiar a nós quem você mais ama!")


def ass(tam):
    return (f'<div class="ass" style="position:static;margin-top:{tam[2]}px;text-align:center">'
            f'<span class="c" style="font-size:{tam[0]}px">Com carinho, </span>'
            f'<span class="f" style="font-size:{tam[1]}px;margin-left:6px">Equipe Santuário Pet</span></div>')


def topo(top, logo, gaps, h1, script, msg, assin):
    return f"""<div class="txt" style="top:{top}px">
  <img src="{LOGO}" style="width:{logo}px;display:block" alt="Santuário Pet Center">
  <span class="tag" style="margin-top:{gaps}px">Para você e seu pet</span>
  <h1 style="font-size:{h1}px;margin-top:{gaps * .6:.0f}px">Boas festas!</h1>
  <div class="script" style="font-size:{script}px;margin-top:8px">e um feliz 2027!</div>
  <div class="div" style="margin-top:{gaps * .75:.0f}px"></div>
  <div class="msg" style="font-size:{msg}px;margin-top:{gaps * .7:.0f}px;max-width:880px">{MSG}</div>
  {ass(assin)}
</div>"""


def fotos(top, w, h, gap):
    x1 = (1080 - 2 * w - gap) // 2
    return (f'<img class="foto" src="{FOTO1}" style="left:{x1}px;top:{top}px;width:{w}px;height:{h}px;object-position:50% 30%;transform:rotate(-2deg)">'
            f'<img class="foto" src="{FOTO2}" style="left:{x1 + w + gap}px;top:{top}px;width:{w}px;height:{h}px;object-position:50% 25%;transform:rotate(2deg)">')


def feed():
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body{{width:1080px;height:1350px;overflow:hidden}}</style></head><body><div class="s" style="height:1350px">
{topo(56, 300, 34, 112, 54, 33, (36, 28, 28))}
{fotos(790, 420, 500, 40)}
</div></body></html>"""


def story():
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body{{width:1080px;height:1920px;overflow:hidden}}</style></head><body><div class="s" style="height:1920px">
{topo(190, 350, 50, 136, 64, 39, (42, 32, 46))}
{fotos(1090, 440, 650, 36)}
</div></body></html>"""


def main():
    out = ROOT / "natal"
    out.mkdir(exist_ok=True)
    for nome, fn, h in [("boas-festas-feed", feed, 1350), ("boas-festas-story", story, 1920)]:
        with tempfile.TemporaryDirectory() as tmp:
            src = pathlib.Path(tmp) / "c.html"
            src.write_text(fn(), encoding="utf-8")
            subprocess.run(["node", str(RENDER), f"{src}|{out / nome}.png"], check=True, env={**os.environ, "H": str(h)})
        print(out / f"{nome}.png")


if __name__ == "__main__":
    main()
