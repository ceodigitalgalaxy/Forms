"""Ofertas de Natal Agropet Bichão: um card por produto, em feed (1080x1350) e A4 (300 dpi).

Uso: python3 agropet-bichao/tools/gerar_natal_ofertas.py
Saída: agropet-bichao/natal-ofertas/feed/NN-<slug>.png
       agropet-bichao/natal-ofertas/a4/NN-<slug>.png e .pdf (A4, 300 dpi)
Fotos: agropet-bichao/produtos/<slug>.png (recortes sem fundo)
IV: brand/MANUAL.md (azul #00238B, laranja #FFA800, amarelo #FFD56F, verde #A9CF45; Alfa Slab One + Poppins).
"""
import base64
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "natal-ofertas"
WHATS = "(51) 98062-1781"
INSTA = "@agropetbichao"


def uri(p):
    return f"data:image/png;base64,{base64.b64encode(p.read_bytes()).decode()}"


LOGO = uri(ROOT / "brand/logo-horizontal.png")
_cache = {}


def foto(slug):
    if slug not in _cache:
        _cache[slug] = uri(ROOT / "produtos" / f"{slug}.png")
    return _cache[slug]


BALDE = "Na compra, ganhe um balde personalizado"

# slug(s), nome, linha de apoio, chips, preço, rótulo do preço, "de", selo
ITENS = [
    dict(f=["origens-rp-10"], nome="Origens Cães Adultos Minis e Pequenos", sub="Carne e cereais", chips=["10,1 kg"], p="109,99", selo=("brinde", "Ganhe um balde personalizado")),
    dict(f=["origens-rp-15"], nome="Origens Cães Adultos Minis e Pequenos", sub="Carne e cereais", chips=["15 kg"], p="139,99", selo=("brinde", "Ganhe um balde personalizado")),
    dict(f=["origens-class-rmg"], nome="Origens Class Cães Adultos", sub="Raças médias e grandes", chips=["20 kg"], p="169,99", selo=("brinde", "Ganhe um balde personalizado")),
    dict(f=["origens-gatos-castrados"], nome="Origens Gatos Castrados", sub="Ração para gatos castrados", chips=["10,1 kg"], p="129,99", selo=("brinde", "Ganhe um balde personalizado")),
    dict(f=["granplus-choice-caes"], nome="GranPlus Choice Cães Adultos", sub="Frango e carne", chips=["15 kg", "+1,5 kg grátis"], p="139,99", selo=("grátis", "+1,5 kg grátis")),
    dict(f=["areia-bento"], nome="Granulado Higiênico Bento", sub="Mandioca e minerais", chips=["Combo 4 unidades"], p="100,00", rot="Leve 4 por", selo=("combo", "Leve 4")),
    dict(f=["osw-pellets"], nome="Granulado de Madeira OSW Pellets", sub="Granulado higiênico premium", chips=["15 kg cada"], p="70,00", rot="Leve 2 por", selo=("combo", "Leve 2")),
    dict(f=["nexgard-2-4"], nome="NexGard Cães de 2 a 4 kg", sub="Antipulgas e carrapatos", chips=["Combo 3 tabletes"], p="184,99", selo=("combo", "Combo 3 un.")),
    dict(f=["nexgard-4-10kg"], nome="NexGard Cães de 4,1 a 10 kg", sub="Antipulgas e carrapatos", chips=["Combo 3 tabletes"], p="189,99", selo=("combo", "Combo 3 un.")),
    dict(f=["nexgard-10-25"], nome="NexGard Cães de 10,1 a 25 kg", sub="Antipulgas e carrapatos", chips=["Combo 3 tabletes"], p="229,99", selo=("combo", "Combo 3 un.")),
    dict(f=["nexgard-25-50"], nome="NexGard Cães de 25,1 a 50 kg", sub="Antipulgas e carrapatos", chips=["Combo 3 tabletes"], p="264,99", selo=("combo", "Combo 3 un.")),
    dict(f=["spectra-36-75"], nome="NexGard Spectra Cães de 3,6 a 7,5 kg", sub="Antipulgas, carrapatos e vermífugo", chips=["Combo 3 tabletes"], p="256,99", selo=("combo", "Combo 3 un.")),
    dict(f=["spectra-76-15"], nome="NexGard Spectra Cães de 7,6 a 15 kg", sub="Antipulgas, carrapatos e vermífugo", chips=["Combo 3 tabletes"], p="289,99", selo=("combo", "Combo 3 un.")),
    dict(f=["spectra-151-30"], nome="NexGard Spectra Cães de 15,1 a 30 kg", sub="Antipulgas, carrapatos e vermífugo", chips=["Combo 3 tabletes"], p="349,99", selo=("combo", "Combo 3 un.")),
    dict(f=["spectra-301-60"], nome="NexGard Spectra Cães de 30,1 a 60 kg", sub="Antipulgas, carrapatos e vermífugo", chips=["Combo 3 tabletes"], p="389,99", selo=("combo", "Combo 3 un.")),
    dict(f=["defend-caes", "defend-gatos"], nome="Antipulgas Defend Pro Biovet", sub="Em cães, até 8 semanas de proteção contra pulgas", chips=["Cães e gatos"], p="43,99", rot="A partir de"),
    dict(f=["vermivet"], nome="Vermífugo Vermivet Composto Biovet", sub="Vermífugo oral para cães e gatos", chips=["4 comprimidos"], p="19,99"),
    dict(f=["seresto-p"], nome="Coleira Antipulgas Seresto P", sub="Cães e gatos até 8 kg", chips=["Até 8 kg"], p="159,99"),
    dict(f=["seresto-g"], nome="Coleira Antipulgas Seresto G", sub="Cães acima de 8 kg", chips=["Acima de 8 kg"], p="189,99"),
    dict(f=["pata-forte"], nome="Caixa de Transporte Pata Forte", sub="Para cães e gatos", chips=["Cães e gatos"], off="20"),
    dict(f=["kothrine"], nome="Inseticida K‑Othrine SC 25", sub="Desinsetização de ambientes", chips=["30 ml"], p="23,99"),
    dict(f=["primogato-original"], nome="Primogato Original Gatos Adultos", sub="Ração premium para gatos", chips=["10,1 kg"], p="114,99"),
    dict(f=["primocao-rp"], nome="Primocão Original Cães Adultos Raças Pequenas", sub="Carne e arroz", chips=["10,1 kg"], p="99,90"),
    dict(f=["premier-gatos-castrados"], nome="PremieR Fórmula Gatos Castrados", sub="Sabor frango", chips=["7,5 kg"], p="189,99"),
    dict(f=["granplus-choice-gatos"], nome="GranPlus Choice Gatos Adultos", sub="Frango e carne", chips=["10,1 kg"], p="144,99"),
    dict(f=["granplus-menu-castrados-salmao"], nome="GranPlus Menu Gatos Castrados", sub="Salmão e arroz", chips=["10,1 kg"], p="159,99"),
    dict(f=["formula-natural-pro-rmg"], nome="Fórmula Natural Pro Cães Adultos", sub="Raças médias e grandes", chips=["20 kg"], p="279,99"),
    dict(f=["monello-power"], nome="Monello Power Cães Adultos", sub="Frango, ovos e whey protein", chips=["15 kg"], p="159,99"),
    dict(f=["three-dogs-rp"], nome="Three Dogs Cães Adultos Raças Pequenas", sub="Frango, carne e arroz", chips=["15 kg"], p="149,99"),
    dict(f=["three-dogs-rmg"], nome="Three Dogs Cães Adultos Raças Médias e Grandes", sub="Frango, carne e arroz", chips=["15 kg"], p="149,99"),
    dict(f=["three-dogs-rmg"], nome="Three Dogs Cães Adultos Raças Médias e Grandes", sub="Frango, carne e arroz", chips=["20 kg"], p="184,99"),
    dict(f=["frost-sensitive"], nome="Frost Sensitive Skin Cães Adultos", sub="Super premium para pele sensível", chips=["10,1 kg"], p="199,99", de="254,99"),
    dict(f=["guabi-natural-caes-medias"], nome="Guabi Natural Cães Adultos Raças Médias", sub="Frango e arroz integral", chips=["12 kg"], p="189,99", de="238,99"),
    dict(f=["guabi-natural-gatos"], nome="Guabi Natural Gatos Adultos", sub="Frango e arroz integral", chips=["7,5 kg"], p="179,99", de="234,99"),
    dict(f=["nd-pumpkin-gatos"], nome="N&D Pumpkin Gatos Adultos", sub="Frango, abóbora e romã", chips=["7,5 kg"], p="399,99"),
]


