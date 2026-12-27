# -*- coding: utf-8 -*-
"""
CHEFÕES: recorta as imagens dos chefes (fundo MAGENTA #FF00FF) e separa as
partes que o jogo anima. Reprodutível: trocou a imagem? Ajuste os pontos da
ficha de partes e rode de novo, sem mexer em código.

    python ferramentas/processar_cenario.py chefes      (ou: python ferramentas/processar_chefes.py)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md):
  imagens/chefes/<id>.jpeg|.jpg|.png     (ou imagens/pecas/, com pasta: 'pecas' na ficha) chefe de perfil, virado para a ESQUERDA, fundo magenta
  data/chefes/partes/<id>.js             onde ficam as partes (pixels da imagem original)

Saídas (vão para o git):
  assets/chefes/<id>.webp                atlas: casco (em cima e embaixo), canhões, morteiro,
                                         nichos, rodas e faixas da esteira
  data/chefes/imagens.js                 GERADO: onde cada parte está no atlas e os pontos
  capturas/processamento/chefes/         provas (fora do git): recorte sobre fundo escuro e
                                         claro, partes marcadas, atlas

Recorte do magenta: "quanto de magenta" = min(R, B) - G. Até FUNDO_MIN é opaco, a partir
de FUNDO_MAX é fundo; no meio, a borda fica semitransparente e a cor é "descontaminada"
(tira a parte magenta da mistura). Branco, gelo e azul claro têm G alto: nunca somem.
Só usa Pillow e a biblioteca padrão.
"""
import math
import os
import re
import sys
import json
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTENSOES = ('.jpeg', '.jpg', '.png')
FUNDO_MIN = 40       # magenta <= isto: 100% opaco
FUNDO_MAX = 200      # magenta >= isto: fundo (transparente)
SOBRA_BAIXO = 8      # px da parte de cima repetidos na de baixo (o casco balança sem abrir fresta)
QUALIDADE = 90       # WebP do atlas
DILATAR = 3          # px: o recorte das peças cresce isto (leva junto o contorno antisserrilhado)
MARGEM_ATLAS = 3     # px entre as peças no atlas
LARGURA_ATLAS = 2048
SUAVE = False          # ficha com suave: true = cortes com borda suave (sem serrilhado)


# ------------------------------------------------------------------ ficha de partes
def ler_ficha(caminho):
    """Lê data/chefes/partes/<id>.js (objeto literal simples) como dicionário."""
    txt = open(caminho, encoding='utf-8').read()
    txt = re.sub(r'//[^\n]*', '', txt)                 # comentários (não usamos // em textos)
    txt = txt[txt.index('{'):txt.rindex('}') + 1]
    txt = re.sub(r"'([^']*)'", lambda m: json.dumps(m.group(1)), txt)
    txt = re.sub(r'([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', txt)
    txt = re.sub(r',(\s*[}\]])', r'\1', txt)
    return json.loads(txt)


def achar_imagem(nome, pasta='chefes'):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', pasta, nome + ext)
        if os.path.exists(c):
            return c
    sys.exit('Imagem do chefe não encontrada: imagens/%s/%s (.jpeg, .jpg ou .png)' % (pasta, nome))


# ------------------------------------------------------------------ recorte
def recortar_magenta(img):
    img = img.convert('RGB')
    saida = []
    faixa = float(FUNDO_MAX - FUNDO_MIN)
    for (r, g, b) in img.getdata():
        k = min(r, b) - g
        if k <= FUNDO_MIN:
            saida.append((r, g, b, 255))
            continue
        if k >= FUNDO_MAX:
            saida.append((0, 0, 0, 0))
            continue
        a = (FUNDO_MAX - k) / faixa
        # descontamina: cor = (pixel - (1 - a) * magenta) / a
        r2 = (r - (1 - a) * 255) / a
        g2 = g / a
        b2 = (b - (1 - a) * 255) / a
        sobra = min(r2, b2) - g2          # ainda puxando para o magenta? tira o excesso
        if sobra > 0:
            r2 -= sobra
            b2 -= sobra
        saida.append((max(0, min(255, int(r2))), max(0, min(255, int(g2))), max(0, min(255, int(b2))), int(a * 255)))
    o = Image.new('RGBA', img.size)
    o.putdata(saida)
    return o


def limpar_roxo(img, larg):
    """Fio roxo que o fundo magenta deixa no gelo e na neve: perto da borda, tira o vermelho e o azul a mais que o verde."""
    perto = img.getchannel('A').point(lambda a: 255 if a < 250 else 0).filter(ImageFilter.MaxFilter(larg * 2 + 1)).load()
    o, p = img.copy(), img.load()
    po = o.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = p[x, y]
            s = min(r, b) - g
            if a and a < 200:      # meio transparente: já é o contorno, fica escuro
                po[x, y] = (min(r, 40), min(g, 56), min(b, 80), a)
            elif a and s > 0 and perto[x, y]:
                po[x, y] = (int(g * 0.85), g, min(b - s, int(g * 1.15) + 8), a)
    return o


