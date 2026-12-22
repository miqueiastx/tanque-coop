# -*- coding: utf-8 -*-
"""
TITÃ PINTADO (v0.15.0): recorta as peças do Titã de VISTAS LATERAIS coerentes (folha de giro +
a mesma vista editada sem o braço) e monta um atlas para o jogo. Reprodutível: rode de novo
sempre que trocar uma imagem ou ajustar a ficha.

    python ferramentas/processar_cenario.py pintado     (ou: python ferramentas/processar_pintado.py)
    --ver-preenchimento   pinta as partes completadas de vermelho vivo (conferir; depois rode sem)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md, "Titã pintado"):
  data/veiculos/partes/tita-pintado.js      ficha: polígonos, juntas e preenchimentos (pixels)
  imagens/pecas/tita-lateral-sem-braco.jpeg vista lateral SEM o braço (tronco, cabeça, pernas...)
  imagens/pecas/tita-turnaround.jpeg        folha de giro; só a vista do meio é usada (o braço)

Saídas (vão para o git):
  assets/veiculos/tita-pintado.webp         atlas com as peças
  data/veiculos/pecas-pintadas.js           onde cada peça ficou + o esqueleto em metros (GERADO)
  capturas/processamento/pintado/           provas (fora do git): recortes, pivôs e peças soltas

Como o braço é separado: as duas imagens são a MESMA vista (mesma escala e posição; o script
confere o alinhamento); o braço é o que mudou entre elas. A diferença de cor vira uma máscara
(buracos fechados), cruzada com o polígono de cada peça do braço.
Partes escondidas nas juntas (que a arte não mostra) são pintadas por baixo da peça com uma cor
lisa escura (campo "preencher" da ficha): só aparecem quando a junta dobra.
Só usa Pillow e a biblioteca padrão.
"""
import math
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, js, EXTENSOES

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92
SUPER = 4          # máscaras desenhadas 4x maiores e reduzidas (borda suave)
VER = '--ver-preenchimento' in sys.argv   # preenchimentos em vermelho vivo (para conferir onde aparecem)


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', 'pecas', nome + ext)
        if os.path.exists(c):
            return c
    sys.exit('Imagem não encontrada: imagens/pecas/%s.jpeg' % nome)


def alinhamento(a, b, caixa):
    """Deslocamento (dx, dy) de b que mais combina com a dentro da caixa (-4 a 4 px)."""
    pa, pb = a.load(), b.load()
    x0, y0, x1, y1 = caixa
    melhor = None
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            s = n = 0
            for y in range(y0, y1, 3):
                for x in range(x0, x1, 3):
                    p, q = pa[x, y], pb[x + dx, y + dy]
                    s += abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2])
                    n += 1
            if melhor is None or s / n < melhor[0]:
                melhor = (s / n, dx, dy)
    return melhor


def mascara_forma(tam, poligonos=(), circulos=()):
    m = Image.new('L', (tam[0] * SUPER, tam[1] * SUPER), 0)
    d = ImageDraw.Draw(m)
    for p in poligonos:
        d.polygon([(p[i] * SUPER, p[i + 1] * SUPER) for i in range(0, len(p), 2)], fill=255)
    for (x, y, r) in circulos:
        d.ellipse(((x - r) * SUPER, (y - r) * SUPER, (x + r) * SUPER, (y + r) * SUPER), fill=255)
    return m.resize(tam, Image.LANCZOS)


def area(nome, p, tam):
    """Área própria da peça (polígono/círculo + "mais"), sem descontar nada."""
    pol = [p['poligono']] if p.get('poligono') else []
    cir = [p['circulo']] if p.get('circulo') else []
    for extra in p.get('mais', []):
        (cir if len(extra) == 3 else pol).append(extra)
    return mascara_forma(tam, pol, cir)


def mascara_braco(giro, lateral, limiar):
    d = ImageChops.difference(giro.convert('RGB'), lateral.convert('RGB'))
    r, g, b = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > limiar else 0)
    m = m.filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    # fecha os buracos (partes do braço com a mesma cor do tronco atrás): tudo que o fundo não alcança
    inv = m.point(lambda v: 0 if v else 255)
    ImageDraw.floodfill(inv, (0, 0), 128)
    m = inv.point(lambda v: 0 if v == 128 else 255)
    m = m.filter(ImageFilter.MaxFilter(3))         # leva junto o contorno antisserrilhado
    # v0.15.1: borda suave (sem degraus): desfoca e reafirma o meio
    return m.filter(ImageFilter.GaussianBlur(1.4)).point(lambda v: max(0, min(255, (v - 64) * 2)))