def slug(it, i):
    base = it["f"][0] if len(it["f"]) == 1 else "defend-pro"
    extra = it["chips"][0].split()[0].replace(",", "") if it["f"][0] == "three-dogs-rmg" else ""
    return f"{i:02d}-{base}{'-' + extra if extra else ''}"


# ---------- elementos natalinos (vetor, cores da marca) ----------
def bola(x, fio, r, cor, brilho, cid):
    return f"""<g transform="translate({x} 0)">
  <line x1="0" y1="0" x2="0" y2="{fio}" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  <rect x="{-r * .28}" y="{fio - 2}" width="{r * .56}" height="{r * .34}" rx="3" fill="#E9C46A"/>
  <circle cx="0" cy="{fio + r * .32 + r}" r="{r}" fill="url(#{cid})"/>
  <ellipse cx="{-r * .35}" cy="{fio + r * .32 + r * .55}" rx="{r * .28}" ry="{r * .18}" fill="rgba(255,255,255,.55)" transform="rotate(-30 {-r * .35} {fio + r * .32 + r * .55})"/>
  <defs><radialGradient id="{cid}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="{brilho}"/><stop offset="1" stop-color="{cor}"/></radialGradient></defs>
</g>"""


def guirlanda(w, lado, esc):
    # bolas penduradas no canto, cores da IV + vermelho natalino
    cores = [("#E2231A", "#FF6B5E"), ("#FFA800", "#FFD56F"), ("#A9CF45", "#D6F08A"), ("#FFFFFF", "#FFFFFF"), ("#E2231A", "#FF6B5E")]
    pos = [(40, 90, 30), (110, 190, 38), (185, 60, 24), (250, 140, 30)]
    g = []
    for k, (x, fio, r) in enumerate(pos):
        c, b = cores[k % len(cores)]
        if c == "#FFFFFF":
            c, b = "#D9E4FF", "#FFFFFF"
        g.append(bola(x, fio, r, c, b, f"b{lado}{k}"))
    tr = f"translate({w} 0) scale(-{esc} {esc})" if lado == "d" else f"scale({esc})"
    return f'<g transform="{tr}">{"".join(g)}</g>'


