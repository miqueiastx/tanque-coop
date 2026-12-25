# -*- coding: utf-8 -*-
"""
TORRES E APOIO AÉREO PINTADOS (v0.23.0): recorta as peças de uma ou duas versões da mesma arte.

    python ferramentas/processar_cenario.py pintado-torre torre-canhao
    python ferramentas/processar_cenario.py pintado-aereo helicoptero

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md, "Pintar uma torre ou uma aeronave"):
  data/torres/partes/<id>-pintado.js   ou   data/apoio/partes/<id>-pintado.js     ficha (pixels da arte)

Saídas (vão para o git):
  assets/torres|apoio/<id>-pintado.webp            atlas com as peças
  data/torres|apoio/pecas-pintadas-<id>.js         onde cada peça ficou + medidas (GERADO)
  capturas/processamento/<torre|aereo>-<id>/       provas (fora do git): peças sobre fundo claro e escuro

Só usa Pillow e a biblioteca padrão.
"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, montar_atlas, ler_ficha, js
from processar_pintado import alinhamento, mascara_forma, contorno_de_corte
from processar_tanque_pintado import diferenca
from processar_drone_pintado import achar, reduzir, retocar

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 92
TIPOS = {'torre': 'torres', 'aereo': 'apoio'}
MEDIDAS = ('escala', 'escalaBaseY', 'origem', 'pivo', 'boca', 'meia', 'lampada', 'seteira', 'saida', 'rotor', 'cauda', 'helices', 'porta', 'chama', 'olhos', 'visor')


def montar(fonte, m):
    """Cano refeito em pedaços, da esquerda (o eixo de giro) para a direita: cada um é a faixa de colunas x0..x1
    da arte com a largura nova. É assim que o tubo é prolongado para dentro da cúpula e encurtado por fora."""
    y0, y1 = m['y']
    larg = sum(p[2] for p in m['pedacos'])
    o = Image.new('RGBA', fonte.size, (0, 0, 0, 0))
    x = m['x']
    for a, b, w in m['pedacos']:
        p = fonte.crop((a, y0, b, y1))
        if w != b - a:
            p = p.convert('RGBa').resize((w, y1 - y0), Image.LANCZOS).convert('RGBA')
        o.paste(p, (x, y0))
        x += w
    return o


def tingir(img, l):
    """{ poligono, escuro, cinza }: escurece e tira a cor de uma área; { poligono, trocar } gira os vermelhos para
    laranja (trocar = quanto do vermelho vira verde, 0 a 1)."""
    for r in l:
        m = mascara_forma(img.size, [r['poligono']])
        cx = m.getbbox()
        ps, pm = img.load(), m.load()
        for y in range(cx[1], cx[3]):
            for x in range(cx[0], cx[2]):
                f = pm[x, y] / 255.0
                if not f or not ps[x, y][3]:
                    continue
                r0, g0, b0, a = ps[x, y]
                if r.get('trocar'):
                    if r0 - g0 < 22 or abs(g0 - b0) > 34:      # só os vermelhos (não o amarelo, a ferrugem nem o metal)
                        continue
                    n = (r0, g0 + (r0 - g0) * r['trocar'], b0)
                else:
                    c = 0.3 * r0 + 0.59 * g0 + 0.11 * b0
                    k, e = r.get('cinza', 0), 1 - r.get('escuro', 0)
                    n = tuple((v * (1 - k) + c * k) * e for v in (r0, g0, b0))
                ps[x, y] = tuple(int(v * (1 - f) + w * f) for v, w in zip((r0, g0, b0), n)) + (a,)
    return img


def tampa(tam, t):
    """Painel liso (a porta de bombas fechada): degradê, linha em volta, emendas e rebites."""
    m = mascara_forma(tam, [t['poligono']])
    x0, y0, x1, y1 = m.getbbox()
    o = Image.new('RGBA', tam, (0, 0, 0, 0))
    d = ImageDraw.Draw(o)
    for y in range(y0, y1):
        k = (y - y0) / float(y1 - y0)
        d.line((x0, y, x1, y), fill=tuple(int(a * (1 - k) + b * k) for a, b in zip(t['cor'], t['corBaixo'])) + (255,))
    linhas = [{'linha': l, 'largura': 2, 'cor': t['linha']} for l in t['emendas']]
    linhas.append({'linha': t['poligono'] + t['poligono'][:2], 'largura': 5, 'cor': t['linha']})
    for x, y in t.get('rebites', []):
        linhas.append({'linha': [x, y, x + 0.1, y], 'largura': 4, 'cor': t['linha']})
    o = retocar(o, linhas)
    o.putalpha(m)
    return o


def recortar(nome, p, brutas, f):
    if p.get('tampa'):
        peca = tampa(next(iter(brutas.values())).size, p['tampa'])
    else:
        bruta = brutas[p['fonte']]
        fonte = recortar_magenta(bruta)
        if p.get('montar'):
            fonte = montar(fonte, p['montar'])
        chave = a = fonte.getchannel('A')
        if p.get('poligono'):
            a = ImageChops.multiply(a, mascara_forma(bruta.size, [p['poligono']] + p.get('mais', [])))
        if p.get('tirando'):
            a = ImageChops.multiply(a, diferenca(bruta, brutas[p['tirando']], f['limiar']))
        if p.get('apagar'):
            a = ImageChops.multiply(a, ImageChops.invert(mascara_forma(bruta.size, p['apagar'])))
        peca = fonte
        peca.putalpha(a)
        if p.get('tingir'):
            peca = tingir(peca, p['tingir'])
        if p.get('contornar'):
            c = f['contorno']
            tinta = Image.new('RGBA', bruta.size, tuple(c['cor']) + (255,))
            tinta.putalpha(contorno_de_corte(a, chave, c))
            peca = Image.alpha_composite(peca, tinta)
        if p.get('retoques'):
            peca = retocar(peca, [dict({'cor': f['contorno']['cor']}, **r) for r in p['retoques']])
    # sobra de magenta perto da borda: tira só o tom
    ps, n = peca.load(), 0
    miolo = peca.getchannel('A').point(lambda v: 255 if v > 250 else 0).filter(ImageFilter.MinFilter(7)).load()
    cx = peca.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not cx:
        sys.exit('Peça vazia: %s (confira o polígono na ficha)' % nome)
    for y in range(cx[1], cx[3]):
        for x in range(cx[0], cx[2]):
            r, g, b, al = ps[x, y]
            if al and not miolo[x, y] and min(r, b) - g > 8:
                k = min(r, b) - g - 4
                ps[x, y] = (r - k, g, b - k, al)
                n += 1
    x0, y0 = (cx[0] - 2) // 2 * 2, (cx[1] - 2) // 2 * 2
    x1, y1 = (cx[2] + 3) // 2 * 2, (cx[3] + 3) // 2 * 2
    print('  %-10s %4dx%-4d borda corrigida: %d px' % (nome, x1 - x0, y1 - y0, n))
    return peca.crop((x0, y0, x1, y1)), [x0, y0]


def provas(lista, pasta):
    os.makedirs(pasta, exist_ok=True)
    for fundo, cor in (('claro', (226, 236, 244, 255)), ('escuro', (34, 36, 44, 255))):
        folha = Image.new('RGBA', (max(p.width for _, p in lista) + 40, sum(p.height + 20 for _, p in lista) + 20), cor)
        y = 20
        for _, p in lista:
            folha.alpha_composite(p, (20, y))
            y += p.height + 20
        folha.convert('RGB').save(os.path.join(pasta, 'pecas-%s.png' % fundo))


def processar(tipo, ident):
    print('%s pintado: %s' % (tipo, ident))
    pasta = TIPOS[tipo]
    f = ler_ficha(os.path.join(RAIZ, 'data', pasta, 'partes', ident + '-pintado.js'))
    brutas = {k: Image.open(achar(v)).convert('RGB') for k, v in f['imagens'].items()}
    if len({im.size for im in brutas.values()}) != 1:
        sys.exit('As imagens precisam ter o mesmo tamanho.')
    for a, b, caixa in f.get('alinhar', []):
        erro, dx, dy = alinhamento(brutas[a], brutas[b], caixa)
        print('  alinhamento %s x %s: deslocamento (%d, %d), diferença média %.1f' % (a, b, dx, dy, erro))
        if dx or dy:
            sys.exit('As imagens %s e %s não estão alinhadas.' % (a, b))
    cheias, info = [], {}
    for nome, p in f['pecas'].items():
        img, org = recortar(nome, p, brutas, f)
        cheias.append((nome, img))
        info[nome] = {'origem': org, 'tamanho': [img.width, img.height]}
    lista = [(n, reduzir(i, f.get('reduzir', 1))) for n, i in cheias]
    atlas, lugares = montar_atlas(lista)
    arquivo = 'assets/%s/%s-pintado.webp' % (pasta, ident)
    destino = os.path.join(RAIZ, *arquivo.split('/'))
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    provas(cheias, os.path.join(RAIZ, 'capturas', 'processamento', '%s-%s' % (tipo, ident)))
    saida = {'arquivo': arquivo, 'largura': atlas.width, 'altura': atlas.height}
    saida.update({c: f[c] for c in MEDIDAS if c in f})
    saida['pecas'] = {n: dict(info[n], atlas=lugares[n]) for n, _ in lista}
    with open(os.path.join(RAIZ, 'data', pasta, 'pecas-pintadas-%s.js' % ident), 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py pintado-%s %s). Ficha de origem:\n' % (tipo, ident))
        fo.write('//   data/%s/partes/%s-pintado.js (lá estão explicados os campos)\n' % (pasta, ident))
        fo.write('// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  %d peças, atlas %dx%d (%.2f MB aberto), %.1f KB' % (len(lista), atlas.width, atlas.height, atlas.width * atlas.height * 4 / 1e6, os.path.getsize(destino) / 1024))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 2 or args[0] not in TIPOS:
        sys.exit('Use: python ferramentas/processar_torre_aereo.py torre|aereo <id>')
    processar(*args)
