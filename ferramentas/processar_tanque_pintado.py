# -*- coding: utf-8 -*-
"""
TANQUE PINTADO (v0.16.0): monta um tanque com peças recortadas de TRÊS vistas laterais da mesma arte
(mesmo método do Titã pintado). Serve para qualquer tanque: rode com o id dele.

    python ferramentas/processar_cenario.py pintado-tanque tatu
    (ou: python ferramentas/processar_tanque_pintado.py tatu)
    --ver-preenchimento   pinta as partes completadas de vermelho vivo (conferir; depois rode sem)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md, "Pintar um tanque: passo a passo"):
  data/veiculos/partes/<id>-pintado.js     ficha: peças, juntas, rodagem e esteira (pixels)
  imagens/pecas/<id>-turnaround.jpeg       folha de giro; só a vista do MEIO é usada (torre, cano, piloto)
  imagens/pecas/<id>-sem-torre.jpeg        a mesma vista sem torre/cano/piloto/antena
  imagens/pecas/<id>-casco-puro.jpeg       a mesma vista sem torre e sem rodas/esteira

Saídas (vão para o git):
  assets/veiculos/<id>-pintado.webp        atlas com as peças, as rodas e um trecho reto dos elos
  data/veiculos/pecas-pintadas-<id>.js     onde cada peça ficou + rodagem, juntas e esteira em metros (GERADO)
  capturas/processamento/pintado-<id>/     provas (fora do git): medidas sobre a arte e peças soltas

Como as peças são separadas: as três imagens são a MESMA vista (o script confere o alinhamento).
Torre, cano, piloto e antena = o que muda entre a folha de giro e a vista sem torre; rodas e esteira
= o que muda entre a vista sem torre e o casco puro. Cada roda é um círculo da vista sem torre (gira
no jogo). A esteira NÃO é recortada inteira: o script guarda um trecho reto dos elos e o jogo faz a
esteira correr em volta das rodas (src/engine/arte-tanque-pintado.js).
Bordas de corte ganham a linha escura da arte (campo "contorno"); partes escondidas que podem
aparecer são pintadas por baixo com cor lisa ("preencher"). Só usa Pillow e a biblioteca padrão.
"""
import math
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, js, EXTENSOES
from processar_pintado import alinhamento, mascara_forma, contorno_de_corte

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92
VER = '--ver-preenchimento' in sys.argv
ABAIXO = {'original': 'semTorre', 'semTorre': 'casco'}    # a imagem "de baixo" de cada fonte


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', 'pecas', nome + ext)
        if os.path.exists(c):
            return c
    sys.exit('Imagem não encontrada: imagens/pecas/%s.jpeg' % nome)


def so_vista(img, vista):
    """Recorta o magenta só dentro da vista (o resto fica transparente)."""
    x0, y0, x1, y1 = vista
    saida = Image.new('RGBA', img.size, (0, 0, 0, 0))
    saida.paste(recortar_magenta(img.crop(vista)), (x0, y0))
    return saida


def diferenca(a, b, limiar):
    """Máscara do que muda de b para a (buracos fechados, borda suave)."""
    d = ImageChops.difference(a.convert('RGB'), b.convert('RGB'))
    r, g, bb = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), bb).point(lambda v: 255 if v > limiar else 0)
    m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    inv = m.point(lambda v: 0 if v else 255)
    ImageDraw.floodfill(inv, (0, 0), 128)
    m = inv.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MaxFilter(3))
    return m.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: max(0, min(255, (v - 64) * 2)))


def area(p, tam):
    pol = [p['poligono']] if p.get('poligono') else []
    cir = [p['circulo']] if p.get('circulo') else []
    for extra in p.get('mais', []):
        (cir if len(extra) == 3 else pol).append(extra)
    return mascara_forma(tam, pol, cir)


