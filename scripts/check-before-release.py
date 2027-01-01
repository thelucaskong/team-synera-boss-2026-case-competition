"""
Pre-release checks for the Synera site. Run before every commit or release:

    python3 scripts/check-before-release.py

Plain Python 3, no installs needed. Pillow is used for the image checks if it
is installed, and those checks are skipped with a note if it is not.

Every check protects one of the site's promises:
  1. No image file of a face anywhere in the repository.
  2. No hidden data in images (camera, location or editing metadata).
  3. No personal contact details, secrets or working notes in the files.
  4. The house style for visible text: no semicolons, no "|" and no "·".
  5. Every page file that the HTML points to exists.
  6. External links open safely (rel="noopener noreferrer").
  7. Styles, scripts and page fit together. No style is left behind for a class
     or ID that is gone, no script looks for an ID that is not there, and no
     ID is used twice.
  8. The footer, the README badge and the changelog give the same version.
  9. Nothing extra anywhere: only expected files in the main folder, only
     expected file types, no very large file, and every image is in use.
  10. The Chinese and Korean pages are complete and match index.html.
  11. Every picture is on the approved list, with its fingerprint. A new or
     changed picture fails until someone has looked at it at full size and
     run this script with --approve-pictures.
The script exits with code 1 if anything fails, so it can also run in CI.
"""
import hashlib
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEXT_EXT = (".html", ".css", ".js", ".md", ".txt", ".py", ".svg")
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic")
SKIP_DIRS = {".git", "node_modules"}
problems = []


def files(ext=None):
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for n in names:
            if ext is None or n.lower().endswith(ext):
                yield os.path.join(base, n)


def rel(p):
    return os.path.relpath(p, ROOT)


def fail(msg):
    problems.append(msg)


# 1. No portrait image files. Portraits live only in assets/js/portraits.js.
for p in files(IMG_EXT):
    r = rel(p).replace("\\", "/")
    if "/team/" in r or re.search(r"(portrait|headshot|profile|louie|anita|lucas|william)", r, re.I):
        fail(f"Possible portrait image file: {r}. Take it out. Pictures of people never belong here.")

# 2. No metadata in images.
try:
    from PIL import Image

    allowed = {"jfif", "jfif_version", "jfif_unit", "jfif_density", "progressive", "progression", "dpi"}
    for p in files(IMG_EXT):
        with Image.open(p) as im:
            extra = set(im.info) - allowed
            if len(im.getexif()) or extra:
                fail(f"Image carries metadata: {rel(p)} {sorted(extra)}")
except ImportError:
    print("note: Pillow not installed, image metadata check skipped (pip install pillow)")

# 3. No contact details, secrets or working notes.
patterns = {
    "email address": r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}",
    "phone number": r"(?<![\w.])\+?\d{2,4}[ -]\d{3,4}[ -]\d{3,4}(?![\w.])",
    "secret or key": r"(api[_-]?key|secret[_-]?key|password\s*=|token\s*=|BEGIN [A-Z ]*PRIVATE KEY)",
    "working note": r"\b(TODO|FIXME|XXX)\b",
    "local path": r"(/home/|/Users/|C:\\\\Users)",
}
for p in files(TEXT_EXT):
    if p.endswith("portraits.js") or p.endswith("check-before-release.py"):
        continue
    text = open(p, encoding="utf-8", errors="ignore").read()
    for name, pat in patterns.items():
        if name == "phone number" and not p.endswith((".html", ".md", ".txt")):
            continue  # drawing coordinates in code look like phone numbers
        for m in re.finditer(pat, text):
            fail(f"{name} in {rel(p)}: {m.group(0)[:60]}")

# 4. House style for visible text in index.html.
html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
visible = re.sub(r"<script.*?</script>|<style.*?</style>|<!--.*?-->|<[^>]+>", " ", html, flags=re.S)
visible = re.sub(r"&[a-z]+;|&#\d+;", " ", visible)
for ch, name in ((";", "semicolon"), ("|", "vertical bar"), ("·", "middle dot")):
    if ch in visible:
        fail(f"{name} in the visible text of index.html")

# 5. Every local file the HTML points to exists.
for ref in re.findall(r'(?:src|href)="([^"#:]+)"', html):
    if not os.path.exists(os.path.join(ROOT, ref)):
        fail(f"index.html points to a missing file: {ref}")

# 5b. Every image and local link in the Markdown documents exists.
for p in files((".md",)):
    text = open(p, encoding="utf-8").read()
    for ref in re.findall(r"\]\(([^)#\s]+)\)", text):
        if ref.startswith(("http://", "https://", "mailto:")):
            continue
        if not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(p), ref))):
            fail(f"{rel(p)} points to a missing file: {ref}")

# 6. Links that open a new tab must not hand over the page.
for tag in re.findall(r"<a [^>]*target=\"_blank\"[^>]*>", html):
    if "noopener" not in tag or "noreferrer" not in tag:
        fail(f"Unsafe external link: {tag[:80]}")

