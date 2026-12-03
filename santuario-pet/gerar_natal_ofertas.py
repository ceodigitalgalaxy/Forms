"""Ofertas de Natal Santuário Pet: um card por categoria, em feed (1080x1350) e A4 (300 dpi).

Uso: python3 santuario-pet/gerar_natal_ofertas.py
Saída: santuario-pet/natal-ofertas/feed/NN-<slug>.png
       santuario-pet/natal-ofertas/a4/NN-<slug>.png e .pdf
Fotos: santuario-pet/produtos/<slug>.png (recortes sem fundo)
IV: verdes #06603A / #0A3F28, lima #AED250, creme #F5F7EF, tinta #14261C; Fraunces + Quicksand + Nunito Sans.
Regra: nunca texto verde sobre fundo verde.
"""
import base64
import pathlib
import subprocess
import tempfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "natal-ofertas"
LOGO = "data:image/png;base64," + base64.b64encode((ROOT / "brand/logo-horizontal-sem-fundo.png").read_bytes()).decode()
RED, RED_ESC, OURO, CREME = "#C8202E", "#9E1622", "#E3B04B", "#FBF4E6"


def foto(slug):
    p = ROOT / "produtos" / f"{slug}.png"
    w, h = Image.open(p).size
    return "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode(), w / h


# itens: (slug, altura em px no feed, deslocamento x a partir do centro, z)
CARDS = [
    dict(slug="caminhas", titulo="Caminhas", pct="30",
         itens=[("cama-maxipet-azul", 260, -150, 1), ("cama-maxipet-mosaico", 230, 165, 2)]),
    dict(slug="comedouros-e-bebedouros", titulo="Comedouros<br>e bebedouros", pct="20",
         itens=[("comedouro-inox", 210, -165, 2), ("fonte-flicks", 330, 175, 1)]),
    dict(slug="petiscos-e-brinquedos", titulo="Petiscos<br>e brinquedos", pct="20",
         itens=[("spin-onebyone-maca", 340, -300, 1), ("spin-onebyone-banana", 340, -95, 2), ("mordedor-abacaxi", 255, 110, 3), ("bolinha-cravinho", 150, 270, 4)]),
    dict(slug="formula-natural", titulo="Rações<br>Fórmula Natural", sub="Linha completa para cães e gatos",
         itens=[("fn-gatos", 360, -250, 1), ("formula-natural-pro-rmg", 420, 0, 3), ("fn-caes-medio", 360, 250, 2)]),
    dict(slug="golden", titulo="Linha Golden", sub="Rações e cookies",
         itens=[("golden-gatos-castrados", 360, -270, 1), ("golden-special-15", 420, -50, 2),
                ("golden-cookie", 265, 175, 3), ("golden-cookie-pp", 255, 330, 4)]),
]

F = {
    "feed": dict(W=1080, H=1350, dpr=1, k=1.0, logo_top=44, logo_h=92, kick_top=160, tit_top=212, tit_fs=96,
                 arco_top=575, floor=1200, rod_bottom=46),
    "a4": dict(W=1240, H=1754, dpr=2, k=1.2, esc=1.32, logo_top=70, logo_h=118, kick_top=222, tit_top=290, tit_fs=116,
               arco_top=720, floor=1590, rod_bottom=64),
}


def estrela(x, y, s, cor, fio):
    return (f'<g transform="translate({x} 0)"><line x1="0" y1="0" x2="0" y2="{y}" stroke="{OURO}" stroke-opacity=".7" stroke-width="2"/>'
            f'<g transform="translate(0 {y + s}) scale({s / 24})"><path d="M0-24 6.5-7.8 24-7.4 10.2 3.3 15 20.2 0 10.4-15 20.2-10.2 3.3-24-7.4-6.5-7.8Z" fill="{cor}"/></g></g>')


def bola(x, y, r, cor, cid):
    return (f'<g transform="translate({x} 0)"><line x1="0" y1="0" x2="0" y2="{y}" stroke="{OURO}" stroke-opacity=".7" stroke-width="2"/>'
            f'<rect x="{-r * .3}" y="{y - 2}" width="{r * .6}" height="{r * .36}" rx="3" fill="{OURO}"/>'
            f'<defs><radialGradient id="{cid}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/>'
            f'<stop offset=".25" stop-color="{cor}"/><stop offset="1" stop-color="{cor}" stop-opacity=".85"/></radialGradient></defs>'
            f'<circle cx="0" cy="{y + r * .36 + r}" r="{r}" fill="url(#{cid})"/></g>')


def enfeites(L):
    W, k = L["W"], L["k"]
    e = [bola(70 * k, 70 * k, 30 * k, RED, "r1"), estrela(150 * k, 40 * k, 26 * k, OURO, 1), bola(225 * k, 120 * k, 22 * k, OURO, "g1"),
         bola(W - 70 * k, 70 * k, 30 * k, RED, "r2"), estrela(W - 150 * k, 40 * k, 26 * k, OURO, 1), bola(W - 225 * k, 120 * k, 22 * k, OURO, "g2")]
    return f'<svg class="a" style="left:0;top:0;z-index:1" width="{W}" height="{400 * k:.0f}">{"".join(e)}</svg>'


