# -*- coding: utf-8 -*-
"""
DRONE PINTADO (v0.19.0): monta um drone com peças recortadas por DIFERENÇA entre várias versões da
mesma arte (cada imagem tem uma coisa a menos). Serve para qualquer drone: rode com o id dele.

    python ferramentas/processar_cenario.py pintado-drone abelha
    (ou: python ferramentas/processar_drone_pintado.py abelha)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md, "Pintar um drone: passo a passo"):
  data/suportes/partes/<id>-pintado.js      ficha: imagens, peças, arma, olhos, hélices (pixels)

Saídas (vão para o git):
  assets/suportes/<id>-pintado.webp         atlas com as peças
  data/suportes/pecas-pintadas-<id>.js      onde cada peça ficou + medidas (GERADO)
  capturas/processamento/drone-<id>/        provas (fora do git): medidas sobre a arte e peças soltas

O ângulo em que a arma aponta na arte é medido aqui (linha do meio do cano) e descontado no jogo.
Só usa Pillow e a biblioteca padrão.
"""
import math
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, js, EXTENSOES
from processar_pintado import alinhamento, mascara_forma, contorno_de_corte
from processar_tanque_pintado import diferenca

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92
DISCO_MIN, DISCO_MAX = 30, 105     # "quanto de magenta" de uma pá (opaca) e do disco do giro (some)


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', *(nome + ext).split('/'))
        if os.path.exists(c):
            return c
    sys.exit('Imagem não encontrada: imagens/%s.jpeg' % nome)


def recortar_disco(img):
    """Recorte de uma peça que está sobre o disco rosado: o rosado some junto com o magenta."""
    o = Image.new('RGBA', img.size)
    saida = []
    for (r, g, b) in img.getdata():
        k = min(r, b) - g
        a = max(0.0, min(1.0, (DISCO_MAX - k) / float(DISCO_MAX - DISCO_MIN)))
        if k > 8:                   # tira o rosado que sobrou na borda
            m = min(r, b) - g - 4
            r, b = max(0, r - m), max(0, b - m)
        saida.append((r, g, b, int(a * 255)))
    o.putdata(saida)
    return o


def estender(peca, e, queda):
    """Apaga o polígono e completa repetindo a coluna "de" até a "ate" (para a direita ou para a esquerda) ao
    longo do eixo da arma (que desce "queda" por pixel)."""
    m = mascara_forma(peca.size, [e['poligono']])
    x0 = e['de']
    esticada = Image.new('RGBA', peca.size, (0, 0, 0, 0))
    pe, col = esticada.load(), [peca.getpixel((x0, y)) for y in range(peca.height)]
    for x in range(min(x0, e['ate']), max(x0, e['ate']) + 1):
        for y in range(peca.height):
            v = y - (x - x0) * queda
            i = int(math.floor(v))
            if 0 <= i < peca.height - 1:
                t = v - i
                pe[x, y] = tuple(int(round(col[i][c] * (1 - t) + col[i + 1][c] * t)) for c in range(4))
    limpa = peca.copy()
    limpa.putalpha(ImageChops.multiply(peca.getchannel('A'), ImageChops.invert(m)))
    esticada.putalpha(ImageChops.multiply(esticada.getchannel('A'), m.filter(ImageFilter.MaxFilter(3))))
    return Image.alpha_composite(esticada, limpa)


def emendar(peca, e):
    """v0.21.0: continua a peça por trás do corpo (asa que gira): em cada linha entre as alturas y0 e y1, repete
    a cor de "recuo" px para dentro da borda por mais "px" pixels, para o lado (-1 = esquerda, 1 = direita)."""
    p, lado, (y0, y1) = peca.load(), e['lado'], e['y']
    faixa = range(peca.width) if lado < 0 else range(peca.width - 1, -1, -1)
    for y in range(y0, y1 + 1):
        x = next((x for x in faixa if p[x, y][3] > 200), None)
        if x is None:
            continue
        dentro = p[x - lado * e.get('recuo', 3), y]
        for i in range(-e.get('recuo', 3), e['px'] + 1):
            p[x + lado * i, y] = dentro[:3] + (255,)
    return peca


