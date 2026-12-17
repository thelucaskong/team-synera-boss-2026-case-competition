"""
Encode the team portraits into assets/js/portraits.js.

For privacy reasons, the site never ships portraits as image files. This script
turns ready-made JPEG portraits (square, 520 by 520 pixels, with the faint
ownership mark already applied) into encoded byte strings that only site.js
(section 13, portrait privacy) decodes.

Usage, from the repository root:
    python3 scripts/encode-portraits.py /path/to/portraits

The folder must hold louie-koo.jpg, anita-chang.jpg, lucas-kong.jpg and
william-kang.jpg. Keep that folder outside this repository, so the plain
portraits never enter its history.
"""
import base64
import os
import sys

NAMES = ["anita-chang", "louie-koo", "lucas-kong", "william-kang"]
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "js", "portraits.js")


def fnv1a(text):
    x = 2166136261
    for c in text.encode():
        x = ((x ^ c) * 16777619) & 0xFFFFFFFF
    return x


def keystream(seed):
    a = seed & 0xFFFFFFFF
    while True:
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        yield (t ^ (t >> 14)) & 0xFFFFFFFF


def encode(name, data):
    k = keystream(fnv1a("synera:" + name))
    return base64.b64encode(bytes(b ^ (next(k) & 255) for b in data)).decode()


def main(folder):
    entries = []
    for name in NAMES:
        with open(os.path.join(folder, name + ".jpg"), "rb") as f:
            entries.append(f'  "{name}":\n    "{encode(name, f.read())}"')
    header = open(OUT).read().split("window.SYNERA_PORTRAITS")[0]
    with open(OUT, "w") as f:
        f.write(header + "window.SYNERA_PORTRAITS = {\n" + ",\n".join(entries) + "\n};\n")
    print("Wrote", os.path.normpath(OUT))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
