# -*- coding: utf-8 -*-
"""Poste apagado (v0.35.0): gera a imagem do poste de luz sem o halo e com o vidro escuro.

  python ferramentas/apagar_poste.py

Lê   assets/cenarios/rio/objetos/poste.webp          (aceso: o halo está pintado na própria imagem)
Grava assets/cenarios/rio/objetos/poste-apagado.webp  (mesmo tamanho e mesmo pé: usada quando ele tomba)

Conta: o halo é uma cor só, com transparência que só depende da distância até a lâmpada. Para cada distância,
a opacidade dos pixels dessa cor é a do halo; ela é descontada e sobra o poste. O vidro perde o brilho e fica azulado.
Precisa só do Pillow. O registro da imagem fica em data/cenarios/rio.js (escrito à mão).
"""
import math
import os
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = os.path.join(RAIZ, 'assets', 'cenarios', 'rio', 'objetos')
HALO = (255, 206, 120)      # cor do halo na imagem recebida
VIDRO = (88, 142)           # linhas do vidro (px da imagem)


def so_halo(c):
    return 0 < c[3] < 112 and sum(abs(i - j) for i, j in zip(c, HALO)) < 8


def centro(im):
    """Meio do halo: média das posições de quem tem a cor exata dele."""
    p, sx, sy, s = im.load(), 0, 0, 0
    for y in range(im.height):
        for x in range(im.width):
            if so_halo(p[x, y]) and p[x, y][3] > 1:
                sx += x; sy += y; s += 1
    return sx / s, sy / s


def apagar(im):
    cx, cy = centro(im)
    p, halo = im.load(), {}
    for y in range(im.height):
        for x in range(im.width):
            d = int(round(math.hypot(x - cx, y - cy)))
            halo[d] = max(halo.get(d, 0), p[x, y][3] if so_halo(p[x, y]) else 0)
    # do centro para fora a luz só diminui: atrás do vidro (onde ela não se vê) vale a do anel seguinte
    for d in sorted(halo, reverse=True)[1:]:
        halo[d] = max(halo[d], halo[d + 1])
    saida = Image.new('RGBA', im.size)
    q = saida.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            h, A = halo[int(round(math.hypot(x - cx, y - cy)))] / 255, a / 255
            ap = (A - h) / (1 - h) if h < 1 else 0
            if ap < 0.06:
                continue
            cor = [max(0, min(255, (A * c - (1 - ap) * h * k) / ap)) for c, k in zip((r, g, b), HALO)]
            luz = 0.3 * cor[0] + 0.59 * cor[1] + 0.11 * cor[2]
            if VIDRO[0] <= y <= VIDRO[1] and (luz > 95 or cor[0] - cor[2] > 24):
                cor = [28 + luz * 0.20, 36 + luz * 0.24, 48 + luz * 0.28]
            q[x, y] = tuple(int(round(c)) for c in cor) + (int(round(ap * 255)),)
    return saida


if __name__ == '__main__':
    nova = apagar(Image.open(os.path.join(PASTA, 'poste.webp')).convert('RGBA'))
    nova.save(os.path.join(PASTA, 'poste-apagado.webp'), quality=90, method=6)
    print('poste-apagado.webp', nova.size)
