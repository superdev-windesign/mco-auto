"""Draw article images (1600x900 WebP) from heroes.json.

Usage: python3 content/articles/_tools/hero.py <name> [<name> ...]
A name is a slug, which draws hero.webp, or "<slug>/chart", which draws chart.webp for the article body.
Needs Pillow, and Node with Playwright for Chromium.
"""
import html, json, pathlib, re, subprocess, sys, tempfile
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


TONES = {
    "blue": ("#d9effa", "#8fcbe8"), "green": ("#e4f5dc", "#a6d98c"), "orange": ("#ffeedd", "#f8c18e"),
    "violet": ("#ebe6fb", "#bcaef0"), "yellow": ("#fdf4d3", "#f3d67a"), "pink": ("#fde6ef", "#f2a9c5"),
}


def car_picture(slug):
    """The picture that stands for a car across the site: its first paint, or its cut-out."""
    colours = json.loads((ROOT / "src/data/colours.json").read_text()).get(slug)
    if colours:
        return ROOT / f"public/cars/{slug}/colour-{colours['colours'][0]['file']}.webp"
    images = (ROOT / "src/data/images.ts").read_text()
    match = re.search(rf'"src": "(/cars/{re.escape(slug)}/[^"]+)", "kind": "cutout"', images)
    if not match:
        sys.exit(f"{slug} has no picture with its background removed")
    return ROOT / "public" / match[1].lstrip("/")


def cars(spec):
    """Real cars on a studio floor under a short headline. With "vs", two cars face off."""
    light, deep = TONES[spec["tone"]]
    versus = spec.get("vs")
    places = {
        1: [(330, 940, 3)],
        2: [(60, 720, 2), (820, 720, 2)] if versus else [(560, 900, 3), (70, 700, 2)],
        3: [(410, 780, 3), (30, 590, 2), (980, 590, 2)],
    }[len(spec["cars"])]
    shown = ""
    for slug, (left, width, depth) in zip(spec["cars"], places):
        path = car_picture(slug)
        w, h = Image.open(path).size
        # Tall pictures are limited by height, so every car stays clear of the headline.
        scale = min(width / w, (440 if depth == 3 else 360) / h)
        x, floor = left + (width - w * scale) / 2, 72 if depth == 3 else 170 if not versus else 110
        shown += (f'<div class="car" style="left:{x:.0f}px;bottom:{floor}px;width:{w * scale:.0f}px;z-index:{depth}">'
                  f'<i></i><img src="{path.as_uri()}"></div>')
    back = f"linear-gradient(100deg,{light} 50%,#e8edf2 50.1%)" if versus else f"radial-gradient(circle at 50% 62%,#fff 0,{light} 62%)"
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}body{{width:1600px;height:900px;overflow:hidden;position:relative;background:{back};color:{INK};font-family:Inter,sans-serif;text-align:center}}
body:before{{content:"";position:absolute;left:0;right:0;bottom:0;height:230px;background:linear-gradient({deep}88,{deep}22)}}
h1{{position:absolute;top:104px;left:80px;right:80px;font-size:92px;letter-spacing:-.035em;line-height:1.05}}
p{{position:absolute;top:216px;left:80px;right:80px;font-size:42px;color:{MUTED};font-weight:500}}
.car{{position:absolute}}.car img{{display:block;width:100%;position:relative}}
.car i{{position:absolute;left:5%;right:5%;bottom:-4px;height:40px;border-radius:50%;background:#0d1b2a;opacity:.42;filter:blur(16px)}}
b{{position:absolute;z-index:4;left:730px;top:440px;width:140px;height:140px;border-radius:50%;background:{ACCENT};color:#fff;font-size:58px;display:grid;place-items:center;border:8px solid #fff}}
</style><h1>{e(spec["title"])}</h1><p>{e(spec["sub"])}</p>{"<b>VS</b>" if versus else ""}{shown}"""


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
    if spec["kind"] == "cars":
        return cars(spec)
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
for name in sys.argv[1:]:
    slug, _, file = name.partition("/")
    out = ROOT / "public/articles" / slug / f"{file or 'hero'}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        src, png = f"{d}/hero.html", f"{d}/hero.png"
        pathlib.Path(src).write_text(page(specs[name]))
        subprocess.run(["node", "-e", SHOT, src, png], check=True)
        Image.open(png).convert("RGB").save(out, "WEBP", quality=88)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")
