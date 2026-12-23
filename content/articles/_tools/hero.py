"""Draw article hero graphics (1600x900 WebP) from heroes.json.

Usage: python3 content/articles/_tools/hero.py <slug> [<slug> ...]
Needs Pillow, and Node with Playwright for Chromium.
"""
import html, json, pathlib, subprocess, sys, tempfile
from PIL import Image

TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parents[2]
ACCENT = "#0a7fb5"  # site accent, see src/index.css
INK, MUTED = "#0d1b2a", "#5b6675"
e = html.escape


def indian(n):
    s = str(int(n))
    head, tail = s[:-3], s[-3:]
    parts = []
    while head:
        parts.insert(0, head[-2:])
        head = head[:-2]
    return ",".join(parts + [tail])


def poster(spec):
    """An icon and a few large words. For articles without cars, so it must read well in a small card."""
    icon = (TOOLS / "icons" / f"{spec['icon']}.svg").read_text()
    size = 150 if len(spec["title"]) <= 14 else 122
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}body{{width:1600px;height:900px;background:#fff;color:{INK};font-family:Inter,sans-serif;display:flex}}
aside{{width:560px;background:#e6f4fa;color:{ACCENT};display:flex;align-items:center;justify-content:center}}svg{{width:330px;height:330px;stroke-width:1.5}}
main{{flex:1;padding:100px 80px;display:flex;flex-direction:column;justify-content:center}}h1{{font-size:{size}px;letter-spacing:-.035em;line-height:1.05;text-wrap:balance}}
p{{font-size:52px;line-height:1.3;color:{MUTED};margin-top:36px;text-wrap:balance}}
</style><aside>{icon}</aside><main><h1>{e(spec["title"])}</h1><p>{e(spec["sub"])}</p></main>"""


def page(spec):
    if spec["kind"] == "bars":
        top = max(v for _, v in spec["rows"])
        fmt = lambda v: spec.get("prefix", "") + (indian(v) if v >= 1000 else f"{v:g}") + spec["suffix"]
        body = '<div class="bars">' + "".join(
            f'<b>{e(n)}</b><div class="t"><i style="width:{v / top * 78:.1f}%;background:{ACCENT if i == 0 else INK}"></i><span>{fmt(v)}</span></div>'
            for i, (n, v) in enumerate(spec["rows"])) + "</div>"
    elif spec["kind"] == "poster":
        return poster(spec)
    else:
        body = '<div class="tl">' + "".join(
            f'<div><em>{e(d)}</em><u></u><b>{e(n)}</b><strong>{e(p)}</strong><span>{e(s)}</span></div>'
            for d, n, p, s in spec["rows"]) + "</div>"
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}body{{width:1600px;height:900px;background:#fff;color:{INK};font-family:Inter,sans-serif;padding:110px 96px 104px;display:flex;flex-direction:column}}
h1{{font-size:68px;letter-spacing:-.03em;line-height:1.1}}p{{font-size:30px;color:{MUTED};margin-top:12px}}
main{{flex:1;display:flex;flex-direction:column;justify-content:center}}footer{{font-size:25px;color:{MUTED}}}
.bars{{display:grid;grid-template-columns:auto 1fr;gap:16px 32px;align-items:center;font-size:31px}}
.t{{display:flex;align-items:center;gap:18px}}.t i{{height:48px;border-radius:6px}}.t span{{font-weight:700;white-space:nowrap}}
.tl{{display:grid;grid-template-columns:repeat(3,1fr)}}.tl div{{display:flex;flex-direction:column}}
em{{font-style:normal;font-size:60px;font-weight:800;letter-spacing:-.03em;color:{ACCENT}}}
u{{height:6px;background:{INK};margin:24px 0 32px;position:relative}}u:before{{content:"";position:absolute;left:0;top:-10px;width:26px;height:26px;border-radius:50%;background:{ACCENT}}}
.tl b{{font-size:42px}}.tl strong{{font-size:36px;font-weight:600;margin-top:12px}}.tl span{{font-size:27px;color:{MUTED};margin-top:12px}}
</style><h1>{e(spec['title'])}</h1><p>{e(spec['sub'])}</p><main>{body}</main><footer>{e(spec['foot'])}</footer>"""


SHOT = """const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1600,height:900}});await p.goto('file://'+process.argv[1]);
await p.screenshot({path:process.argv[2]});await b.close()})()"""

specs = json.loads((TOOLS / "heroes.json").read_text())
for slug in sys.argv[1:]:
    out = ROOT / "public/articles" / slug / "hero.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        src, png = f"{d}/hero.html", f"{d}/hero.png"
        pathlib.Path(src).write_text(page(specs[slug]))
        subprocess.run(["node", "-e", SHOT, src, png], check=True)
        Image.open(png).convert("RGB").save(out, "WEBP", quality=88)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")
