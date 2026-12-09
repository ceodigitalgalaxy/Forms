"""Comunicado de feriados (Natal e Ano-Novo) Santuário Pet. Feed 1080x1350 e story 1080x1920.

Uso: python3 santuario-pet/gerar_comunicado_feriados.py
Saída: santuario-pet/comunicados/feriados-fim-de-ano-{feed,story}.png
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "comunicados"
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"


def uri(p, mime):
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal-sem-fundo.png", "image/png")
FOTO = uri(ROOT / "fotos/banho-pastor-bandana.jpg", "image/jpeg")
STAR = '<path d="M12 0C12.8 7.6 16.4 11.2 24 12 16.4 12.8 12.8 16.4 12 24 11.2 16.4 7.6 12.8 0 12 7.6 11.2 11.2 7.6 12 0Z"/>'
CLOCK = ('<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="#062A1B" stroke-width="2.4" stroke-linecap="round">'
         '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>')

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,800;0,9..144,900;1,9..144,600;1,9..144,700&family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&family=Quicksand:wght@700&display=block');
:root{--gold:#F3D27A;--gold2:#E3B04B;--gk:#062A1B;--gd:#0A3F28;--off:#F5F7EF;--cream:#FBF4E6;--red:#C8202E;--ink:#14261C}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;overflow:hidden;font-family:'Nunito Sans',sans-serif;-webkit-font-smoothing:antialiased}
.p{position:relative;width:1080px;overflow:hidden;color:var(--off);
  background:radial-gradient(circle,rgba(243,210,122,.10) 0 2px,transparent 3px) 0 0/56px 56px,
             radial-gradient(1100px 900px at 80% 0%,#0F5A3A 0%,var(--gd) 45%,var(--gk) 100%)}
.a{position:absolute}
.foto{position:absolute;overflow:hidden;border-radius:999px 999px 40px 40px;border:10px solid var(--cream);box-shadow:0 24px 50px rgba(0,0,0,.45);
  background-size:cover;background-repeat:no-repeat}
.kick{white-space:nowrap;display:inline-flex;align-items:center;gap:14px;background:var(--gold);color:var(--gk);font-family:'Quicksand',sans-serif;font-weight:700;
  text-transform:uppercase;letter-spacing:.22em;border-radius:999px;line-height:1}
.kick i{width:10px;height:10px;border-radius:50%;background:var(--red)}
h1{font-family:'Fraunces',serif;font-weight:900;line-height:.95;letter-spacing:-1.5px;color:#fff}
h1 em{font-style:italic;font-weight:700;color:var(--gold)}
.txt{font-weight:700;line-height:1.38;color:#D9E4DC;text-wrap:balance}
.txt b{color:#fff;font-weight:900}
.datas{display:flex;align-items:stretch;gap:22px}
.cal{flex:1;background:var(--cream);border-radius:28px;overflow:hidden;text-align:center;color:var(--ink);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.cal .h{font-family:'Quicksand',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.18em;color:#fff;padding:.55em 0}
.cal .d{font-family:'Fraunces',serif;font-weight:900;letter-spacing:-2px;line-height:1}
.cal .n{font-weight:800;color:#4C5E53}
.e{align-self:center;font-family:'Fraunces',serif;font-style:italic;font-weight:700;color:var(--gold)}
.volta{display:flex;align-items:center;gap:18px;font-weight:800;color:#fff}
.volta i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--gold)}
.hotel{display:flex;align-items:center;gap:24px;border:2px solid rgba(243,210,122,.55);border-radius:26px;background:rgba(245,247,239,.06)}
.hotel .ic{flex:none;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center}
.hotel b{display:block;font-family:'Quicksand',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:var(--gold)}
.hotel span{display:block;font-weight:800;line-height:1.3;color:#fff}
.hotel span strong{color:var(--gold);font-weight:900}
.rod{position:absolute;left:72px;right:72px;display:flex;align-items:flex-end;justify-content:space-between}
.obg{font-family:'Fraunces',serif;font-style:italic;font-weight:600;line-height:1.15;color:var(--cream)}
.obg small{display:block;font-family:'Quicksand',sans-serif;font-style:normal;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#93A898;margin-top:10px;font-size:.6em;white-space:nowrap}
"""

F = {
    "feed": dict(H=1350, logo=300, top=70, foto=(650, 170, 360, 480), kick=20, h1=88, txt=30, cal_h=22, cal_d=96, cal_n=23, e=44,
                 volta=30, hotel=28, hic=84, rod=34, g=30, body_top=205, body_w=560, datas_top=690),
    "story": dict(H=1920, logo=360, top=150, foto=(600, 330, 420, 560), kick=21, h1=104, txt=35, cal_h=26, cal_d=120, cal_n=27, e=54,
                  volta=36, hotel=32, hic=100, rod=40, g=40, body_top=400, body_w=500, datas_top=1070),
}


