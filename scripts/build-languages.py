"""
Write the Traditional Chinese and Korean pages from index.html.

    python3 scripts/build-languages.py          writes zh-Hant/ and ko/
    python3 scripts/build-languages.py --check  only says if they are out of date

index.html is the one page to edit. The words of each language are in
assets/js/languages, English on the left and the translation on the right.
{n} stands for any number. Never edit the pages in zh-Hant or ko by hand.

The script stops if a sentence has no translation, so no language falls behind.
"""
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LANGUAGES = {"zh-Hant": "zh_Hant", "ko": "ko_KR"}
# names that stay in English in every language
KEEP = r"Alliance Manchester Business School|MSc Business Analysis and Strategic Management|William|Il-kuk Kang|Louie Koo|Anita Chang|Lucas Kong|Synera Intelligence|Team Synera|Synera|LinkedIn|BOSS|Revas|English|Excel|JavaScript|SEO|Senior Lecturer|vibe coding|[A-E]\b"
TEXT_ATTRIBUTES = r'(?:aria-label|alt|data-t|content)'


def read(*path):
    return open(os.path.join(ROOT, *path), encoding="utf-8").read()


def words(code):
    text = read("assets", "js", "languages", code + ".js")
    return json.loads(text[text.index("{") : text.rindex("}") + 1])


def build(code):
    html, used, problems = read("index.html"), set(), []
    script = read("assets", "js", "site.js") + read("assets", "js", "walkthroughs.js")
    # longest first, so a sentence is changed before a word inside it
    for english, local in sorted(words(code).items(), key=lambda x: -len(x[0])):
        pattern = re.escape(english).replace(r"\{n\}", r"([\d.,]+)")
        put = local.replace("\\", r"\\").replace("{n}", r"\1")
        html, a = re.subn(f">{pattern}<", lambda m: ">" + m.expand(put) + "<", html)
        html, b = re.subn(f'( {TEXT_ATTRIBUTES}=")' + pattern.replace("(", "(?:") + '"', lambda m: m[1] + local + '"', html)
        if a or b or english in script:
            used.add(english)
        else:
            problems.append(f"{code}: not on the page any more: {english[:70]}")

    # the page sits one folder down
    html = re.sub(r'((?:src|href|data-src|data-full)=")(assets/)', r"\1../\2", html)
    html = html.replace('<html lang="en-GB">', f'<html lang="{code}">').replace('content="en_GB"', f'content="{LANGUAGES[code]}"')
    html = html.replace(' aria-current="page">English', ">English").replace('<a href="./"', '<a href="../"')
    for other in LANGUAGES:
        html = html.replace(f'<a href="{other}/" lang="{other}" hreflang="{other}"', f'<a href="../{other}/" lang="{other}" hreflang="{other}"' + (' aria-current="page"' if other == code else ""))
    html = re.sub(r'((?:rel="canonical" href|property="og:url" content)="[^"]+)"', rf'\1{code}/"', html)
    html = html.replace('<script src="../assets/js/portraits.js">', f'<script src="../assets/js/languages/{code}.js"></script>\n<script src="../assets/js/portraits.js">')
    html = html.replace("<head>\n", "<head>\n<!-- Written by scripts/build-languages.py. Edit index.html, not this file. -->\n", 1)

    # anything still in English?
    body = re.sub(r"<!--.*?-->|<script.*?</script>", "", html[html.index("<title>") :], flags=re.S)
    left = re.findall(r">([^<>]*[A-Za-z]{2}[^<>]*)<", body)
    left += re.findall(rf' (?:aria-label|alt|data-t)="([^"]*[A-Za-z]{{2}}[^"]*)"', body)
    for text in left:
        if re.search(r"[A-Za-z]{2}", re.sub(KEEP + r"|&\w+;", "", text)):
            problems.append(f"{code}: no translation for: {text.strip()[:90]}")
    return html, problems


def main(check):
    problems = []
    for code in LANGUAGES:
        html, found = build(code)
        problems += found
        path = os.path.join(ROOT, code, "index.html")
        if check:
            if not os.path.exists(path) or open(path, encoding="utf-8").read() != html:
                problems.append(f"{code}/index.html is out of date. Run python3 scripts/build-languages.py")
        elif not found:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, "w", encoding="utf-8").write(html)
            print("Wrote", os.path.relpath(path, ROOT))
    return problems


if __name__ == "__main__":
    issues = main("--check" in sys.argv)
    for issue in issues:
        print(" -", issue)
    sys.exit(1 if issues else 0)
