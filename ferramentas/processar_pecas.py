# -*- coding: utf-8 -*-
"""
PEÇAS DE VEÍCULO EM IMAGEM (v0.14.1, teste com o Titã): recorta uma folha de peças em fundo
magenta e monta um atlas para o jogo. Reprodutível: rode de novo sempre que trocar a imagem.

    python ferramentas/processar_cenario.py pecas     (ou: python ferramentas/processar_pecas.py)

Entradas (as imagens NÃO vão para o git; veja imagens/LEIAME.md):
  data/veiculos/partes/<id>.js        ficha das peças: caixa, polígono e pontos (pixels da imagem)
  imagens/pecas/<imagem>.jpeg         folha de peças em fundo magenta #FF00FF

Saídas (vão para o git):
  assets/veiculos/<id>-pecas.webp     atlas com as peças recortadas (limpeza de franja do magenta)
  data/veiculos/pecas-imagens.js      onde cada peça ficou no atlas (GERADO)
  capturas/processamento/pecas/       provas: peças sobre fundo escuro com os pontos marcados (fora do git)

Só usa Pillow e a biblioteca padrão. O recorte do magenta é o mesmo dos chefões
(ferramentas/processar_chefes.py): branco, gelo e azul claro nunca somem.
"""
import os
import sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from processar_chefes import recortar_magenta, recortar_peca, montar_atlas, ler_ficha, js, EXTENSOES

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALIDADE = 90


def achar(nome):
    for ext in EXTENSOES:
        c = os.path.join(RAIZ, 'imagens', 'pecas', nome + ext)
        if os.path.exists(c):
            return c
    sys.exit('Imagem das peças não encontrada: imagens/pecas/%s.jpeg' % nome)


def prova(id_, fonte, f, pecas):
    pasta = os.path.join(RAIZ, 'capturas', 'processamento', 'pecas')
    os.makedirs(pasta, exist_ok=True)
    fundo = Image.new('RGBA', fonte.size, (40, 40, 48, 255))
    fundo.alpha_composite(fonte)
    d = ImageDraw.Draw(fundo)
    for nome, p in f['pecas'].items():
        d.rectangle(p['caixa'], outline=(90, 90, 110), width=1)
        if p.get('poligono'):
            pg = p['poligono']
            d.line([(pg[i], pg[i + 1]) for i in range(0, len(pg), 2)] + [(pg[0], pg[1])], fill=(255, 140, 0), width=2)
        for chave, cor in (('ancora', (0, 255, 120)), ('ponta', (255, 60, 60))):
            if p.get(chave):
                x, y = p[chave]
                d.ellipse((x - 5, y - 5, x + 5, y + 5), outline=cor, width=3)
        if p.get('ancora') and p.get('ponta'):
            d.line([tuple(p['ancora']), tuple(p['ponta'])], fill=(255, 255, 0), width=1)
        d.text((p['caixa'][0] + 3, p['caixa'][1] + 2), nome, fill=(255, 255, 255))
    fundo.convert('RGB').save(os.path.join(pasta, id_ + '-partes.png'))


def processar_pecas():
    print('peças em imagem:')
    pasta = os.path.join(RAIZ, 'data', 'veiculos', 'partes')
    saida = {}
    for arq in sorted(os.listdir(pasta)) if os.path.isdir(pasta) else []:
        if not arq.endswith('.js'):
            continue
        id_ = arq[:-3]
        f = ler_ficha(os.path.join(pasta, arq))
        fonte = recortar_magenta(Image.open(achar(f['imagem'])))
        lista, origens = [], {}
        for nome, p in f['pecas'].items():
            x0, y0, x1, y1 = p['caixa']
            pol = p.get('poligono') or [x0, y0, x1, y0, x1, y1, x0, y1]
            img, org = recortar_peca(fonte, [pol])
            lista.append((nome, img))
            origens[nome] = org
        atlas, lugares = montar_atlas(lista)
        destino = os.path.join(RAIZ, 'assets', 'veiculos', id_ + '-pecas.webp')
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        atlas.save(destino, 'WEBP', quality=QUALIDADE, method=6)
        prova(id_, fonte, f, lista)
        saida[id_] = {'arquivo': 'assets/veiculos/%s-pecas.webp' % id_, 'largura': atlas.width, 'altura': atlas.height,
                      'pecas': {n: {'atlas': lugares[n], 'origem': origens[n]} for n, _ in lista}}
        print('  %-8s %d peças, atlas %dx%d  %.1f KB' % (id_, len(lista), atlas.width, atlas.height, os.path.getsize(destino) / 1024))
    caminho = os.path.join(RAIZ, 'data', 'veiculos', 'pecas-imagens.js')
    with open(caminho, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write('// ============================================================================\n')
        fo.write('// GERADO por ferramentas/processar_pecas.py — NÃO edite à mão (rode o script:\n')
        fo.write('//   python ferramentas/processar_cenario.py pecas).\n')
        fo.write('// Onde cada peça recortada ficou no atlas: atlas = [x, y, largura, altura] no atlas;\n')
        fo.write('// origem = canto de cima à esquerda do recorte, em pixels da imagem original (os pontos\n')
        fo.write('// da ficha data/veiculos/partes/<id>.js estão nessas coordenadas).\n')
        fo.write('// ============================================================================\n')
        fo.write('export default %s;\n' % js(saida, ''))
    print('  -> data/veiculos/pecas-imagens.js')


if __name__ == '__main__':
    processar_pecas()