def retocar(peca, l):
    """v0.21.0: pinta por cima da peça: { poligono, cor } (área lisa) ou { linha, largura } (contorno)."""
    k = 4
    for r in l:
        m = Image.new('L', (peca.width * k, peca.height * k), 0)
        d, q = ImageDraw.Draw(m), r.get('poligono') or r['linha']
        pts = [(q[i] * k, q[i + 1] * k) for i in range(0, len(q), 2)]
        if r.get('poligono'):
            d.polygon(pts, fill=255)
        else:
            w = r['largura'] * k
            d.line(pts, fill=255, width=int(w), joint='curve')
            for x, y in pts:
                d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255)
        tinta = Image.new('RGBA', peca.size, tuple(r['cor']) + (255,))
        tinta.putalpha(m.resize(peca.size, Image.LANCZOS))
        peca = Image.alpha_composite(peca, tinta)
    return peca


def linha_em_volta(a, w):
    """Faixa de "w" px na borda de dentro da peça inteira (peças completadas não têm contorno no corte)."""
    n = int(round(w)) * 2 + 1
    dentro = a.point(lambda v: 255 if v > 128 else 0)
    faixa = ImageChops.subtract(dentro, dentro.filter(ImageFilter.MinFilter(n)))
    return ImageChops.multiply(faixa.filter(ImageFilter.GaussianBlur(0.7)), a)


def eixo_da_arma(mascara, borda, meio):
    """Inclinação pela borda de baixo da arma (reta) entre as colunas "borda"; altura pelo meio do cano
    na faixa "meio". Devolve (queda por pixel, y do eixo na coluna 0)."""
    p = mascara.load()
    colunas = lambda c: [(x, [y for y in range(mascara.height) if p[x, y] > 128]) for x in range(c[0], c[1] + 1)]
    pts = [(x, ys[-1]) for x, ys in colunas(borda)]
    n = len(pts)
    mx, my = sum(q[0] for q in pts) / n, sum(q[1] for q in pts) / n
    inc = sum((x - mx) * (y - my) for x, y in pts) / sum((x - mx) ** 2 for x, _ in pts)
    c = colunas(meio)
    return inc, sum((ys[0] + ys[-1]) / 2.0 - inc * x for x, ys in c) / len(c)