def recortar(nome, p, fontes, difs, areas, contorno):
    fonte = fontes[p['fonte']]
    tam = fonte.size
    m = areas[nome]
    for menos in p.get('menos', []):
        m = ImageChops.subtract(m, areas[menos] if isinstance(menos, str) else mascara_forma(tam, (), [menos]))
    if p.get('diferenca'):
        m = ImageChops.multiply(m, difs[p['fonte']])
    # v0.20.0: pedaços presos de OUTRA imagem por cima desta peça (ex.: cubos da suspensão, que só
    # existem na vista sem torre, em cima do casco puro)
    for sb in p.get('sobrepor', []):
        ms = area(sb, tam)
        por = fontes[sb['fonte']].copy()
        por.putalpha(ImageChops.multiply(por.getchannel('A'), ms))
        fonte = Image.alpha_composite(fonte, por)
    a = ImageChops.multiply(fonte.getchannel('A'), m)
    peca = fonte.copy()
    peca.putalpha(a)
    if contorno and not p.get('semContorno'):
        linha = contorno_de_corte(a, fonte.getchannel('A'), contorno)
        tinta = Image.new('RGBA', tam, tuple(contorno['cor']) + (255,))
        tinta.putalpha(linha)
        peca = Image.alpha_composite(peca, tinta)
    if p.get('preencher'):
        fundo = Image.new('RGBA', tam, (0, 0, 0, 0))
        for f in p['preencher']:
            mf = mascara_forma(tam, [f['poligono']] if f.get('poligono') else [], [f['circulo']] if f.get('circulo') else [])
            cor = Image.new('RGBA', tam, (255, 0, 0, 255) if VER else tuple(f['cor']) + (255,))
            cor.putalpha(mf)
            fundo = Image.alpha_composite(fundo, cor)
            if contorno:
                n = max(3, int(round(contorno['largura'])) * 2 + 1)
                n += 0 if n % 2 else 1
                borda = ImageChops.subtract(mf, mf.filter(ImageFilter.MinFilter(n))).filter(ImageFilter.GaussianBlur(0.6))
                tinta = Image.new('RGBA', tam, tuple(contorno['cor']) + (255,))
                tinta.putalpha(borda)
                fundo = Image.alpha_composite(fundo, tinta)
        peca = Image.alpha_composite(fundo, peca)
    # v0.16.3: franja arroxeada (magenta misturado na borda do JPEG, ex.: entre os suportes da asa
    # da Lebre) vira a cor da linha de contorno; só pega tons de magenta (verde, azul, areia não mudam)
    cor = tuple((contorno or {}).get('cor', [46, 32, 26]))
    ps = peca.load()
    bx = peca.getchannel('A').getbbox() or (0, 0, 0, 0)
    for y in range(bx[1], bx[3]):
        for x in range(bx[0], bx[2]):
            r, g, b, al = ps[x, y]
            if al and min(r, b) - g > 12:
                ps[x, y] = cor + (al,)
    cx = peca.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not cx:
        sys.exit('Peça vazia: %s (confira o polígono na ficha)' % nome)
    x0, y0, x1, y1 = cx[0] - 1, cx[1] - 1, cx[2] + 1, cx[3] + 1
    return peca.crop((x0, y0, x1, y1)), [x0, y0]


def roda(nome, centro, raio, fonte, contorno):
    """Roda = círculo da vista sem torre, com a linha escura em volta (onde foi cortada)."""
    x, y = centro
    return recortar(nome, {'fonte': 'semTorre', 'circulo': [x, y, raio]}, {'semTorre': fonte}, {},
                    {nome: mascara_forma(fonte.size, (), [[x, y, raio]])}, contorno)