def contorno_de_corte(alfa, fonte_alfa, c):
    """Faixa da borda da peça onde ela foi CORTADA (do lado de fora havia arte, não magenta)."""
    w = c['largura']
    dentro = alfa.point(lambda v: 255 if v > 128 else 0)
    # o que era arte e ficou de fora da peça, alargado até a borda
    fora = ImageChops.multiply(fonte_alfa.point(lambda v: 255 if v > 128 else 0), ImageChops.invert(dentro))
    fora = fora.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8)).point(lambda v: 255 if v > 40 else 0)
    # faixa interna da peça com a espessura pedida (feita maior e desfocada: linha suave)
    n = max(3, int(round(w)) * 2 + 1)
    miolo = dentro.filter(ImageFilter.MinFilter(n if n % 2 else n + 1))
    faixa = ImageChops.subtract(dentro, miolo)
    linha = ImageChops.multiply(faixa, fora.filter(ImageFilter.MaxFilter(n if n % 2 else n + 1)))
    return ImageChops.multiply(linha.filter(ImageFilter.GaussianBlur(0.7)), alfa)


def recortar(nome, p, fontes, areas, braco, contorno=None):
    fonte = fontes[p['fonte']]
    tam = fonte.size
    m = areas[nome]
    for menos in p.get('menos', []):
        sub = areas[menos] if isinstance(menos, str) else mascara_forma(tam, (), [menos])
        m = ImageChops.subtract(m, sub)
    if p['fonte'] == 'braco':
        m = ImageChops.multiply(m, braco)
    a = ImageChops.multiply(fonte.getchannel('A'), m)
    peca = fonte.copy()
    peca.putalpha(a)
    if contorno:   # v0.15.1: linha escura nas bordas de corte (como a linha da arte)
        linha = contorno_de_corte(a, fonte.getchannel('A'), contorno)
        tinta = Image.new('RGBA', tam, tuple(contorno['cor']) + (255,))
        tinta.putalpha(linha)
        peca = Image.alpha_composite(peca, tinta)
    # partes escondidas: cor lisa por baixo
    if p.get('preencher'):
        fundo = Image.new('RGBA', tam, (0, 0, 0, 0))
        for f in p['preencher']:
            mf = mascara_forma(tam, [f['poligono']] if f.get('poligono') else [], [f['circulo']] if f.get('circulo') else [])
            cor = Image.new('RGBA', tam, (255, 0, 0, 255) if VER else tuple(f['cor']) + (255,))
            cor.putalpha(mf)
            fundo = Image.alpha_composite(fundo, cor)
            if contorno:   # v0.15.1: a parte completada também tem a linha da arte na borda
                n = max(3, int(round(contorno['largura'])) * 2 + 1)
                n += 0 if n % 2 else 1
                borda = ImageChops.subtract(mf, mf.filter(ImageFilter.MinFilter(n))).filter(ImageFilter.GaussianBlur(0.6))
                tinta = Image.new('RGBA', tam, tuple(contorno['cor']) + (255,))
                tinta.putalpha(borda)
                fundo = Image.alpha_composite(fundo, tinta)
        peca = Image.alpha_composite(fundo, peca)
    cx = peca.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not cx:
        sys.exit('Peça vazia: %s (confira o polígono na ficha)' % nome)
    x0, y0, x1, y1 = cx[0] - 1, cx[1] - 1, cx[2] + 1, cx[3] + 1
    return peca.crop((x0, y0, x1, y1)), [x0, y0]


