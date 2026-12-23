"""Render the Winter Gala 2026 share cards (1200 x 630, EN/ES) with Pillow.

Usage: python scripts/og/winter-gala.py path/to/124-2400.jpg   (page and gift)
       python scripts/og/winter-gala.py                       (gift only)
Run a Next build first: it reuses the cached EB Garamond and Montserrat fonts.
Copy comes from messages (`winterGala.hero`, `winterGala.card`). The gift is
drawn by Chrome or Edge from winter-gala-gift.html.
"""
from io import BytesIO
from pathlib import Path
import base64
import html
import json
import shutil
import subprocess
import sys
import tempfile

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


def browser():
    for path in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'):
        if Path(path).exists():
            return path
    found = shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('microsoft-edge')
    if not found:
        raise RuntimeError('Chrome or Edge is required to draw the gift card.')
    return found


def data_uri(content, mime):
    return f'data:{mime};base64,{base64.b64encode(content).decode()}'


def render_gift(locale):
    """The card a friend receives, sliding out of its envelope (winter-gala-gift.html)."""
    card = messages(locale)['card']
    page = (Path(__file__).parent / 'winter-gala-gift.html').read_text(encoding='utf-8')
    values = {
        'locale': locale,
        'title': '<br>'.join(html.escape(line) for line in card['shareTitle'].split('\n')),
        'line': '<br>'.join(html.escape(line) for line in card['title'].split('\n')),
        'display': data_uri(FONTS['display'], 'font/ttf'),
        'body': data_uri(FONTS['body'], 'font/ttf'),
        'logo': data_uri((ROOT / 'public/images/logo-white_2.webp').read_bytes(), 'image/webp'),
        'frost': data_uri((OUT / 'frost.webp').read_bytes(), 'image/webp'),
    }
    for key, value in values.items():
        page = page.replace('{{' + key + '}}', value)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        source, shot = Path(folder) / 'card.html', Path(folder) / 'card.png'
        source.write_text(page, encoding='utf-8')
        subprocess.run([
            browser(), '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={folder}/profile',
            f'--force-device-scale-factor={S}', '--window-size=1200,630', '--virtual-time-budget=3000',
            f'--screenshot={shot}', source.as_uri(),
        ], check=True, timeout=90, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        picture = Image.open(shot).convert('RGB')
    path = OUT / f'gift-og-{locale}.jpg'
    picture.resize((1200, 630), Image.Resampling.LANCZOS).save(path, quality=88, optimize=True)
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
    source = Image.open(sys.argv[1]).convert('RGB') if len(sys.argv) > 1 else None
    for language in ('es', 'en'):
        if source:
            render(language, source)
        render_gift(language)
