"""Criativos de serviços Santuário Pet, v2 (fotos novas da cliente): creche, banho e tosa higiênica.

Uso: python3 santuario-pet/gerar_servicos_v2.py
Saída: santuario-pet/servicos-dezembro/v2/{feed,story}/NN-<slug>.png
Chamadas maiores, mais respiro. Nunca texto verde sobre fundo verde (destaques em dourado/creme).
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "servicos-dezembro" / "v2"
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"


def uri(p, mime):
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal-sem-fundo.png", "image/png")
CHECK = ('<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="#062A1B" stroke-width="3.4" '
         'stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>')

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,800;0,9..144,900;1,9..144,700;1,9..144,800&family=Quicksand:wght@700&family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&display=block');
:root{--gold:#F3D27A;--gk:#062A1B;--gd:#0A3F28;--off:#F5F7EF;--red:#C8202E}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;overflow:hidden;font-family:'Nunito Sans',sans-serif;-webkit-font-smoothing:antialiased}
.p{position:relative;width:1080px;overflow:hidden;background:radial-gradient(900px 700px at 50% 100%,#0B4A30 0%,var(--gk) 70%);color:var(--off)}
.foto{position:absolute;left:0;right:0;top:0;background-size:cover;background-repeat:no-repeat}
.foto::after{content:"";position:absolute;inset:0;
  background:linear-gradient(180deg,rgba(6,42,27,.85) 0,rgba(6,42,27,.45) 12%,rgba(6,42,27,0) 26%,rgba(6,42,27,0) 70%,var(--gk) 100%)}
.topo{position:absolute;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:3}
.topo img{display:block;filter:drop-shadow(0 4px 12px rgba(0,0,0,.45))}
.topo span{font-family:'Quicksand',sans-serif;font-weight:700;letter-spacing:3px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.55)}
.selo{position:absolute;right:72px;z-index:4;border-radius:50%;background:var(--gold);color:var(--gk);transform:rotate(-6deg);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1;
  box-shadow:0 0 0 8px rgba(243,210,122,.28),0 18px 40px rgba(0,0,0,.45)}
.selo b{font-family:'Fraunces',serif;font-weight:900;letter-spacing:-2px}
.selo b small{font-size:.5em;letter-spacing:0}
.selo span{font-weight:900;text-transform:uppercase;letter-spacing:.12em}
.txt{position:absolute;left:72px;right:72px;z-index:3}
.kick{display:flex;align-items:center;gap:16px;font-family:'Quicksand',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.22em;color:var(--gold)}
.kick i{display:block;width:56px;height:4px;border-radius:2px;background:var(--gold)}
h1{font-family:'Fraunces',serif;font-weight:900;line-height:.96;letter-spacing:-2px;color:#fff;text-wrap:balance}
h1 em{font-style:italic;font-weight:800;color:var(--gold)}
.sub{font-weight:700;line-height:1.35;color:#DCE6DE;text-wrap:balance}
.sub b{color:#fff;font-weight:900}
.ben{display:grid;grid-template-columns:1fr 1fr;column-gap:36px}
.ben div{display:flex;gap:16px;align-items:center;font-weight:800;line-height:1.25;color:#fff;padding:.62em 0;border-bottom:1.5px solid rgba(243,210,122,.25)}
.ben i{flex:none;width:1.5em;height:1.5em;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center}
.ben i svg{width:.95em;height:.95em}
.cta{display:inline-flex;align-items:center;gap:.6em;font-weight:900;color:var(--gk);background:#fff;border-radius:999px;line-height:1;
  box-shadow:0 14px 34px rgba(0,0,0,.35)}
.cta i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:1.5em;height:1.5em;border-radius:50%;background:var(--gold)}
.rod{position:absolute;left:72px;right:72px;z-index:3;display:flex;justify-content:space-between;font-family:'Quicksand',sans-serif;font-weight:700;color:#A9B9AD}
.rod b{color:#fff}
"""

