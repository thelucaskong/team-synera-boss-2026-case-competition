"""
Set the site's live web address, once it is known.

Link previews on LinkedIn, WhatsApp, Teams and X need the full address of the
preview image, so they can only be finished after the site is online. This
script adds those tags to index.html and fills in the repository links in
docs/changelog.md. Run it again with a new address if the site moves.

Usage, from the repository root:
    python3 scripts/set-site-address.py https://user.github.io/team-synera-boss-2026-case-competition/ user/team-synera-boss-2026-case-competition

The first value is the live address. The second, optional, is the GitHub
repository path (owner/name) used in the changelog links.
"""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MARK = "<!-- link-preview image"
BEGIN, END = "<!-- share:begin -->", "<!-- share:end -->"


def main(address, repo=None):
    if not re.match(r"^https://[^\s\"<>]+/$", address):
        sys.exit("The address must start with https:// and end with /")
    page = os.path.join(ROOT, "index.html")
    html = open(page, encoding="utf-8").read()
    block = "\n".join(
        [
            BEGIN,
            f'<link rel="canonical" href="{address}">',
            f'<meta property="og:url" content="{address}">',
            f'<meta property="og:image" content="{address}assets/images/social-preview.jpg">',
            '<meta property="og:image:width" content="1280">',
            '<meta property="og:image:height" content="640">',
            '<meta property="og:image:alt" content="Team Synera, 7th of 84 teams worldwide at the BOSS 2026 Case Competition">',
            f'<meta name="twitter:image" content="{address}assets/images/social-preview.jpg">',
            END,
        ]
    )
    if BEGIN in html:
        html = re.sub(re.escape(BEGIN) + ".*?" + re.escape(END), block, html, flags=re.S)
    else:
        line = next(l for l in html.splitlines() if l.startswith(MARK))
        html = html.replace(line, block)
    open(page, "w", encoding="utf-8").write(html)
    print("index.html: link-preview tags set for", address)

    if repo:
        log = os.path.join(ROOT, "docs", "changelog.md")
        text = open(log, encoding="utf-8").read().replace("OWNER/REPOSITORY", repo)
        open(log, "w", encoding="utf-8").write(text)
        print("docs/changelog.md: repository links set to", repo)


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    main(*sys.argv[1:])