def floco(x, y, s, op):
    return (f'<g transform="translate({x} {y}) scale({s})" stroke="#fff" stroke-opacity="{op}" stroke-width="2.4" stroke-linecap="round" fill="none">'
            '<path d="M0-20V20M-17.3-10L17.3 10M-17.3 10L17.3-10"/>'
            '<path d="M-5-15L0-10 5-15M-5 15L0 10 5 15M-15.5-1.5L-8.7-5-10.5-11M15.5 1.5L8.7 5 10.5 11M-15.5 1.5L-8.7 5-10.5 11M15.5-1.5L8.7-5 10.5-11"/></g>')


def icon(nome, s, cor):
    d = {
        "wa": '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M8.6 8.4c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3 0 .5.5.9 1.3 1.7 2.3 2.2.2.1.4.1.5-.1l.5-.6c.2-.2.4-.2.6-.1l1.6.7c.2.1.3.3.3.5 0 .9-.7 1.9-1.9 1.9-2.6 0-5.9-3-5.9-5.6 0-.6.2-1 .4-1.4Z"/>',
        "insta": '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
        "truck": '<path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
        "pin": '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
        "gift": '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8Zm0 0s1.5-5 4-4.5S17 8 12 8Z"/>',
    }[nome]
    return (f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{cor}" stroke-width="2.2" '
            f'stroke-linecap="round" stroke-linejoin="round" style="flex:none">{d}</svg>')


