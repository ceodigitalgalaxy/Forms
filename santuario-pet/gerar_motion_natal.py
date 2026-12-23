"""Motion stories 1080x1920, 7 s: Feliz Natal e boas festas, Santuário Pet.

Uso: python3 santuario-pet/gerar_motion_natal.py
Saída: santuario-pet/natal-motion/feliz-natal-story.mp4
"""
import base64
import pathlib
import random
import shutil
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "natal-motion" / "feliz-natal-story.mp4"
DUR, FPS = 7, 30
LOGO = "data:image/png;base64," + base64.b64encode((ROOT / "brand/logo-circulo.png").read_bytes()).decode()

rnd = random.Random(7)
neve = "".join(
    f'<i class="n" style="left:{rnd.uniform(0,1080):.0f}px;width:{s:.1f}px;height:{s:.1f}px;opacity:{rnd.uniform(.35,.9):.2f};'
    f'animation-duration:{rnd.uniform(5,9):.2f}s;animation-delay:-{rnd.uniform(0,9):.2f}s;--dx:{rnd.uniform(-60,60):.0f}px"></i>'
    for s in [rnd.uniform(4, 11) for _ in range(70)])
bokeh = "".join(
    f'<i class="b" style="left:{x}px;top:{y}px;width:{d}px;height:{d}px;animation-delay:{rnd.uniform(0,1.2):.2f}s,-{rnd.uniform(0,3):.2f}s"></i>'
    for x, y, d in [(60, 420, 120), (900, 360, 160), (820, 1500, 140), (40, 1380, 180), (960, 980, 90), (120, 900, 70), (540, 1760, 110)])
# enfeites pendurados: x, comprimento do fio, raio, cor, atraso
enf = [(150, 210, 34, "#E8C77A", .0), (300, 120, 24, "#F5F7EF", .12), (780, 150, 28, "#AED250", .08), (930, 240, 38, "#C0392B", .2), (450, 70, 18, "#E8C77A", .3), (640, 95, 20, "#F5F7EF", .25)]
enfeites = "".join(
    f'<div class="e" style="left:{x}px;animation-delay:{d}s,{d + 1}s"><div class="fio" style="height:{h}px"></div>'
    f'<div class="bola" style="width:{r*2}px;height:{r*2}px;background:radial-gradient(circle at 35% 30%,#fff 0 6%,{c} 30%,color-mix(in srgb,{c} 60%,#000) 100%)">'
    f'<span></span></div></div>' for x, h, r, c, d in enf)