def roda_coberta(nome, centro, raio, fonte, coberta, contorno, simetria=45):
    """v0.16.2: roda em parte escondida (pela saia): recorta o que aparece e completa o resto
    girando a própria roda pelo ângulo da simetria dela (ficha: simetria = 360 / nº de parafusos,
    raios ou dentes). Assim ela pode girar no jogo sem mostrar o buraco."""
    x, y = centro
    circ = mascara_forma(fonte.size, (), [[x, y, raio]])
    m = ImageChops.subtract(circ, coberta)
    vis = ImageChops.multiply(fonte.getchannel('A'), m)
    base = fonte.copy()
    base.putalpha(vis)
    caixa = (int(x - raio - 2), int(y - raio - 2), int(x + raio + 3), int(y + raio + 3))
    b = base.crop(caixa)
    cx, cy = x - caixa[0], y - caixa[1]
    falta = ImageChops.subtract(circ.crop(caixa), b.getchannel('A').point(lambda v: 255 if v > 200 else 0))
    if falta.getbbox():
        g = simetria
        print('  %s: parte escondida completada girando de %d em %d graus' % (nome, g, g))
        cheia = b
        k = 1
        while k * g < 360 and falta.getbbox():
            r = b.rotate(k * g, center=(cx, cy), resample=Image.BICUBIC)
            cheia = Image.alpha_composite(r, cheia)
            falta = ImageChops.subtract(falta, cheia.getchannel('A').point(lambda v: 255 if v > 200 else 0))
            k += 1
        b = cheia
    b.putalpha(ImageChops.multiply(b.getchannel('A'), circ.crop(caixa)))
    if contorno:
        grande = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
        grande.paste(b, caixa[:2])
        linha = contorno_de_corte(grande.getchannel('A'), fonte.getchannel('A'), contorno)
        tinta = Image.new('RGBA', fonte.size, tuple(contorno['cor']) + (255,))
        tinta.putalpha(linha)
        b = Image.alpha_composite(grande, tinta).crop(caixa)
    return b, [caixa[0], caixa[1]]


def dentes(img, org, centro, D):
    """v0.20.0: roda dentada com os dentes à mostra. Na arte a esteira esconde parte deles: do raio
    "de" para fora, copia em volta da roda o setor limpo "angulo" (graus, sentido horário a partir
    da direita; de meio dente a meio dente, sobre o fundo magenta)."""
    a0, a1 = D['angulo']
    n = int(round(360.0 / (a1 - a0)))
    passo = 360.0 / n
    cx, cy = centro[0] - org[0], centro[1] - org[1]
    k = 4                                                     # máscaras em 4x: borda lisa
    def fatia(r0, r1, g0, g1):
        m = Image.new('L', (img.width * k, img.height * k), 0)
        d = ImageDraw.Draw(m)
        arco = [(k * (cx + r1 * math.cos(math.radians(g0 + (g1 - g0) * i / 40.0))), k * (cy + r1 * math.sin(math.radians(g0 + (g1 - g0) * i / 40.0)))) for i in range(41)]
        d.polygon([(k * cx, k * cy)] + arco, fill=255)
        d.ellipse([k * (cx - r0), k * (cy - r0), k * (cx + r0), k * (cy + r0)], fill=0)
        return m.resize(img.size, Image.LANCZOS)
    setor = img.copy()
    setor.putalpha(ImageChops.multiply(img.getchannel('A'), fatia(D['de'], D['ate'], a0 - 1, a0 + passo + 1)))
    miolo = Image.new('L', (img.width * k, img.height * k), 0)
    ImageDraw.Draw(miolo).ellipse([k * (cx - D['de'] - 0.5), k * (cy - D['de'] - 0.5), k * (cx + D['de'] + 0.5), k * (cy + D['de'] + 0.5)], fill=255)
    centro_img = img.copy()
    centro_img.putalpha(ImageChops.multiply(img.getchannel('A'), miolo.resize(img.size, Image.LANCZOS)))
    saida = Image.new('RGBA', img.size, (0, 0, 0, 0))
    for i in range(n):
        saida = Image.alpha_composite(saida, setor.rotate(-i * passo, center=(cx, cy), resample=Image.BICUBIC))
    print('  roda dentada: %d dentes copiados do setor %g a %g graus' % (n, a0, a1))
    return Image.alpha_composite(saida, centro_img)


def fonte_dos_elos(f, bruta):
    """Vista sem torre de onde sai o trecho dos elos (girada se a ficha pede: esteira.girar)."""
    G = f['esteira'].get('girar')
    if not G:
        return bruta
    return bruta.convert('RGB').rotate(G['graus'], center=tuple(G['centro']), resample=Image.BICUBIC, fillcolor=(255, 0, 255))


