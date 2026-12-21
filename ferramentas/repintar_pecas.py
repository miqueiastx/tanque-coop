# -*- coding: utf-8 -*-
"""
CAMINHO DE VOLTA DA REPINTURA (v0.14.3): recorta a folha REPINTADA usando a forma ORIGINAL
de cada peça como molde e monta o atlas que alimenta o modo visual.modo 'pecas' do veículo.

    python ferramentas/processar_cenario.py repintura tita
    (ou: python ferramentas/repintar_pecas.py tita)
    ... --teste   usa a própria folha exportada (sem repintar), para conferir o caminho

Entradas (NÃO vão para o git; veja imagens/LEIAME.md, "Repintar peças de veículo"):
  imagens/pecas/<id>-folha-repintada.png     a folha repintada (png, jpg, jpeg ou webp), fundo
                                             magenta; mesmo tamanho da exportada (se for outro tamanho
                                             com a mesma proporção, é ajustada)
  imagens/pecas/<id>-folha-para-repintar.json  o mapa gravado na exportação (caixas e máscaras)

Para cada peça: corta a caixa dela na folha repintada; o CONTORNO (alfa) vem da máscara original
(a borda é a do código); a COR vem da repintura. Onde a repintura ficou magenta dentro da peça
(pintou para dentro ou deixou falha), usa a cor original. Depois reduz (AUMENTO_ATLAS) e monta o atlas.

Saídas (vão para o git):
  assets/veiculos/<id>-repintada.webp        atlas das peças repintadas
  data/veiculos/pecas-repintadas.js          onde cada peça ficou e a caixa dela em metros (GERADO)
  capturas/processamento/repintura/          prova: peças recortadas sobre fundo escuro (fora do git)
Só usa Pillow e a biblioteca padrão.
"""
import base64
import io
import json
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import montar_atlas, js

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = os.path.join(RAIZ, 'imagens', 'pecas')
EXTENSOES = ['.png', '.jpg', '.jpeg', '.webp']
AUMENTO_ATLAS = 2.0     # no atlas as peças ficam ~2x o tamanho de jogo (nítidas no perfil alto); a folha tem ~4 a 6x
MAGENTA = 70            # min(R, B) - G acima disto = magenta (fundo que vazou para dentro da peça)
QUALIDADE = 90


def achar_repintada(veiculo):
    for ext in EXTENSOES:
        c = os.path.join(PASTA, veiculo + '-folha-repintada' + ext)
        if os.path.exists(c):
            return c
    return None


def mascara(url):
    return Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1]))).convert('RGBA')


def recortar(folha, caixa, molde):
    """Peça repintada: alfa do molde (forma original), cor da folha; magenta vira a cor original."""
    x, y, w, h = caixa
    pint = folha.crop((x, y, x + w, y + h)).convert('RGB')
    po, pm = pint.load(), molde.load()
    saida = Image.new('RGBA', (w, h))
    ps = saida.load()
    dentro = trocados = 0
    for j in range(h):
        for i in range(w):
            r0, g0, b0, a = pm[i, j]
            if a == 0:
                continue
            r, g, b = po[i, j]
            if min(r, b) - g > MAGENTA:
                r, g, b = r0, g0, b0
                if a > 128:
                    trocados += 1
            if a > 128:
                dentro += 1
            ps[i, j] = (r, g, b, a)
    return saida, (trocados / dentro if dentro else 0)


def processar_veiculo(veiculo, teste=False):
    mapa_arq = os.path.join(PASTA, veiculo + '-folha-para-repintar.json')
    if not os.path.exists(mapa_arq):
        sys.exit('Falta o mapa %s (rode antes: python ferramentas/processar_cenario.py exportar-pecas %s)' % (os.path.relpath(mapa_arq, RAIZ), veiculo))
    with open(mapa_arq, encoding='utf-8') as f:
        mapa = json.load(f)
    origem = os.path.join(PASTA, veiculo + '-folha-para-repintar.png') if teste else achar_repintada(veiculo)
    if not origem:
        return None
    folha = Image.open(origem).convert('RGB')
    W, H = mapa['largura'], mapa['altura']
    if folha.size != (W, H):
        a0, a1 = W / H, folha.width / folha.height
        aviso = '' if abs(a1 / a0 - 1) < 0.02 else '  ATENÇÃO: proporção diferente (%.3f x %.3f); as peças podem sair deslocadas' % (a1, a0)
        print('  folha %dx%d ajustada para %dx%d%s' % (folha.width, folha.height, W, H, aviso))
        folha = folha.resize((W, H), Image.LANCZOS)
    lista, info = [], {}
    escala = min(1.0, AUMENTO_ATLAS / float(mapa.get('aumento') or 4))
    for nome, p in mapa['pecas'].items():
        img, falhas = recortar(folha, p['caixa'], mascara(p['mascara']))
        if falhas > 0.02:
            print('  %-8s %.0f%% da peça ficou magenta na repintura (usei a cor original ali)' % (nome, falhas * 100))
        w, h = max(1, round(img.width * escala)), max(1, round(img.height * escala))
        lista.append((nome, img.resize((w, h), Image.LANCZOS)))
        info[nome] = p['metros']
    atlas, lugares = montar_atlas(lista)
    destino = os.path.join(RAIZ, 'assets', 'veiculos', veiculo + '-repintada.webp')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
    # prova
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'repintura')
    os.makedirs(pasta, exist_ok=True)
    fundo = Image.new('RGBA', atlas.size, (34, 36, 44, 255))
    fundo.alpha_composite(atlas)
    fundo.convert('RGB').save(os.path.join(pasta, veiculo + '-pecas.png'))
    print('  %-8s %d peças de %s, atlas %dx%d  %.1f KB' % (veiculo, len(lista), os.path.relpath(origem, RAIZ), atlas.width, atlas.height, os.path.getsize(destino) / 1024))
    return {'arquivo': 'assets/veiculos/%s-repintada.webp' % veiculo, 'design': mapa.get('design') or 'antigo', 'largura': atlas.width, 'altura': atlas.height,
            'pecas': {n: {'atlas': lugares[n], 'metros': info[n]} for n, _ in lista}}


def repintar_pecas(veiculo=None, teste=False):
    print('peças repintadas:')
    # todos os veículos com folha repintada (o pedido, mesmo no teste, sempre entra)
    ids = sorted({a[:-len('-folha-para-repintar.json')] for a in os.listdir(PASTA) if a.endswith('-folha-para-repintar.json')}) if os.path.isdir(PASTA) else []
    if veiculo and veiculo not in ids:
        ids.append(veiculo)
    saida = {}
    for v in ids:
        r = processar_veiculo(v, teste and v == veiculo)
        if r:
            saida[v] = r
        elif v == veiculo:
            sys.exit('Falta a folha repintada: imagens/pecas/%s-folha-repintada.png (ou use --teste)' % v)
    caminho = os.path.join(RAIZ, 'data', 'veiculos', 'pecas-repintadas.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/repintar_pecas.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py repintura tita).\n')
        fo.write('// Peças de veículo REPINTADAS (v0.14.3): onde cada peça ficou no atlas\n')
        fo.write('// (atlas = [x, y, largura, altura]) e a caixa dela em metros do desenho\n')
        fo.write('// (metros = { x0, y0, x1, y1 }, a mesma da peça por código).\n')
        fo.write('// Vazio = ainda não há folha repintada (o modo \'pecas\' usa as peças do Nano Banana).\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  -> data/veiculos/pecas-repintadas.js')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    repintar_pecas(args[0] if args else 'tita', teste='--teste' in sys.argv)
