# -*- coding: utf-8 -*-
"""
BASE ESPERANÇA EM IMAGEM (v0.14.2): recorta a ilustração da base da fase bônus
"Defenda a Base" (fundo magenta) e monta um atlas com as duas vistas.

    python ferramentas/processar_cenario.py base     (ou: python ferramentas/processar_base.py)

Entrada (NÃO vai para o git; veja imagens/LEIAME.md):
  imagens/cenarios/base-esperanca.jpeg   duas vistas lado a lado, fundo magenta #FF00FF:
                                         ESQUERDA = intacta, DIREITA = danificada

Saídas (vão para o git):
  assets/bonus/base-esperanca.webp       atlas com as duas vistas recortadas (limpeza de franja)
  data/bonus/base-imagens.js             onde cada vista ficou no atlas (GERADO)
  capturas/processamento/base/           provas sobre fundo escuro e claro (fora do git)

A ordem das vistas (esquerda -> direita) vira os nomes de VISTAS abaixo. Só usa Pillow e a
biblioteca padrão; o recorte do magenta é o mesmo dos chefões (processar_chefes.py).
"""
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, js, EXTENSOES
from processar_historia import vistas

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 90
VISTAS = ['intacta', 'danificada']     # da esquerda para a direita na imagem
BASES = ['base-esperanca']             # imagens/cenarios/<id>.jpeg


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', 'cenarios', nome + ext)
        if os.path.exists(c):
            return c
    return None


def provas(id_, recortes):
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'base')
    os.makedirs(pasta, exist_ok=True)
    w = sum(r.width for _, r in recortes) + 40 * (len(recortes) + 1)
    h = max(r.height for _, r in recortes) + 80
    for nome, cor in (('escuro', (34, 36, 44, 255)), ('claro', (226, 236, 244, 255))):
        fundo = Image.new('RGBA', (w, h), cor)
        x = 40
        for _, r in recortes:
            fundo.alpha_composite(r, (x, 40))
            x += r.width + 40
        fundo.convert('RGB').save(os.path.join(pasta, '%s-%s.png' % (id_, nome)))


def processar_base():
    print('base da fase bônus:')
    saida = {}
    for id_ in BASES:
        origem = achar(id_)
        if not origem:
            print('  %s: imagem não encontrada (imagens/cenarios/%s.jpeg), pulei' % (id_, id_))
            continue
        fonte = recortar_magenta(Image.open(origem))
        caixas = vistas(fonte)
        if len(caixas) != len(VISTAS):
            sys.exit('%s: achei %d vistas, esperava %d (%s)' % (id_, len(caixas), len(VISTAS), ', '.join(VISTAS)))
        recortes, origens = [], {}
        for nome, c in zip(VISTAS, caixas):
            recortes.append((nome, fonte.crop(c)))
            origens[nome] = [c[0], c[1]]
        atlas, lugares = montar_atlas(recortes)
        destino = os.path.join(RAIZ, 'assets', 'bonus', id_ + '.webp')
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
        provas(id_, recortes)
        saida[id_] = {'arquivo': 'assets/bonus/%s.webp' % id_, 'largura': atlas.width, 'altura': atlas.height,
                      'vistas': {n: {'atlas': lugares[n], 'origem': origens[n]} for n, _ in recortes}}
        print('  %-15s vistas %s, atlas %dx%d  %.1f KB' % (id_, ', '.join('%s %dx%d' % (n, r.width, r.height) for n, r in recortes),
                                                         atlas.width, atlas.height, os.path.getsize(destino) / 1024))
    caminho = os.path.join(RAIZ, 'data', 'bonus', 'base-imagens.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_base.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py base).\n')
        fo.write('// Onde cada vista da base ficou no atlas: atlas = [x, y, largura, altura];\n')
        fo.write('// origem = canto de cima à esquerda da vista na imagem original (os pontos da\n')
        fo.write('// ficha data/bonus/base-esperanca.js, bloco "imagem", estão nessas coordenadas).\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  -> data/bonus/base-imagens.js')


if __name__ == '__main__':
    processar_base()
