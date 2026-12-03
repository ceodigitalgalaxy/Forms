"""Story 1080x1920: Oferta relâmpago de Natal, Ração Uauu! Premium 15 kg (Dog Choni) por R$ 89,99, só até sábado.

Uso: python3 agropet-bichao/tools/gerar_story_uau.py
Saída: agropet-bichao/stories/oferta-relampago-uau.png
"""
import os
import pathlib
import subprocess
import tempfile

import gerar_natal_ofertas as n

ROOT = n.ROOT
OUT = ROOT / "stories" / "oferta-relampago-uau.png"
RAIO = '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Poppins:wght@500;600;700;800;900&display=block');
:root{--azul:#00238B;--azul-esc:#00185F;--laranja:#FFA800;--laranja-esc:#DB8F00;--amarelo:#FFD56F;--verde:#A9CF45;
  --vermelho:#E2231A;--vermelho-esc:#B3131B;--tinta:#0B1A4A;--cinza:#5B6483}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;font-family:'Poppins',sans-serif;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:#fff;
  background:radial-gradient(circle,rgba(255,255,255,.16) 0 2px,transparent 3px) 0 0/58px 58px,
             radial-gradient(circle,rgba(255,255,255,.08) 0 1.5px,transparent 2.5px) 29px 29px/58px 58px,
             radial-gradient(1100px 1300px at 50% 42%,#0B36B8 0%,var(--azul) 50%,var(--azul-esc) 100%)}
.a{position:absolute}
.slab{font-family:'Alfa Slab One',serif;font-weight:400}
.fita{position:absolute;left:50%;transform:translateX(-50%);top:330px;display:flex;align-items:center;gap:16px;white-space:nowrap;
  background:linear-gradient(180deg,#F2352B,var(--vermelho) 55%,var(--vermelho-esc));padding:16px 56px 20px;font-size:40px;line-height:1;letter-spacing:1px;
  box-shadow:0 12px 28px rgba(0,0,0,.35);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)}
.fita b{color:var(--amarelo);font-weight:400}
.tit{position:absolute;left:0;right:0;top:420px;text-align:center;line-height:.95;text-shadow:0 8px 0 rgba(0,10,60,.35)}
.tit .l1{font-size:112px;color:#fff}
.tit .l2{font-size:108px;color:var(--amarelo);display:inline-flex;align-items:center;gap:4px;margin-top:26px}
.disco{position:absolute;left:50%;top:740px;width:700px;height:700px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(circle at 50% 42%,#FFF6DC 0%,var(--amarelo) 38%,var(--laranja) 72%,var(--laranja-esc) 100%);
  box-shadow:0 0 0 18px rgba(255,213,111,.25),0 0 0 38px rgba(255,213,111,.10),0 30px 80px rgba(3,10,50,.5)}
.prod{position:absolute;left:50%;transform:translateX(-50%);bottom:1920px;z-index:2}
.prod img{display:block;height:100%;filter:drop-shadow(0 3px 4px rgba(2,8,40,.35)) drop-shadow(0 26px 30px rgba(2,8,40,.5))}
.chao{position:absolute;left:50%;transform:translateX(-50%);width:420px;height:60px;border-radius:50%;z-index:1;
  background:radial-gradient(closest-side,rgba(2,8,40,.75),rgba(2,8,40,0))}
.selo{position:absolute;left:770px;top:770px;width:230px;height:230px;border-radius:50%;z-index:3;transform:rotate(8deg);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;
  background:radial-gradient(circle at 40% 35%,#F2352B,var(--vermelho) 60%,var(--vermelho-esc));
  box-shadow:0 0 0 8px #fff,0 14px 30px rgba(0,0,0,.4)}
.selo .k{font-weight:800;font-size:24px;letter-spacing:2px;text-transform:uppercase;color:var(--amarelo);line-height:1.1}
.selo .t{font-family:'Alfa Slab One',serif;font-size:50px;line-height:1}
.card{position:absolute;left:52px;right:52px;top:1462px;height:250px;background:#fff;border-radius:34px;display:flex;overflow:hidden;
  box-shadow:0 24px 60px rgba(3,10,50,.5)}
.card .info{flex:1;padding:0 26px 0 44px;display:flex;flex-direction:column;justify-content:center;color:var(--tinta)}
.card .nome{font-family:'Alfa Slab One',serif;font-size:46px;line-height:1.05;color:var(--azul)}
.card .sub{font-weight:600;font-size:23px;line-height:1.3;color:var(--cinza);margin-top:10px}
.card .chips{display:flex;gap:10px;margin-top:16px}
.card .chips span{font-weight:800;font-size:22px;letter-spacing:1px;text-transform:uppercase;line-height:1;padding:9px 16px;border-radius:10px;background:var(--azul);color:#fff}
.preco{flex:none;width:420px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;
  background:linear-gradient(160deg,#F2352B 0%,var(--vermelho) 45%,var(--vermelho-esc) 100%)}
.preco::before{content:"";position:absolute;left:0;top:0;bottom:0;width:12px;background:repeating-linear-gradient(-45deg,#fff 0 11px,var(--vermelho) 11px 22px)}
.preco .rot{font-weight:800;font-size:24px;letter-spacing:3px;text-transform:uppercase;color:var(--amarelo)}
.preco .val{display:flex;align-items:flex-start;font-family:'Alfa Slab One',serif;line-height:1;letter-spacing:-2px;margin-top:6px;text-shadow:0 5px 0 rgba(90,0,0,.28)}
.preco .rs{font-size:36px;margin-top:20px;margin-right:8px;letter-spacing:0}
.preco .int{font-size:134px}
.preco .cent{font-size:54px;margin-top:14px;letter-spacing:-1px}
.prazo{position:absolute;left:0;right:0;top:1748px;display:flex;justify-content:center}
.prazo span{display:inline-flex;align-items:center;gap:14px;background:var(--amarelo);color:var(--azul-esc);font-weight:800;font-size:34px;
  padding:14px 34px;border-radius:999px;box-shadow:0 10px 24px rgba(0,0,0,.3)}
.rod{position:absolute;left:0;right:0;top:1838px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:700;font-size:27px;white-space:nowrap}
.rod .sep{width:7px;height:7px;border-radius:50%;background:var(--laranja)}
.rod .t{color:var(--amarelo)}
"""


def story():
    deco = (f'<svg class="a" style="left:0;top:0" width="1080" height="1920">'
            + "".join(n.floco(x, y, s, o) for x, y, s, o in [(70, 700, 1.2, .35), (1010, 640, 1, .3), (110, 1280, .9, .25), (985, 1330, 1.1, .3)])
            + n.guirlanda(1080, "e", .95) + n.guirlanda(1080, "d", .95) + "</svg>")
    raio = f'<svg width="92" height="92" viewBox="0 0 24 24" fill="#FFD56F" stroke="#B3131B" stroke-width=".6">{RAIO}</svg>'
    h = 620
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s">
{deco}
<img class="a" src="{n.LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:160px;height:132px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="fita slab">• Ofertas de <b>Natal</b> •</div>
<div class="tit slab"><div class="l1">OFERTA</div><div class="l2">{raio}RELÂMPAGO</div></div>
<div class="disco"></div>
<div class="chao" style="top:{1420 - 30}px"></div>
<div class="prod" style="top:{1420 - h}px;bottom:auto;height:{h}px"><img src="{n.foto('uauu-premium-15kg')}" alt="Ração Uauu! Premium 15 kg"></div>
<div class="selo"><div class="k">Só até</div><div class="t">sábado</div></div>
<div class="card"><div class="info"><div class="nome">Ração Uauu! Premium</div>
  <div class="sub">Cães adultos · carne e arroz</div><div class="chips"><span>15 kg</span></div></div>
  <div class="preco"><div class="rot">Por apenas</div><div class="val"><span class="rs">R$</span><span class="int">89</span><span class="cent">,99</span></div></div></div>
<div class="prazo"><span>{n.icon("truck", 40, "#00185F")}Confira as opções de tele-entrega grátis</span></div>
<div class="rod">{n.icon("wa", 34, "#fff")}{n.WHATS}<span class="sep"></span>{n.icon("insta", 32, "#fff")}@agropetbichao</div>
</div></body></html>"""


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "s.html"
        src.write_text(story(), encoding="utf-8")
        subprocess.run(["node", str(pathlib.Path(__file__).with_name("render.js")), f"{src}|{OUT}"],
                       check=True, env={**os.environ, "H": "1920"})


if __name__ == "__main__":
    main()
