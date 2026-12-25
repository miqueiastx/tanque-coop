"""Empacota as figuras de explosão, gomos e clarão numa imagem só para o jogo.
Lê imagens/pecas/efeitos-{explosao,gomos,clarao}.png (feitas por ferramentas/gerar_efeitos.py),
corta a sobra transparente de cada quadro e grava:
  assets/efeitos/efeitos.webp    a imagem do jogo
  data/efeitos-figuras.js        onde cada quadro ficou (gerado: não edite à mão)
Uso: python ferramentas/preparar_efeitos.py        (só precisa do Pillow)"""
import json, os
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PECAS = os.path.join(RAIZ, 'imagens', 'pecas')
LARGURA, VAO, MINIMO = 1640, 4, 10      # px da imagem final; vão entre quadros; alfa que conta como desenho
# nome, arquivo, linha, colunas, lado do quadro, centro (fração do quadro)
GRUPOS = [('explosao', 'efeitos-explosao.png', l, 10, 256, (.5, .54)) for l in (0, 1)] + \
         [(n, 'efeitos-gomos.png', l, 4, 128, None) for l, n in enumerate(('fogo', 'escura', 'clara'))] + \
         [('estrela', 'efeitos-clarao.png', 0, 2, 256, (.5, .5))]

def principal():
    quadros = []
    for nome, arq, linha, colunas, lado, centro in GRUPOS:
        im = Image.open(os.path.join(PECAS, arq)).convert('RGBA')
        serie = []
        for c in range(colunas):
            q = im.crop((c * lado, linha * lado, (c + 1) * lado, (linha + 1) * lado))
            cx = q.getchannel('A').point(lambda a: 255 if a > MINIMO else 0).getbbox()
            x0, y0, x1, y1 = max(0, cx[0] - 1), max(0, cx[1] - 1), min(lado, cx[2] + 1), min(lado, cx[3] + 1)
            ox, oy = (centro[0] * lado, centro[1] * lado) if centro else ((x0 + x1) / 2, (y0 + y1) / 2)
            serie.append({'im': q.crop((x0, y0, x1, y1)), 'w': x1 - x0, 'h': y1 - y0, 'l': round((x0 - ox) / lado, 4), 't': round((y0 - oy) / lado, 4), 'lado': lado})
        quadros.append((nome, serie))
    # prateleiras, da mais alta para a mais baixa; as explosões primeiro (só elas são copiadas para outra cor)
    x = y = h = 0; alt_exp = 0
    for nome in ('explosao', 'resto'):
        l = sorted((q for n, s in quadros for q in s if (n == 'explosao') == (nome == 'explosao')), key=lambda q: -q['h'])
        for q in l:
            if x + q['w'] > LARGURA: x = 0; y += h + VAO; h = 0
            q['x'], q['y'] = x, y; x += q['w'] + VAO; h = max(h, q['h'])
        if nome == 'explosao': y += h + VAO; x = h = 0; alt_exp = y
    altura = y + h
    fim = Image.new('RGBA', (LARGURA, altura))
    for _, s in quadros:
        for q in s: fim.paste(q['im'], (q['x'], q['y']))
    os.makedirs(os.path.join(RAIZ, 'assets', 'efeitos'), exist_ok=True)
    fim.save(os.path.join(RAIZ, 'assets', 'efeitos', 'efeitos.webp'), quality=90, method=6)
    fig = {}
    for n, s in quadros: fig.setdefault(n, []).append([[q[k] for k in 'xywhlt'] + [q['lado']] for q in s])
    with open(os.path.join(RAIZ, 'data', 'efeitos-figuras.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// GERADO por ferramentas/preparar_efeitos.py. Não edite à mão.\n'
                '// Cada quadro: [x, y, largura, altura (px na imagem), esquerda, topo (a partir do centro, em frações do quadro), lado do quadro (px)]\n'
                'export default {\n  arquivo: \'assets/efeitos/efeitos.webp\', largura: %d, altura: %d, alturaExplosoes: %d,\n' % (LARGURA, altura, alt_exp))
        for n, v in fig.items(): f.write('  %s: [\n%s\n  ],\n' % (n, ',\n'.join('    ' + json.dumps(s) for s in v)))
        f.write('};\n')
    print('efeitos.webp', fim.size, os.path.getsize(os.path.join(RAIZ, 'assets', 'efeitos', 'efeitos.webp')), 'bytes')
principal()