PECAS = [
    dict(slug="creche-30-diarias", foto="banho-pastor-bandana", pos="50% 22%",
         kick="Oferta imperdível de final de ano", h1="Creche Pet com <em>10% de desconto</em>",
         sub="Nos planos a partir de <b>30 diárias</b>. Diversão, socialização e cuidado o dia todo.",
         selo=("10", "%", "de desconto"), cta="Garanta a vaga do seu pet"),
    dict(slug="melhor-banho-poa", foto="banho-lulu-laco", pos="50% 30%", feed=dict(pos="50% 62%"),
         kick="Banho Santuário Pet", h1="O melhor banho de <em>Porto Alegre</em>",
         sub="Traga seu pet para viver essa experiência.", cta="Agende o banho"),
    dict(slug="tosa-higienica-verao", foto="creche-spitz-chocolate", pos="50% 28%",
         kick="Especial verão", h1="Tosa higiênica: <em>conforto</em> no calor",
         ben=["Mais frescor", "Menos sujeira e umidade", "Previne assaduras e fungos", "Patinhas sem escorregões"],
         cta="Agende a tosa higiênica"),
    dict(slug="hotel-fim-de-ano", foto="hotel-shihtzu-espaco", pos="50% 25%",
         kick="Hotel Pet Santuário", h1="Viaje tranquilo neste <em>fim de ano</em>",
         sub="Seu pet hospedado com carinho, conforto e atenção o dia todo.", cta="Reserve a hospedagem",
         rod=("Av. Nilo Peçanha, 2385", "WhatsApp (51) 98963-7205")),
    dict(slug="hotel-espaco", foto="hotel-espaco-pet", pos="45% 30%",
         kick="Hotel Pet Santuário", h1="Um espaço pensado para o <em>seu pet</em>",
         ben=["Ambiente amplo e colorido", "Cantinhos para descansar", "Brincadeiras supervisionadas", "Muito carinho todo dia"],
         cta="Reserve a hospedagem", rod=("Av. Nilo Peçanha, 2385", "WhatsApp (51) 98963-7205")),
]

F = {
    "feed": dict(H=1350, foto_h=860, topo=60, logo=300, handle=22, selo=220, selo_top=560, kick=22, h1=96, sub=31, ben=27,
                 cta=31, rod=22, gap=30, txt_bottom=110),
    "story": dict(H=1920, foto_h=1180, topo=170, logo=360, handle=26, selo=260, selo_top=840, kick=26, h1=118, sub=38, ben=33,
                  cta=37, rod=26, gap=42, txt_bottom=190),
}


def peca(p, L, fmt=''):
    if fmt == 'feed':
        p = {**p, **p.get('feed', {})}
    g = L["gap"]
    out = [f'<div class="kick" style="font-size:{L["kick"]}px"><i></i>{p["kick"]}</div>',
           f'<h1 style="font-size:{L["h1"]}px;margin-top:{g * .7:.0f}px">{p["h1"]}</h1>']
    if p.get("sub"):
        out.append(f'<div class="sub" style="font-size:{L["sub"]}px;margin-top:{g * .75:.0f}px">{p["sub"]}</div>')
    if p.get("ben"):
        out.append('<div class="ben" style="margin-top:{:.0f}px">'.format(g * .6) + "".join(
            f'<div style="font-size:{L["ben"]}px"><i>{CHECK}</i>{t}</div>' for t in p["ben"]) + "</div>")
    out.append(f'<div style="margin-top:{g * 1.1:.0f}px"><span class="cta" style="font-size:{L["cta"]}px;padding:{L["cta"] * .5:.0f}px '
               f'{L["cta"] * .55:.0f}px {L["cta"] * .5:.0f}px {L["cta"] * 1.05:.0f}px">{p["cta"]}<i>→</i></span></div>')
    selo = ""
    if p.get("selo"):
        n, pc, t = p["selo"]
        S = L["selo"]
        selo = (f'<div class="selo" style="top:{L["selo_top"]}px;width:{S}px;height:{S}px"><b style="font-size:{S * .42:.0f}px">{n}<small>{pc}</small></b>'
                f'<span style="font-size:{S * .075:.0f}px;margin-top:{S * .03:.0f}px">{t}</span></div>')
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body,.p{{height:{L['H']}px}}</style></head><body><div class="p">
<div class="foto" style="height:{L['foto_h']}px;background-image:url({uri(ROOT / 'fotos' / (p['foto'] + '.jpg'), 'image/jpeg')});background-position:{p['pos']}"></div>
<div class="topo" style="top:{L['topo']}px"><img src="{LOGO}" style="width:{L['logo']}px" alt="Santuário Pet Center"><span style="font-size:{L['handle']}px">@santuariopet</span></div>
{selo}
<div class="txt" style="bottom:{L['txt_bottom']}px">{''.join(out)}</div>
{rodape(p, L)}
</div></body></html>"""


def rodape(p, L):
    e, d = p.get("rod", ("<b>Santuário Pet Center</b> · Todo pet é único", "Porto Alegre"))
    return f'<div class="rod" style="bottom:{L["rod"] * 2:.0f}px;font-size:{L["rod"]}px"><span>{e}</span><span><b>{d}</b></span></div>'


def main():
    for fmt, L in F.items():
        out = OUT / fmt
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            jobs = []
            for i, p in enumerate(PECAS, 1):
                src = pathlib.Path(tmp) / f"{i}.html"
                src.write_text(peca(p, L, fmt), encoding="utf-8")
                jobs.append(f"{src}|{out / f'{i:02d}-{p['slug']}.png'}")
            subprocess.run(["node", str(RENDER), *jobs], check=True, env={**os.environ, "H": str(L["H"])}, stdout=subprocess.DEVNULL)
        print(fmt, len(jobs))


if __name__ == "__main__":
    main()
