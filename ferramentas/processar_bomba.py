# -*- coding: utf-8 -*-
"""
INIMIGO-BOMBA PINTADO (v0.27.0): recorta o corpo (sem as rodas) e UMA roda, que o jogo repete e gira.

    python ferramentas/processar_cenario.py pintado-bomba formiga

Entrada: data/veiculos/partes/<id>-pintado.js (pixels da arte) e as duas imagens que ele cita
         (imagens/pecas/, fora do git; veja imagens/LEIAME.md, "Formiga-bomba").
Saídas:  assets/veiculos/<id>-pintado.webp            atlas (corpo e roda)
         data/veiculos/pecas-pintadas-<id>.js         onde cada peça ficou + medidas em metros (GERADO)
         capturas/processamento/bomba-<id>/           provas (fora do git)

Só usa Pillow e a biblioteca padrão.
"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, js

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92


def processar_bomba(id_):
    f = ler_ficha(os.path.join(RAIZ, 'data', 'veiculos', 'partes', id_ + '-pintado.js'))
    abrir = lambda n: recortar_magenta(Image.open(os.path.join(RAIZ, 'imagens', 'pecas', n)))
    corpo, inteira = abrir(f['corpo']), abrir(f['completa'])
    k, (ox, oy) = f['escala'], f['origem']
    # roda: disco inteiro, recortado em volta do centro (o círculo tira o braço e a sombra que passam atrás)
    r = f['roda']
    (cx, cy), raio = r['centro'], r['recorte']
    m = Image.new('L', (inteira.width * 4, inteira.height * 4), 0)
    ImageDraw.Draw(m).ellipse([(cx - raio) * 4, (cy - raio) * 4, (cx + raio) * 4, (cy + raio) * 4], fill=255)
    roda = inteira.copy()
    roda.putalpha(ImageChops.multiply(inteira.getchannel('A'), m.resize(inteira.size, Image.LANCZOS)))
    # a arte é bem maior que a formiga na tela: reduz aqui, com filtro bom (reduzir o dobro ou mais na hora de
    # desenhar deixa os gomos do pneu serrilhados). num/den = redução; o recorte começa em múltiplo de den.
    num, den = f['reducao']
    q = num / den
    menor = lambda p: [round(p[0] * q, 2), round(p[1] * q, 2)]
    pecas, origens = [], {}
    for nome, img in (('corpo', corpo), ('roda', roda)):
        c = img.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        x0, y0 = c[0] // den * den, c[1] // den * den
        w, h = -(-(c[2] - x0) // den) * den, -(-(c[3] - y0) // den) * den
        rec = img.crop((x0, y0, x0 + w, y0 + h)).convert('RGBa').resize((w * num // den, h * num // den), Image.LANCZOS).convert('RGBA')
        pecas.append((nome, rec))
        origens[nome] = [x0 * num // den, y0 * num // den]
    atlas, lugares = montar_atlas(pecas)
    atlas.save(os.path.join(RAIZ, 'assets', 'veiculos', id_ + '-pintado.webp'), quality=QUALIDADE, method=6)
    metros = lambda p: [round((p[0] - ox) * k, 4), round((oy - p[1]) * k, 4)]
    saida = {
        'arquivo': 'assets/veiculos/%s-pintado.webp' % id_, 'escala': round(k / q, 6), 'origem': menor((ox, oy)),
        'pecas': {n: {'atlas': lugares[n], 'origem': origens[n]} for n, _ in pecas},
        'roda': {'px': menor((cx, cy)), 'raio': round(r['raio'] * k, 4), 'centros': [metros(p) for p in f['rodas']]},
        'juntas': {n: metros(p) for n, p in f['pontos'].items()},
        'caixa': [round((origens['corpo'][0] / q - ox) * k, 4), round((oy - f['sola']) * k, 4),
                  round(((origens['corpo'][0] + lugares['corpo'][2]) / q - ox) * k, 4), round((oy - origens['corpo'][1] / q) * k, 4)],
    }
    with open(os.path.join(RAIZ, 'data', 'veiculos', 'pecas-pintadas-%s.js' % id_), 'w', encoding='utf-8', newline='\n') as a:
        a.write('// GERADO por "python ferramentas/processar_cenario.py pintado-bomba %s" — não edite à mão.\n' % id_)
        a.write('// Ficha de origem: data/veiculos/partes/%s-pintado.js. Medidas em metros a partir do centro do casco.\n' % id_)
        a.write('export default %s;\n' % js(saida, ''))
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'bomba-' + id_)
    os.makedirs(pasta, exist_ok=True)
    for nome, cor in (('claro', (235, 235, 235)), ('escuro', (30, 34, 40))):
        fundo = Image.new('RGB', atlas.size, cor)
        fundo.paste(atlas, (0, 0), atlas)
        fundo.save(os.path.join(pasta, 'pecas-%s.png' % nome))
    print('%s: atlas %dx%d' % (id_, atlas.width, atlas.height), saida['caixa'], saida['juntas'])