# 7. Styles, scripts and page fit together.
def read(*path):
    return open(os.path.join(ROOT, *path), encoding="utf-8").read()


page = re.sub(r"<!--.*?-->", "", html, flags=re.S)
scripts = {n: read("assets", "js", n) for n in ("site.js",)}
ids = re.findall(r'\sid="([^"]+)"', page)
for i in sorted({i for i in ids if ids.count(i) > 1}):
    fail(f"ID used twice in index.html: {i}")
known = set(ids) | {c for group in re.findall(r'class="([^"]+)"', page) for c in group.split()}
known |= {w for text in scripts.values() for w in re.findall(r"[\w-]+", re.sub(r"/\*.*?\*/|//.*", "", text))}
for n in ("site.css",):
    css = re.sub(r"/\*.*?\*/", "", read("assets", "css", n), flags=re.S)
    selectors = " ".join(re.findall(r"([^{};]+)\{", css))
    for name in sorted(set(re.findall(r"[.#]([A-Za-z][\w-]*)", selectors)) - known):
        fail(f"{n} styles a name that is not used: {name}")
for n, text in scripts.items():
    for i in sorted(set(re.findall(r'\$\("([^"]+)"\)', text)) - set(ids)):
        fail(f"{n} looks for an ID that is not in index.html: {i}")
for target in re.findall(r'href="#([^"]+)"', page):
    if target not in ids:
        fail(f"index.html links to a missing part of the page: #{target}")

# 8. One version number everywhere.
footer = re.search(r"Version (\d+\.\d+\.\d+)", html)
badge = re.search(r"badge/version-(\d+\.\d+\.\d+)", read("README.md"))
newest = re.search(r"^## \[(\d+\.\d+\.\d+)\]", read("docs", "changelog.md"), re.M)
versions = {m.group(1) if m else "missing" for m in (footer, badge, newest)}
if len(versions) > 1:
    fail(f"The footer, README and changelog give different versions: {sorted(versions)}")

# 9. Nothing extra. This catches test pictures and downloads before they are published.
EXPECTED = {".git", ".github", ".gitignore", ".nojekyll", "404.html", "LICENSE", "README.md", "index.html", "assets", "docs", "ko", "scripts", "zh-Hant"}
for n in sorted(set(os.listdir(ROOT)) - EXPECTED - {".DS_Store", "node_modules"}):
    fail(f"Unexpected item in the main folder: {n}")
ALLOWED = (".html", ".css", ".js", ".md", ".txt", ".py", ".yml", ".svg", ".jpg", ".png", ".ico", ".woff2")
for p in files():
    if os.path.dirname(p) != ROOT and not p.endswith(ALLOWED) and "__pycache__" not in p and not p.endswith(".DS_Store"):
        fail(f"Unexpected type of file: {rel(p)}")
    if os.path.getsize(p) > 400_000:
        fail(f"Very large file: {rel(p)}")
users = html + "".join(scripts.values()) + "".join(open(p, encoding="utf-8").read() for p in files((".md",)))
for p in files(IMG_EXT):
    if os.path.basename(p) not in users:
        fail(f"Image is not used anywhere: {rel(p)}")

# 10. The other languages are complete, up to date and follow the same house style.
done = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "build-languages.py"), "--check"], capture_output=True, text=True)
for line in done.stdout.splitlines() + done.stderr.splitlines()[-1:]:
    fail(line.strip(" -"))
for code in ("zh-Hant", "ko"):
    words = read("assets", "js", "languages", code + ".js").split("window.SYNERA_TEXT", 1)[-1].rsplit(";", 1)[0]
    for ch in re.findall("[；｜·・]", words):
        fail(f"{code}: separator not used in this house style: {ch}")

# 11. Only approved pictures.
LIST = os.path.join(ROOT, "scripts", "approved-pictures.txt")
now = {rel(p).replace("\\", "/"): hashlib.sha256(open(p, "rb").read()).hexdigest()[:16] for p in files(IMG_EXT)}
if "--approve-pictures" in sys.argv:
    with open(LIST, "w", encoding="utf-8") as out:
        out.write("# Pictures that were looked at, at full size, before they went public\n")
        out.writelines(f"{now[p]}  {p}\n" for p in sorted(now))
approved = {}
if os.path.exists(LIST):
    for line in open(LIST, encoding="utf-8"):
        if line.strip() and not line.startswith("#"):
            mark, p = line.split(None, 1)
            approved[p.strip()] = mark
for p in sorted(now):
    if approved.get(p) != now[p]:
        fail(f"Picture not approved yet: {p}. Look at it at full size, then run this script with --approve-pictures")
for p in sorted(set(approved) - set(now)):
    fail(f"An approved picture is gone, so take it off the list: {p}")

if problems:
    print("FAILED")
    for p in problems:
        print(" -", p)
    sys.exit(1)
print("All checks passed.")