def elos(f, bruta):
    """Trecho reto dos elos (borda de fora em cima) sem o casco que aparece atrás deles.
    A cor do casco é a mediana da última linha do trecho (entre os dentes); o que fica longe
    dessa cor é esteira. A faixa dos elos (linha ± meiaAltura) fica sempre inteira."""
    E = f['esteira']
    x0, y0, x1, y1 = E['trecho']
    t = fonte_dos_elos(f, bruta).crop((x0, y0, x1, y1)).convert('RGB')
    if E.get('repetirElo'):     # v0.16.2: um elo limpo (o 1º do trecho) repetido: sem roda nem emenda
        um = t.crop((0, 0, E['passo'], t.height))
        for k in range(1, t.width // E['passo']):
            t.paste(um, (k * E['passo'], 0))
    w, h = t.size
    px = t.load()
    ult = sorted(px[x, h - 1] for x in range(w))
    fundo = [sorted(c[i] for c in ult)[w // 2] for i in range(3)]
    a = Image.new('L', (w, h), 0)
    pa = a.load()
    meia = E.get('meiaAltura', 5)
    cortar = E.get('cortarCores')     # v0.16.2: cores que não são esteira (fundo, rodas)
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if y < E['linha'] - meia - 1:      # por fora dos elos: só casco
                v = 0
            elif abs(y - E['linha']) <= meia:
                v = 255
            elif cortar:
                d = min(math.sqrt(sum((c[i] - k[i]) ** 2 for i in range(3))) for k in cortar['cores'])
                v = 0 if d < cortar['tolerancia'] else 255
            else:
                d = math.sqrt(sum((c[i] - fundo[i]) ** 2 for i in range(3)))
                v = max(0, min(255, int((d - E.get('limiarFundo', 22)) * 10)))
            pa[x, y] = v
    # fecha o miolo dos dentes (cercado pelo contorno): fundo = o que se alcança das bordas de cima e de baixo
    m = a.filter(ImageFilter.MedianFilter(3)).point(lambda v: 0 if v > 110 else 255)
    for x in range(w):
        for y in (0, h - 1):
            if m.getpixel((x, y)) == 255:
                ImageDraw.floodfill(m, (x, y), 128)
    a = m.point(lambda v: 0 if v == 128 else 255)
    # v0.16.2: desfoca com o trecho repetido dos dois lados (ele se repete na esteira): sem coluna
    # meio transparente nas pontas, que virava um risco claro em cada emenda
    tres = Image.new('L', (w * 3, h))
    for k in range(3):
        tres.paste(a, (k * w, 0))
    a = tres.filter(ImageFilter.GaussianBlur(0.6)).crop((w, 0, 2 * w, h))
    saida = t.convert('RGBA')
    saida.putalpha(a)
    # v0.16.2: borda misturada com o fundo magenta -> some (bem magenta) ou vira a linha escura
    cor = tuple(f.get('contorno', {}).get('cor', [46, 32, 26]))
    ps = saida.load()
    for y in range(h):
        for x in range(w):
            r, g, b, al = ps[x, y]
            k = min(r, b) - g
            if k > 70:
                ps[x, y] = (r, g, b, 0)
            elif k > 6:
                ps[x, y] = cor + (al,)
    return saida


def conferir_passo(f, bruta):
    """O trecho precisa repetir sem emenda: compara o começo com um passo inteiro adiante."""
    x0, y0, x1, y1 = f['esteira']['trecho']
    passo = f['esteira']['passo']
    if f['esteira'].get('repetirElo'):
        x1 = x0 + 3 * passo     # mede o passo um pouco além do elo usado
    if (x1 - x0) % passo:
        sys.exit('esteira.trecho precisa ter um número inteiro de elos (largura %d, passo %d)' % (x1 - x0, passo))
    L = bruta.convert('L').load()
    melhor = None
    for p in range(passo - 3, passo + 4):
        s = n = 0
        for y in range(y0, y1):
            for x in range(x0, x1 - p):
                s += abs(L[x, y] - L[x + p, y])
                n += 1
        if melhor is None or s / n < melhor[0]:
            melhor = (s / n, p)
    print('  passo dos elos: ficha %d px, medido %d px' % (passo, melhor[1]))


# ------------------------------------------------------------------ esteira em volta das rodas
def tangente(c1, r1, c2, r2):
    """Tangente de fora (esteira por fora das rodas, sentido horário na imagem). Pontos em c1 e c2."""
    dx, dy = c2[0] - c1[0], c2[1] - c1[1]
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    s = (r2 - r1) / L
    c = math.sqrt(max(0.0, 1 - s * s))
    # normal apontando da esteira para o centro (y para baixo: direita do sentido = (-uy, ux))
    nx, ny = s * ux + c * -uy, s * uy + c * ux
    return (c1[0] - r1 * nx, c1[1] - r1 * ny), (c2[0] - r2 * nx, c2[1] - r2 * ny)


def caminho_esteira(R):
    """Lista de pontos da linha do meio dos elos, em volta de todas as rodas (para a prova)."""
    rodas = [(R['guia']['centro'], R['guia']['esteira'])]
    rodas += [(r['centro'], r['esteira']) for r in R['roletes']]
    rodas += [(R['motriz']['centro'], R['motriz']['esteira'])]
    rodas += [(c, R['apoio']['esteira']) for c in reversed(R['apoio']['centros'])]
    pts = []
    n = len(rodas)
    tg = [tangente(rodas[i][0], rodas[i][1], rodas[(i + 1) % n][0], rodas[(i + 1) % n][1]) for i in range(n)]
    for i in range(n):
        c, r = rodas[i]
        a0 = math.atan2(tg[i - 1][1][1] - c[1], tg[i - 1][1][0] - c[0])
        a1 = math.atan2(tg[i][0][1] - c[1], tg[i][0][0] - c[0])
        while a1 < a0:
            a1 += 2 * math.pi
        k = max(1, int((a1 - a0) * r / 3))
        for j in range(k + 1):
            a = a0 + (a1 - a0) * j / k
            pts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a)))
    return pts