def apagar(img, m):
    """Tira da imagem o que está na máscara. Com cortes suaves, mexe só na transparência (a cor não escurece)."""
    if not SUAVE:
        return Image.composite(Image.new('RGBA', img.size, (0, 0, 0, 0)), img, m)
    o = img.copy()
    o.putalpha(ImageChops.multiply(img.getchannel('A'), ImageChops.invert(m)))
    return o


def mascara(tamanho, poligonos, dilatar=0):
    k = 4 if SUAVE else 1
    m = Image.new('L', (tamanho[0] * k, tamanho[1] * k), 0)
    d = ImageDraw.Draw(m)
    for p in poligonos:
        if p:
            d.polygon([((p[i] + (0.5 if SUAVE else 0)) * k, (p[i + 1] + (0.5 if SUAVE else 0)) * k) for i in range(0, len(p), 2)], fill=255)
    if SUAVE:
        m = m.resize(tamanho, Image.BOX)
    if dilatar:
        m = m.filter(ImageFilter.MaxFilter(dilatar * 2 + 1))
    return m


def caixa_poligono(p):
    xs, ys = p[0::2], p[1::2]
    return [int(min(xs)), int(min(ys)), int(max(xs)) + 1, int(max(ys)) + 1]


def recortar_peca(fonte, poligonos, dilatar=DILATAR):
    """Pedaço de "fonte" dentro dos polígonos, cortado na caixa deles. Devolve (img, [x0, y0])."""
    m = mascara(fonte.size, poligonos, dilatar)
    cx = [caixa_poligono(p) for p in poligonos if p]
    x0, y0 = min(c[0] for c in cx) - dilatar, min(c[1] for c in cx) - dilatar
    x1, y1 = max(c[2] for c in cx) + dilatar, max(c[3] for c in cx) + dilatar
    peca = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
    peca.paste(fonte, (0, 0), None if SUAVE else m)
    # mantém a transparência original (a máscara só corta)
    a = Image.composite(fonte.getchannel('A'), Image.new('L', fonte.size, 0), m)
    peca.putalpha(a)
    return peca.crop((x0, y0, x1, y1)), [x0, y0]


def roda(fonte, r):
    """Roda circular de raio r em (x, y); espelhar: metade de baixo espelhada em cima."""
    x, y, raio = r['x'], r['y'], r['r']
    caixa = (x - raio, y - raio, x + raio + 1, y + raio + 1)
    peca = fonte.crop(caixa)
    if r.get('espelhar'):
        baixo = peca.crop((0, raio, peca.width, peca.height))
        cima = baixo.transpose(Image.FLIP_TOP_BOTTOM)
        peca.paste(cima, (0, raio + 1 - cima.height))
        peca.paste(baixo, (0, raio))
        n = r.get('pular', 0)      # linhas do meio com a sombra da saia: clareia até a primeira limpa
        if n:
            q = peca.load()
            claro = [sum(q[x, raio + j][c] for x in range(peca.width) for c in range(3)) for j in range(n + 1)]
            for j in range(-n + 1, n):
                g = claro[n] / float(claro[abs(j)])
                for x in range(peca.width):
                    q[x, raio + j] = tuple(min(255, int(v * g)) for v in q[x, raio + j][:3]) + (q[x, raio + j][3],)
    m = Image.new('L', peca.size, 0)
    ImageDraw.Draw(m).ellipse((0, 0, peca.width - 1, peca.height - 1), fill=255)
    a = Image.composite(peca.getchannel('A'), Image.new('L', peca.size, 0), m)
    peca.putalpha(a)
    return peca, [x - raio, y - raio]