# ---------- formatos ----------
F = {
    "feed": dict(W=1080, H=1350, dpr=1, logo=92, logo_top=58, fita_top=176, fita_fs=34,
                 disco=600, disco_cy=575, prod_w=600, prod_h=540, prod_bottom=905,
                 card_top=946, card_h=286, nome_fs=40, sub_fs=24, chip_fs=21, preco_w=388, int_fs=100, cent_fs=42, rs_fs=30, rot_fs=22,
                 rod_bottom=38, rod_fs=25, selo=188, selo_x=770, selo_y=300, pad=48),
    "a4": dict(W=1240, H=1754, dpr=2, logo=118, logo_top=78, fita_top=228, fita_fs=44,
               disco=760, disco_cy=770, prod_w=780, prod_h=700, prod_bottom=1200,
               card_top=1250, card_h=356, nome_fs=50, sub_fs=29, chip_fs=25, preco_w=480, int_fs=138, cent_fs=56, rs_fs=38, rot_fs=27,
               rod_bottom=52, rod_fs=29, selo=236, selo_x=880, selo_y=392, pad=56),
}


def css(L):
    return f"""
@import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Poppins:wght@500;600;700;800;900&display=block');
:root{{--azul:#00238B;--azul-esc:#00185F;--laranja:#FFA800;--laranja-esc:#DB8F00;--amarelo:#FFD56F;--verde:#A9CF45;
  --vermelho:#E2231A;--vermelho-esc:#B3131B;--tinta:#0B1A4A;--cinza:#5B6483}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{L['W']}px;height:{L['H']}px;overflow:hidden;font-family:'Poppins',sans-serif;-webkit-font-smoothing:antialiased}}
.s{{position:relative;width:{L['W']}px;height:{L['H']}px;overflow:hidden;color:#fff;
  background:radial-gradient(circle,rgba(255,255,255,.16) 0 2px,transparent 3px) 0 0/58px 58px,
             radial-gradient(circle,rgba(255,255,255,.08) 0 1.5px,transparent 2.5px) 29px 29px/58px 58px,
             radial-gradient({L['W']}px {L['H'] * .75:.0f}px at 50% 40%,#0B36B8 0%,var(--azul) 50%,var(--azul-esc) 100%)}}
.a{{position:absolute}}
.fita{{position:absolute;left:50%;transform:translateX(-50%);top:{L['fita_top']}px;display:flex;align-items:center;gap:{L['fita_fs'] * .4:.0f}px;
  background:linear-gradient(180deg,#F2352B,var(--vermelho) 55%,var(--vermelho-esc));padding:{L['fita_fs'] * .32:.0f}px {L['fita_fs'] * 1.1:.0f}px {L['fita_fs'] * .4:.0f}px;
  font-family:'Alfa Slab One',serif;font-size:{L['fita_fs']}px;line-height:1;letter-spacing:1px;white-space:nowrap;
  box-shadow:0 10px 24px rgba(0,0,0,.35);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)}}
.fita b{{color:var(--amarelo);font-weight:400}}
.fita i{{width:{L['fita_fs'] * .26:.0f}px;height:{L['fita_fs'] * .26:.0f}px;border-radius:50%;background:var(--amarelo);flex:none}}
.disco{{position:absolute;left:50%;top:{L['disco_cy'] - L['disco'] / 2:.0f}px;width:{L['disco']}px;height:{L['disco']}px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(circle at 50% 42%,#FFF6DC 0%,var(--amarelo) 38%,var(--laranja) 72%,var(--laranja-esc) 100%);
  box-shadow:0 0 0 {L['disco'] * .025:.0f}px rgba(255,213,111,.25),0 0 0 {L['disco'] * .055:.0f}px rgba(255,213,111,.10),0 30px 80px rgba(3,10,50,.5)}}
.prod{{position:absolute;left:50%;transform:translateX(-50%);bottom:{L['H'] - L['prod_bottom']}px;width:{L['prod_w']}px;height:{L['prod_h']}px;
  display:flex;align-items:flex-end;justify-content:center;gap:{L['prod_w'] * .02:.0f}px}}
.prod img{{position:relative;z-index:2;max-height:100%;max-width:100%;object-fit:contain;
  filter:drop-shadow(0 3px 4px rgba(2,8,40,.35)) drop-shadow(0 22px 26px rgba(2,8,40,.45))}}
.prod.duo img{{max-width:49%}}
.prod.duo img+img{{margin-left:-6%;transform:translateY(-2%)}}
.prod::after{{content:"";position:absolute;z-index:1;left:16%;right:16%;bottom:-{L['prod_h'] * .04:.0f}px;height:{L['prod_h'] * .09:.0f}px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(2,8,40,.7),rgba(2,8,40,0))}}
.selo{{position:absolute;left:{L['selo_x']}px;top:{L['selo_y']}px;width:{L['selo']}px;height:{L['selo']}px;border-radius:50%;z-index:3;
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:rotate(8deg);
  background:radial-gradient(circle at 40% 35%,#F2352B,var(--vermelho) 60%,var(--vermelho-esc));color:#fff;
  box-shadow:0 0 0 {L['selo'] * .035:.0f}px #fff,0 14px 30px rgba(0,0,0,.4);padding:{L['selo'] * .12:.0f}px}}
.selo .t{{font-family:'Alfa Slab One',serif;line-height:1.02;text-wrap:balance}}
.selo .k{{font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:var(--amarelo);line-height:1.1}}
.card{{position:absolute;left:{L['pad']}px;right:{L['pad']}px;top:{L['card_top']}px;height:{L['card_h']}px;background:#fff;border-radius:{L['card_h'] * .12:.0f}px;
  display:flex;overflow:hidden;box-shadow:0 24px 60px rgba(3,10,50,.5)}}
.card .info{{flex:1;min-width:0;padding:0 {L['pad'] * .7:.0f}px 0 {L['pad'] * .95:.0f}px;display:flex;flex-direction:column;justify-content:center;color:var(--tinta)}}
.card .nome{{font-family:'Alfa Slab One',serif;font-size:{L['nome_fs']}px;line-height:1.08;color:var(--azul);text-wrap:balance}}
.card .sub{{font-weight:600;font-size:{L['sub_fs']}px;line-height:1.3;color:var(--cinza);margin-top:{L['sub_fs'] * .45:.0f}px;text-wrap:balance}}
.card .chips{{display:flex;gap:{L['chip_fs'] * .45:.0f}px;flex-wrap:wrap;margin-top:{L['chip_fs'] * .8:.0f}px}}
.card .chips span{{font-weight:800;font-size:{L['chip_fs']}px;letter-spacing:1px;text-transform:uppercase;line-height:1;
  padding:{L['chip_fs'] * .42:.0f}px {L['chip_fs'] * .8:.0f}px;border-radius:{L['chip_fs'] * .45:.0f}px;background:var(--azul);color:#fff}}
.card .chips span.v{{background:var(--verde);color:var(--azul-esc)}}
.card .chips span.l{{background:var(--laranja);color:var(--azul-esc)}}
.preco{{flex:none;width:{L['preco_w']}px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;
  background:linear-gradient(160deg,#F2352B 0%,var(--vermelho) 45%,var(--vermelho-esc) 100%)}}
.preco::before{{content:"";position:absolute;left:0;top:0;bottom:0;width:{L['pad'] * .22:.0f}px;
  background:repeating-linear-gradient(-45deg,#fff 0 {L['pad'] * .2:.0f}px,var(--vermelho) {L['pad'] * .2:.0f}px {L['pad'] * .4:.0f}px)}}
.preco .rot{{font-weight:800;font-size:{L['rot_fs']}px;letter-spacing:2.5px;text-transform:uppercase;color:var(--amarelo);line-height:1.15}}
.preco .de{{font-weight:600;font-size:{L['rot_fs'] * 1.05:.0f}px;color:rgba(255,255,255,.85);line-height:1.1;margin-bottom:{L['rot_fs'] * .25:.0f}px}}
.preco .de s{{text-decoration-thickness:2px}}
.preco .val{{display:flex;align-items:flex-start;font-family:'Alfa Slab One',serif;line-height:1;letter-spacing:-2px;margin-top:{L['rot_fs'] * .25:.0f}px;
  text-shadow:0 4px 0 rgba(90,0,0,.28)}}
.preco .rs{{font-size:{L['rs_fs']}px;margin-top:{L['rs_fs'] * .5:.0f}px;margin-right:{L['rs_fs'] * .25:.0f}px;letter-spacing:0}}
.preco .int{{font-size:{L['int_fs']}px}}
.preco .cent{{font-size:{L['cent_fs']}px;margin-top:{L['cent_fs'] * .22:.0f}px;letter-spacing:-1px}}
.preco .off{{font-family:'Alfa Slab One',serif;font-size:{L['int_fs'] * 1.05:.0f}px;line-height:1;letter-spacing:-2px;text-shadow:0 4px 0 rgba(90,0,0,.28)}}
.preco .off small{{font-size:.5em;letter-spacing:0}}
.rod{{position:absolute;left:0;right:0;bottom:{L['rod_bottom']}px;display:flex;align-items:center;justify-content:center;gap:{L['rod_fs'] * .55:.0f}px;
  font-weight:700;font-size:{L['rod_fs']}px;white-space:nowrap}}
.rod .sep{{width:{L['rod_fs'] * .24:.0f}px;height:{L['rod_fs'] * .24:.0f}px;border-radius:50%;background:var(--laranja)}}
.rod .t{{color:var(--amarelo)}}
.rod2{{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:{L['rod_fs'] * .4:.0f}px;
  font-weight:600;font-size:{L['rod_fs'] * .82:.0f}px;color:rgba(255,255,255,.85);white-space:nowrap}}
"""


