"""Story de aviso: telefone fixo do Hospital Veterinário Santuário Pet com instabilidade (1080x1920).

Uso: python3 santuario-pet/gerar_aviso_telefone.py
Saída: santuario-pet/comunicados/hospital-aviso-telefone-story.png
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "comunicados"
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"
LOGO = "data:image/png;base64," + base64.b64encode((ROOT / "brand/logo-hospital-24h.png").read_bytes()).decode()
STAR = '<path d="M12 0C12.8 7.6 16.4 11.2 24 12 16.4 12.8 12.8 16.4 12 24 11.2 16.4 7.6 12.8 0 12 7.6 11.2 11.2 7.6 12 0Z"/>'
CRUZ = ('<svg viewBox="0 0 24 24" width="1em" height="1em"><path fill="#062A1B" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>')

TEL = ('<svg viewBox="0 0 24 24" width="1em" height="1em"><path fill="#F3D27A" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>')

DIAS = [("Véspera de Natal", "24/12", "Quinta-feira", "var(--red)"), ("Natal", "25/12", "Sexta-feira", "var(--red)"),
        ("Véspera de Ano-Novo", "31/12", "Quinta-feira", "var(--gd)"), ("Ano-Novo", "01/01", "Sexta-feira", "var(--gd)")]

HTML = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,800;0,9..144,900;1,9..144,600;1,9..144,700&family=Nunito+Sans:opsz,wght@6..12,700;6..12,800;6..12,900&family=Quicksand:wght@700&display=block');
:root{--gold:#F3D27A;--gk:#062A1B;--gd:#0A3F28;--off:#F5F7EF;--cream:#FBF4E6;--red:#C8202E;--ink:#14261C}
*{box-sizing:border-box;margin:0;padding:0}
html,body,.p{width:1080px;height:1920px;overflow:hidden;font-family:'Nunito Sans',sans-serif;-webkit-font-smoothing:antialiased}
.p{position:relative;color:var(--off);
  background:radial-gradient(circle,rgba(243,210,122,.09) 0 2px,transparent 3px) 0 0/56px 56px,
             linear-gradient(180deg,#0B1410 0px,#0B1410 400px,rgba(11,20,16,0) 620px),radial-gradient(1200px 1100px at 80% 30%,#0F5A3A 0%,var(--gd) 45%,var(--gk) 100%)}
.moldura{position:absolute;inset:28px;border:2px solid rgba(243,210,122,.35);border-radius:36px}
.col{position:absolute;left:84px;right:84px;top:190px;bottom:185px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center}
.kick{display:inline-flex;align-items:center;gap:14px;background:var(--gold);color:var(--gk);font-family:Quicksand,sans-serif;font-weight:700;
  text-transform:uppercase;letter-spacing:.2em;border-radius:999px;font-size:25px;padding:17px 32px;line-height:1;white-space:nowrap}
.kick i{width:10px;height:10px;border-radius:50%;background:var(--red)}
h1{font-family:Fraunces,serif;font-weight:900;font-size:114px;line-height:.98;letter-spacing:-2px;color:#fff;margin-top:34px}
h1 em{font-style:italic;font-weight:700;color:var(--gold)}
.txt{font-size:36px;font-weight:700;line-height:1.36;color:#D9E4DC;max-width:880px;text-wrap:balance}
.txt b{color:#fff;font-weight:900}
.grid{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.cal{background:var(--cream);border-radius:28px;overflow:hidden;color:var(--ink);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.cal .h{font-family:Quicksand,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.14em;color:#fff;font-size:23px;padding:15px 0}
.cal .d{font-family:Fraunces,serif;font-weight:900;font-size:90px;letter-spacing:-2px;line-height:1;padding-top:14px}
.cal .n{font-weight:800;font-size:26px;color:#4C5E53;padding:4px 0 18px}
.urg{width:100%;display:flex;align-items:center;gap:26px;text-align:left;border:2px solid rgba(243,210,122,.55);border-radius:26px;
  background:rgba(245,247,239,.06);padding:24px 32px}
.urg .ic{flex:none;width:92px;height:92px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;font-size:46px}
.urg b{display:block;font-family:Quicksand,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:var(--gold);font-size:23px}
.urg span{display:block;font-weight:800;font-size:31px;line-height:1.3;color:#fff;margin-top:6px}
.riscado{white-space:nowrap;color:#fff;font-weight:900}
.novo{width:100%;background:var(--cream);border-radius:34px;padding:40px 40px 46px;box-shadow:0 22px 50px rgba(0,0,0,.4)}
.ntag{font-family:Quicksand,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.16em;font-size:26px;color:#4C5E53}
.nlinha{display:flex;align-items:center;justify-content:center;gap:26px;margin-top:22px}
.nlinha .ic{flex:none;width:104px;height:104px;border-radius:50%;background:var(--gd);display:flex;align-items:center;justify-content:center;font-size:52px}
.num{font-family:"Nunito Sans",sans-serif;font-weight:900;font-size:82px;letter-spacing:-1px;line-height:1;color:var(--ink);white-space:nowrap}
.obg{font-family:Fraunces,serif;font-style:italic;font-weight:600;font-size:42px;line-height:1.15;color:var(--cream)}
.obg small{display:block;font-family:Quicksand,sans-serif;font-style:normal;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#93A898;margin-top:16px;font-size:22px}
</style></head><body><div class="p"><div class="moldura"></div>
<svg style="position:absolute;left:0;top:0" width="1080" height="1920">__STARS__</svg>
<div class="col">
  <img src="__LOGO__" style="width:560px;display:block;margin-bottom:10px" alt="Hospital Veterinário Santuário Pet 24h">
  <div>
    <span class="kick"><i></i>Aviso importante</span>
    <h1 style="font-size:104px">Nosso telefone<br>fixo está <em>instável</em></h1>
  </div>
  <div class="txt">Por uma falha da operadora, o número <span class="riscado">(51) 3207-4025</span> pode não completar a ligação ou ficar sem áudio. <b>Já estamos resolvendo.</b></div>
  <div class="novo">
    <div class="ntag">Enquanto isso, ligue para</div>
    <div class="nlinha"><div class="ic">__TEL__</div><div class="num">(51) 98901-3611</div></div>
  </div>
  <div class="obg">Seguimos à disposição<br>para cuidar do seu pet.<small>Obrigado pela compreensão!</small></div>
</div></div></body></html>"""


def main():
    stars = "".join(f'<g transform="translate({x} {y}) scale({s / 24})" fill="#F3D27A" opacity="{o}">{STAR}</g>'
                    for x, y, s, o in [(80, 300, 26, .9), (985, 520, 22, .8), (90, 640, 14, .6), (950, 250, 18, .7), (110, 1700, 18, .6), (960, 1650, 24, .8)])
    dias = "".join(f'<div class="cal"><div class="h" style="background:{c}">{t}</div><div class="d">{d}</div><div class="n">{n}</div></div>'
                   for t, d, n, c in DIAS)
    html = HTML.replace("__STARS__", stars).replace("__LOGO__", LOGO).replace("__TEL__", TEL)
    OUT.mkdir(exist_ok=True)
    out = OUT / "hospital-aviso-telefone-story.png"
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "c.html"
        src.write_text(html, encoding="utf-8")
        subprocess.run(["node", str(RENDER), f"{src}|{out}"], check=True, env={**os.environ, "H": "1920"}, stdout=subprocess.DEVNULL)
    print(out)


if __name__ == "__main__":
    main()