# ------------------------------------------------------------------ rodagem de perfil (v0.24.0)
# Chefe visto exatamente de lado: a esteira dá a volta inteira. O script tira da arte UM elo limpo, um
# disco de roda, os discos das pontas (completados por simetria: metade está atrás da saia) e os pneus
# parados; o motor (arte-imagem.js) desenha os elos correndo pelo caminho "direita" e "esquerda".
def disco_setor(fonte, p, n=8):
    """Disco completo a partir de meio setor (360/2n graus) a partir de "setor" (0 = direita, 90 = baixo),
    espelhado e copiado em volta: sem emendas. achatar = largura/altura da roda na arte."""
    x, y, r, setor, ax = p['x'], p['y'], p['r'], p['setor'], p.get('achatar', 1)
    k, lado = 3, int(math.ceil(r)) * 2 + 2
    o = Image.new('RGBA', (lado * k, lado * k), (0, 0, 0, 0))
    grande = fonte.crop((int(x) - lado, int(y) - lado, int(x) + lado, int(y) + lado)).resize((lado * 2 * k, lado * 2 * k), Image.BICUBIC)
    g, po, passo = grande.load(), o.load(), 2 * math.pi / n
    s0, cx, cy = math.radians(setor), (x - int(x) + lado) * k, (y - int(y) + lado) * k
    for j in range(o.height):
        for i in range(o.width):
            dx, dy = i + 0.5 - o.width / 2.0, j + 0.5 - o.height / 2.0
            d = math.hypot(dx, dy)
            if d > r * k:
                continue
            a = s0 + abs((math.atan2(dy, dx) - s0 + passo / 2) % passo - passo / 2) * p.get('sentido', 1)
            po[i, j] = g[int(cx + math.cos(a) * d * ax), int(cy + math.sin(a) * d)][:3] + (255,)
    ImageDraw.Draw(o).ellipse([o.width / 2.0 - r * k, o.height / 2.0 - r * k, o.width / 2.0 + r * k, o.height / 2.0 + r * k], outline=(24, 14, 12, 255), width=2 * k)
    c, dd, q = o.width / 2.0, ImageDraw.Draw(o), p['cubo']      # o miolo fica atrás da saia: liso, com um risco para ver girar
    dd.ellipse([c - q['r'] * k, c - q['r'] * k, c + q['r'] * k, c + q['r'] * k], fill=tuple(q['cor']) + (255,), outline=(24, 14, 12, 255), width=2 * k)
    for a in (0.5, 2.6, 4.7):
        u, v = c + math.cos(a) * q['r'] * 0.55 * k, c + math.sin(a) * q['r'] * 0.55 * k
        dd.ellipse([u - 1.6 * k, v - 1.6 * k, u + 1.6 * k, v + 1.6 * k], fill=(38, 26, 23, 255))
    return o.resize((lado, lado), Image.LANCZOS)


def dentes(raio, cfg):
    """Coroa de dentes da roda dentada (fica atrás do disco e dos elos)."""
    k, R, n = 4, cfg['r'], cfg['n']
    lado = int(math.ceil(R)) * 2 + 4
    o = Image.new('RGBA', (lado * k, lado * k), (0, 0, 0, 0))
    d, c = ImageDraw.Draw(o), lado * k / 2.0
    for cresce, cor in ((2.2, tuple(cfg['contorno'])), (0, tuple(cfg['cor']))):
        d.ellipse([c - (raio + cresce) * k, c - (raio + cresce) * k, c + (raio + cresce) * k, c + (raio + cresce) * k], fill=cor + (255,))
        for i in range(n):
            a = 2 * math.pi * i / n
            pts = []
            for u, v in ((raio - 4, -9 - cresce), (R - 2 + cresce, -4 - cresce), (R - 2 + cresce, 4 + cresce), (raio - 4, 9 + cresce)):
                pts.append((c + (u * math.cos(a) - v * math.sin(a)) * k, c + (u * math.sin(a) + v * math.cos(a)) * k))
            d.polygon(pts, fill=cor + (255,))
    return o.resize((lado, lado), Image.LANCZOS)


def elo_limpo(fonte, e, sobra=0):
    """Um elo: placa e sola da arte, o dente recortado à parte e a faixa de dentro numa cor só."""
    x0, y0, x1, y1 = e['recorte']
    x0, x1 = x0 - sobra, x1 + sobra
    o = fonte.crop((x0, y0, x1, y1))
    f0, f1 = e['faixa']
    m = mascara(fonte.size, [e['dente']]).crop((x0, y0, x1, y1))
    dente = Image.composite(o, Image.new('RGBA', o.size, (0, 0, 0, 0)), m)
    d = ImageDraw.Draw(o)
    d.rectangle((0, 0, o.width, f1 - y0 - 1), fill=(0, 0, 0, 0))
    d.rectangle((0, f0 - y0, o.width, f1 - y0 - 1), fill=tuple(e['corFaixa']) + (255,))
    d.line((0, f0 - y0, o.width, f0 - y0), fill=(24, 12, 11, 255), width=2)
    o.alpha_composite(dente)
    return o


def pneus(fonte, p):
    """Pneus parados, com a lateral que aparece de cada um: metade de baixo espelhada para cima."""
    for para, de in p.get('copiar', []):      # roda com vizinhas na frente: usa a arte de outra, que está limpa
        a, fonte = int(p['r'] + p['lado']) + 3, fonte.copy()
        fonte.paste(fonte.crop((de - a, p['y'] - 2, de + a - 8, p['y'] + a)), (para - a, p['y'] - 2))
    m = Image.new('L', fonte.size, 0)
    d, y, r = ImageDraw.Draw(m), p['y'], p['r']
    for x in p['x']:
        for dx in (-p['lado'], 0):
            q = r + (1.5 if dx else 0)      # de lado, quem dá a borda é o contorno da arte
            d.ellipse((x + dx - q, y - q, x + dx + q, y + q), fill=255)
        # embaixo, ao lado do pneu, já é esteira
        d.rectangle((x - r - p['lado'] - 2, y + 37, x - 20, y + r + 2), fill=0)
        d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    o = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
    o.paste(fonte, (0, 0), Image.composite(m, Image.new('L', fonte.size, 0), fonte.getchannel('A').point(lambda a: 255 if a > 8 else 0)))
    o.putalpha(Image.composite(fonte.getchannel('A'), Image.new('L', fonte.size, 0), m))
    baixo = o.crop((0, y, o.width, int(y + r + 2)))
    o = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
    o.paste(baixo.transpose(Image.FLIP_TOP_BOTTOM), (0, y - baixo.height + 1))
    o.paste(baixo, (0, y))
    if p.get('corAtras'):      # em cima, o lado do pneu que na arte está atrás da esteira
        f = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
        for x in p['x']:
            ImageDraw.Draw(f).pieslice((x - p['lado'] - r, y - r, x - p['lado'] + r, y + r), 180, 360, fill=tuple(p['corAtras']) + (255,), outline=(8, 14, 24, 255), width=2)
        f.alpha_composite(o)
        o = f
    cx = (0, p['topo'], o.width, int(y + r + 2))
    o = o.crop(cx)
    b = o.getbbox()
    return o.crop(b), [b[0], b[1] + p['topo']]