def css(L):
    k = L["k"]
    return f"""
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,800;0,9..144,900;1,9..144,600&family=Quicksand:wght@600;700&family=Nunito+Sans:opsz,wght@6..12,700;6..12,800;6..12,900&display=block');
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{L['W']}px;height:{L['H']}px;overflow:hidden}}
.s{{position:relative;width:{L['W']}px;height:{L['H']}px;overflow:hidden;color:#fff;font-family:'Nunito Sans',sans-serif;
  background:radial-gradient(circle,rgba(255,255,255,.10) 0 2px,transparent 3px) 0 0/{64 * k:.0f}px {64 * k:.0f}px,
             radial-gradient({L['W']}px {L['H'] * .6:.0f}px at 50% 22%,#0E6A42 0%,#0A4A30 50%,#062A1B 100%)}}
.a{{position:absolute}}
.kick{{position:absolute;left:0;right:0;top:{L['kick_top']}px;display:flex;justify-content:center;z-index:2}}
.kick span{{display:inline-flex;align-items:center;gap:{12 * k:.0f}px;background:{RED};color:#fff;font-family:'Quicksand',sans-serif;font-weight:700;
  font-size:{24 * k:.0f}px;letter-spacing:{5 * k:.0f}px;text-transform:uppercase;padding:{10 * k:.0f}px {28 * k:.0f}px;border-radius:999px;
  box-shadow:0 8px 20px rgba(0,0,0,.3)}}
.kick i{{width:{8 * k:.0f}px;height:{8 * k:.0f}px;border-radius:50%;background:{OURO}}}
.tit{{position:absolute;left:{60 * k:.0f}px;right:{60 * k:.0f}px;top:{L['tit_top']}px;text-align:center;font-family:'Fraunces',serif;font-weight:900;
  font-size:{L['tit_fs']}px;line-height:.98;letter-spacing:-1.5px;color:{CREME};text-shadow:0 6px 18px rgba(0,0,0,.35);z-index:2}}
.desc{{position:absolute;left:0;right:0;display:flex;justify-content:center;z-index:5}}
.desc .box{{display:flex;align-items:center;gap:{18 * k:.0f}px;background:linear-gradient(160deg,#E0303D,{RED} 50%,{RED_ESC});
  border-radius:{28 * k:.0f}px;padding:{12 * k:.0f}px {38 * k:.0f}px {14 * k:.0f}px {34 * k:.0f}px;box-shadow:0 0 0 {5 * k:.0f}px {OURO},0 18px 40px rgba(0,0,0,.4)}}
.desc .num{{font-family:'Fraunces',serif;font-weight:900;font-size:{132 * k:.0f}px;line-height:1;letter-spacing:-3px;color:#fff;
  text-shadow:0 5px 0 rgba(80,0,0,.3)}}
.desc .num small{{font-size:.55em;letter-spacing:0}}
.desc .lbl{{font-family:'Quicksand',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:{3 * k:.0f}px;line-height:1.05;
  font-size:{30 * k:.0f}px;color:#fff;text-align:left}}
.desc .lbl b{{display:block;font-family:'Fraunces',serif;font-weight:800;text-transform:none;letter-spacing:0;font-size:{50 * k:.0f}px;color:#FFE7A8}}
.desc .imp{{font-family:'Fraunces',serif;font-weight:900;font-size:{58 * k:.0f}px;line-height:1.02;color:#fff;text-align:center}}
.desc .imp small{{display:block;font-family:'Quicksand',sans-serif;font-weight:700;font-size:{24 * k:.0f}px;letter-spacing:{4 * k:.0f}px;
  text-transform:uppercase;color:#FFE7A8;margin-bottom:{6 * k:.0f}px}}
.arco{{position:absolute;left:{56 * k:.0f}px;right:{56 * k:.0f}px;top:{L['arco_top']}px;bottom:0;border-radius:{460 * k:.0f}px {460 * k:.0f}px 0 0;
  background:radial-gradient({700 * k:.0f}px {420 * k:.0f}px at 50% 70%,#FFFDF6 0%,{CREME} 55%,#EFE3C8 100%);
  box-shadow:0 0 0 {10 * k:.0f}px rgba(227,176,75,.35),0 -20px 60px rgba(0,0,0,.35)}}
.arco::before{{content:"";position:absolute;left:{18 * k:.0f}px;right:{18 * k:.0f}px;top:{18 * k:.0f}px;bottom:-10px;border:{3 * k:.0f}px solid {OURO};
  border-bottom:0;border-radius:{440 * k:.0f}px {440 * k:.0f}px 0 0;opacity:.75}}
.chao{{position:absolute;left:50%;transform:translateX(-50%);height:{60 * k:.0f}px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(20,38,28,.45),rgba(20,38,28,0));z-index:2}}
.it{{position:absolute;z-index:3;filter:drop-shadow(0 {3 * k:.0f}px {4 * k:.0f}px rgba(20,38,28,.28)) drop-shadow(0 {16 * k:.0f}px {18 * k:.0f}px rgba(20,38,28,.32))}}
.rod{{position:absolute;left:0;right:0;bottom:{L['rod_bottom']}px;display:flex;align-items:center;justify-content:center;gap:{16 * k:.0f}px;
  font-family:'Quicksand',sans-serif;font-weight:700;font-size:{25 * k:.0f}px;color:#14261C;z-index:4;white-space:nowrap}}
.rod b{{color:{RED}}}
.rod .sep{{width:{7 * k:.0f}px;height:{7 * k:.0f}px;border-radius:50%;background:{OURO}}}
"""


