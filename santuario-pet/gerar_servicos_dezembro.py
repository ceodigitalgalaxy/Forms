"""Criativos de serviços da Santuário Pet (dezembro): creche, banho e tosa higiênica.

Uso: python3 santuario-pet/gerar_servicos_dezembro.py
Saída: santuario-pet/servicos-dezembro/{feed,story}/NN-<slug>.png
Fotos reais tratadas de santuario-pet/fotos/. Nunca texto verde sobre fundo verde.
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "servicos-dezembro"
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"


def uri(p, mime):
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal-sem-fundo.png", "image/png")


def foto(n):
    return uri(ROOT / "fotos" / f"{n}.jpg", "image/jpeg")


CHECK = ('<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="#0A3F28" stroke-width="3.4" '
         'stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>')

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,900;1,9..144,600;1,9..144,700&family=Quicksand:wght@600;700&family=Nunito+Sans:opsz,wght@6..12,600;6..12,700;6..12,800;6..12,900&display=block');
:root{--gold:#F3D27A;--g:#06603A;--gd:#0A3F28;--gk:#062A1B;--lime:#AED250;--gl:#DCEBB4;--off:#F5F7EF;--ink:#14261C}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;overflow:hidden;font-family:'Nunito Sans',sans-serif;-webkit-font-smoothing:antialiased}
.p{position:relative;width:1080px;overflow:hidden;background:var(--gk);color:var(--off)}
.a{position:absolute}
.foto{position:absolute;left:0;right:0;top:0;background-size:cover;background-repeat:no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,42,27,.55) 0,rgba(6,42,27,0) 22%,rgba(6,42,27,0) 58%,var(--gk) 100%)}
.topo{position:absolute;left:64px;right:64px;display:flex;align-items:center;justify-content:space-between;z-index:3}
.topo img{display:block;filter:drop-shadow(0 4px 12px rgba(0,0,0,.45))}
.topo span{font-family:'Quicksand',sans-serif;font-weight:700;font-size:24px;letter-spacing:3px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.5)}
.txt{position:absolute;left:64px;right:64px;z-index:3}
.tag{display:inline-flex;align-items:center;gap:12px;background:var(--off);color:var(--gk);font-family:'Quicksand',sans-serif;font-weight:700;
  letter-spacing:4px;text-transform:uppercase;line-height:1;border-radius:999px}
.tag i{width:10px;height:10px;border-radius:50%;background:#C8202E}
h1{font-family:'Fraunces',serif;font-weight:900;line-height:.98;letter-spacing:-1.5px;color:#fff;text-wrap:balance}
h1 em{font-style:italic;font-weight:700;color:var(--gold)}
.sub{font-weight:600;line-height:1.4;color:#D7E2D9;text-wrap:pretty}
.sub b{color:#fff;font-weight:800}
.of{display:flex;align-items:center;background:var(--off);color:var(--ink);border-radius:30px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.of .n{background:var(--gold);color:var(--gk);font-family:'Fraunces',serif;font-weight:900;line-height:1;letter-spacing:-3px;
  display:flex;align-items:flex-start;padding:.12em .22em .14em .18em;align-self:stretch;align-items:center}
.of .n small{font-size:.52em;letter-spacing:0;margin-left:.04em;align-self:flex-start;margin-top:.08em}
.of .d{padding:0 .9em;line-height:1.1}
.of .d b{display:block;font-family:'Fraunces',serif;font-weight:900;color:var(--gd)}
.of .d span{display:block;font-weight:700;color:#4C5E53;margin-top:.3em}
.ben{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.ben div{display:flex;gap:16px;align-items:flex-start;background:rgba(245,247,239,.08);border:1.5px solid rgba(243,210,122,.4);border-radius:22px;
  padding:20px 22px;font-weight:700;line-height:1.3;color:#fff}
.ben i{flex:none;width:1.6em;height:1.6em;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;font-size:.8em;margin-top:-.05em}
.ben i svg{width:1.05em;height:1.05em}
.cta{display:inline-flex;align-items:center;gap:14px;font-weight:900;color:var(--gk);background:#fff;border-radius:999px;line-height:1;
  box-shadow:0 12px 30px rgba(0,0,0,.35)}
.rod{position:absolute;left:64px;right:64px;z-index:3;display:flex;align-items:center;justify-content:space-between;
  font-family:'Quicksand',sans-serif;font-weight:700;color:#B9C8BD;letter-spacing:.5px}
.rod b{color:#fff}
"""