def rodagem_perfil(recorte, g, pecas, dados):
    img, em = pneus(recorte, g['pneus'])
    pecas.append(('baixo', img))
    dados['baixo'] = {'em': em}
    q = g['disco']
    img, _ = roda(recorte, {'x': q['x'], 'y': q['y'], 'r': q['r'], 'espelhar': True, 'pular': q.get('pular', 0)})
    pecas.append(('disco', img))
    for x in g['pneus']['x']:
        dados['rodas'].append({'x': x, 'y': g['pneus']['y'], 'r': q['r'], 'peca': 'disco'})
    for p in g['pontas']:
        pecas.append((p['nome'], disco_setor(recorte, p)))
        dados['rodas'].append({'x': p['x'], 'y': p['y'], 'r': p['r'], 'peca': p['nome'], 'ponta': True})
        if p.get('dentes'):
            pecas.append(('dentes', dentes(p['r'], p['dentes'])))
            dados['rodas'][-1]['dentes'] = {'peca': 'dentes'}
    e, passo = g['elo'], g['passo']
    elo = elo_limpo(recorte, e)
    n = max(g['baixo'][2], g['cima'][2]) + 1      # um elo a mais: correr a textura vira UM desenho
    fita = Image.new('RGBA', (int(round(n * passo)), elo.height), (0, 0, 0, 0))
    for i in range(n + 1):
        fita.paste(elo, (int(round(i * passo)), 0))
    pecas += [('elo', elo_limpo(recorte, e, e['sobra'])), ('fita', fita)]
    dados['volta'] = {'passo': passo, 'fases': g['fases'], 'pino': [e['pino'][0] - e['recorte'][0], e['pino'][1] - e['recorte'][1]],
                      'elo': {'peca': 'elo', 'sobra': e['sobra']}, 'fita': {'peca': 'fita'}, 'baixo': g['baixo'], 'cima': g['cima'],
                      'direita': g['direita'], 'esquerda': g['esquerda'], 'sombras': g['sombras'], 'corSombra': g['corSombra']}


def completar_tubo(fonte, tubo, frente, eixo, culatra=None):
    """Pinta no tubo o que o suporte da frente escondia: a cor vem da arte, andando na direção do eixo."""
    o = fonte.copy()
    esconde = mascara(fonte.size, [frente], 4 if SUAVE else 2)
    alvo, me, pf, po = mascara(fonte.size, [tubo]).load(), esconde.load(), fonte.load(), o.load()
    x0, y0, x1, y1 = caixa_poligono(frente)
    for y in range(max(0, y0 - 3), min(fonte.height, y1 + 3)):
        for x in range(max(0, x0 - 3), min(fonte.width, x1 + 3)):
            if not alvo[x, y] or not me[x, y]:
                continue
            a, b = float(x), float(y)
            while me[int(a), int(b)]:
                a += eixo[0]
                b += eixo[1]
            c = pf[int(a + eixo[0] * 3), int(b + eixo[1] * 3)]
            po[x, y] = c[:3] + (255,)
    if culatra:      # o fim do tubo, que o suporte escondia: arredonda e contorna
        x, y = culatra[0::2], culatra[1::2]
        fora = Image.composite(mascara(fonte.size, [list(culatra) + [max(x), max(y) + 40, min(x), max(y) + 40]]), Image.new('L', fonte.size, 0), esconde)
        o = apagar(o, fora)
        if SUAVE:
            risco = Image.new('L', (o.width * 4, o.height * 4), 0)
            ImageDraw.Draw(risco).line([(a * 4, b * 4) for a, b in zip(x, y)], fill=255, width=13, joint='curve')
            o.alpha_composite(Image.merge('RGBA', [Image.new('L', o.size, v) for v in (8, 14, 24)] + [risco.resize(o.size, Image.BOX)]))
        else:
            ImageDraw.Draw(o).line(list(zip(x, y)), fill=(24, 14, 12, 255), width=3, joint='curve')
    return o


