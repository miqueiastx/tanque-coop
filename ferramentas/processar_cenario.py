# -*- coding: utf-8 -*-
"""
Processa as imagens de cenário (geradas pelo usuário) em arquivos prontos
para o jogo. Reprodutível: rode de novo sempre que trocar uma imagem.

    python ferramentas/processar_cenario.py

Entradas (NÃO vão para o git): imagens/
  image_e8301fd.jpg   céu + cordilheira (camada de fundo distante)
  image_68e067c2.jpg  campos e morros (camada do meio), topo em magenta
  image_c0a5ba7e.jpg  folha de objetos em fundo magenta

Saídas:
  assets/cenarios/campos/fundo-montanhas.webp   emendável na horizontal
  assets/cenarios/campos/meio-campos.webp       emendável, com transparência
  assets/cenarios/campos/objetos/<nome>.webp    um arquivo por objeto, recorte justo
  data/cenarios/campos.js                       tamanhos e "pé" de cada imagem (GERADO)
  capturas/processamento/*.png                  provas visuais (bordas e emendas)

Só usa Pillow (sem numpy), para não exigir mais instalações.
"""
import os
import sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRADA = os.path.join(RAIZ, 'imagens')
SAIDA = os.path.join(RAIZ, 'assets', 'cenarios', 'campos')
CAPTURAS = os.path.join(RAIZ, 'capturas', 'processamento')

# ----------------------------------------------------------------- recorte
# "Magentice" de um pixel = min(R, B) - G. Magenta puro = 255; verde/marrom/
# cinza/vermelho de telhado ficam perto de 0 ou negativos.
OPACO_ATE = 70        # magentice <= isto: totalmente opaco
TRANSPARENTE_DE = 150  # magentice >= isto: totalmente transparente
ZONA_BORDA = 3        # pixels perto do recorte que recebem limpeza de franja
QUALIDADE_WEBP = 90

# Ordem dos objetos na folha (linha de cima, depois de baixo; da esquerda para a direita).
NOMES_OBJETOS = [
    ['casa', 'casa-destruida', 'arvore', 'cipreste'],
    ['arbusto', 'cerca', 'pedra-grande', 'pedra-pequena', 'feno', 'placa'],
]


def recortar_magenta(img):
    """Devolve RGBA com o magenta transparente e a franja rosa limpa."""
    img = img.convert('RGB')
    w, h = img.size
    px = list(img.getdata())
    n = w * h
    alfa = bytearray(n)
    for i, (r, g, b) in enumerate(px):
        k = min(r, b) - g
        if k <= OPACO_ATE:
            alfa[i] = 255
        elif k >= TRANSPARENTE_DE:
            alfa[i] = 0
        else:
            alfa[i] = int(255 * (TRANSPARENTE_DE - k) / (TRANSPARENTE_DE - OPACO_ATE))

    # Distância (em passos) até um pixel não opaco, limitada a ZONA_BORDA.
    dist = bytearray([255]) * n
    fila = [i for i in range(n) if alfa[i] < 255]
    for i in fila:
        dist[i] = 0
    for passo in range(1, ZONA_BORDA + 1):
        nova = []
        for i in fila:
            x, y = i % w, i // w
            for j in ((i - 1) if x > 0 else -1, (i + 1) if x < w - 1 else -1,
                      (i - w) if y > 0 else -1, (i + w) if y < h - 1 else -1):
                if j >= 0 and dist[j] == 255:
                    dist[j] = passo
                    nova.append(j)
        fila = nova

    cor = [list(p) for p in px]
    # 1) Pixels opacos perto da borda: tira o excesso de magenta (despill).
    for i in range(n):
        if alfa[i] == 255 and dist[i] <= ZONA_BORDA:
            r, g, b = cor[i]
            ex = min(r, b) - g
            if ex > 0:
                cor[i] = [r - ex, g, b - ex]
    # 2) Pixels semitransparentes: cor copiada do vizinho opaco mais próximo
    #    (o contorno marrom), assim a borda não fica rosa.
    preenchido = bytearray(1 if alfa[i] == 255 else 0 for i in range(n))
    pendentes = [i for i in range(n) if 0 < alfa[i] < 255]
    for _ in range(4):
        resto = []
        for i in pendentes:
            x, y = i % w, i // w
            achou = None
            for j in ((i - 1) if x > 0 else -1, (i + 1) if x < w - 1 else -1,
                      (i - w) if y > 0 else -1, (i + w) if y < h - 1 else -1):
                if j >= 0 and preenchido[j]:
                    achou = j
                    break
            if achou is None:
                resto.append(i)
            else:
                cor[i] = cor[achou]
                preenchido[i] = 1
        pendentes = resto
    for i in pendentes:          # isolados (ruído do JPG): somem
        alfa[i] = 0

    saida = Image.new('RGBA', (w, h))
    saida.putdata([(c[0], c[1], c[2], alfa[i]) for i, c in enumerate(cor)])
    return saida