def card(c, L):
    k = L["k"]
    cx = L["W"] / 2
    floor = L["floor"]
    linhas = c["titulo"].count("<br>") + 1
    desc_top = L["tit_top"] + L["tit_fs"] * .98 * linhas + 34 * k
    if c.get("pct"):
        desc = (f'<div class="box"><div class="num">{c["pct"]}<small>%</small></div>'
                f'<div class="lbl">de<b>desconto</b></div></div>')
    else:
        desc = f'<div class="box" style="padding:{18 * k:.0f}px {44 * k:.0f}px {20 * k:.0f}px"><div class="imp"><small>{c["sub"]}</small>Descontos imperdíveis</div></div>'
    base = []
    for slug, h, dx, z in c["itens"]:
        src, ar = foto(slug)
        hh = h * k * L.get('esc', 1.32)
        base.append((src, ar, hh, dx * k * 1.3, z))
    def faixa(f):
        return (min(cx + dx * f - hh * f * ar / 2 for _, ar, hh, dx, _ in base),
                max(cx + dx * f + hh * f * ar / 2 for _, ar, hh, dx, _ in base))
    a, b = faixa(1)
    maxw = (L["W"] - 2 * 56 * k) * .86
    f = min(1, maxw / (b - a))
    centro = (a + b) / 2 * f + cx * (1 - f)
    itens, larg = [], []
    for src, ar, hh, dx, z in base:
        hh *= f
        w = hh * ar
        x = cx + dx * f - w / 2 - (centro - cx)
        larg.append((x, x + w))
        itens.append(f'<img class="it" src="{src}" style="left:{x:.0f}px;top:{floor - hh:.0f}px;height:{hh:.0f}px;z-index:{2 + z}">')
    x0, x1 = min(a for a, _ in larg), max(b for _, b in larg)
    chao = f'<div class="chao" style="top:{floor - 32 * k:.0f}px;width:{(x1 - x0) * 1.05:.0f}px"></div>'
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{css(L)}</style></head><body><div class="s">
{enfeites(L)}
<img class="a" src="{LOGO}" alt="Santuário Pet Center" style="left:50%;transform:translateX(-50%);top:{L['logo_top']}px;height:{L['logo_h']}px;z-index:2">
<div class="kick"><span><i></i>Ofertas de Natal<i></i></span></div>
<div class="tit">{c['titulo']}</div>
<div class="desc" style="top:{desc_top:.0f}px">{desc}</div>
<div class="arco"></div>
{chao}{''.join(itens)}
<div class="rod"><span>@santuariopet</span><span class="sep"></span><span>Consulte os <b>produtos participantes</b></span></div>
</div></body></html>"""


JS = """
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const [W, H, dpr] = process.argv.slice(2, 5).map(Number);
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  for (const job of process.argv.slice(5)) {
    const [src, out] = job.split('|');
    await p.goto('file://' + src, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out });
  }
  await b.close();
})();
"""


def main():
    for fmt, L in F.items():
        out = OUT / fmt
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            js = pathlib.Path(tmp) / "r.js"
            js.write_text(JS)
            jobs, nomes = [], []
            for i, c in enumerate(CARDS, 1):
                nome = f"{i:02d}-{c['slug']}"
                src = pathlib.Path(tmp) / f"{nome}.html"
                src.write_text(card(c, L), encoding="utf-8")
                jobs.append(f"{src}|{out / nome}.png")
                nomes.append(nome)
            subprocess.run(["node", str(js), str(L["W"]), str(L["H"]), str(L["dpr"]), *jobs], check=True)
        if fmt == "a4":
            for nome in nomes:
                Image.open(out / f"{nome}.png").convert("RGB").save(out / f"{nome}.pdf", "PDF", resolution=300.0, quality=92)
        print(fmt, len(nomes))


if __name__ == "__main__":
    main()
