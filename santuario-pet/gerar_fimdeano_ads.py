"""Anúncios de fim de ano Santuário Pet (Meta Ads → conversas no WhatsApp).

Uso: python3 santuario-pet/gerar_fimdeano_ads.py
Saída: santuario-pet/fim-de-ano-ads/{feed,story}/NN-<slug>.png
IV Santuário (verde-escuro, creme) + dourado de fim de ano. Títulos em Archivo (peso 900), apoio em Nunito Sans,
detalhe em Fraunces itálico. Nunca texto verde sobre fundo verde.
"""
import base64
import os
import pathlib
import random
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "fim-de-ano-ads"
RENDER = ROOT.parent / "agropet-bichao/tools/render.js"
HOTEL_WA = "(51) 98963-7205"


def uri(p, mime):
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal-sem-fundo.png", "image/png")
WA = ('<svg viewBox="0 0 24 24" width="1em" height="1em" fill="#fff"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg>')
CHECK = ('<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="#062A1B" stroke-width="3.6" '
         'stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>')
STAR = '<path d="M12 0C12.8 7.6 16.4 11.2 24 12 16.4 12.8 12.8 16.4 12 24 11.2 16.4 7.6 12.8 0 12 7.6 11.2 11.2 7.6 12 0Z"/>'

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100,800;100,900;112,900&family=Fraunces:ital,opsz,wght@1,9..144,700&family=Nunito+Sans:opsz,wght@6..12,700;6..12,800;6..12,900&display=block');
:root{--gold:#F3D27A;--gold2:#E3B04B;--gk:#062A1B;--off:#F5F7EF;--red:#C8202E;--wa:#25D366}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;overflow:hidden;font-family:'Nunito Sans',sans-serif;-webkit-font-smoothing:antialiased}
.p{position:relative;width:1080px;overflow:hidden;background:radial-gradient(1000px 800px at 50% 100%,#0D5234 0%,var(--gk) 70%);color:var(--off)}
.a{position:absolute}
.foto{position:absolute;left:0;right:0;top:0;background-size:cover;background-repeat:no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,42,27,.88) 0,rgba(6,42,27,.35) 14%,rgba(6,42,27,0) 28%,rgba(6,42,27,0) 62%,var(--gk) 100%)}
.bokeh{position:absolute;border-radius:50%;filter:blur(2px);pointer-events:none}
.topo{position:absolute;left:64px;right:64px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.topo img{display:block;filter:drop-shadow(0 4px 12px rgba(0,0,0,.5))}
.fita{display:inline-flex;align-items:center;gap:.5em;font-family:'Archivo',sans-serif;font-stretch:112%;font-weight:900;text-transform:uppercase;
  letter-spacing:.12em;line-height:1;color:var(--gk);background:linear-gradient(180deg,#FBE3A0,var(--gold) 55%,var(--gold2));border-radius:999px;
  box-shadow:0 8px 22px rgba(0,0,0,.35)}
.fita svg{fill:var(--red);width:1em;height:1em}
.burst{position:absolute;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:.9;
  color:#fff;transform:rotate(-8deg);filter:drop-shadow(0 16px 26px rgba(0,0,0,.45))}
.burst::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 40% 35%,#E0303D,var(--red) 60%,#8F121D);
  clip-path:polygon(50% 0,59% 12%,73% 5%,76% 20%,91% 18%,87% 33%,100% 40%,90% 51%,100% 62%,86% 68%,90% 83%,75% 81%,71% 96%,58% 88%,50% 100%,42% 88%,29% 96%,25% 81%,10% 83%,14% 68%,0 62%,10% 51%,0 40%,13% 33%,9% 18%,24% 20%,27% 5%,41% 12%)}
.burst b{font-family:'Archivo',sans-serif;font-stretch:100%;font-weight:900;letter-spacing:-.03em}
.burst b small{font-size:.5em}
.burst span{font-weight:900;text-transform:uppercase;letter-spacing:.1em;color:#FFE7A8;margin-top:.25em}
.txt{position:absolute;left:64px;right:64px;z-index:5}
.hook{font-family:'Fraunces',serif;font-style:italic;font-weight:700;color:var(--gold);line-height:1.05}
h1{font-family:'Archivo',sans-serif;font-stretch:100%;font-weight:900;text-transform:uppercase;line-height:.9;letter-spacing:-.02em;color:#fff;
  text-shadow:0 6px 24px rgba(0,0,0,.35)}
h1 .g{color:var(--gold)}
.sub{font-weight:800;line-height:1.3;color:#E3ECE5;text-wrap:balance}
.sub b{color:var(--gold);font-weight:900}
.chips{display:flex;flex-wrap:wrap;gap:12px}
.chips span{display:inline-flex;align-items:center;gap:.5em;font-weight:900;line-height:1;color:#fff;background:rgba(245,247,239,.1);
  border:1.5px solid rgba(243,210,122,.5);border-radius:999px}
.chips i{display:inline-flex;align-items:center;justify-content:center;width:1.4em;height:1.4em;border-radius:50%;background:var(--gold)}
.chips i svg{width:.9em;height:.9em}
.cta{display:flex;align-items:center;gap:22px}
.btn{display:inline-flex;align-items:center;gap:.55em;font-family:'Archivo',sans-serif;font-stretch:100%;font-weight:900;text-transform:uppercase;letter-spacing:.02em;
  color:#fff;background:linear-gradient(180deg,#2FE07A,var(--wa) 55%,#1DA851);border-radius:999px;line-height:1;
  box-shadow:0 0 0 6px rgba(37,211,102,.18),0 16px 34px rgba(0,0,0,.4)}
.btn svg{width:1.25em;height:1.25em}
.cta small{font-weight:800;line-height:1.25;color:#CBD8CE}
.cta small b{display:block;color:#fff;font-weight:900}
.rod{position:absolute;left:64px;right:64px;z-index:5;display:flex;justify-content:space-between;font-weight:800;color:#93A898;letter-spacing:.02em}
.rod b{color:#fff}
"""

PECAS = [
    dict(slug="creche-10-desconto", foto="creche-playground", pos="50% 30%", feed=dict(foto="creche-brincando", pos="50% 22%", h1='Creche Pet com<br><span class="g">10% de desconto</span>', h1_fs=80),
         hook="Presente de fim de ano para o seu pet", h1='Creche Pet<br>com <span class="g">10% de<br>desconto</span>',
         sub="Nos planos a partir de <b>30 diárias</b>. Diversão e cuidado o dia todo.",
         burst=("10", "%", "de desconto"), cta="Quero a oferta"),
    dict(slug="creche-turma", foto="creche-grupo", pos="50% 30%", feed=dict(pos="50% 18%", h1='Muita diversão<br><span class="g">com a turma</span>', h1_fs=88),
         hook="Seu pet merece férias divertidas", h1='Muita diversão<br><span class="g">com a turma</span>',
         sub="Creche Pet com <b>10% de desconto</b> nos planos a partir de <b>30 diárias</b>.",
         burst=("10", "%", "de desconto"), cta="Quero a oferta"),
    dict(slug="creche-patio", foto="creche-grande", pos="50% 20%", feed=dict(pos="50% 6%", h1='Gasto de energia<br><span class="g">e muita alegria</span>', h1_fs=86),
         hook="Pet cansado é pet feliz!", h1='Gasto de energia<br><span class="g">e muita alegria</span>',
         sub="Pátio, brincadeiras e cuidado o dia todo. <b>10% de desconto</b> nos planos a partir de <b>30 diárias</b>.",
         burst=("10", "%", "de desconto"), cta="Quero a oferta"),
    dict(slug="melhor-banho-poa", foto="banho-lulu-laco", pos="50% 30%", feed=dict(pos="50% 62%"),
         hook="Pronto para as festas?", h1='O melhor banho<br>de <span class="g">Porto Alegre</span>',
         sub="Traga seu pet para viver essa experiência e chegar <b>cheiroso e lindo</b> nas festas.", cta="Agendar banho"),
    dict(slug="tosa-higienica-verao", foto="creche-spitz-chocolate", pos="50% 28%",
         hook="O verão chegou!", h1='Tosa<br><span class="g">higiênica</span>',
         chips=["Mais frescor", "Menos sujeira e umidade", "Previne assaduras", "Patinhas sem escorregões"], cta="Agendar tosa"),
    dict(slug="hotel-vai-viajar", foto="hotel-shihtzu-espaco", pos="50% 25%",
         hook="Vai viajar nas festas?", h1='Seu pet fica<br>em <span class="g">boas mãos</span>',
         sub="Hotel Pet Santuário: hospedagem com carinho, conforto e atenção o dia todo.", cta="Reservar vaga", wa=HOTEL_WA,
         rod="Hotel Pet · Av. Nilo Peçanha, 2385"),
    dict(slug="hotel-espaco", foto="hotel-espaco-pet", pos="45% 30%",
         hook="Férias do seu pet também", h1='Um espaço<br>pensado <span class="g">para ele</span>',
         chips=["Ambiente amplo", "Cantinhos para descansar", "Brincadeiras", "Muito carinho"], cta="Reservar vaga", wa=HOTEL_WA,
         rod="Hotel Pet · Av. Nilo Peçanha, 2385"),
]

F = {
    "feed": dict(H=1350, foto_h=860, topo=54, logo=270, fita=19, hook=40, h1=96, sub=29, chip=25, btn=30, cta_s=22, rod=21,
                 gap=24, txt_bottom=104, burst=230, burst_top=470),
    "story": dict(H=1920, foto_h=1170, topo=160, logo=330, fita=23, hook=50, h1=120, sub=35, chip=30, btn=36, cta_s=26, rod=25,
                  gap=34, txt_bottom=180, burst=280, burst_top=700),
}


def decor(L, seed):
    rnd = random.Random(seed)
    H = L["H"]
    out = []
    for _ in range(9):
        r = rnd.randint(14, 46)
        out.append(f'<div class="bokeh" style="left:{rnd.randint(-20, 1060)}px;top:{rnd.randint(int(H * .08), int(L["foto_h"] * .55))}px;'
                   f'width:{r}px;height:{r}px;background:rgba(243,210,122,{rnd.uniform(.18, .45):.2f});z-index:2"></div>')
    stars = []
    for x, y, s in [(70, .30, 26), (1005, .36, 34), (960, .17, 18), (120, .48, 16), (1010, .52, 20)]:
        stars.append(f'<g transform="translate({x} {L["foto_h"] * y:.0f}) scale({s / 24})" fill="#F3D27A" opacity=".9">{STAR}</g>')
    out.append(f'<svg class="a" style="left:0;top:0;z-index:3" width="1080" height="{H}">{"".join(stars)}</svg>')
    return "".join(out)


def peca(p, L, fmt, idx):
    if fmt == "feed":
        p = {**p, **p.get("feed", {})}
    g = L["gap"]
    t = [f'<div class="hook" style="font-size:{L["hook"]}px">{p["hook"]}</div>',
         f'<h1 style="font-size:{p.get("h1_fs", L["h1"])}px;margin-top:{g * .55:.0f}px">{p["h1"]}</h1>']
    if p.get("sub"):
        t.append(f'<div class="sub" style="font-size:{L["sub"]}px;margin-top:{g:.0f}px">{p["sub"]}</div>')
    if p.get("chips"):
        t.append(f'<div class="chips" style="margin-top:{g:.0f}px">' + "".join(
            f'<span style="font-size:{L["chip"]}px;padding:{L["chip"] * .38:.0f}px {L["chip"] * .75:.0f}px {L["chip"] * .38:.0f}px {L["chip"] * .4:.0f}px"><i>{CHECK}</i>{c}</span>'
            for c in p["chips"]) + "</div>")
    lado = (f'<small style="font-size:{L["cta_s"]}px">Atendimento pelo<b>WhatsApp {p["wa"]}</b></small>' if p.get("wa")
            else f'<small style="font-size:{L["cta_s"]}px">Fale com a gente<b>pelo WhatsApp</b></small>')
    t.append(f'<div class="cta" style="margin-top:{g * 1.25:.0f}px"><span class="btn" style="font-size:{L["btn"]}px;padding:{L["btn"] * .62:.0f}px {L["btn"] * 1.05:.0f}px">'
             f'{WA}{p["cta"]}</span>{lado}</div>')
    burst = ""
    if p.get("burst"):
        n, pc, s = p["burst"]
        B = L["burst"]
        burst = (f'<div class="burst" style="right:56px;top:{L["burst_top"]}px;width:{B}px;height:{B}px">'
                 f'<b style="font-size:{B * .36:.0f}px">{n}<small>{pc}</small></b><span style="font-size:{B * .075:.0f}px">{s}</span></div>')
    rod_e = p.get("rod", "Santuário Pet Center · Todo pet é único")
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}
html,body,.p{{height:{L['H']}px}}</style></head><body><div class="p">
<div class="foto" style="height:{L['foto_h']}px;background-image:url({uri(ROOT / 'fotos' / (p['foto'] + '.jpg'), 'image/jpeg')});background-position:{p['pos']}"></div>
{decor(L, idx)}
<div class="topo" style="top:{L['topo']}px"><img src="{LOGO}" style="width:{L['logo']}px" alt="Santuário Pet Center">
  <span class="fita" style="font-size:{L['fita']}px;padding:{L['fita'] * .7:.0f}px {L['fita'] * 1.1:.0f}px"><svg viewBox="0 0 24 24">{STAR}</svg>Especial fim de ano</span></div>
{burst}
<div class="txt" style="bottom:{L['txt_bottom']}px">{''.join(t)}</div>
<div class="rod" style="bottom:{L['rod'] * 1.9:.0f}px;font-size:{L['rod']}px"><span>{rod_e}</span><span><b>@santuariopet</b></span></div>
</div></body></html>"""


def main():
    for fmt, L in F.items():
        out = OUT / fmt
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            jobs = []
            for i, p in enumerate(PECAS, 1):
                src = pathlib.Path(tmp) / f"{i}.html"
                src.write_text(peca(p, L, fmt, i), encoding="utf-8")
                jobs.append(f"{src}|{out / f'{i:02d}-{p['slug']}.png'}")
            subprocess.run(["node", str(RENDER), *jobs], check=True, env={**os.environ, "H": str(L["H"])}, stdout=subprocess.DEVNULL)
        print(fmt, len(jobs))


if __name__ == "__main__":
    main()