def caixa_alfa(img, limite=24):
    """Menor retângulo com alfa > limite."""
    a = img.getchannel('A').point(lambda v: 255 if v > limite else 0)
    return a.getbbox()


def segmentos(perfil, minimo_vazio, minimo_largura):
    """Trechos não vazios de um perfil 1D, juntando pedaços pequenos ao vizinho."""
    trechos, ini, vazio = [], None, 0
    for i, v in enumerate(perfil):
        if v:
            if ini is None:
                ini = i
            vazio = 0
        elif ini is not None:
            vazio += 1
            if vazio >= minimo_vazio:
                trechos.append([ini, i - vazio + 1])
                ini, vazio = None, 0
    if ini is not None:
        trechos.append([ini, len(perfil)])
    # pedaços estreitos (lascas, entulho) vão para o trecho mais próximo
    mudou = True
    while mudou and len(trechos) > 1:
        mudou = False
        for k, (a, b) in enumerate(trechos):
            if b - a < minimo_largura:
                if k == 0:
                    viz = 1
                elif k == len(trechos) - 1:
                    viz = k - 1
                else:
                    viz = k - 1 if a - trechos[k - 1][1] <= trechos[k + 1][0] - b else k + 1
                trechos[viz] = [min(trechos[viz][0], a), max(trechos[viz][1], b)]
                trechos.pop(k)
                mudou = True
                break
    return trechos


def perfil_colunas(alfa, caixa):
    x0, y0, x1, y1 = caixa
    reg = alfa.crop(caixa).point(lambda v: 255 if v > 128 else 0)
    # Encolhe a região para 1 linha: coluna com algum pixel opaco vira > 0.
    col = reg.resize((x1 - x0, 1), Image.BOX)
    return [v > 0 for v in col.getdata()]


def perfil_linhas(alfa, caixa):
    x0, y0, x1, y1 = caixa
    reg = alfa.crop(caixa).point(lambda v: 255 if v > 128 else 0)
    lin = reg.resize((1, y1 - y0), Image.BOX)
    return [v > 0 for v in lin.getdata()]


