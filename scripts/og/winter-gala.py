"""Render the Winter Gala 2026 share cards (1200 x 630, EN/ES) with Pillow.

Usage: python scripts/og/winter-gala.py path/to/124-2400.jpg
Run a Next build first: it reuses the cached EB Garamond and Montserrat fonts.
Copy comes from messages (`winterGala.hero`).
"""
from io import BytesIO
from pathlib import Path
import json
import re
import sys

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/images/events/winter-gala'
NAVY, CREAM, FROST, SILVER, GOLD = '#0a1321', '#fff7f5', '#9dbbd8', '#c9d1d9', '#c7a260'
S = 2


def fonts():
    found = {}
    for path in sorted((ROOT / '.next').glob('**/static/media/*.woff2')):
        font = TTFont(path)
        family = font['name'].getDebugName(1) or ''
        if not set(map(ord, 'Winter Gala diciembre ·')).issubset(font.getBestCmap()):
            continue
        for key, name in (('display', 'EB Garamond'), ('body', 'Montserrat')):
            if family.startswith(name) and key not in found:
                font.flavor = None
                data = BytesIO()
                font.save(data)
                found[key] = data.getvalue()
    if len(found) != 2:
        raise RuntimeError('Run next build first: cached fonts are required.')
    return found


FONTS = fonts()


def face(kind, size, weight):
    font = ImageFont.truetype(BytesIO(FONTS[kind]), size * S)
    font.set_variation_by_axes([weight])
    return font


def messages(locale):
    return json.loads((ROOT / f'messages/{locale}.json').read_text(encoding='utf-8'))['winterGala']


BOW = (
    ('#a9843f', 'M57 48 C40 66 34 78 26 88 L42 84 L48 90 C52 76 58 62 62 52'),
    ('#b8924c', 'M63 48 C80 66 86 78 94 88 L78 84 L72 90 C68 76 62 62 58 52'),
    ('#d8b878', 'M60 44 C44 14 14 2 6 16 C-2 32 26 52 60 46'),
    ('#a9843f', 'M60 44 C46 26 28 16 18 22 C14 32 36 44 60 45'),
    ('#cda967', 'M60 44 C76 14 106 2 114 16 C122 32 94 52 60 46'),
    ('#98753a', 'M60 44 C74 26 92 16 102 22 C106 32 84 44 60 45'),
)


def outline(path):
    """Flatten the small M/L/C subset of SVG paths used by the bow."""
    tokens = re.findall(r'[MLC]|-?\d+', path)
    points, i, command = [], 0, 'M'
    while i < len(tokens):
        if tokens[i] in 'MLC':
            command = tokens[i]
            i += 1
            continue
        count = 6 if command == 'C' else 2
        values = list(map(int, tokens[i:i + count]))
        i += count
        if command != 'C':
            points.append(tuple(values))
            continue
        x0, y0 = points[-1]
        x1, y1, x2, y2, x3, y3 = values
        for step in range(1, 25):
            t = step / 24
            u = 1 - t
            points.append((u**3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t**3 * x3,
                           u**3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t**3 * y3))
    return points


