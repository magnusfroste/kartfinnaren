#!/usr/bin/env python3
"""Ikoner för Kartfinnaren: en vikt karta med en nål. Kör: python3 gor_ikon.py"""
import os
from PIL import Image, ImageDraw

TEAL = (47, 110, 98)
PAPER = (251, 247, 239)
GOLD = (232, 185, 74)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), TEAL)
    d = ImageDraw.Draw(im)
    cx, cy = S // 2, S // 2
    # kartan: tre fält med veck, lätt vinklad
    w, h = int(S * 0.54), int(S * 0.40)
    x0, y0 = cx - w // 2, cy - h // 2
    st = w // 3
    topp = [(x0, y0 + int(S * .04)), (x0 + st, y0), (x0 + 2 * st, y0 + int(S * .04)), (x0 + w, y0)]
    bot = [(x0 + w, y0 + h), (x0 + 2 * st, y0 + h + int(S * .04)), (x0 + st, y0 + h), (x0, y0 + h + int(S * .04))]
    d.polygon(topp + bot[::-1], fill=PAPER)
    # vecken
    lw = max(2, int(S * 0.012))
    d.line([(x0 + st, y0 + int(S * .01)), (x0 + st, y0 + h + int(S * .01))], fill=(214, 201, 174), width=lw)
    d.line([(x0 + 2 * st, y0 + int(S * .03)), (x0 + 2 * st, y0 + h + int(S * .03))], fill=(214, 201, 174), width=lw)
    # nålen: droppe (cirkel + spets) i guld
    r = int(S * 0.115)
    px, py = cx + int(S * .04), cy - int(S * .02)
    d.polygon([(px - r * .62, py + r * .45), (px + r * .62, py + r * .45), (px, py + r * 1.55)], fill=GOLD)
    d.ellipse([px - r, py - r, px + r, py + r], fill=GOLD)
    d.ellipse([px - int(r * .38), py - int(r * .38), px + int(r * .38), py + int(r * .38)], fill=TEAL)
    if not maskable:
        rq = int(S * 0.06)
        d.ellipse([S * .80 - rq, S * .20 - rq, S * .80 + rq, S * .20 + rq], fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    m = draw(512, maskable=True)
    full = Image.new("RGB", (512, 512), TEAL)
    inner = m.resize((int(512 * 0.8), int(512 * 0.8)), Image.LANCZOS)
    full.paste(inner, (51, 51))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Kartfinnaren">
<rect width="64" height="64" rx="14" fill="#2F6E62"/>
<path d="M10 18 L21 14 L32 18 L43 14 L54 18 L54 47 L43 51 L32 47 L21 51 L10 47 Z" fill="#FBF7EF"/>
<path d="M21 14 L21 51 M43 14 L43 51" stroke="#D6C9AE" stroke-width="1.6"/>
<path d="M36 22 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 s-7 -8 -7 -13 a7 7 0 0 1 7 -7z" fill="#E8B94A"/>
<circle cx="36" cy="29" r="2.6" fill="#2F6E62"/>
</svg>
'''
    open(os.path.join(PUB, "favicon.svg"), "w", encoding="utf-8").write(svg)
    print("ikoner klara")


main()