def pe_do_objeto(obj):
    """Ponto de apoio no chão: centro dos pixels opacos nas últimas linhas."""
    w, h = obj.size
    a = obj.getchannel('A')
    xs = []
    for y in range(h - 1, max(-1, h - 1 - max(3, h // 40)), -1):
        for x in range(w):
            if a.getpixel((x, y)) > 128:
                xs.append(x)
    cx = (sum(xs) / len(xs)) if xs else w / 2
    return round(cx / w, 3), 1.0


SOBREPOSICAO = 440    # pixels das pontas que se sobrepõem na emenda
SUAVIZAR = 14         # largura (px) da mistura dos dois lados ao longo do corte


def emendavel(img):
    """Camada repetível sem costura e SEM espelhar.

    A ponta direita (últimos SOBREPOSICAO px) é sobreposta à ponta esquerda.
    Um corte vertical de custo mínimo (programação dinâmica, como no "image
    quilting") passa por onde as duas pontas mais se parecem: à esquerda do
    corte fica a ponta direita, à direita do corte a ponta esquerda. A tira
    final tem largura W - SOBREPOSICAO e emenda consigo mesma.
    """
    img = img.convert('RGBA')
    w, h = img.size
    o = SOBREPOSICAO
    A = img.crop((w - o, 0, w, h))      # o que vem ANTES da emenda (fim da imagem)
    B = img.crop((0, 0, o, h))          # o que vem DEPOIS (começo da imagem)
    pa, pb = list(A.getdata()), list(B.getdata())
    custo = [0.0] * (o * h)
    for i in range(o * h):
        a, b = pa[i], pb[i]
        custo[i] = abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) + 3 * abs(a[3] - b[3])
    # Caminho de cima para baixo; cada linha anda no máximo 1 px para o lado.
    acum = custo[:o]
    volta = []
    for y in range(1, h):
        linha = [0.0] * o
        de = [0] * o
        base = y * o
        for x in range(o):
            m, mx = acum[x], x
            if x > 0 and acum[x - 1] < m:
                m, mx = acum[x - 1], x - 1
            if x < o - 1 and acum[x + 1] < m:
                m, mx = acum[x + 1], x + 1
            # evita colar o corte nas pontas da sobreposição
            borda = 0 if 20 <= x < o - 20 else 1e6
            linha[x] = custo[base + x] + m + borda
            de[x] = mx
        volta.append(de)
        acum = linha
    x = min(range(o), key=lambda k: acum[k])
    corte = [0] * h
    corte[h - 1] = x
    for y in range(h - 1, 0, -1):
        x = volta[y - 1][x]
        corte[y - 1] = x
    # Monta a sobreposição: A à esquerda do corte, B à direita, misturando perto do corte.
    junta = []
    for y in range(h):
        c = corte[y]
        for x in range(o):
            t = min(1.0, max(0.0, (x - c + SUAVIZAR / 2) / SUAVIZAR))
            a, b = pa[y * o + x], pb[y * o + x]
            junta.append(tuple(int(round(a[k] * (1 - t) + b[k] * t)) for k in range(4)))
    sob = Image.new('RGBA', (o, h))
    sob.putdata(junta)
    tira = img.crop((0, 0, w - o, h))
    tira.paste(sob, (0, 0))
    return tira


def salvar_webp(img, caminho):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    img.save(caminho, 'WEBP', quality=QUALIDADE_WEBP, method=6)
    return os.path.getsize(caminho)


def prova_borda(img, caixa, nome, ampliar=4):
    """Amplia um trecho sobre fundos escuro e claro para ver franja rosa."""
    trecho = img.crop(caixa)
    w, h = trecho.size
    prova = Image.new('RGBA', (w * ampliar * 2 + 10, h * ampliar), (255, 255, 255, 255))
    for k, fundo in enumerate([(20, 40, 90, 255), (245, 245, 245, 255)]):
        base = Image.new('RGBA', (w, h), fundo)
        base.alpha_composite(trecho)
        prova.paste(base.resize((w * ampliar, h * ampliar), Image.NEAREST), (k * (w * ampliar + 10), 0))
    os.makedirs(CAPTURAS, exist_ok=True)
    prova.save(os.path.join(CAPTURAS, nome))


def main():
    for f in ('image_e8301fd.jpg', 'image_68e067c2.jpg', 'image_c0a5ba7e.jpg'):
        if not os.path.exists(os.path.join(ENTRADA, f)):
            sys.exit('Falta a imagem ' + os.path.join(ENTRADA, f))
    relatorio = []
    manifesto = {'camadas': {}, 'objetos': {}}

    # ---- camada distante: céu + montanhas (sem recorte)
    fundo = Image.open(os.path.join(ENTRADA, 'image_e8301fd.jpg')).convert('RGB')
    tira = emendavel(fundo).convert('RGB')
    t = salvar_webp(tira, os.path.join(SAIDA, 'fundo-montanhas.webp'))
    manifesto['camadas']['montanhas'] = {'arquivo': 'assets/cenarios/campos/fundo-montanhas.webp',
                                         'largura': tira.width, 'altura': tira.height}
    relatorio.append(('fundo-montanhas.webp', tira.size, t))
    # prova da emenda: fim da tira + começo da próxima (o corte fica nos primeiros px do começo)
    w = tira.width
    prova = Image.new('RGB', (1000, tira.height))
    prova.paste(tira.crop((w - 400, 0, w, tira.height)), (0, 0))
    prova.paste(tira.crop((0, 0, 600, tira.height)), (400, 0))
    os.makedirs(CAPTURAS, exist_ok=True)
    prova.save(os.path.join(CAPTURAS, 'emenda-montanhas.png'))

    # ---- camada do meio: campos (recorte do magenta)
    meio = recortar_magenta(Image.open(os.path.join(ENTRADA, 'image_68e067c2.jpg')))
    cx = caixa_alfa(meio)
    meio = meio.crop((0, cx[1], meio.width, meio.height))   # corta o topo vazio, mantém a largura
    tira = emendavel(meio)
    t = salvar_webp(tira, os.path.join(SAIDA, 'meio-campos.webp'))
    manifesto['camadas']['campos'] = {'arquivo': 'assets/cenarios/campos/meio-campos.webp',
                                      'largura': tira.width, 'altura': tira.height}
    relatorio.append(('meio-campos.webp', tira.size, t))
    w = tira.width
    prova = Image.new('RGBA', (1000, tira.height), (90, 160, 230, 255))
    prova.alpha_composite(tira.crop((w - 400, 0, w, tira.height)), (0, 0))
    prova.alpha_composite(tira.crop((0, 0, 600, tira.height)), (400, 0))
    prova.save(os.path.join(CAPTURAS, 'emenda-campos.png'))
    prova_borda(tira, (760, 0, 900, 80), 'borda-campos-moinho.png')

    # ---- folha de objetos
    folha = recortar_magenta(Image.open(os.path.join(ENTRADA, 'image_c0a5ba7e.jpg')))
    alfa = folha.getchannel('A')
    caixa_total = caixa_alfa(folha)
    linhas = segmentos(perfil_linhas(alfa, caixa_total), 20, 40)
    if len(linhas) != len(NOMES_OBJETOS):
        sys.exit('Esperava %d linhas de objetos, achei %d' % (len(NOMES_OBJETOS), len(linhas)))
    for li, (ly0, ly1) in enumerate(linhas):
        faixa = (caixa_total[0], caixa_total[1] + ly0, caixa_total[2], caixa_total[1] + ly1)
        cols = segmentos(perfil_colunas(alfa, faixa), 12, 60)
        nomes = NOMES_OBJETOS[li]
        if len(cols) != len(nomes):
            sys.exit('Linha %d: esperava %d objetos, achei %d' % (li + 1, len(nomes), len(cols)))
        for (c0, c1), nome in zip(cols, nomes):
            reg = (faixa[0] + c0, faixa[1], faixa[0] + c1, faixa[3])
            obj = folha.crop(reg)
            obj = obj.crop(caixa_alfa(obj))
            pex, pey = pe_do_objeto(obj)
            t = salvar_webp(obj, os.path.join(SAIDA, 'objetos', nome + '.webp'))
            manifesto['objetos'][nome] = {'arquivo': 'assets/cenarios/campos/objetos/%s.webp' % nome,
                                          'largura': obj.width, 'altura': obj.height, 'peX': pex, 'peY': pey}
            relatorio.append(('objetos/%s.webp' % nome, obj.size, t))
            obj.save(os.path.join(CAPTURAS, 'objeto-%s.png' % nome))
            # prova da borda: canto superior esquerdo do conteúdo
            bw, bh = min(70, obj.width), min(50, obj.height)
            prova_borda(obj, (obj.width // 2 - bw // 2, 0, obj.width // 2 + bw // 2, bh), 'borda-%s.png' % nome)

    # ---- manifesto (lido pelas fichas de mapa)
    def js(v, ind='  '):
        if isinstance(v, dict):
            itens = ',\n'.join('%s  %s: %s' % (ind, ("'%s'" % k) if '-' in k else k, js(x, ind + '  ')) for k, x in v.items())
            return '{\n' + itens + '\n' + ind + '}'
        if isinstance(v, str):
            return "'%s'" % v
        return repr(v)
    caminho = os.path.join(RAIZ, 'data', 'cenarios', 'campos.js')
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).\n')
        f.write('// Imagens do cenário "campos": tamanho em pixels e o "pé" de cada objeto\n')
        f.write('// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).\n')
        f.write('// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.\n')
        f.write('// ============================================================================\n')
        f.write('export default {\n  id: \'campos\',\n')
        f.write('  camadas: %s,\n' % js(manifesto['camadas'], '  '))
        f.write('  objetos: %s\n};\n' % js(manifesto['objetos'], '  '))

    print('Arquivos gerados:')
    total = 0
    for nome, tam, b in relatorio:
        total += b
        print('  %-28s %5dx%-4d %7.1f KB' % (nome, tam[0], tam[1], b / 1024))
    print('  total %.1f KB' % (total / 1024))


if __name__ == '__main__':
    main()
