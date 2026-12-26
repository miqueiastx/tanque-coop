# -*- coding: utf-8 -*-
"""
INIMIGO VOADOR PINTADO (v0.29.0): recorta o corpo, as duas asas (pela diferença entre a arte com e sem asas)
e a tampa da dobradiça, que o jogo desenha por cima da raiz da asa da frente.

    python ferramentas/processar_cenario.py pintado-voador mosquito

Entrada: data/veiculos/partes/<id>-pintado.js (pixels da arte) e as duas imagens que ele cita
         (imagens/pecas/, fora do git; veja imagens/LEIAME.md, "Mosquito-robô").
Saídas:  assets/veiculos/<id>-pintado.webp            atlas (corpo, asas e disco)
         data/veiculos/pecas-pintadas-<id>.js         onde cada peça ficou + medidas em metros (GERADO)
         capturas/processamento/voador-<id>/          provas (fora do git)

Só usa Pillow e a biblioteca padrão.
"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, limpar_roxo, js

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92
DIFERENCA = 36      # quanto a cor precisa mudar entre as duas artes para o pixel ser da asa


def forma(tamanho, desenhar):
    """Máscara lisa: desenhada 4 vezes maior e reduzida."""
    m = Image.new('L', (tamanho[0] * 4, tamanho[1] * 4), 0)
    desenhar(ImageDraw.Draw(m))
    return m.resize(tamanho, Image.LANCZOS)


def processar_voador(id_):
    f = ler_ficha(os.path.join(RAIZ, 'data', 'veiculos', 'partes', id_ + '-pintado.js'))
    abrir = lambda n: Image.open(os.path.join(RAIZ, 'imagens', 'pecas', n)).convert('RGB')
    cru, crua = abrir(f['corpo']), abrir(f['completa'])
    corpo, inteira = (limpar_roxo(recortar_magenta(i), 2) for i in (cru, crua))
    k, (ox, oy) = f['escala'], f['origem']
    r, g, b = ImageChops.difference(cru, crua).split()
    dif = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > DIFERENCA else 0)
    dif = dif.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))   # fecha buracos e pega a borda lisa
    imagens = [('corpo', corpo)]
    for nome, a in f['asas'].items():
        area = forma(cru.size, lambda d: d.polygon([(x * 4, y * 4) for x, y in a['area']], fill=255))
        asa = inteira.copy()
        asa.putalpha(ImageChops.multiply(ImageChops.multiply(inteira.getchannel('A'), dif), area))
        imagens.append(('asa_' + nome, asa))
    (cx, cy), raio = f['disco']['centro'], f['disco']['raio']
    disco = corpo.copy()
    disco.putalpha(ImageChops.multiply(corpo.getchannel('A'), forma(cru.size, lambda d: d.ellipse([(cx - raio) * 4, (cy - raio) * 4, (cx + raio) * 4, (cy + raio) * 4], fill=255))))
    imagens.append(('disco', disco))
    # reduz aqui, com filtro bom (igual à Formiga: ferramentas/processar_bomba.py)
    num, den = f['reducao']
    q = num / den
    menor = lambda p: [round(p[0] * q, 2), round(p[1] * q, 2)]
    pecas, origens = [], {}
    for nome, img in imagens:
        c = img.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        x0, y0 = c[0] // den * den, c[1] // den * den
        w, h = -(-(c[2] - x0) // den) * den, -(-(c[3] - y0) // den) * den
        rec = img.crop((x0, y0, x0 + w, y0 + h)).convert('RGBa').resize((w * num // den, h * num // den), Image.LANCZOS).convert('RGBA')
        pecas.append((nome, rec))
        origens[nome] = [x0 * num // den, y0 * num // den]
    atlas, lugares = montar_atlas(pecas)
    atlas.save(os.path.join(RAIZ, 'assets', 'veiculos', id_ + '-pintado.webp'), quality=QUALIDADE, method=6)
    metros = lambda p: [round((p[0] - ox) * k, 4), round((oy - p[1]) * k, 4)]
    caixas = [(origens[n][0] / q, origens[n][1] / q, (origens[n][0] + lugares[n][2]) / q, (origens[n][1] + lugares[n][3]) / q) for n, _ in pecas]
    a, d = metros((min(c[0] for c in caixas), max(c[3] for c in caixas))), metros((max(c[2] for c in caixas), min(c[1] for c in caixas)))
    saida = {
        'arquivo': 'assets/veiculos/%s-pintado.webp' % id_, 'escala': round(k / q, 6), 'origem': menor((ox, oy)),
        'pecas': {n: {'atlas': lugares[n], 'origem': origens[n]} for n, _ in pecas},
        'asas': {n: {'px': menor(v['gira']), 'gira': metros(v['gira'])} for n, v in f['asas'].items()},
        'juntas': {n: metros(p) for n, p in f['pontos'].items()},
        'caixa': [a[0], a[1], d[0], d[1]],
    }
    with open(os.path.join(RAIZ, 'data', 'veiculos', 'pecas-pintadas-%s.js' % id_), 'w', encoding='utf-8', newline='\n') as s:
        s.write('// GERADO por "python ferramentas/processar_cenario.py pintado-voador %s" — não edite à mão.\n' % id_)
        s.write('// Ficha de origem: data/veiculos/partes/%s-pintado.js. Medidas em metros a partir do centro do inimigo.\n' % id_)
        s.write('export default %s;\n' % js(saida, ''))
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'voador-' + id_)
    os.makedirs(pasta, exist_ok=True)
    for nome, cor in (('claro', (235, 235, 235)), ('escuro', (30, 34, 40)), ('verde', (90, 200, 90))):
        fundo = Image.new('RGB', atlas.size, cor)
        fundo.paste(atlas, (0, 0), atlas)
        fundo.save(os.path.join(pasta, 'pecas-%s.png' % nome))
    print('%s: atlas %dx%d' % (id_, atlas.width, atlas.height), saida['caixa'], saida['juntas'])