def preco(it):
    if it.get("off"):
        return f'<div class="preco"><div class="rot" style="margin-bottom:12px">Desconto de</div><div class="off">{it["off"]}<small>%</small></div><div class="rot" style="margin-top:6px">OFF</div></div>'
    inteiro, cent = it["p"].split(",")
    topo = (f'<div class="de">de <s>R$ {it["de"]}</s></div><div class="rot">por apenas</div>' if it.get("de")
            else f'<div class="rot">{it.get("rot", "Por apenas")}</div>')
    return (f'<div class="preco">{topo}<div class="val"><span class="rs">R$</span><span class="int">{inteiro}</span>'
            f'<span class="cent">,{cent}</span></div></div>')


def selo(it, L):
    s = it.get("selo")
    if it.get("de"):
        s = ("oferta", "Preço especial")
    if not s:
        return ""
    tipo, txt = s
    S = L["selo"]
    if tipo == "brinde":
        inner = (f'{icon("gift", S * .2, "#FFD56F")}<div class="t" style="font-size:{S * .13:.0f}px;margin-top:{S * .03:.0f}px">Ganhe um balde</div>'
                 f'<div class="k" style="font-size:{S * .075:.0f}px;margin-top:{S * .03:.0f}px">personalizado</div>')
    elif tipo == "grátis":
        inner = (f'<div class="t" style="font-size:{S * .23:.0f}px">+1,5 kg</div>'
                 f'<div class="k" style="font-size:{S * .11:.0f}px;margin-top:{S * .03:.0f}px">grátis</div>')
    elif tipo == "combo":
        a, b = txt.split(" ", 1)
        tb = S * (.36 if len(b) <= 2 else .2)
        inner = (f'<div class="k" style="font-size:{S * .1:.0f}px">{a}</div>'
                 f'<div class="t" style="font-size:{tb:.0f}px;margin-top:{S * .02:.0f}px">{b}</div>')
    else:
        inner = (f'<div class="k" style="font-size:{S * .1:.0f}px">Preço</div>'
                 f'<div class="t" style="font-size:{S * .17:.0f}px;margin-top:{S * .02:.0f}px">especial</div>')
    return f'<div class="selo">{inner}</div>'