# -------- conteúdo (copy aprovada pela cliente; sem preços inventados) --------
PECAS = [
    dict(slug="creche-30-diarias", foto="creche-playground", pos="50% 30%", feed=dict(foto="creche-grande", pos="50% 0%", sub=None),
         tag="Oferta imperdível de final de ano",
         h1="Creche Pet com <em>desconto</em> de fim de ano",
         oferta=("10", "de desconto", "Planos a partir de 30 diárias"),
         sub="Diversão, socialização e cuidado o dia todo, com quem entende de pet. <b>Garanta a vaga do seu pet!</b>",
         cta="Reserve pelo WhatsApp"),
    dict(slug="melhor-banho-poa", foto="banho-lulu-toalha", pos="50% 8%", feed=dict(pos="50% 0%", sub="Traga seu pet para viver essa experiência."),
         tag="Banho Santuário Pet",
         h1="O melhor banho de <em>Porto Alegre</em>",
         sub="Traga seu pet para viver essa experiência: produtos de qualidade, carinho em cada etapa e aquele cheirinho de pet bem cuidado.",
         cta="Agende o banho"),
    dict(slug="tosa-higienica-verao", foto="banho-shihtzu-bandana", pos="50% 30%", feed=dict(pos="50% 0%"),
         tag="Especial verão",
         h1="Tosa higiênica: <em>mais conforto</em> no calor",
         ben=["Mais frescor nas áreas que mais esquentam", "Menos acúmulo de sujeira e umidade",
              "Ajuda a prevenir assaduras e fungos", "Patinhas aparadas: menos escorregões"],
         cta="Agende a tosa higiênica"),
]

F = {
    "feed": dict(H=1350, foto_h=880, logo=300, topo=56, txt_top=560, tag=22, h1=84, sub=30, of=150, of_b=46, of_s=24,
                 ben=25, cta=30, rod=24, gap=30),
    "story": dict(H=1920, foto_h=1080, logo=360, topo=150, txt_top=860, tag=26, h1=104, sub=36, of=190, of_b=58, of_s=30,
                  ben=31, cta=36, rod=28, gap=44),
}


def peca(p, L, fmt):
    if fmt == 'feed':
        p = {**p, **p.get('feed', {})}
    g = L["gap"]
    blocos = [f'<span class="tag" style="font-size:{L["tag"]}px;padding:{L["tag"] * .6:.0f}px {L["tag"] * 1.2:.0f}px"><i></i>{p["tag"]}</span>',
              f'<h1 style="font-size:{L["h1"]}px;margin-top:{g * .8:.0f}px">{p["h1"]}</h1>']
    if p.get("oferta"):
        n, b, s = p["oferta"]
        blocos.append(f'<div class="of" style="margin-top:{g:.0f}px"><div class="n" style="font-size:{L["of"]}px">{n}<small>%</small></div>'
                      f'<div class="d"><b style="font-size:{L["of_b"]}px">{b}</b><span style="font-size:{L["of_s"]}px">{s}</span></div></div>')
    if p.get("ben"):
        itens = "".join(f'<div style="font-size:{L["ben"]}px"><i>{CHECK}</i>{t}</div>' for t in p["ben"])
        blocos.append(f'<div class="ben" style="margin-top:{g:.0f}px">{itens}</div>')
    if p.get("sub"):
        blocos.append(f'<div class="sub" style="font-size:{L["sub"]}px;margin-top:{g * .8:.0f}px">{p["sub"]}</div>')
    blocos.append(f'<div style="margin-top:{g:.0f}px"><span class="cta" style="font-size:{L["cta"]}px;padding:{L["cta"] * .62:.0f}px {L["cta"] * 1.1:.0f}px">'
                  f'{p["cta"]} →</span></div>')
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body,.p{{height:{L['H']}px}}</style></head><body><div class="p">
<div class="foto" style="height:{L['foto_h']}px;background-image:url({foto(p['foto'])});background-position:{p['pos']}"></div>
<div class="topo" style="top:{L['topo']}px"><img src="{LOGO}" style="width:{L['logo']}px" alt="Santuário Pet Center"><span>@santuariopet</span></div>
<div class="txt" id="t" style="bottom:{L['rod'] * 4.2:.0f}px">{''.join(blocos)}</div>
<div class="rod" style="bottom:{L['rod'] * 1.8:.0f}px;font-size:{L['rod']}px"><span><b>Santuário Pet Center</b> · Todo pet é único</span><span>Porto Alegre</span></div>
</div></body></html>"""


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
            subprocess.run(["node", str(RENDER), *jobs], check=True, env={**os.environ, "H": str(L["H"])},
                           stdout=subprocess.DEVNULL)
        print(fmt, len(jobs))


if __name__ == "__main__":
    main()