def puxar_de_lado(fonte, a):
    """Chapa do casco que passa por trás da esteira: dentro do polígono, o que está à direita da borda recebe a cor da
    borda na mesma altura (descendo um pouco junto com a beirada de baixo)."""
    b, (x0, y0, x1, y1) = a['borda'], caixa_poligono(a['poligono'])
    pts = list(zip(b[0::2], b[1::2]))
    o, pf = fonte.copy(), fonte.load()
    po = o.load()

    def borda(y):
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            if ya <= y <= yb:
                return xa + (xb - xa) * (y - ya) / float(max(1e-6, yb - ya))
        return pts[0][0] if y < pts[0][1] else pts[-1][0]
    for y in range(y0, y1 + 1):
        xb = int(borda(y)) - 2
        for x in range(xb, x1 + 1):
            cai = min(1.0, max(0.0, (y - 570) / 45.0)) * 0.25
            c = pf[xb, max(y0, int(round(y - (x - xb) * cai)))]
            po[x, y] = c[:3] + (255,) if c[3] > 128 else (0, 0, 0, 0)
    return o


def medir_passo(faixa):
    """Distância entre os elos da esteira: autocorrelação do brilho ao longo da faixa."""
    cinza = faixa.convert('L')
    w, h = cinza.size
    px = cinza.load()
    col = [sum(px[x, y] for y in range(h)) / float(h) for x in range(w)]
    media = sum(col) / len(col)
    col = [c - media for c in col]
    melhor, passo = -1e18, 30
    descendo = True
    anterior = None
    for L in range(10, min(90, w // 3)):
        c = sum(col[i] * col[i + L] for i in range(w - L)) / (w - L)
        if anterior is not None and descendo and c > anterior:
            descendo = False           # passou do primeiro vale: o próximo pico é o passo
        if not descendo and c > melhor:
            melhor, passo = c, L
        anterior = c
    return passo


# ------------------------------------------------------------------ atlas
def montar_atlas(pecas):
    """pecas: lista de (nome, img). Prateleiras simples. Devolve (atlas, {nome: [x, y, w, h]})."""
    ordem = sorted(pecas, key=lambda p: -p[1].height)
    x = y = alt = 0
    lugares = {}
    largura = min(LARGURA_ATLAS, max(p[1].width for p in pecas) + MARGEM_ATLAS * 2)
    largura = max(largura, 256)
    for nome, img in ordem:
        if x + img.width + MARGEM_ATLAS > largura:
            x, y, alt = 0, y + alt + MARGEM_ATLAS, 0
        lugares[nome] = [x + MARGEM_ATLAS, y + MARGEM_ATLAS, img.width, img.height]
        x += img.width + MARGEM_ATLAS
        alt = max(alt, img.height + MARGEM_ATLAS)
    atlas = Image.new('RGBA', (largura, y + alt + MARGEM_ATLAS * 2), (0, 0, 0, 0))
    for nome, img in pecas:
        l = lugares[nome]
        atlas.paste(img, (l[0], l[1]))
    return atlas, lugares


# ------------------------------------------------------------------ um chefe
def processar_chefe(id_):
    global SUAVE
    f = ler_ficha(os.path.join(RAIZ, 'data', 'chefes', 'partes', id_ + '.js'))
    pasta = f.get('pasta', 'chefes')
    dil = f.get('dilatar', DILATAR)
    SUAVE = bool(f.get('suave'))

    def abrir(nome):
        img = recortar_magenta(Image.open(achar_imagem(nome, pasta)))
        return limpar_roxo(img, f['limparRoxo']) if f.get('limparRoxo') else img
    recorte = abrir(f['imagem'])
    outras = {}

    def outra(nome):
        if nome not in outras:
            outras[nome] = abrir(nome)
        return outras[nome]
    W, H = recorte.size
    pecas = []
    dados = {}

    # casco: o recorte sem o que sai (canhões, morteiro, nichos)
    casco = recorte.copy()
    tirar = [c['remover'] for c in f.get('canhoes', [])]
    if f.get('morteiro'):
        tirar.append(f['morteiro']['remover'])
    m = mascara(casco.size, tirar, dil)
    vazio = Image.new('RGBA', casco.size, (0, 0, 0, 0))
    casco = apagar(casco, m)
    for c in f.get('completar', []):
        casco = Image.composite(outra(c['imagem']), casco, mascara(casco.size, [c['poligono']]))
    if f.get('rodagem'):
        casco = apagar(casco, mascara(casco.size, f['rodagem']['fora']))
    for n in f.get('nichos', []):
        cor = tuple(n.get('preencher', [40, 36, 32])) + (255,)
        mn = mascara(casco.size, [n['remover']])
        mn = Image.composite(mn, Image.new('L', casco.size, 0), casco.getchannel('A').point(lambda a: 255 if a > 0 else 0))
        casco = Image.composite(Image.new('RGBA', casco.size, cor), casco, mn)

    caixa = recorte.getbbox()
    corte = f.get('corte')
    if corte:
        cima = casco.crop((caixa[0], caixa[1], caixa[2], corte))
        baixo = casco.crop((caixa[0], corte - SOBRA_BAIXO, caixa[2], caixa[3]))
        pecas += [('cima', cima), ('baixo', baixo)]
        dados['cima'] = {'em': [caixa[0], caixa[1]]}
        dados['baixo'] = {'em': [caixa[0], corte - SOBRA_BAIXO]}
    else:
        pecas.append(('cima', casco.crop(caixa)))
        dados['cima'] = {'em': [caixa[0], caixa[1]]}
        if f.get('rodagem'):
            b = casco.getbbox()
            pecas[-1] = ('cima', casco.crop(b))
            dados['cima'] = {'em': [b[0], b[1]]}

    dados['canhoes'] = []
    for i, c in enumerate(f.get('canhoes', [])):
        img, em = recortar_peca(recorte, [c['remover'], c.get('estender')], dil)
        pecas.append(('canhao%d' % i, img))
        dados['canhoes'].append({'em': em, 'pivo': c['pivo'], 'boca': c['boca'], 'atira': bool(c.get('atira')), 'estender': c.get('estender') or []})
        if c.get('mantelete'):
            dados['canhoes'][-1]['mantelete'] = c['mantelete']
        if c.get('porCima'):       # desenhado depois do casco (o mantelete inteiro fica atrás dele)
            dados['canhoes'][-1]['porCima'] = True
        if c.get('luva'):          # anel preso ao mantelete, por cima do cano: gira, mas não recua
            img, em = recortar_peca(recorte, [c['luva']], 0)
            pecas.append(('luva%d' % i, img))
            dados['canhoes'][-1]['luva'] = {'em': em, 'peca': 'luva%d' % i}
        if c.get('fundo'):
            img, em = recortar_peca(outra(c['fundo']['imagem']), [c['fundo']['poligono']], 0)
            pecas.append(('fundo%d' % i, img))
            dados['canhoes'][-1]['fundo'] = {'em': em, 'peca': 'fundo%d' % i}
    if f.get('morteiro'):
        mo = f['morteiro']
        fr = mo.get('frente')
        fonte = completar_tubo(recorte, mo['remover'], fr['poligono'], mo['eixo'], mo.get('culatra')) if fr else recorte
        img, em = recortar_peca(fonte, [mo['remover']], dil)
        pecas.append(('morteiro', img))
        dados['morteiro'] = {'em': em, 'pivo': mo['pivo'], 'boca': mo['boca']}
        if mo.get('bocas'):
            dados['morteiro']['bocas'] = mo['bocas']
        if mo.get('fixo'):   # v0.36.1: tubo que não gira
            dados['morteiro']['fixo'] = True
        if mo.get('tubos'):   # v0.36.1: cada tubo com pivô, boca e recorte
            dados['morteiro']['tubos'] = mo['tubos']
        if mo.get('grausTubo') is not None:   # v0.36.1: graus do tubo na pintura
            dados['morteiro']['grausTubo'] = mo['grausTubo']
        if fr:
            img, em = recortar_peca(outra(fr['imagem']), [fr['poligono']], 0)
            pecas.append(('suporte', img))
            dados['morteiro']['frente'] = {'em': em, 'peca': 'suporte'}
    dados['nichos'] = []
    for i, n in enumerate(f.get('nichos', [])):
        img, em = recortar_peca(recorte, [n['remover']])
        pecas.append(('nicho%d' % i, img))
        dados['nichos'].append({'em': em, 'direcao': n.get('direcao', [1, 0]), 'sair': n.get('sair', 12)})
    dados['rodas'] = []
    for i, r in enumerate(f.get('rodas', [])):
        img, em = roda(recorte, r)
        pecas.append(('roda%d' % i, img))
        dados['rodas'].append({'em': em, 'x': r['x'], 'y': r['y'], 'r': r['r']})
    dados['esteiras'] = []
    for i, e in enumerate(f.get('esteiras', [])):
        x0, y0, x1, y1 = e['recorte']
        img = recorte.crop((x0, y0, x1, y1))
        passo = e.get('passo') or medir_passo(img)
        pecas.append(('esteira%d' % i, img))
        dados['esteiras'].append({'em': [x0, y0], 'passo': passo})
    if f.get('rodagem'):
        rodagem_perfil(recorte, f['rodagem'], pecas, dados)
        a = f['rodagem'].get('atras')
        if a:                      # chapa do casco por trás da esteira
            img, em = recortar_peca(puxar_de_lado(recorte, a), [a['poligono']], 0)
            pecas.append(('atras', img))
            dados['atras'] = {'em': em, 'peca': 'atras'}

    if f.get('olho'):              # v0.32.0: o vidro do olho com as pálpebras abertas (Polvo)
        o = f['olho']
        cx, cy, rx, ry = o['vidro']
        fonte = outra(o['imagem'])
        m = Image.new('L', (W * 4, H * 4), 0)
        ImageDraw.Draw(m).ellipse([(cx - rx) * 4, (cy - ry) * 4, (cx + rx) * 4, (cy + ry) * 4], fill=255)
        aberto = fonte.copy()
        aberto.putalpha(ImageChops.multiply(fonte.getchannel('A'), m.resize((W, H), Image.LANCZOS)))
        b = aberto.getbbox()
        pecas.append(('olho', aberto.crop(b)))
        dados['olho'] = {'em': [b[0], b[1]], 'peca': 'olho'}
        dados['olho'].update({k: o[k] for k in ('vidro', 'divisa', 'abre', 'cor', 'raio')})
    if f.get('tentaculo'):         # v0.32.0: tentáculo reto, na mesma escala da cabeça; o jogo corta em fatias
        t = f['tentaculo']
        img = outra(t['imagem'])
        x0, y0, x1, y1 = img.getbbox()
        q = t['metros'] / float(x1 - x0) / (f['metros'] / float(f['largura'][1] - f['largura'][0]))
        cor = img.crop((x0, y0, x1, y1))
        cor = cor.convert('RGBa').resize((round(cor.width * q), round(cor.height * q)), Image.LANCZOS).convert('RGBA')
        pecas.append(('tentaculo', cor))
        cortes = [max(0, min(cor.width, round((x - x0) * q))) for x in t['cortes']]
        alfa, meias = cor.getchannel('A').point(lambda v: 255 if v > 128 else 0), []
        for i in range(len(cortes) - 1):   # meia grossura de cada fatia, medida no desenho
            c = alfa.crop((cortes[i], 0, cortes[i + 1], cor.height))
            alt = sorted(sum(1 for v in c.crop((x, 0, x + 1, cor.height)).getdata() if v) for x in range(c.width))
            meias.append(alt[len(alt) // 2] // 2)
        dados['tentaculo'] = {'peca': 'tentaculo', 'eixo': round((t['eixo'] - y0) * q), 'cortes': cortes, 'meias': meias}

    atlas, lugares = montar_atlas(pecas)
    destino = os.path.join(RAIZ, 'assets', 'chefes', id_ + '.webp')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)

    def no_atlas(nome):
        return lugares[nome]
    dados['cima']['atlas'] = no_atlas('cima')
    if 'baixo' in dados:
        dados['baixo']['atlas'] = no_atlas('baixo')

    def por_nome(v):   # peças citadas pelo nome (rodagem de perfil, suporte do morteiro)
        for x in (v.values() if isinstance(v, dict) else v if isinstance(v, list) else []):
            por_nome(x)
        if isinstance(v, dict) and 'peca' in v:
            v['atlas'] = no_atlas(v.pop('peca'))
    por_nome(dados)
    for i, c in enumerate(dados['canhoes']):
        c['atlas'] = no_atlas('canhao%d' % i)
    if 'morteiro' in dados:
        dados['morteiro']['atlas'] = no_atlas('morteiro')
    for i, n in enumerate(dados['nichos']):
        n['atlas'] = no_atlas('nicho%d' % i)
    for i, r in enumerate(dados['rodas']):
        if 'atlas' not in r:
            r['atlas'] = no_atlas('roda%d' % i)
    for i, e in enumerate(dados['esteiras']):
        e['atlas'] = no_atlas('esteira%d' % i)

    final = {
        'arquivo': 'assets/chefes/%s.webp' % id_,
        'escala': round(f['metros'] / float(f['largura'][1] - f['largura'][0]), 6),
        'origemX': (f['largura'][0] + f['largura'][1]) / 2.0,
        'chao': f['chao'],
        'corte': corte or 0,
    }
    final.update(dados)
    for k in ('olhos', 'corOlhos', 'palpebra', 'corPalpebra', 'luzes', 'escapamento', 'motor'):
        if k in f:
            final[k] = f[k]

    provas(id_, recorte, casco, atlas, f, dados)
    print('  chefe   %-10s %dx%d -> atlas %dx%d  %6.1f KB  (%d peças; esteira: passo %s px)' % (
        id_, W, H, atlas.width, atlas.height, os.path.getsize(destino) / 1024.0, len(pecas),
        ', '.join(str(e['passo']) for e in dados['esteiras']) or '-'))
    return final


def provas(id_, recorte, casco, atlas, f, dados):
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'chefes')
    os.makedirs(pasta, exist_ok=True)
    for nome, cor in (('escuro', (28, 30, 40)), ('claro', (236, 240, 222))):
        fundo = Image.new('RGBA', recorte.size, cor + (255,))
        fundo.alpha_composite(recorte)
        fundo.convert('RGB').save(os.path.join(pasta, '%s-recorte-%s.png' % (id_, nome)))
    # partes marcadas por cima do casco (o que sai fica vazio)
    p = Image.new('RGBA', recorte.size, (28, 30, 40, 255))
    p.alpha_composite(casco)
    d = ImageDraw.Draw(p)
    for c in f.get('canhoes', []):
        d.polygon([tuple(c['remover'][i:i + 2]) for i in range(0, len(c['remover']), 2)], outline=(0, 255, 0))
        if c.get('estender'):
            d.polygon([tuple(c['estender'][i:i + 2]) for i in range(0, len(c['estender']), 2)], outline=(0, 160, 255))
        for k, cor in (('pivo', (255, 255, 0)), ('boca', (255, 80, 80))):
            x, y = c[k]
            d.ellipse((x - 5, y - 5, x + 5, y + 5), outline=cor, width=2)
    if f.get('morteiro'):
        mo = f['morteiro']
        d.polygon([tuple(mo['remover'][i:i + 2]) for i in range(0, len(mo['remover']), 2)], outline=(0, 255, 0))
        for k, cor in (('pivo', (255, 255, 0)), ('boca', (255, 80, 80))):
            x, y = mo[k]
            d.ellipse((x - 5, y - 5, x + 5, y + 5), outline=cor, width=2)
    for n in f.get('nichos', []):
        d.polygon([tuple(n['remover'][i:i + 2]) for i in range(0, len(n['remover']), 2)], outline=(255, 160, 0))
    for r in f.get('rodas', []):
        d.ellipse((r['x'] - r['r'], r['y'] - r['r'], r['x'] + r['r'], r['y'] + r['r']), outline=(0, 255, 255), width=2)
    for e in f.get('esteiras', []):
        d.rectangle(e['recorte'], outline=(255, 0, 255), width=2)
    for c in ('direita', 'esquerda'):
        t = f.get('rodagem', {}).get(c)
        if t:
            d.line([tuple(t[i:i + 2]) for i in range(0, len(t), 2)], fill=(255, 255, 0), width=2)
    for o in f.get('olhos', []):
        d.ellipse((o['x'] - o['r'], o['y'] - o['r'], o['x'] + o['r'], o['y'] + o['r']), outline=(255, 255, 255), width=2)
    for l in f.get('luzes', []):
        rx, ry = l.get('rx', l.get('r')), l.get('ry', l.get('r'))
        d.ellipse((l['x'] - rx, l['y'] - ry, l['x'] + rx, l['y'] + ry), outline=(255, 255, 0), width=2)
    for k in ('escapamento', 'motor'):
        if k in f:
            x, y = f[k][:2]
            d.rectangle((x - 6, y - 6, x + 6, y + 6), outline=(255, 255, 255), width=2)
    if f.get('corte'):
        d.line((0, f['corte'], recorte.width, f['corte']), fill=(255, 0, 0), width=1)
    d.line((0, f['chao'], recorte.width, f['chao']), fill=(0, 255, 0), width=1)
    p.convert('RGB').save(os.path.join(pasta, '%s-partes.png' % id_))
    a = Image.new('RGBA', atlas.size, (60, 60, 70, 255))
    a.alpha_composite(atlas)
    a.convert('RGB').save(os.path.join(pasta, '%s-atlas.png' % id_))


# ------------------------------------------------------------------ manifesto
def js(v, ind='  '):
    if isinstance(v, dict):
        if not v:
            return '{}'
        itens = ',\n'.join('%s  %s: %s' % (ind, k if k.isidentifier() else "'%s'" % k, js(x, ind + '  ')) for k, x in v.items())   # chave com '-' vai entre aspas
        return '{\n' + itens + '\n' + ind + '}'
    if isinstance(v, list):
        if all(not isinstance(x, (dict, list)) for x in v):
            return '[' + ', '.join(js(x, ind) for x in v) + ']'
        return '[\n' + ',\n'.join(ind + '  ' + js(x, ind + '  ') for x in v) + '\n' + ind + ']'
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, str):
        return "'%s'" % v
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return repr(v)


def processar_chefes():
    print('chefes:')
    pasta = os.path.join(RAIZ, 'data', 'chefes', 'partes')
    ids = sorted(os.path.splitext(n)[0] for n in os.listdir(pasta) if n.endswith('.js'))
    tudo = {}
    for id_ in ids:
        tudo[id_] = processar_chefe(id_)
    caminho = os.path.join(RAIZ, 'data', 'chefes', 'imagens.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_chefes.py — NÃO edite à mão. Para mudar uma\n')
        f.write('// parte, ajuste data/chefes/partes/<id>.js e rode:\n')
        f.write('//   python ferramentas/processar_cenario.py chefes\n')
        f.write('// Cada chefe: atlas (assets/chefes/<id>.webp), escala (metros por pixel), e cada\n')
        f.write('// parte com o lugar no atlas [x, y, largura, altura] e onde ela estava na imagem\n')
        f.write('// original ("em", pixels). Os pontos (pivo, boca, olhos...) são da imagem original.\n')
        f.write('// ============================================================================\n')
        f.write('export default %s;\n' % js(tudo, ''))
    print('  -> data/chefes/imagens.js')


if __name__ == '__main__':
    processar_chefes()