def recortar(nome, p, brutas, f, queda):
    bruta = brutas[p['fonte']]
    tam = bruta.size
    fonte = recortar_disco(bruta) if p.get('fundo') == 'disco' else recortar_magenta(bruta)
    chave = fonte.getchannel('A')
    a = chave
    if p.get('poligono'):
        a = ImageChops.multiply(a, mascara_forma(tam, [p['poligono']] + p.get('mais', [])))
    if p.get('furos'):
        a = ImageChops.multiply(a, ImageChops.invert(mascara_forma(tam, p['furos'])))
    if p.get('tirando') and not p.get('semDiferenca'):
        a = ImageChops.multiply(a, diferenca(bruta, brutas[p['tirando']], f['limiar']))
    peca = fonte.copy()
    peca.putalpha(a)
    for e in p.get('estender', []):
        peca = estender(peca, e, queda)
    if p.get('emendar'):
        peca = emendar(peca, p['emendar'])
    a = peca.getchannel('A')
    c = f.get('contorno')
    if c and p.get('poligono') and not p.get('semContorno') and not p.get('estender') and p.get('fundo') != 'disco':
        tinta = Image.new('RGBA', tam, tuple(c['cor']) + (255,))
        tinta.putalpha(contorno_de_corte(a, chave, c))
        peca = Image.alpha_composite(peca, tinta)
    if c and p.get('contornar'):
        tinta = Image.new('RGBA', tam, tuple(c['cor']) + (255,))
        tinta.putalpha(linha_em_volta(a, c['largura']))
        peca = Image.alpha_composite(peca, tinta)
    if p.get('retoques'):
        peca = retocar(peca, [dict({'cor': c['cor']}, **r) for r in p['retoques']])
    # franja arroxeada (magenta misturado na borda do JPEG) vira a cor da linha
    cor, lim = tuple((c or {}).get('cor', [46, 32, 26])), p.get('franja', 12)
    ps = peca.load()
    # só perto da borda: os cinzas arroxeados de dentro da arte ficam como são
    miolo = peca.getchannel('A').point(lambda v: 255 if v > 250 else 0).filter(ImageFilter.MinFilter(7)).load()
    bx = peca.getchannel('A').getbbox()
    if not bx:
        sys.exit('Peça vazia: %s (confira o polígono na ficha)' % nome)
    trocados = 0
    for y in range(bx[1], bx[3]):
        for x in range(bx[0], bx[2]):
            r, g, b, al = ps[x, y]
            if al and not miolo[x, y] and min(r, b) - g > lim:
                if f.get('franjaSuave'):       # v0.21.0: só tira o magenta que sobrou (não serrilha cinzas claros)
                    m = min(r, b) - g - 4
                    ps[x, y] = (r - m, g, b - m, al)
                else:
                    ps[x, y] = cor + (al,)
                trocados += 1
    cx = peca.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    # caixa em número par de pixels, para a redução cair certinho
    x0, y0 = (cx[0] - 2) // 2 * 2, (cx[1] - 2) // 2 * 2
    x1, y1 = (cx[2] + 3) // 2 * 2, (cx[3] + 3) // 2 * 2
    print('  %-9s %3dx%-3d  franja corrigida: %d px' % (nome, x1 - x0, y1 - y0, trocados))
    return peca.crop((x0, y0, x1, y1)), [x0, y0]


def reduzir(img, k):
    """Redução com a cor já multiplicada pela transparência (sem halo na borda)."""
    if k == 1:
        return img
    return img.convert('RGBa').resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS).convert('RGBA')


