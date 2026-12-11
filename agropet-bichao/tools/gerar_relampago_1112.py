"""Stories 1080x1920: Oferta Relâmpago Agropet Bichão, somente hoje 11/12 (preço normal ou no Pix).

Uso: python3 agropet-bichao/tools/gerar_relampago_1112.py
Saída: agropet-bichao/relampago-1112/NN-<slug>.png
Reaproveita o layout dos stories de 08/12 (gerar_relampago_0812.py).
"""
import gerar_relampago_0812 as r

r.DATA = "11/12"
r.OUT = r.ROOT / "relampago-1112"
r.CSS += """
.preco .de.cheio{font-size:30px;color:#fff}
.preco .pix{margin-top:10px;display:inline-flex;align-items:center;gap:10px;background:var(--amarelo);color:var(--vermelho-esc);
  font-weight:900;font-size:26px;letter-spacing:2px;text-transform:uppercase;padding:8px 22px;border-radius:999px;
  box-shadow:0 6px 14px rgba(90,0,0,.3)}
"""
r.ITENS = [
    dict(f=["monello-tradicional"], cat=r.CAES, nome="Monello Tradicional", sub="Cães adultos · frango", chips=["15 kg"],
         cheio="144,99", p="140,00"),
    dict(f=["monello-go-caes"], cat=r.CAES, nome="Monello Go Cães Adultos", sub="Todas as raças · carne", chips=["15 kg"],
         cheio="144,99", p="139,99"),
    dict(f=["monello-go-gatos"], cat=r.GATOS, nome="Monello Go Gatos Adultos", sub="Carne e frango", chips=["10,1 kg"],
         cheio="144,99", p="139,99"),
]

_preco = r.preco


def preco(it):
    if not it.get("cheio"):
        return _preco(it)
    inteiro, cent = it["p"].split(",")
    return (f'<div class="preco"><div class="de cheio">R$ {it["cheio"]} ou</div>'
            f'<div class="val"><span class="rs">R$</span><span class="int" style="font-size:112px">{inteiro}</span>'
            f'<span class="cent">,{cent}</span></div><div class="pix">no Pix</div></div>')


r.preco = preco

if __name__ == "__main__":
    r.main()