HTML = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600;1,9..144,800&family=Quicksand:wght@500;600;700&display=block');
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden}}
.s{{position:relative;width:1080px;height:1920px;overflow:hidden;color:#F5F7EF;font-family:'Quicksand',sans-serif;
  background:radial-gradient(900px 1100px at 50% 44%,#0C6A41 0%,#0A3F28 55%,#14261C 100%)}}
.s *{{animation-play-state:paused!important;animation-fill-mode:both!important}}
.glow{{position:absolute;left:50%;top:840px;width:1200px;height:1200px;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(closest-side,rgba(232,199,122,.22),rgba(232,199,122,0));animation:fade 1.6s ease-out .2s}}
.b{{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(232,199,122,.38),rgba(232,199,122,0));
  animation:fade 1.2s ease-out,pisca 3s ease-in-out infinite alternate}}
.n{{position:absolute;top:-20px;border-radius:50%;background:#fff;filter:blur(.6px);animation:cai linear infinite}}
.e{{position:absolute;top:0;display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;
  animation:desce 1.1s cubic-bezier(.3,1.5,.5,1),balanca 3s ease-in-out infinite alternate}}
.fio{{width:2px;background:linear-gradient(#E8C77A,rgba(232,199,122,.6))}}
.bola{{position:relative;border-radius:50%;box-shadow:0 10px 24px rgba(0,0,0,.35)}}
.bola span{{position:absolute;left:50%;top:-9px;width:16px;height:12px;transform:translateX(-50%);border-radius:3px;background:linear-gradient(#F3DFA6,#B8913F)}}
.logo{{position:absolute;left:50%;top:420px;width:380px;height:380px;margin-left:-190px;border-radius:50%;
  box-shadow:0 0 0 10px rgba(245,247,239,.12),0 0 0 22px rgba(245,247,239,.05),0 30px 70px rgba(0,0,0,.45);
  animation:pop 1s cubic-bezier(.2,1.4,.4,1) .5s}}
.logo img{{width:100%;height:100%;display:block}}
.kick{{position:absolute;left:0;right:0;top:880px;text-align:center;font-weight:700;font-size:30px;letter-spacing:12px;text-transform:uppercase;color:#E8C77A;
  animation:sobe .8s ease-out 1.3s}}
.t1{{position:absolute;left:0;right:0;top:930px;text-align:center;font-family:'Fraunces',serif;font-style:italic;font-weight:800;font-size:178px;line-height:1;
  letter-spacing:-2px;text-shadow:0 10px 30px rgba(0,0,0,.35)}}
.t1 span{{display:inline-block;animation:letra .7s cubic-bezier(.2,1.2,.4,1)}}
.t2{{position:absolute;left:0;right:0;top:1130px;text-align:center;font-family:'Fraunces',serif;font-style:italic;font-weight:600;font-size:84px;color:#E8C77A;line-height:1;
  animation:sobe .8s ease-out 2.6s}}
.linha{{position:absolute;left:50%;top:1280px;width:300px;height:3px;margin-left:-150px;background:linear-gradient(90deg,transparent,#E8C77A,transparent);
  transform-origin:50% 50%;animation:abre .8s ease-out 3.1s}}
.msg{{position:absolute;left:120px;right:120px;top:1320px;text-align:center;font-weight:600;font-size:42px;line-height:1.4;color:#F5F7EF;
  animation:sobe .9s ease-out 3.4s}}
.msg b{{font-weight:700;color:#E8C77A}}
.ass{{position:absolute;left:0;right:0;top:1560px;text-align:center;font-weight:700;font-size:34px;letter-spacing:2px;color:rgba(245,247,239,.85);
  animation:sobe .8s ease-out 4.2s}}
.brilho{{position:absolute;width:30px;height:30px;animation:brilha 1.6s ease-in-out infinite}}
.brilho::before,.brilho::after{{content:"";position:absolute;left:50%;top:50%;background:#F3DFA6;transform:translate(-50%,-50%);border-radius:2px}}
.brilho::before{{width:4px;height:30px}} .brilho::after{{width:30px;height:4px}}
@keyframes fade{{from{{opacity:0}}to{{opacity:1}}}}
@keyframes pisca{{from{{transform:scale(.85);opacity:.6}}to{{transform:scale(1.1);opacity:1}}}}
@keyframes cai{{from{{transform:translate(0,0)}}to{{transform:translate(var(--dx),1960px)}}}}
@keyframes desce{{from{{transform:translateY(-110%)}}to{{transform:translateY(0)}}}}
@keyframes balanca{{from{{rotate:-3deg}}to{{rotate:3deg}}}}
@keyframes pop{{from{{transform:scale(.3);opacity:0}}to{{transform:scale(1);opacity:1}}}}
@keyframes sobe{{from{{transform:translateY(40px);opacity:0}}to{{transform:none;opacity:1}}}}
@keyframes letra{{from{{transform:translateY(60px) scale(.8);opacity:0}}to{{transform:none;opacity:1}}}}
@keyframes abre{{from{{transform:scaleX(0)}}to{{transform:scaleX(1)}}}}
@keyframes brilha{{0%,100%{{transform:scale(0) rotate(0);opacity:0}}50%{{transform:scale(1) rotate(45deg);opacity:1}}}}
</style></head><body><div class="s">
<div class="glow"></div>{bokeh}{enfeites}
<div class="logo"><img src="{LOGO}" alt="Santuário Pet"></div>
<div class="kick">Santuário Pet deseja</div>
<div class="t1">{"".join(f'<span style="animation-delay:{1.6 + i*.06:.2f}s">{c}</span>' if c != " " else '<span style="width:44px"></span>' for i, c in enumerate("Feliz Natal"))}</div>
<div class="t2">e boas festas!</div>
<div class="brilho" style="left:110px;top:1150px;animation-delay:2.4s"></div>
<div class="brilho" style="left:935px;top:870px;animation-delay:3s"></div>
<div class="brilho" style="left:830px;top:470px;animation-delay:3.6s"></div>
<div class="linha"></div>
<div class="msg">Que o seu Natal seja cheio de <b>carinho</b>, <b>saúde</b> e muitas patinhas felizes.</div>
<div class="ass">@santuariopet</div>
{neve}
</div></body></html>"""

JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [src, dir, dur, fps] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + src, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const n = Number(dur) * Number(fps);
  for (let i = 0; i < n; i++) {
    const t = i * 1000 / Number(fps);
    await p.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), t);
    await p.screenshot({ path: `${dir}/f${String(i).padStart(4, '0')}.png` });
  }
  await b.close();
})();
"""


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        t = pathlib.Path(tmp)
        (t / "m.html").write_text(HTML, encoding="utf-8")
        (t / "cap.js").write_text(JS)
        (t / "fr").mkdir()
        subprocess.run(["node", str(t / "cap.js"), str(t / "m.html"), str(t / "fr"), str(DUR), str(FPS)], check=True,
                       cwd=tmp)
        shutil.copy(t / "fr" / "f0150.png", OUT.with_suffix(".png"))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(t / "fr" / "f%04d.png"),
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "slow", "-movflags", "+faststart",
                        str(OUT)], check=True)
    print(OUT)


if __name__ == "__main__":
    main()
