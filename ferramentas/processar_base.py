# -*- coding: utf-8 -*-
"""
BASE DA FASE BÔNUS EM CINCO ESTÁGIOS (v0.19.0; antes, duas vistas numa imagem só): recorta cada
ilustração (fundo magenta), limpa o chão e grava UM arquivo por estágio. Separados de propósito:
o jogo mantém na memória só o estágio atual e o próximo.

    python ferramentas/processar_cenario.py base     (ou: python ferramentas/processar_base.py)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md):
  data/bonus/partes/<base>.js            ficha: imagem de cada estágio e o que limpar (pixels)
  imagens/cenarios/<imagem>.png|.jpeg    um prédio por imagem, mesmo tamanho e mesmo lugar

Saídas (vão para o git):
  assets/bonus/<base>-<vista>.webp       um por estágio
  data/bonus/base-imagens.js             arquivo, tamanho e lugar de cada vista (GERADO)
  capturas/processamento/base/           provas sobre fundo claro e escuro (fora do git)

LIMPAR O CHÃO: algumas imagens têm uma mancha de terra embaixo do prédio, que ficaria errada na neve.
Da linha "abaixoDe" para baixo só fica: o que está dentro da silhueta da imagem "molde" (o mesmo prédio
sem a mancha) e os objetos da lista "manter" (tijolos, tábuas, barril). Em volta de cada objeto, o que
sobrou de terra é apagado a partir da borda até encontrar a linha escura do contorno.
Só usa Pillow e a biblioteca padrão.
"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, ler_ficha, js, EXTENSOES
from processar_pintado import mascara_forma

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 90
LINHA = 105          # mais escuro que isto = linha do contorno (para a limpeza em volta dos objetos)
MENOR = 60           # pedacinhos soltos com menos pixels que isto somem


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', 'cenarios', nome + ext)
        if os.path.exists(c):
            return c
    sys.exit('Imagem não encontrada: imagens/cenarios/%s.png' % nome)


def objeto(img, poligono):
    """Máscara de um objeto: o polígono sem a terra que sobrou entre a borda e o contorno do objeto."""
    m = mascara_forma(img.size, [poligono]).point(lambda v: 255 if v > 127 else 0)
    cinza = img.convert('L')
    # caminho livre = dentro do polígono e claro; o lado de fora é a semente
    livre = ImageChops.multiply(m, cinza.point(lambda v: 255 if v > LINHA else 0))
    mapa = ImageChops.lighter(livre, ImageChops.invert(m))
    ImageDraw.floodfill(mapa, (0, 0), 128)
    dentro = ImageChops.subtract(m, mapa.point(lambda v: 255 if v == 128 else 0))
    # tira riscos e farelos finos presos no contorno e fecha furos que ficaram no meio
    dentro = dentro.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    furos = dentro.copy()
    ImageDraw.floodfill(furos, (0, 0), 128)
    dentro = ImageChops.lighter(dentro, furos.point(lambda v: 255 if v == 0 else 0))
    return dentro.filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: max(0, min(255, (v - 50) * 2)))


def tirar_roxo(img):
    """Franja do fundo magenta: vermelho e azul não podem passar do verde AO MESMO TEMPO (o prédio não tem roxo)."""
    r, g, b, a = img.split()
    sobra = ImageChops.subtract(ImageChops.darker(r, b), g)
    return Image.merge('RGBA', (ImageChops.subtract(r, sobra), g, ImageChops.subtract(b, sobra), a))


def tirar_farelos(img, y0):
    """Apaga manchinhas soltas (menos de MENOR pixels) abaixo de y0."""
    a = img.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    p = a.load()
    al = img.getchannel('A')
    pa = al.load()
    visto = set()
    for y in range(y0, img.height):
        for x in range(img.width):
            if not p[x, y] or (x, y) in visto:
                continue
            pilha, grupo = [(x, y)], []
            visto.add((x, y))
            while pilha:
                q = pilha.pop()
                grupo.append(q)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        n = (q[0] + dx, q[1] + dy)
                        if 0 <= n[0] < img.width and 0 <= n[1] < img.height and n not in visto and p[n]:
                            visto.add(n)
                            pilha.append(n)
            if len(grupo) < MENOR:
                for (gx, gy) in grupo:
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            if 0 <= gx + dx < img.width and 0 <= gy + dy < img.height:
                                pa[gx + dx, gy + dy] = 0
    img.putalpha(al)


def processar_estagio(e, moldes):
    bruta = Image.open(achar(e['imagem'])).convert('RGB')
    fonte = recortar_magenta(bruta)
    L = e.get('limparChao')
    if L:
        W, H = bruta.size
        molde = moldes[L['molde']]
        fica = molde.copy()
        for pg in L.get('tirar', []):
            fica = ImageChops.subtract(fica, mascara_forma(bruta.size, [pg]))
        for pg in L['manter']:
            fica = ImageChops.lighter(fica, objeto(bruta, pg))
        for pg in L.get('exatos', []):   # objeto sem contorno fechado: vale o polígono, já justo
            fica = ImageChops.lighter(fica, mascara_forma(bruta.size, [pg]))
        ImageDraw.Draw(fica).rectangle((0, 0, W, L['abaixoDe'] - 1), fill=255)
        fonte.putalpha(ImageChops.multiply(fonte.getchannel('A'), fica))
        tirar_farelos(fonte, L['abaixoDe'])
    for s in e.get('sombra', []):       # buraco no meio do prédio: sombra escura por trás
        cor = Image.new('RGBA', bruta.size, tuple(s['cor']) + (255,))
        cor.putalpha(mascara_forma(bruta.size, [s['poligono']]))
        fonte = Image.alpha_composite(cor, fonte)
    return bruta, tirar_roxo(fonte)


def provas(id_, recortes):
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'base')
    os.makedirs(pasta, exist_ok=True)
    w = sum(r.width for _, r in recortes) + 40 * (len(recortes) + 1)
    h = max(r.height for _, r in recortes) + 80
    for nome, cor in (('escuro', (34, 36, 44, 255)), ('claro', (226, 236, 244, 255))):
        fundo = Image.new('RGBA', (w, h), cor)
        x = 40
        for _, r in recortes:
            fundo.alpha_composite(r, (x, h - 40 - r.height))
            x += r.width + 40
        fundo.convert('RGB').save(os.path.join(pasta, '%s-%s.png' % (id_, nome)))


def processar_base():
    print('base da fase bônus:')
    pasta = os.path.join(RAIZ, 'data', 'bonus', 'partes')
    saida = {}
    for arq in sorted(n for n in os.listdir(pasta) if n.endswith('.js')):
        id_ = arq[:-3]
        f = ler_ficha(os.path.join(pasta, arq))
        moldes, recortes, vistas, total = {}, [], {}, 0
        for vista, e in f['estagios'].items():
            bruta, fonte = processar_estagio(e, moldes)
            # silhueta limpa deste estágio, para servir de molde aos próximos
            moldes[vista] = fonte.getchannel('A').filter(ImageFilter.MaxFilter(3))
            c = fonte.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
            r = fonte.crop(c)
            nome = 'assets/bonus/%s-%s.webp' % (id_, vista)
            destino = os.path.join(RAIZ, *nome.split('/'))
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            r.save(destino, 'WEBP', quality=QUALIDADE, method=6)
            total += os.path.getsize(destino)
            recortes.append((vista, r))
            vistas[vista] = {'arquivo': nome, 'origem': [c[0], c[1]], 'tamanho': [r.width, r.height]}
            print('  %-11s %dx%d  %.1f KB  (%.2f MB aberta)' % (vista, r.width, r.height, os.path.getsize(destino) / 1024, r.width * r.height * 4 / 1e6))
        provas(id_, recortes)
        saida[id_] = {'vistas': vistas}
        print('  total %.1f KB' % (total / 1024))
    caminho = os.path.join(RAIZ, 'data', 'bonus', 'base-imagens.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_base.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py base).\n')
        fo.write('// Um arquivo por estágio da base. origem = canto de cima à esquerda do recorte na\n')
        fo.write('// imagem original (os pontos da ficha data/bonus/base-esperanca.js estão nessas\n')
        fo.write('// coordenadas); tamanho em pixels.\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  -> data/bonus/base-imagens.js')


if __name__ == '__main__':
    processar_base()