def peca(L):
    fx, fy, fw, fh = L["foto"]
    g = L["g"]
    stars = "".join(f'<g transform="translate({x} {y}) scale({s / 24})" fill="#F3D27A" opacity="{o}">{STAR}</g>'
                    for x, y, s, o in [(fx - 30, fy + 40, 30, .95), (fx + fw + 6, fy + fh * .55, 22, .8), (fx + fw - 30, fy - 18, 16, .7)])
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body,.p{{height:{L['H']}px}}</style></head><body><div class="p">
<img class="a" src="{LOGO}" style="left:72px;top:{L['top']}px;width:{L['logo']}px" alt="Santuário Pet Center">
<div class="foto" style="left:{fx}px;top:{fy}px;width:{fw}px;height:{fh}px;background-image:url({FOTO});background-position:50% 20%"></div>
<svg class="a" style="left:0;top:0" width="1080" height="{L['H']}">{stars}</svg>
<div class="a" style="left:72px;top:{L['body_top']}px;width:{L['body_w']}px">
  <span class="kick" style="font-size:{L['kick']}px;padding:{L['kick'] * .7:.0f}px {L['kick'] * 1.2:.0f}px"><i></i>Comunicado importante</span>
  <h1 style="font-size:{L['h1']}px;margin-top:{g * .8:.0f}px">Recesso de<br><em>fim de ano</em></h1>
  <div class="txt" style="font-size:{L['txt']}px;margin-top:{g * .8:.0f}px">Informamos aos nossos clientes e parceiros que <b>não haverá expediente</b> nos feriados de Natal e Confraternização Universal.</div>
</div>
<div class="a" style="left:72px;right:72px;top:{L['datas_top']}px">
  <div class="datas">
    <div class="cal"><div class="h" style="font-size:{L['cal_h']}px;background:var(--red)">Natal</div>
      <div style="padding:{g * .5:.0f}px 0 {g * .6:.0f}px"><div class="d" style="font-size:{L['cal_d']}px">25/12</div><div class="n" style="font-size:{L['cal_n']}px;margin-top:6px">Sexta-feira</div></div></div>
    <div class="e" style="font-size:{L['e']}px">e</div>
    <div class="cal"><div class="h" style="font-size:{L['cal_h']}px;background:var(--gd)">Ano-Novo</div>
      <div style="padding:{g * .5:.0f}px 0 {g * .6:.0f}px"><div class="d" style="font-size:{L['cal_d']}px">01/01</div><div class="n" style="font-size:{L['cal_n']}px;margin-top:6px">Sexta-feira</div></div></div>
  </div>
  <div class="volta" style="font-size:{L['volta']}px;margin-top:{g * 1.1:.0f}px"><i></i>Retornamos normalmente no dia seguinte.</div>
  <div class="hotel" style="margin-top:{g:.0f}px;padding:{g * .7:.0f}px {g:.0f}px">
    <div class="ic" style="width:{L['hic']}px;height:{L['hic']}px;font-size:{L['hic'] * .55:.0f}px">{CLOCK}</div>
    <div><b style="font-size:{L['hotel'] * .72:.0f}px">Hotel Pet</b><span style="font-size:{L['hotel']}px;margin-top:6px">Saídas a partir das <strong>12h</strong> dos dias <strong>26/12</strong> e <strong>02/01</strong>.</span></div>
  </div>
</div>
<div class="rod" style="bottom:{g * 1.9:.0f}px"><div class="obg" style="font-size:{L['rod']}px">Agradecemos a compreensão de todos!<small>Santuário Pet · Todo pet é único</small></div>
  <span style="font-family:Quicksand;font-weight:700;font-size:{L['rod'] * .66:.0f}px;letter-spacing:2px;color:#fff">@santuariopet</span></div>
</div></body></html>"""


def main():
    OUT.mkdir(exist_ok=True)
    for fmt, L in F.items():
        with tempfile.TemporaryDirectory() as tmp:
            src = pathlib.Path(tmp) / "c.html"
            src.write_text(peca(L), encoding="utf-8")
            out = OUT / f"feriados-fim-de-ano-{fmt}.png"
            subprocess.run(["node", str(RENDER), f"{src}|{out}"], check=True, env={**os.environ, "H": str(L["H"])}, stdout=subprocess.DEVNULL)
            print(out)


if __name__ == "__main__":
    main()