def provas(f, brutas, lista, pasta):
    os.makedirs(pasta, exist_ok=True)
    x0, y0, x1, y1 = f['vista']
    k = 3
    for chave in ('original', 'semTorre', 'casco'):
        img = brutas[chave].crop(f['vista']).resize(((x1 - x0) * k, (y1 - y0) * k), Image.LANCZOS)
        d = ImageDraw.Draw(img)
        pt = lambda x, y: ((x - x0) * k, (y - y0) * k)
        for nome, p in f['pecas'].items():
            if p['fonte'] != chave or not p.get('poligono'):
                continue
            pg = p['poligono']
            d.line([pt(pg[i], pg[i + 1]) for i in range(0, len(pg), 2)] + [pt(pg[0], pg[1])], fill=(255, 140, 0), width=2)
            d.text(pt(pg[0] + 2, pg[1] + 2), nome, fill=(255, 255, 255))
        if chave == 'original':
            for nome, jj in f['juntas'].items():
                for j in (jj if isinstance(jj[0], list) else [jj]):
                    d.ellipse(pt(j[0] - 2, j[1] - 2) + pt(j[0] + 2, j[1] + 2), fill=(0, 255, 120))
                    d.text(pt(j[0] + 3, j[1] + 3), nome, fill=(0, 255, 120))
        if chave == 'semTorre':
            R = f['rodagem']
            circ = [(R['guia']['centro'], R['guia']['raio'], R['guia']['esteira']), (R['motriz']['centro'], R['motriz']['raio'], R['motriz']['esteira'])]
            circ += [(r['centro'], r['raio'], r['esteira']) for r in R['roletes']]
            circ += [(c, R['apoio']['raio'], R['apoio']['esteira']) for c in R['apoio']['centros']]
            for (cx, cy), r, e in circ:
                d.ellipse(pt(cx - r, cy - r) + pt(cx + r, cy + r), outline=(0, 220, 255), width=2)
                d.ellipse(pt(cx - 1, cy - 1) + pt(cx + 1, cy + 1), fill=(0, 220, 255))
            pts = caminho_esteira(R)
            d.line([pt(*q) for q in pts] + [pt(*pts[0])], fill=(255, 60, 60), width=2)
            tx0, ty0, tx1, ty1 = f['esteira']['trecho']
            d.rectangle(pt(tx0, ty0) + pt(tx1, ty1), outline=(255, 255, 0), width=2)
        d.line([pt(x0, f['sola']), pt(x1, f['sola'])], fill=(255, 255, 0), width=1)
        img.convert('RGB').save(os.path.join(pasta, 'medidas-' + chave + '.png'))
    larg = sum(p.width for _, p in lista) + 20 * (len(lista) + 1)
    alt = max(p.height for _, p in lista) + 40
    folha = Image.new('RGBA', (larg, alt), (150, 150, 160, 255))
    d = ImageDraw.Draw(folha)
    x = 20
    for nome, p in lista:
        folha.alpha_composite(p, (x, 30))
        d.text((x, 6), nome, fill=(0, 0, 0))
        x += p.width + 20
    folha.convert('RGB').save(os.path.join(pasta, 'pecas.png'))