def render_gift(locale):
    """The present a friend receives: same plaid paper, ribbon and bow as the page."""
    copy = messages(locale)['reveal']
    w, h = 1200 * S, 630 * S
    card = Image.new('RGB', (w, h), '#1d3d31')
    layer = Image.new('RGBA', (w, h))
    for size, offset, color in ((54, 0, (8, 24, 18, 140)), (15, 86, (8, 24, 18, 128)), (3, 125, (201, 167, 101, 255)), (3, 139, (201, 167, 101, 255))):
        for axis in (0, 1):
            lines = Image.new('RGBA', (w, h))
            d = ImageDraw.Draw(lines)
            for p in range(offset * S, (w, h)[axis], 186 * S):
                d.rectangle([p, 0, p + size * S, h] if axis == 0 else [0, p, w, p + size * S], fill=color)
            layer = Image.alpha_composite(layer, lines)
    card.paste(layer, (0, 0), layer)
    draw = ImageDraw.Draw(card)
    x, y, half = 300 * S, 315 * S, 27 * S

    def foil(i):
        t = i / (2 * half)
        a, b, k = ((169, 132, 63), (236, 214, 164), t / .45) if t < .45 else ((236, 214, 164), (169, 132, 63), (t - .45) / .55)
        return tuple(round(a[c] + (b[c] - a[c]) * k) for c in range(3))

    for i in range(2 * half):
        draw.line([(0, y - half + i), (w, y - half + i)], fill=foil(i))
    for i in range(2 * half):
        draw.line([(x - half + i, 0), (x - half + i, h)], fill=foil(i))
    k = 2.9 * S
    for color, path in BOW:
        draw.polygon([(x + (px - 60) * k, y + (py - 45) * k) for px, py in outline(path)], fill=color)
    draw.ellipse([x - 10 * k, y - 9 * k, x + 10 * k, y + 9 * k], fill='#e4c88f')
    # A tag tied to the ribbon carries the words.
    left, top, right, bottom = 560 * S, 150 * S, 1140 * S, 480 * S
    draw.rounded_rectangle([left, top, right, bottom], 8 * S, fill=CREAM)
    size = 78
    while draw.textlength(copy['metaTitle'], font=face('display', size, 500)) > right - left - 90 * S:
        size -= 1
    draw.text((left + 45 * S, 300 * S), copy['metaTitle'], font=face('display', size, 500), fill='#102037', anchor='ls')
    logo = Image.open(ROOT / 'public/images/logo-white_2.webp').convert('RGBA')
    logo.thumbnail((170 * S, 100 * S), Image.Resampling.LANCZOS)
    ink = Image.new('RGBA', logo.size, '#102037')
    ink.putalpha(logo.getchannel('A'))
    card.paste(ink, (left + 40 * S, 345 * S), ink)
    path = OUT / f'gift-og-{locale}.jpg'
    card.resize((1200, 630), Image.Resampling.LANCZOS).save(path, quality=88, optimize=True)
    print(path.relative_to(ROOT), path.stat().st_size)


def render(locale, photo):
    copy = messages(locale)['hero']
    card = Image.new('RGB', (1200 * S, 630 * S), NAVY)
    draw = ImageDraw.Draw(card)
    # Photo keeps the three hosts whole; the title sits on its own navy field.
    height = 630 * S
    scaled = photo.resize((round(photo.width * height / photo.height), height), Image.Resampling.LANCZOS)
    left = round(scaled.width * .19)
    width = 700 * S
    card.paste(scaled.crop((left, 0, left + width, height)), (500 * S, 0))
    draw.rectangle([500 * S, 0, 503 * S, height], fill=SILVER)

    logo = Image.open(ROOT / 'public/images/logo-white_2.webp').convert('RGBA')
    logo.thumbnail((150 * S, 90 * S), Image.Resampling.LANCZOS)
    card.paste(logo, (56 * S, 52 * S), logo)
    for i, word in enumerate(copy['title'].split(' ')):
        draw.text((52 * S, (330 + i * 118) * S), word, font=face('display', 142, 500), fill=CREAM, anchor='ls')
    draw.rectangle([56 * S, 492 * S, 116 * S, 494 * S], fill=GOLD)
    date, place = copy['when'].rsplit(', ', 1)
    draw.text((56 * S, 540 * S), date, font=face('body', 22, 600), fill=CREAM, anchor='ls')
    draw.text((56 * S, 574 * S), place, font=face('body', 20, 500), fill=FROST, anchor='ls')
    path = OUT / f'og-{locale}.jpg'
    card.resize((1200, 630), Image.Resampling.LANCZOS).save(path, quality=88, optimize=True)
    print(path.relative_to(ROOT), path.stat().st_size)


if __name__ == '__main__':
    source = Image.open(sys.argv[1]).convert('RGB')
    for language in ('es', 'en'):
        render(language, source)
        render_gift(language)