def esqueleto(f):
    J, esc, (ox, oy) = f['juntas'], f['escala'], f['origem']   # origem calculada em processar_pintado
    loc = lambda q: [round((q[0] - ox) * esc, 4), round(-(q[1] - oy) * esc, 4)]
    ang = lambda a, b: math.atan2(-(b[1] - a[1]), b[0] - a[0])
    dist = lambda a, b: math.hypot(b[0] - a[0], b[1] - a[1]) * esc
    a1, a2 = ang(J['ombro'], J['cotovelo']), ang(J['cotovelo'], J['punho'])
    aC, aK = ang(J['quadril'], J['joelho']) + math.pi / 2, ang(J['joelho'], J['tornozelo']) + math.pi / 2
    e = f['eixoLancador']
    giros = {'braco': a1 + math.pi / 2, 'antebraco': a2, 'coxa': aC, 'canela': aK, 'joelho': (aC + aK) / 2,
             'lancador': ang(e[0:2], e[2:4])}
    # antebraço até o pulso (na direção cotovelo -> punho) e do pulso ao centro do punho
    pv = (J['pulso'][0] - J['cotovelo'][0], -(J['pulso'][1] - J['cotovelo'][1]))
    ante = (pv[0] * math.cos(a2) + pv[1] * math.sin(a2)) * esc
    T, P = f['tras'], f['propulsorCanela']
    soma = lambda q, d: [q[0] + d[0], q[1] + d[1]]
    kj, pc = loc(J['joelho']), loc(P[0:2])
    rel = (pc[0] - kj[0], pc[1] - kj[1])
    prop = [round(rel[0] * math.cos(-aK) - rel[1] * math.sin(-aK), 4), round(rel[0] * math.sin(-aK) + rel[1] * math.cos(-aK), 4)]
    tz, dd, qd = loc(J['tornozelo']), loc(J['dedos']), loc(J['quadril'])
    o = f['olho']
    r4 = lambda v: round(v, 4)
    return giros, {
        'ombroF': loc(J['ombro']), 'ombroT': loc(soma(J['ombro'], T['ombro'])),
        'quadrilF': qd, 'quadrilT': loc(soma(J['quadril'], T['quadril'])),
        'pescoco': loc(J['pescoco']), 'giroTronco': loc(J['cintura']),
        'braco': r4(dist(J['ombro'], J['cotovelo'])), 'antebraco': r4(ante), 'punho': r4(dist(J['cotovelo'], J['punho']) - ante),
        'bracoF': r4(a1), 'antebracoF': r4(a2), 'bracoT': r4(a1 + T['bracoGiro']), 'antebracoT': r4(a2 + T['antebracoGiro']),
        'coxa': r4(dist(J['quadril'], J['joelho'])), 'canela': r4(dist(J['joelho'], J['tornozelo'])),
        'dedos': [r4(dd[0] - tz[0]), r4(dd[1] - tz[1])],
        'peAltura': r4((J['sola'] - J['tornozelo'][1]) * esc), 'peX': r4(tz[0] - qd[0]),
        'bocaisMochila': [loc(f['bocaisMochila'][i:i + 2]) for i in range(0, len(f['bocaisMochila']), 2)],
        'propulsorCanela': prop, 'angCanela': r4(math.atan2(-P[3], P[2]) - aK),
        'olho': loc(o[0:2]) + [r4(o[2] * esc), r4(o[3] * esc)],
        'pontas': [loc(f['pontas'][i:i + 2]) for i in range(0, len(f['pontas']), 2)],
        'raioPonta': r4(f['raioPonta'] * esc),
        'lancador': loc(J['lancador']), 'bocaLancador': loc(f['bocaLancador'])
    }


def provas(f, fontes, pecas, origens):
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'pintado')
    os.makedirs(pasta, exist_ok=True)
    J = f['juntas']
    for chave in ('lateral', 'braco'):
        fundo = Image.new('RGBA', fontes[chave].size, (40, 40, 48, 255))
        fundo.alpha_composite(fontes[chave])
        img = fundo.crop((470, 50, 870, 720)).resize((1200, 2010), Image.LANCZOS)
        d = ImageDraw.Draw(img)
        k = 3
        pt = lambda x, y: ((x - 470) * k, (y - 50) * k)
        for nome, p in f['pecas'].items():
            if p['fonte'] != chave:
                continue
            if p.get('poligono'):
                pg = p['poligono']
                d.line([pt(pg[i], pg[i + 1]) for i in range(0, len(pg), 2)] + [pt(pg[0], pg[1])], fill=(255, 140, 0), width=2)
                d.text(pt(pg[0] + 2, pg[1] + 2), nome, fill=(255, 255, 255))
            if p.get('circulo'):
                x, y, r = p['circulo']
                d.ellipse(pt(x - r, y - r) + pt(x + r, y + r), outline=(0, 220, 255), width=2)
        for nome, (x, y) in ((n, v) for n, v in J.items() if isinstance(v, list)):
            d.ellipse(pt(x - 2, y - 2) + pt(x + 2, y + 2), fill=(0, 255, 120))
        img.convert('RGB').save(os.path.join(pasta, 'recortes-' + chave + '.png'))
    # peças soltas sobre cinza (com o preenchimento escondido à mostra)
    larg = sum(p.width for _, p in pecas) + 20 * (len(pecas) + 1)
    alt = max(p.height for _, p in pecas) + 40
    folha = Image.new('RGBA', (larg, alt), (150, 150, 160, 255))
    d = ImageDraw.Draw(folha)
    x = 20
    for nome, p in pecas:
        folha.alpha_composite(p, (x, 30))
        d.text((x, 6), nome, fill=(0, 0, 0))
        x += p.width + 20
    folha.convert('RGB').save(os.path.join(pasta, 'pecas.png'))