def card(it, L, fmt):
    W, H = L["W"], L["H"]
    esc = W / 1080
    flocos = "".join(floco(x * esc, y * H / 1350, s * esc, o) for x, y, s, o in
                     [(70, 420, 1.1, .35), (1010, 470, .9, .3), (120, 760, .7, .25), (965, 820, 1.2, .3)])
    deco = (f'<svg class="a" style="left:0;top:0" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{flocos}'
            f'{guirlanda(W, "e", esc)}{guirlanda(W, "d", esc)}</svg>')
    imgs = "".join(f'<img src="{foto(s)}" alt="">' for s in it["f"])
    from PIL import Image as _I
    w0, h0 = _I.open(ROOT / "produtos" / f"{it['f'][0]}.png").size
    largo = len(it["f"]) == 1 and w0 / h0 > 1.05
    pst = f' style="width:{L["prod_w"] * .86:.0f}px;height:{L["prod_h"] * .82:.0f}px"' if largo else ""
    nfs = f' style="font-size:{L["nome_fs"] * .88:.0f}px"' if len(it["nome"]) > 38 else ""
    duo = " duo" if len(it["f"]) > 1 else ""
    chips = "".join(f'<span class="{"v" if "grátis" in c else ""}">{c}</span>' for c in it["chips"])
    if fmt == "a4":
        rod = (f'<div class="rod2" style="bottom:{L["rod_bottom"] + L["rod_fs"] * 1.9:.0f}px">{icon("pin", L["rod_fs"] * .9, "#FFA800")}'
               f'Av. Alberto Pasqualini, 451 · Jardim Sabará · Porto Alegre</div>')
    else:
        rod = ""
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{css(L)}</style></head><body><div class="s">
{deco}
<img class="a" src="{LOGO}" alt="Agropet Bichão" style="left:50%;transform:translateX(-50%);top:{L['logo_top']}px;height:{L['logo']}px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))">
<div class="fita"><i></i>Ofertas de <b>Natal</b><i></i></div>
<div class="disco"></div>
<div class="prod{duo}"{pst}>{imgs}</div>
{selo(it, L)}
<div class="card"><div class="info"><div class="nome"{nfs}>{it['nome']}</div><div class="sub">{it['sub']}</div><div class="chips">{chips}</div></div>{preco(it)}</div>
{rod}
<div class="rod">{icon("wa", L['rod_fs'] * 1.25, "#fff")}{WHATS}<span class="sep"></span>{icon("truck", L['rod_fs'] * 1.25, "#FFD56F")}<span class="t">Tele-entrega grátis: consulte condições</span></div>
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
    so = set(sys.argv[1:])
    from PIL import Image
    for fmt, L in F.items():
        out = OUT / fmt
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            js = pathlib.Path(tmp) / "r.js"
            js.write_text(JS)
            jobs = []
            for i, it in enumerate(ITENS, 1):
                nome = slug(it, i)
                if so and not any(k in nome for k in so):
                    continue
                src = pathlib.Path(tmp) / f"{nome}.html"
                src.write_text(card(it, L, fmt), encoding="utf-8")
                jobs.append((nome, f"{src}|{out / nome}.png"))
            subprocess.run(["node", str(js), str(L["W"]), str(L["H"]), str(L["dpr"]), *[j for _, j in jobs]], check=True)
        if fmt == "a4":
            for nome, _ in jobs:
                Image.open(out / f"{nome}.png").convert("RGB").save(out / f"{nome}.pdf", "PDF", resolution=300.0)
        print(fmt, len(jobs))


if __name__ == "__main__":
    main()