def provas(f, brutas, lista, pivo, boca, pasta):
    os.makedirs(pasta, exist_ok=True)
    k = 2
    img = brutas[f['pecas']['arma']['fonte'] if 'arma' in f['pecas'] else f['pecas']['corpo']['fonte']]
    img = img.resize((img.width * k, img.height * k), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    pt = lambda x, y: (x * k, y * k)
    for nome, p in f['pecas'].items():
        for pg in ([p['poligono']] if p.get('poligono') else []) + p.get('mais', []):
            q = [pt(pg[i], pg[i + 1]) for i in range(0, len(pg), 2)]
            d.line(q + [q[0]], fill=(0, 220, 255), width=2)
            d.text(q[0], nome, fill=(255, 255, 255))
    for (x, y, rx, ry, _) in f.get('olhos', []) + [h['disco'] for h in f.get('helices', [])]:
        d.ellipse(pt(x - rx, y - ry) + pt(x + rx, y + ry), outline=(0, 255, 120), width=2)
    for w in f.get('asas', []):
        x, y = w['eixo']
        d.ellipse(pt(x - 5, y - 5) + pt(x + 5, y + 5), outline=(255, 40, 40), width=3)
        if w.get('chama'):
            x, y = w['chama']['boca']
            d.ellipse(pt(x - 4, y - 4) + pt(x + 4, y + 4), outline=(255, 200, 0), width=3)
    if pivo:
        d.line([pt(*pivo), pt(*boca)], fill=(255, 40, 40), width=3)
    img.convert('RGB').save(os.path.join(pasta, 'medidas.png'))
    for fundo, cor in (('claro', (226, 236, 244, 255)), ('escuro', (34, 36, 44, 255))):
        larg = sum(p.width for _, p in lista) + 20 * (len(lista) + 1)
        folha = Image.new('RGBA', (larg, max(p.height for _, p in lista) + 40), cor)
        x = 20
        for _, p in lista:
            folha.alpha_composite(p, (x, 20))
            x += p.width + 20
        folha.convert('RGB').save(os.path.join(pasta, 'pecas-%s.png' % fundo))


def processar_drone_pintado(ident):
    print('Drone pintado: %s' % ident)
    f = ler_ficha(os.path.join(RAIZ, 'data', 'suportes', 'partes', ident + '-pintado.js'))
    brutas = {k: Image.open(achar(v)).convert('RGB') for k, v in f['imagens'].items()}
    if len({im.size for im in brutas.values()}) != 1:
        sys.exit('As imagens precisam ter o mesmo tamanho (as edições devem manter tamanho e posição).')
    for a, b, caixa in f['alinhar']:
        erro, dx, dy = alinhamento(brutas[a], brutas[b], caixa)
        print('  alinhamento %s x %s: deslocamento (%d, %d), diferença média %.1f' % (a, b, dx, dy, erro))
        if dx or dy:
            sys.exit('As imagens %s e %s não estão alinhadas: alinhe a edição.' % (a, b))
    queda, pivo, boca, A = 0.0, None, None, f.get('arma')
    if A:
        p = f['pecas']['arma']
        if A.get('eixo'):           # v0.21.0: dois pontos no meio do cano (arma em perspectiva: a borda não é paralela ao eixo)
            (xa, ya), (xb, yb) = A['eixo']
            queda = (yb - ya) / float(xb - xa)
            y0 = ya - queda * xa
        else:
            queda, y0 = eixo_da_arma(diferenca(brutas[p['fonte']], brutas[p['tirando']], f['limiar']), A['medirEixo'], A['meioDoCano'])
        pivo = [A['pivoX'], round(y0 + queda * A['pivoX'], 1)]
        boca = [A['bocaX'], round(y0 + queda * A['bocaX'], 1)]
        print('  a arma aponta %.1f graus para baixo na arte; pivô %s, boca %s' % (math.degrees(math.atan(queda)), pivo, boca))
    k = f.get('reduzir', 1)
    cheias, lista, info = [], [], {}
    for nome, p in f['pecas'].items():
        img, org = recortar(nome, p, brutas, f, queda)
        cheias.append((nome, img))
        lista.append((nome, reduzir(img, k)))
        info[nome] = {'origem': org, 'tamanho': [img.width, img.height]}
    atlas, lugares = montar_atlas(lista)
    nome_atlas = 'assets/suportes/%s-pintado.webp' % ident
    destino = os.path.join(RAIZ, *nome_atlas.split('/'))
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    provas(f, brutas, cheias, pivo, boca, os.path.join(RAIZ, 'capturas', 'processamento', 'drone-' + ident))
    saida = {'arquivo': nome_atlas, 'largura': atlas.width, 'altura': atlas.height, 'escala': f['escala'], 'origem': f['origem'],
             'pecas': {n: dict(info[n], atlas=lugares[n]) for n, _ in lista}}
    if A:
        saida['arma'] = {'pivo': pivo, 'boca': boca, 'grausNaArte': round(math.degrees(math.atan(queda)), 2)}
        if A.get('aumento'):
            saida['arma']['aumento'] = A['aumento']
    for c in ('lente', 'mangueira', 'olhos', 'palpebra', 'helices', 'asas', 'olhoMira', 'portinha', 'mini'):
        if f.get(c):
            saida[c] = f[c]
    caminho = os.path.join(RAIZ, 'data', 'suportes', 'pecas-pintadas-%s.js' % ident)
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_drone_pintado.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py pintado-drone %s). Ficha de origem:\n' % ident)
        fo.write('//   data/suportes/partes/%s-pintado.js (lá estão explicados os campos)\n' % ident)
        fo.write('// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  %d peças, atlas %dx%d (%.2f MB aberto), %.1f KB' % (len(lista), atlas.width, atlas.height, atlas.width * atlas.height * 4 / 1e6, os.path.getsize(destino) / 1024))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit('Use: python ferramentas/processar_drone_pintado.py <id do drone>  (ex.: abelha)')
    processar_drone_pintado(args[0])