def processar_pintado():
    print('Titã pintado:')
    f = ler_ficha(os.path.join(RAIZ, 'data', 'veiculos', 'partes', 'tita-pintado.js'))
    # v0.15.1: a origem sai da escala: a sola cai no chão do jogo (f['chao'], m do desenho)
    f['origem'] = [f['origemX'], round(f['juntas']['sola'] + f['chao'] / f['escala'], 2)]
    print('  escala %.5f m/px, origem %s' % (f['escala'], f['origem']))
    brutas = {k: Image.open(achar(v)).convert('RGB') for k, v in f['imagens'].items()}
    if brutas['lateral'].size != brutas['braco'].size:
        sys.exit('As duas imagens precisam ter o mesmo tamanho (a edição deve manter tamanho e posição).')
    for caixa in ((560, 80, 800, 200), (600, 560, 820, 700)):     # cabeça/lançador e pés: sem o braço
        erro, dx, dy = alinhamento(brutas['lateral'], brutas['braco'], caixa)
        print('  alinhamento %s: deslocamento (%d, %d), diferença média %.1f' % (caixa, dx, dy, erro))
        if dx or dy:
            sys.exit('As duas vistas não estão alinhadas (deslocamento %d, %d): alinhe a edição.' % (dx, dy))
    fontes = {k: recortar_magenta(v) for k, v in brutas.items()}
    braco = mascara_braco(brutas['braco'], brutas['lateral'], f['limiarBraco'])
    tam = brutas['lateral'].size
    areas = {n: area(n, p, tam) for n, p in f['pecas'].items()}
    giros, esq = esqueleto(f)
    J = f['juntas']
    lista, info = [], {}
    for nome, p in f['pecas'].items():
        img, org = recortar(nome, p, fontes, areas, braco, f.get('contorno'))
        lista.append((nome, img))
        pv = p['pivo']
        info[nome] = {'origem': org, 'giro': round(giros[p['giro']] if isinstance(p['giro'], str) else p['giro'], 4)}
        info[nome]['pivo'] = f['origem'] if pv == 'origem' else J[pv]
    atlas, lugares = montar_atlas(lista)
    # caixa do desenho (m do desenho): bolha do Escudo e altura da barra de vida
    esc, (ox, oy) = f['escala'], f['origem']
    xs = [info[n]['origem'][0] for n, _ in lista] + [info[n]['origem'][0] + im.width for n, im in lista]
    ys = [info[n]['origem'][1] for n, _ in lista] + [info[n]['origem'][1] + im.height for n, im in lista]
    caixa = [round((min(xs) - ox) * esc, 3), round(-(max(ys) - oy) * esc, 3), round((max(xs) - ox) * esc, 3), round(-(min(ys) - oy) * esc, 3)]
    destino = os.path.join(RAIZ, 'assets', 'veiculos', 'tita-pintado.webp')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    provas(f, fontes, lista, info)
    saida = {'tita': {'arquivo': 'assets/veiculos/tita-pintado.webp', 'largura': atlas.width, 'altura': atlas.height,
                      'escala': f['escala'], 'origem': f['origem'], 'esqueleto': esq, 'caixa': caixa,
                      'pecas': {n: dict(info[n], atlas=lugares[n]) for n, _ in lista}}}
    caminho = os.path.join(RAIZ, 'data', 'veiculos', 'pecas-pintadas.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_pintado.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py pintado). Ficha de origem:\n')
        fo.write('//   data/veiculos/partes/tita-pintado.js\n')
        fo.write('// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem;\n')
        fo.write('//   pivo = junta (pixels da imagem);\n')
        fo.write('//   giro = ângulo da peça na arte (radianos). esqueleto: juntas em metros do desenho.\n')
        fo.write('// caixa = [x0, y0, x1, y1] do desenho inteiro em metros do desenho.\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  %d peças, atlas %dx%d  %.1f KB' % (len(lista), atlas.width, atlas.height, os.path.getsize(destino) / 1024))
    print('  -> data/veiculos/pecas-pintadas.js  (provas: capturas/processamento/pintado/)')


if __name__ == '__main__':
    processar_pintado()
