"""Find and download licensed Freepik photos for articles.

Usage:
  python3 content/articles/_tools/freepik.py search "<words>" <folder>       12 small previews, named by photo id
  python3 content/articles/_tools/freepik.py get <photo id> <slug>[/<name>]  saves a 1600x900 WebP (default name: hero)

The API key is never stored here. It is added by the environment's network secret for api.freepik.com
(header x-freepik-api-key), or read from the variable FREEPIK_API_KEY.
"""
import io, json, os, pathlib, sys, urllib.parse, urllib.request
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[3]
API = "https://api.freepik.com/v1/resources"


def fetch(url, api=False):
    headers = {"User-Agent": "Mozilla/5.0"}
    if api and os.environ.get("FREEPIK_API_KEY"):
        headers["x-freepik-api-key"] = os.environ["FREEPIK_API_KEY"]
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as reply:
        return reply.read()


def search(words, folder):
    query = urllib.parse.urlencode({
        "term": words, "limit": 12, "filters[content_type][photo]": 1,
        "filters[orientation][landscape]": 1, "filters[ai-generated][excluded]": 1,
    })
    folder = pathlib.Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    for item in json.loads(fetch(f"{API}?{query}", api=True))["data"]:
        preview = item["image"]["source"]["url"].replace("http://", "https://")
        (folder / f"{item['id']}.jpg").write_bytes(fetch(preview))
        print(item["id"], item["author"]["name"], item["title"], item["url"], sep=" | ")


def get(photo, target):
    slug, _, name = target.partition("/")
    link = json.loads(fetch(f"{API}/{photo}/download?image_size=large", api=True))["data"]["url"]
    image = ImageOps.exif_transpose(Image.open(io.BytesIO(fetch(link))))
    icc = image.info.get("icc_profile")
    image = ImageOps.fit(image.convert("RGB"), (1600, 900), Image.LANCZOS)
    out = ROOT / "public/articles" / slug / f"{name or 'hero'}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    limit = 250 if out.stem == "hero" else 400
    for quality in range(86, 40, -6):
        image.save(out, "WEBP", quality=quality, icc_profile=icc)
        if out.stat().st_size <= limit * 1024:
            break
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")


{"search": search, "get": get}[sys.argv[1]](*sys.argv[2:])