def processar_tanque_pintado(ident):
    print('Tanque pintado: %s' % ident)
    f = ler_ficha(os.path.join(RAIZ, 'data', 'veiculos', 'partes', ident + '-pintado.js'))
    esc = f['escala']
    ox, oy = f['origemX'], f['sola'] + f['chao'] / esc        # a sola cai no chão do jogo
    print('  escala %.5f m/px, origem (%.1f, %.1f)' % (esc, ox, oy))
    brutas = {k: Image.open(achar(v)).convert('RGB') for k, v in f['imagens'].items()}
    tams = {im.size for im in brutas.values()}
    if len(tams) != 1:
        sys.exit('As três imagens precisam ter o mesmo tamanho (as edições devem manter tamanho e posição).')
    for a, b in ABAIXO.items():
        for caixa in f['alinhar'][a]:
            erro, dx, dy = alinhamento(brutas[a], brutas[b], caixa)
            print('  alinhamento %s x %s %s: deslocamento (%d, %d), diferença média %.1f' % (a, b, caixa, dx, dy, erro))
            if dx or dy:
                sys.exit('As vistas %s e %s não estão alinhadas (deslocamento %d, %d): alinhe a edição.' % (a, b, dx, dy))
    conferir_passo(f, fonte_dos_elos(f, brutas['semTorre']))
    fontes = {k: so_vista(v, f['vista']) for k, v in brutas.items()}
    difs = {k: diferenca(brutas[k], brutas[b], f['limiar']) for k, b in ABAIXO.items()}
    tam = brutas['casco'].size
    areas = {n: area(p, tam) for n, p in f['pecas'].items()}
    lista, info = [], {}
    for nome, p in f['pecas'].items():
        img, org = recortar(nome, p, fontes, difs, areas, f.get('contorno'))
        lista.append((nome, img))
        info[nome] = {'origem': org}
    R = f['rodagem']
    loc = lambda q: [round((q[0] - ox) * esc, 4), round(-(q[1] - oy) * esc, 4)]
    rodas = {}
    coberta = areas.get('saia')     # v0.16.2: saia por cima das rodas -> completar o que ela esconde
    def nova_roda(nome, r, centro, raio, esteira, tipo, simetria=45, dente=None):
        if dente:
            img, org = roda(nome, centro, dente['ate'], fontes['semTorre'], None)
            lista.append((nome, dentes(img, org, centro, dente)))
            info[nome] = {'origem': org}
            rodas[nome] = {'tipo': tipo, 'centro': loc(centro), 'raio': round(r * esc, 4), 'esteira': round(esteira * esc, 4), 'px': centro}
            return
        if coberta is not None:
            img, org = roda_coberta(nome, centro, raio, fontes['semTorre'], coberta, f.get('contorno'), simetria)
        else:
            img, org = roda(nome, centro, raio, fontes['semTorre'], f.get('contorno'))
        lista.append((nome, img))
        info[nome] = {'origem': org}
        rodas[nome] = {'tipo': tipo, 'centro': loc(centro), 'raio': round(r * esc, 4), 'esteira': round(esteira * esc, 4), 'px': centro}
    nova_roda('guia', R['guia']['raio'], R['guia']['centro'], R['guia']['raio'], R['guia']['esteira'], 'guia', R['guia'].get('simetria', 45), R['guia'].get('dentes'))
    nova_roda('motriz', R['motriz']['raio'], R['motriz']['centro'], R['motriz']['raio'], R['motriz']['esteira'], 'motriz', R['motriz'].get('simetria', 45), R['motriz'].get('dentes'))
    for i, r in enumerate(R['roletes']):
        nova_roda('rolete%d' % i, r['raio'], r['centro'], r['raio'], r['esteira'], 'rolete')
    for i, c in enumerate(R['apoio']['centros']):
        nova_roda('apoio%d' % i, R['apoio']['raio'], c, R['apoio']['raio'], R['apoio']['esteira'], 'apoio', R['apoio'].get('simetria', 45))
    tira = elos(f, brutas['semTorre'])
    lista.append(('elos', tira))
    atlas, lugares = montar_atlas(lista)
    nome_atlas = 'assets/veiculos/%s-pintado.webp' % ident
    destino = os.path.join(RAIZ, nome_atlas)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    provas(f, brutas, lista, os.path.join(RAIZ, 'capturas', 'processamento', 'pintado-' + ident))
    # caixa do desenho (m): bolha do Escudo e barra de vida
    xs, ys = [], []
    for n, im in lista:
        if n == 'elos':
            continue
        o = info[n]['origem']
        xs += [o[0], o[0] + im.width]; ys += [o[1], o[1] + im.height]
    caixa = [round((min(xs) - ox) * esc, 3), round(-(max(ys) - oy) * esc, 3), round((max(xs) - ox) * esc, 3), round(-(min(ys) - oy) * esc, 3)]
    J = f['juntas']
    E = f['esteira']
    saida = {
        'arquivo': nome_atlas, 'largura': atlas.width, 'altura': atlas.height,
        'escala': esc, 'origem': [ox, round(oy, 2)], 'caixa': caixa,
        'pecas': {n: dict(info[n], atlas=lugares[n]) for n, _ in lista if n in f['pecas']},
        'rodas': {n: dict({k: v for k, v in r.items() if k != 'px'}, atlas=lugares[n], origem=info[n]['origem'], px=r['px']) for n, r in rodas.items()},
        'curso': R.get('curso', 0.12),
        'juntas': {'cano': loc(J['cano']), 'boca': loc(J['boca']),
                   **{k: loc(v[0:2]) + [round(v[2] * esc, 4), round(v[3] * esc, 4)] for k, v in J.items() if k.startswith('olho')},
                   # v0.16.3: lista de pontos (ex.: "bocas" do cano duplo) vira lista em metros
                   **{k: ([loc(q) for q in v] if isinstance(v[0], list) else loc(v)) for k, v in J.items()
                      if k not in ('cano', 'boca') and not k.startswith('olho')},
                   'px': {k: (v if isinstance(v[0], list) else v[0:2]) for k, v in J.items()}},
        'esteira': {'atlas': lugares['elos'], 'linha': E['linha'], 'passo': E['passo'], 'fases': E['fases']}
    }
    caminho = os.path.join(RAIZ, 'data', 'veiculos', 'pecas-pintadas-%s.js' % ident)
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py pintado-tanque %s). Ficha de origem:\n' % ident)
        fo.write('//   data/veiculos/partes/%s-pintado.js\n' % ident)
        fo.write('// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).\n')
        fo.write('// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.\n')
        fo.write('// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).\n')
        fo.write('// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  %d peças, atlas %dx%d  %.1f KB' % (len(lista), atlas.width, atlas.height, os.path.getsize(destino) / 1024))
    print('  -> data/veiculos/pecas-pintadas-%s.js  (provas: capturas/processamento/pintado-%s/)' % (ident, ident))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit('Use: python ferramentas/processar_tanque_pintado.py <id do tanque>  (ex.: tatu)')
    processar_tanque_pintado(args[0])
