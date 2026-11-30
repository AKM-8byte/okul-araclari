"""Google Fonts'tan latin + latin-ext woff2 dosyalarını indirip assets/fonts-ekstra.css üretir.

Kullanım (proje kökünden): python scripts/fontlari-indir.py . "ikon1,ikon2,..."
İkon listesi araclar/duyuru.html içindeki ICONS dizisidir; ikon eklenince yeniden çalıştırın
ve sw.js içindeki VERSION değerini artırın."""
import re, sys, urllib.request, pathlib

ROOT = pathlib.Path(sys.argv[1])
OUT_DIR = ROOT / 'assets' / 'fonts'
CSS_OUT = ROOT / 'assets' / 'fonts-ekstra.css'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

FAMILIES = ('family=Baloo+2:wght@700;800&family=Merriweather:wght@700;900&family=Pacifico'
            '&family=Bebas+Neue&family=Archivo+Black&family=Playfair+Display:wght@700;900'
            '&family=Caveat:wght@600;700&family=Fredoka:wght@500;600;700&family=Righteous'
            '&family=Patrick+Hand&family=Great+Vibes&display=swap')
ICONS = sorted(set(sys.argv[2].split(',')))
ICON_Q = ('family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,500,1,0'
          f'&icon_names={",".join(ICONS)}&display=block')

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

out = ['/* Afiş, seçici ve sertifika yazı tipleri (SIL OFL 1.1 / Apache 2.0) - yerel kopya.\n'
       '   scripts/fontlari-indir.py ile Google Fonts\'tan indirildi; yalnızca latin ve latin-ext alt kümeleri. */\n']
total = 0
seen = {}
for q, keep_all in ((FAMILIES, False), (ICON_Q, True)):
    css = get('https://fonts.googleapis.com/css2?' + q).decode()
    for m in re.finditer(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})|(@font-face \{.*?\})', css, re.S):
        subset, block = (m.group(1), m.group(2)) if m.group(2) else ('all', m.group(3))
        if not keep_all and subset not in ('latin', 'latin-ext'):
            continue
        fam = re.search(r"font-family: '([^']+)'", block).group(1)
        wt = re.search(r'font-weight: ([\d ]+);', block).group(1).replace(' ', '-')
        url = re.search(r'url\((https://[^)]+)\)', block).group(1)
        if url not in seen:
            name = f'{slug(fam)}-{subset}.woff2' if not keep_all else f'{slug(fam)}.woff2'
            if name in seen.values():
                name = f'{slug(fam)}-{wt}-{subset}.woff2'
            data = get(url)
            (OUT_DIR / name).write_bytes(data)
            total += len(data)
            seen[url] = name
            print(f'{name}  {len(data)//1024} KB')
        out.append(block.replace(url, f'fonts/{seen[url]}') + '\n')

CSS_OUT.write_text('\n'.join(out), encoding='utf-8')
print(f'Toplam {total//1024} KB, CSS: {CSS_OUT}')
