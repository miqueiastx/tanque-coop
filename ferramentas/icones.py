# Ícones do aplicativo (v0.40.0), feitos do logo que já existe: STEEL em cima, FAUNA embaixo.
# Uso: python ferramentas/icones.py   ->  assets/icones/icone-192.png, icone-512.png e as versões "maskable"
# (na maskable o celular corta as bordas em círculo ou gota: o logo fica menor, dentro dos 80% do meio).
import os
from PIL import Image, ImageDraw
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'assets', 'icones')
CEU, CHAO, G = (94, 190, 240), (108, 196, 55), 1024   # cores do título: céu em cima, grama embaixo

def fundo():
    im = Image.new('RGB', (G, G), CEU); d = ImageDraw.Draw(im)
    for y in range(G):
        t = y / G; d.line([(0, y), (G, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip((58, 150, 220), (190, 232, 250))))
    d.ellipse([-G * 0.5, G * 0.72, G * 1.1, G * 2.2], fill=(84, 160, 44)); d.ellipse([G * 0.1, G * 0.8, G * 1.7, G * 2.3], fill=CHAO)
    return im

def icone(largura):   # largura do logo: fração do lado
    logo = Image.open(os.path.join(RAIZ, 'assets', 'logo', 'logo.webp')).convert('RGBA'); w, h = logo.size
    im = fundo()
    partes = [logo.crop((0, 0, 578, h)), logo.crop((578, 0, w, h))]
    partes = [p.crop(p.getbbox()) for p in partes]
    larg = round(G * largura); alt = [round(p.height * larg / p.width) for p in partes]; vao = round(G * 0.015)
    y = (G - sum(alt) - vao) // 2
    for p, a in zip(partes, alt):
        q = p.resize((larg, a), Image.LANCZOS); im.paste(q, ((G - larg) // 2, y), q); y += a + vao
    return im

os.makedirs(SAIDA, exist_ok=True)
for nome, larg in (('icone', 0.86), ('icone-maskable', 0.62)):
    im = icone(larg)
    for lado in (192, 512):
        im.resize((lado, lado), Image.LANCZOS).quantize(200, dither=Image.Dither.NONE).save(os.path.join(SAIDA, f'{nome}-{lado}.png'), optimize=True)
