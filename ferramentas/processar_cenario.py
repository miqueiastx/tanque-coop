# -*- coding: utf-8 -*-
"""
Processa as imagens de cenário (geradas pelo usuário) em arquivos prontos
para o jogo. Reprodutível: rode de novo sempre que trocar uma imagem.

    python ferramentas/processar_cenario.py            (todos os cenários)
    python ferramentas/processar_cenario.py canion     (só um: campos, canion, neve, ponte, mapa, garagem, historia, chefes, pecas, base ou logo)
    python ferramentas/processar_cenario.py historia   (quadros, retratos e falas: ver processar_historia.py)
    python ferramentas/processar_cenario.py chefes     (imagens dos chefões em partes: ver processar_chefes.py)
    python ferramentas/processar_cenario.py exportar-pecas tita   (folha das peças por código para repintar:
                                                       ver exportar_pecas.py; abre o navegador)
    python ferramentas/processar_cenario.py repintura tita        (volta da folha repintada: ver repintar_pecas.py;
                                                       --teste usa a folha exportada sem repintar)
    python ferramentas/processar_cenario.py pintado    (v0.15.0: Titã pintado recortado das vistas laterais:
                                                       ver processar_pintado.py)
    python ferramentas/processar_cenario.py pintado-tanque tatu   (v0.16.0: tanque pintado das três vistas
                                                       laterais: ver processar_tanque_pintado.py)

Cada cenário tem uma pasta em imagens/cenarios/<id>/ e gera assets/cenarios/<id>/
e data/cenarios/<id>.js. Campos tem um caminho próprio (duas imagens do meio,
com e sem moinho); os outros seguem a receita de CENARIOS, mais abaixo.

Entradas (NÃO vão para o git): imagens/cenarios/campos/ (veja imagens/LEIAME.md)
  fundo-ceu-montanhas.jpg      céu + cordilheira (camada de fundo distante)
  meio-campos-com-moinho.jpg   campos e morros com moinho (camada do meio), topo em magenta
  meio-campos-sem-moinho.jpg   campos e morros sem moinho (camada do meio), topo em magenta
  objetos-folha.jpg            folha de objetos em fundo magenta

Saídas:
  assets/cenarios/campos/fundo-montanhas.webp   emendável na horizontal
  assets/cenarios/campos/meio-campos.webp       emendável, com transparência (só com moinho)
  assets/cenarios/campos/meio-campos-sem-moinho.webp   idem, só sem moinho
  assets/cenarios/campos/meio-campos-alternado.webp    com moinho + sem moinho numa tira só,
                                                       emendada nas duas junções (um moinho por volta)
  assets/cenarios/campos/objetos/<nome>.webp    um arquivo por objeto, recorte justo
  data/cenarios/campos.js                       tamanhos e "pé" de cada imagem (GERADO)
  capturas/processamento/*.png                  provas visuais (bordas e emendas)

Cânion e neve (imagens/cenarios/canion/ e imagens/cenarios/neve/):
  fundo.jpg, meio.jpg (topo em magenta), objetos-folha.jpg (fundo magenta)
  -> assets/cenarios/<id>/fundo.webp, meio.webp, meio-alternado.webp, objetos/<nome>.webp
  -> data/cenarios/<id>.js;  provas em capturas/processamento/<id>/

Ponte (imagens/cenarios/ponte/, v0.30.0): fundo-continuo.png, meio.png, objetos-folha.png e pilar.png
  -> o mesmo do Cânion, mais objetos/pilar.webp e as versões destruídas do carro, da van e do ônibus
     (feitas pelo script a partir da imagem inteira: ver destruir_veiculo)

Garagem (imagens/garagem/hangar.jpg ou .jpeg): só convertida para WebP, sem recorte
  -> assets/garagem/hangar.webp  e  data/cenarios/garagem.js (camada "hangar")
    python ferramentas/processar_cenario.py garagem

Logotipo (imagens/logo/logo.jpeg, fundo magenta): recortado, em dois tamanhos
  -> assets/logo/logo.webp, logo-menu.webp  e  data/logo-imagens.js
    python ferramentas/processar_cenario.py logo

Só usa Pillow (sem numpy), para não exigir mais instalações.
"""
import math
import os
import random
import sys
from PIL import ImageChops, Image, ImageDraw, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRADA = os.path.join(RAIZ, 'imagens', 'cenarios', 'campos')
FUNDO = 'fundo-ceu-montanhas.jpg'
MEIO_COM = 'meio-campos-com-moinho.jpg'
MEIO_SEM = 'meio-campos-sem-moinho.jpg'
FOLHA = 'objetos-folha.jpg'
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
ULTIMO_CORTE = []
SUAVIZAR = 14         # largura (px) da mistura dos dois lados ao longo do corte


def emendar(antes, depois, o=None):
    """Junta o fim de `antes` ao começo de `depois`, SEM espelhar.

    Devolve a tira de `depois` (largura W - SOBREPOSICAO) cujo começo já traz
    a emenda com o fim de `antes`. Com antes == depois, a tira emenda consigo
    mesma (camada repetível).

    A ponta direita (últimos SOBREPOSICAO px) é sobreposta à ponta esquerda.
    Um corte vertical de custo mínimo (programação dinâmica, como no "image
    quilting") passa por onde as duas pontas mais se parecem: à esquerda do
    corte fica a ponta direita, à direita do corte a ponta esquerda. A tira
    final tem largura W - SOBREPOSICAO e emenda consigo mesma.
    """
    antes, img = antes.convert('RGBA'), depois.convert('RGBA')
    w, h = img.size
    wa = antes.width
    o = o or SOBREPOSICAO
    A = antes.crop((wa - o, 0, wa, h))  # o que vem ANTES da emenda (fim da imagem anterior)
    B = img.crop((0, 0, o, h))          # o que vem DEPOIS (começo desta imagem)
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
    # registro do corte (x por linha e custo da linha), para quem quiser cobrir a junção
    ULTIMO_CORTE[:] = [(corte[y], custo[y * o + corte[y]]) for y in range(h)]
    tira = img.crop((0, 0, w - o, h))
    tira.paste(sob, (0, 0))
    return tira


def emendavel(img, o=None):
    """Camada repetível sem costura: emenda a imagem consigo mesma."""
    return emendar(img, img, o)


def custo_corte(A, B):
    """Custo do melhor corte vertical entre duas faixas do mesmo tamanho."""
    w, h = A.size
    pa, pb = list(A.getdata()), list(B.getdata())
    acum = None
    for y in range(h):
        linha = []
        for x in range(w):
            a, b = pa[y * w + x], pb[y * w + x]
            c = abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) + 3 * abs(a[3] - b[3])
            if acum is not None:
                c += min(acum[max(0, x - 1):x + 2])
            linha.append(c)
        acum = linha
    return min(acum[2:-2])


# Folga de busca da melhor junção entre duas imagens DIFERENTES (px que podem
# ser descartados de cada ponta). (início, fim) por imagem; o moinho fica no
# meio da imagem "com moinho", por isso o fim dela quase não pode ser cortado.
FOLGA_COM = (300, 40)
FOLGA_SEM = (400, 400)
PASSO_BUSCA = 20


# Onde a junção entre imagens diferentes ainda aparece (linhas com diferença
# acima de LIMIAR_JUNCAO), o script planta uma árvore/arbusto da própria folha
# de objetos por cima, como se fizesse parte da paisagem.
LIMIAR_JUNCAO = 160
COBERTURA_MIN = 6      # trechos ruins com menos linhas que isto são ignorados


def cobrir_juncao(tira, corte, recortes, alto='arvore', baixo='arbusto'):
    h = tira.height
    ruins = [y for y, (x, c) in enumerate(corte) if c > LIMIAR_JUNCAO]
    trechos = []
    for y in ruins:
        if trechos and y - trechos[-1][1] <= 14:
            trechos[-1][1] = y
        else:
            trechos.append([y, y])
    for y0, y1 in trechos:
        if y1 - y0 + 1 < COBERTURA_MIN:
            continue
        xs = sorted(corte[y][0] for y in range(y0, y1 + 1))
        xm = xs[len(xs) // 2]
        if y1 < h * 0.45:
            # silhueta do horizonte: árvore cuja copa cobre o trecho
            obj = recortes[alto]
            alt = max(70, int((y1 - y0 + 24) / 0.62))
            base = y0 - 12 + alt
        else:
            obj = recortes[baixo]
            alt = max(40, int((y1 - y0 + 16) / 0.85))
            base = y1 + 8
        larg = max(1, int(obj.width * alt / obj.height))
        if larg < (max(xs) - min(xs)) + 30:
            larg = (max(xs) - min(xs)) + 30
            alt = int(obj.height * larg / obj.width)
        o = obj.resize((larg, alt), Image.LANCZOS)
        tira.alpha_composite(o, (max(0, xm - larg // 2), max(0, min(h - alt, base - alt))))
        print('  junção coberta por %s em x=%d, linhas %d-%d' % (alto if y1 < h * 0.45 else baixo, xm, y0, y1))


def melhor_juncao(antes, depois, folga_fim_antes, folga_ini_depois, o=None):
    """Quanto cortar do fim de `antes` e do começo de `depois` para a emenda
    entre elas passar onde as duas mais se parecem (busca em escala 1/4)."""
    r = 4
    o = o or SOBREPOSICAO
    pa = antes.convert('RGBA').resize((antes.width // r, antes.height // r))
    pd = depois.convert('RGBA').resize((depois.width // r, depois.height // r))
    melhor = None
    for fa in range(0, folga_fim_antes + 1, PASSO_BUSCA):
        x0 = (antes.width - fa - o) // r
        A = pa.crop((x0, 0, x0 + o // r, pa.height))
        for fd in range(0, folga_ini_depois + 1, PASSO_BUSCA):
            B = pd.crop((fd // r, 0, fd // r + o // r, pd.height))
            c = custo_corte(A, B)
            if melhor is None or c < melhor[0]:
                melhor = (c, fa, fd)
    return melhor[1], melhor[2]


def sem_borda_roxa(img, quente=1):
    """v0.21.0: tira o fio roxo do contorno sem mexer na transparência nem nas cores de dentro.
    O pixel transparente continua magenta por baixo, e o WebP (que guarda a cor em resolução menor) espalha esse
    magenta para o contorno. 1) pixels a até 3 px da borda perdem o que sobrou de magenta; 2) os pixels
    invisíveis passam a ter a cor da vizinhança, então não há mais magenta para vazar.
    quente < 1 (Cânion): na borda o azul fica abaixo do verde (azul <= verde x quente), como nas rochas laranja;
    sem isso sobra um rosado claro onde a rocha não tem linha escura."""
    img = img.convert('RGBA')
    alfa = img.getchannel('A')
    r, g, b, _ = img.split()
    # excesso = min(R, B) - G, só na faixa da borda
    perto = alfa.point(lambda v: 255 if v < 250 else 0).filter(ImageFilter.MaxFilter(7))
    excesso = ImageChops.multiply(ImageChops.subtract(ImageChops.darker(r, b), g.point(lambda v: int(v * quente))), perto)
    limpa = Image.merge('RGBA', (ImageChops.subtract(r, excesso), g, ImageChops.subtract(b, excesso), alfa))
    pre, base = limpa.convert('RGBa'), None
    for raio in (24, 8, 3, 1):
        borrada = pre.filter(ImageFilter.BoxBlur(raio)).convert('RGBA')
        cor = borrada.convert('RGB')
        tem = borrada.getchannel('A').point(lambda v: 255 if v >= 8 else 0)
        base = cor if base is None else Image.composite(cor, base, tem)
    cor = Image.composite(limpa.convert('RGB'), base, alfa.point(lambda v: 255 if v else 0))
    cor.putalpha(alfa)
    return cor


def salvar_webp(img, caminho):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    img.save(caminho, 'WEBP', quality=QUALIDADE_WEBP, method=6)
    return os.path.getsize(caminho)


def prova_borda(img, caixa, nome, ampliar=4, pasta=None):
    """Amplia um trecho sobre fundos escuro e claro para ver franja rosa."""
    trecho = img.crop(caixa)
    w, h = trecho.size
    prova = Image.new('RGBA', (w * ampliar * 2 + 10, h * ampliar), (255, 255, 255, 255))
    for k, fundo in enumerate([(20, 40, 90, 255), (245, 245, 245, 255)]):
        base = Image.new('RGBA', (w, h), fundo)
        base.alpha_composite(trecho)
        prova.paste(base.resize((w * ampliar, h * ampliar), Image.NEAREST), (k * (w * ampliar + 10), 0))
    pasta = pasta or CAPTURAS
    os.makedirs(pasta, exist_ok=True)
    prova.save(os.path.join(pasta, nome))


FUNDO_CONTINUO = 'fundo-continuo.png'


def fundo_continuo(entrada):
    """v0.21.1: fundo distante que já repete de ponta a ponta (a última coluna encosta na primeira). Se existir,
    vai direto para o jogo, sem emenda (que cortava nuvens e picos) e sem carimbos. None = não há essa imagem."""
    caminho = os.path.join(entrada, FUNDO_CONTINUO)
    return Image.open(caminho).convert('RGB') if os.path.exists(caminho) else None


def main_campos():
    tira = fundo_continuo(ENTRADA)
    for f in (() if tira else (FUNDO,)) + (MEIO_COM, MEIO_SEM, FOLHA):
        if not os.path.exists(os.path.join(ENTRADA, f)):
            sys.exit('Falta a imagem ' + os.path.join(ENTRADA, f))
    relatorio = []
    manifesto = {'camadas': {}, 'objetos': {}}

    # ---- camada distante: céu + montanhas (sem recorte)
    if tira is None:
        tira = emendavel(Image.open(os.path.join(ENTRADA, FUNDO)).convert('RGB')).convert('RGB')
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
    meio = recortar_magenta(Image.open(os.path.join(ENTRADA, MEIO_COM)))
    cx = caixa_alfa(meio)
    meio = meio.crop((0, cx[1], meio.width, meio.height))   # corta o topo vazio, mantém a largura
    # sem moinho: mesmo recorte de altura (alinhadas pela base, para alternar)
    sem = recortar_magenta(Image.open(os.path.join(ENTRADA, MEIO_SEM)))
    sem = sem.crop((0, sem.height - meio.height, sem.width, sem.height))
    tira = emendavel(meio)
    t = salvar_webp(sem_borda_roxa(tira), os.path.join(SAIDA, 'meio-campos.webp'))
    manifesto['camadas']['campos'] = {'arquivo': 'assets/cenarios/campos/meio-campos.webp',
                                      'largura': tira.width, 'altura': tira.height}
    relatorio.append(('meio-campos.webp', tira.size, t))
    w = tira.width
    prova = Image.new('RGBA', (1000, tira.height), (90, 160, 230, 255))
    prova.alpha_composite(tira.crop((w - 400, 0, w, tira.height)), (0, 0))
    prova.alpha_composite(tira.crop((0, 0, 600, tira.height)), (400, 0))
    prova.save(os.path.join(CAPTURAS, 'emenda-campos.png'))
    prova_borda(tira, (760, 0, 900, 80), 'borda-campos-moinho.png')

    tira_sem = emendavel(sem)
    t = salvar_webp(sem_borda_roxa(tira_sem), os.path.join(SAIDA, 'meio-campos-sem-moinho.webp'))
    manifesto['camadas']['campos-sem-moinho'] = {'arquivo': 'assets/cenarios/campos/meio-campos-sem-moinho.webp',
                                                 'largura': tira_sem.width, 'altura': tira_sem.height}
    relatorio.append(('meio-campos-sem-moinho.webp', tira_sem.size, t))

    # ---- folha de objetos
    folha = recortar_magenta(Image.open(os.path.join(ENTRADA, FOLHA)))
    alfa = folha.getchannel('A')
    caixa_total = caixa_alfa(folha)
    linhas = segmentos(perfil_linhas(alfa, caixa_total), 20, 40)
    if len(linhas) != len(NOMES_OBJETOS):
        sys.exit('Esperava %d linhas de objetos, achei %d' % (len(NOMES_OBJETOS), len(linhas)))
    recortes = {}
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
            recortes[nome] = obj
            t = salvar_webp(sem_borda_roxa(obj), os.path.join(SAIDA, 'objetos', nome + '.webp'))
            manifesto['objetos'][nome] = {'arquivo': 'assets/cenarios/campos/objetos/%s.webp' % nome,
                                          'largura': obj.width, 'altura': obj.height, 'peX': pex, 'peY': pey}
            relatorio.append(('objetos/%s.webp' % nome, obj.size, t))
            obj.save(os.path.join(CAPTURAS, 'objeto-%s.png' % nome))
            # prova da borda: canto superior esquerdo do conteúdo
            bw, bh = min(70, obj.width), min(50, obj.height)
            prova_borda(obj, (obj.width // 2 - bw // 2, 0, obj.width // 2 + bw // 2, bh), 'borda-%s.png' % nome)

    # ---- camada do meio alternada: [com moinho][sem moinho], cada junção emendada com a vizinha
    # cada imagem perde só o que a busca mandar cortar de cada ponta
    fim_com, ini_sem = melhor_juncao(meio, sem, FOLGA_COM[1], FOLGA_SEM[0])
    fim_sem, ini_com = melhor_juncao(sem, meio, FOLGA_SEM[1], FOLGA_COM[0])
    print('junções: com->sem corta %d/%d px, sem->com corta %d/%d px' % (fim_com, ini_sem, fim_sem, ini_com))
    com_c = meio.crop((ini_com, 0, meio.width - fim_com, meio.height))
    sem_c = sem.crop((ini_sem, 0, sem.width - fim_sem, sem.height))
    com_apos_sem = emendar(sem_c, com_c)
    cobrir_juncao(com_apos_sem, list(ULTIMO_CORTE), recortes)
    sem_apos_com = emendar(com_c, sem_c)
    cobrir_juncao(sem_apos_com, list(ULTIMO_CORTE), recortes)
    alt = Image.new('RGBA', (com_apos_sem.width + sem_apos_com.width, meio.height))
    alt.paste(com_apos_sem, (0, 0))
    alt.paste(sem_apos_com, (com_apos_sem.width, 0))
    t = salvar_webp(sem_borda_roxa(alt), os.path.join(SAIDA, 'meio-campos-alternado.webp'))
    manifesto['camadas']['campos-alternado'] = {'arquivo': 'assets/cenarios/campos/meio-campos-alternado.webp',
                                                'largura': alt.width, 'altura': alt.height}
    relatorio.append(('meio-campos-alternado.webp', alt.size, t))
    for nome, x in (('emenda-alternada-sem-com.png', 0), ('emenda-alternada-com-sem.png', com_apos_sem.width)):
        prova = Image.new('RGBA', (1000, alt.height), (90, 160, 230, 255))
        w = alt.width
        prova.alpha_composite(alt.crop(((x - 400) % w, 0, (x - 400) % w + 400, alt.height)), (0, 0))
        prova.alpha_composite(alt.crop((x, 0, x + 600, alt.height)), (400, 0))
        prova.save(os.path.join(CAPTURAS, nome))

    escrever_manifesto('campos', manifesto)

    imprimir_relatorio('campos', relatorio)


# ------------------------------------------------------------ manifesto e relatório
def js(v, ind='  '):
    if isinstance(v, dict):
        itens = ',\n'.join('%s  %s: %s' % (ind, ("'%s'" % k) if '-' in k else k, js(x, ind + '  ')) for k, x in v.items())
        return '{\n' + itens + '\n' + ind + '}'
    if isinstance(v, str):
        return "'%s'" % v
    return repr(v)


# v0.35.0: cenários com as imagens prontas e a ficha escrita à mão: nenhuma etapa daqui pode gravar neles.
FEITOS_A_MAO = ('rio',)


def recusar_feito_a_mao(ident):
    if ident in FEITOS_A_MAO:
        sys.exit('O cenário "%s" é feito à mão (assets/cenarios/%s/ e data/cenarios/%s.js): este script não mexe nele. Nada foi gravado.' % (ident, ident, ident))


def escrever_manifesto(ident, manifesto, extra=None):
    """data/cenarios/<id>.js: tamanhos e pés (lido pelas fichas de mapa)."""
    recusar_feito_a_mao(ident)
    caminho = os.path.join(RAIZ, 'data', 'cenarios', ident + '.js')
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).\n')
        f.write('// Imagens do cenário "%s": tamanho em pixels e o "pé" de cada objeto\n' % ident)
        f.write('// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).\n')
        f.write('// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.\n')
        for linha in extra or []:
            f.write('// ' + linha + '\n')
        f.write('// ============================================================================\n')
        f.write('export default {\n  id: \'%s\',\n' % ident)
        f.write('  camadas: %s,\n' % js(manifesto['camadas'], '  '))
        f.write('  objetos: %s\n};\n' % js(manifesto['objetos'], '  '))


def imprimir_relatorio(ident, relatorio):
    print('Arquivos gerados (%s):' % ident)
    total = 0
    for nome, tam, b in relatorio:
        total += b
        print('  %-34s %5dx%-4d %7.1f KB' % (nome, tam[0], tam[1], b / 1024))
    print('  total %.1f KB' % (total / 1024))


# ------------------------------------------------------------ cânion e neve
# Receita de cada cenário "padrão" (uma imagem de fundo, uma do meio, uma folha).
#   sobreposicao: px das pontas que se sobrepõem na emenda de cada camada
#                 (menor = a camada fica mais larga, mas a emenda tem menos espaço)
#   alternar:     o meio tem um elemento marcante (arco, lago) que não pode
#                 aparecer duas vezes na mesma tela. Gera também "meio-alternado":
#                 [imagem inteira][trecho SEM o elemento, espelhado], emendados nas
#                 duas junções. trechos = lista de (x0, x1) em px da imagem original,
#                 juntados nessa ordem (emendados entre si) antes de espelhar.
#   cobrir:       objetos da folha plantados onde a junção alternada ainda aparece
#                 (alto = horizonte, baixo = chão)
#   nomes:        objetos da folha, linha por linha, da esquerda para a direita
#   reservados:   versões destruídas, usadas por data/destruicao.js
#   (com fundo-continuo.png na pasta, 'fundo' não é emendado nem carimbado: ver fundo_continuo)
#   carimbos:     trechos da IMAGEM DE FUNDO cobertos por outro trecho dela mesma,
#                 antes de emendar (ex.: os arcos pequenos ao longe viram paredão,
#                 para o arco grande do meio ser o único da tela):
#                 ((x0, y0, x1, y1) de onde copiar, (x, y) onde colar, px esfumados).
#   limpar:       objetos com magenta misturado POR DENTRO (galhos com buracos):
#                 objeto -> força. Todo pixel com mais magenta que verde perde a
#                 cor magenta e fica transparente na proporção (excesso / força).
#   rodape:       px de baixo da camada do meio que se misturam aos poucos até uma cor única, a média da
#                 última linha (a tela abaixo da imagem usa a mesma cor: paisagem.camadas.preencherAbaixo).
#   avulsos:      imagens de um objeto só: nome -> arquivo (fundo magenta).
#   destruir:     veículos que ganham uma versão destruída feita pelo script: nome -> nome novo.
#   agua:         y (na imagem original) onde a água começa: iguala o tom dela de um lado ao outro.
#   folhagem:     (y, (x0, x1)): tira o avermelhado das copas acima de y, menos nas colunas x0 a x1.
#   soltos:       False apaga pedaços soltos no ar que sobraram no corte dos trechos.
#   esticar:      px de água a mais embaixo da camada do meio.
#   soAlternado:  não gera "meio" (a camada simples), só "meio-alternado".
#   prontas:      camadas que já estão em assets e o script só anota no manifesto: nome -> (largura, altura).
#   (um trecho de "alternar" pode ter um terceiro valor True: entra espelhado)
CENARIOS = {
    'canion': {
        'bordaQuente': 0.8,   # rochas laranja: ver sem_borda_roxa
        'fundo': 'fundo.jpg', 'meio': 'meio.jpg', 'folha': 'objetos-folha.jpg',
        'sobreposicao': {'fundo': 200, 'meio': 240},
        'carimbos': [
            ((365, 388, 455, 505), (472, 388), 14),   # arco da direita <- paredão ao lado
            ((365, 388, 455, 505), (535, 388), 26),
            ((0, 358, 92, 478), (78, 358), 12),       # arco da esquerda <- paredão da esquerda
        ],
        'alternar': {'trechos': [(0, 740)], 'espelhar': True, 'folga': (60, 120)},
        'cobrir': {'alto': 'saguaro', 'baixo': 'moita-seca'},
        'nomes': [
            ['casa-adobe', 'casa-adobe-destruida', 'caixa-dagua', 'saguaro'],
            ['cacto-redondo', 'moita-seca', 'roda-carroca', 'pedra-grande', 'pedra-pequena', 'barril', 'placa'],
        ],
        'reservados': ['casa-adobe-destruida'],
        'limpar': {'moita-seca': 45},
    },
    'neve': {
        'fundo': 'fundo.jpg', 'meio': 'meio.jpg', 'folha': 'objetos-folha.jpg',
        'sobreposicao': {'fundo': 200, 'meio': 200},
        # sem o lago: fim da imagem (pinheiros da direita) + começo (pinheiros da esquerda)
        'alternar': {'trechos': [(1020, 1344), (0, 410)], 'espelhar': True, 'folga': (40, 40)},
        'cobrir': {'alto': 'pinheiro-grande', 'baixo': 'pedra-pequena'},
        'nomes': [
            ['cabana', 'cabana-destruida', 'pinheiro-grande', 'pinheiro-pequeno'],
            ['boneco-neve', 'cristal-gelo', 'pedra-grande', 'pedra-pequena'],
            ['treno', 'cerca'],
        ],
        'reservados': ['cabana-destruida'],
    },
    'ponte': {
        'fundo': 'fundo.png', 'meio': 'meio.png', 'folha': 'objetos-folha.png',
        'sobreposicao': {'fundo': 200, 'meio': 200},
        # v0.49.3: a costa (repete) e o morro do convento (um só) já estão prontos em assets e não são refeitos aqui
        'prontas': {'costa': (1060, 595), 'convento': (660, 285)},
        'agua': 590,          # começo da água na imagem original (y)
        'folhagem': (560, (680, 880)),
        'cobrir': None,       # nada plantado na junção: não há objeto da folha que combine com a praia
        'rodape': 60,
        'esticar': 110,       # px de água a mais embaixo (espelho das últimas linhas)
        'soltos': False,
        'soAlternado': True,  # "meio" (a pintura inteira, com o convento) não é gerado: ver "prontas"
        'nomes': [
            ['carro', 'van', 'onibus', 'barreira', 'poste'],
            ['cones', 'placa', 'barril', 'pneus', 'caixa'],
        ],
        'avulsos': {'pilar': 'pilar.png'},
        'destruir': {'carro': 'carro-destruido', 'van': 'van-destruida', 'onibus': 'onibus-destruido'},
        'reservados': ['carro-destruido', 'van-destruida', 'onibus-destruido'],
    },
}


def clonar(img, origem, destino, suave):
    """Carimbo: copia o retângulo "origem" (x0, y0, x1, y1) para "destino" (x, y),
    com as laterais e a base esfumadas em "suave" px (o topo fica nítido, para o
    contorno de cima das rochas continuar marcado)."""
    x0, y0, x1, y1 = origem
    w, h = x1 - x0, y1 - y0
    mascara = Image.new('L', (w, h), 0)
    mascara.putdata([int(255 * max(0.0, min(1.0, (x + 1) / suave, (w - x) / suave, (h - y) / suave)))
                     for y in range(h) for x in range(w)])
    img.paste(img.crop(origem), destino, mascara)


def igualar_agua(meio, y0, transicao=40):
    """Tira as diferenças LARGAS de cor da água de um lado ao outro (reflexo do morro, sol), para que qualquer
    trecho encoste em qualquer outro sem degrau de tom. As ondinhas ficam. y0 = começo da água, dentro do recorte."""
    w, h = meio.size
    rgb = meio.convert('RGB').crop((0, y0, w, h))
    H = rgb.height
    pequena = rgb.resize((14, max(2, H // 12)), Image.BOX)
    larga = pequena.resize((w, H), Image.BICUBIC)                                       # a cor larga em cada ponto
    media = pequena.resize((1, pequena.height), Image.BOX).resize((w, H), Image.BICUBIC)   # a média de cada altura
    lisa = ImageChops.add(ImageChops.subtract(rgb, larga, 1, 128), media, 1, -128)
    m = Image.new('L', (1, H), 255)
    for y in range(min(H, transicao)):
        m.putpixel((0, y), int(255 * y / transicao))
    sai = meio.copy()
    novo = Image.composite(lisa, rgb, m.resize((w, H))).convert('RGBA')
    novo.putalpha(meio.getchannel('A').crop((0, y0, w, h)))
    sai.paste(novo, (0, y0))
    return sai


def borda_de_folhagem(img, ate, fora):
    """Copas finas (palmeiras) contra o magenta ficam avermelhadas mesmo sem o fio roxo. Na borda do recorte, acima
    da linha "ate", o vermelho e o azul não passam do verde. fora = (x0, x1): colunas que ficam como estão (convento)."""
    faixa = img.crop((0, 0, img.width, ate))
    r, g, b, a = faixa.split()
    perto = a.point(lambda v: 255 if v < 250 else 0).filter(ImageFilter.MaxFilter(13))
    perto.paste(0, (fora[0], 0, fora[1], ate))
    rosa = ImageChops.subtract(ImageChops.lighter(r, b), g).point(lambda v: 255 if v > 4 else 0)
    m = ImageChops.multiply(perto, rosa)
    verde = Image.merge('RGB', (ImageChops.darker(r, g.point(lambda v: int(v * 1.04))), g, ImageChops.darker(b, g.point(lambda v: int(v * 0.86)))))
    nova = Image.composite(verde, faixa.convert('RGB'), m)
    nova.putalpha(a)
    sai = img.copy()
    sai.paste(nova, (0, 0))
    return sai


def so_o_que_encosta_na_base(img):
    """Apaga pedacinhos soltos no ar (pontas de copa cortadas pelo trecho): fica só o que está ligado à água."""
    w, h = img.size
    a = bytearray(img.getchannel('A').tobytes())
    ligado = bytearray(w * h)
    fila = [(h - 1) * w + x for x in range(w) if a[(h - 1) * w + x]]
    for i in fila:
        ligado[i] = 1
    while fila:
        i = fila.pop()
        x = i % w
        for j in (i - 1 if x else -1, i + 1 if x < w - 1 else -1, i - w, i + w):
            if 0 <= j < w * h and a[j] and not ligado[j]:
                ligado[j] = 1
                fila.append(j)
    sai = img.copy()
    sai.putalpha(Image.frombytes('L', (w, h), bytes(v if k else 0 for v, k in zip(a, ligado))))
    return sai


def esticar_agua(tira, n):
    """Mais n linhas de água embaixo: o espelho das últimas. As 5 linhas da beira da imagem saem antes (vêm
    avermelhadas e, espelhadas, viravam um fio atravessando a água). O tamanho final não muda."""
    w, h = tira.size
    beira = 5
    base, m = h - beira, n + beira
    sai = Image.new('RGBA', (w, h + n))
    sai.paste(tira.crop((0, 0, w, base)), (0, 0))
    sai.paste(tira.crop((0, base - m, w, base)).transpose(Image.FLIP_TOP_BOTTOM), (0, base))
    return sai


def misturar_rodape(tira, n):
    """As últimas n linhas da tira vão virando uma cor só (a média da última linha). Devolve (tira, '#rrggbb')."""
    w, h = tira.size
    cor = tira.convert('RGB').crop((0, h - 4, w, h)).resize((1, 1), Image.BOX).getpixel((0, 0))
    m = Image.new('L', (1, h), 0)
    for y in range(h - n, h):
        t = (y - (h - n) + 1) / n
        m.putpixel((0, y), int(round(255 * min(1.0, t * 1.06) ** 1.3)))
    lisa = Image.new('RGBA', (w, h), cor + (255,))
    return Image.composite(lisa, tira.convert('RGBA'), m.resize((w, h))), '#%02x%02x%02x' % cor


def destruir_veiculo(obj, semente):
    """Versão destruída de um veículo da folha: vidros pretos e quebrados, teto amassado, lataria queimada
    (mancha maior embaixo dos vidros e no motor) e fuligem. Mesmo tamanho e mesmo pé da imagem inteira."""
    rnd = random.Random(semente)
    w, h = obj.size
    # 1) amassado: o teto afunda em duas mossas (cada coluna desce e encolhe até a altura da porta)
    orig, sai = obj.load(), Image.new('RGBA', (w, h))
    px = sai.load()
    mossas = [(w * rnd.uniform(0.3, 0.42), w * 0.16, h * 0.15), (w * rnd.uniform(0.62, 0.74), w * 0.12, h * 0.1)]
    ate = h * 0.62
    for x in range(w):
        d = sum(f * math.exp(-((x - c) / l) ** 2) for c, l, f in mossas)
        for y in range(h):
            fonte = y if y >= ate else ate - (ate - y) * ate / max(1.0, ate - d)
            if 0 <= fonte < h:
                px[x, y] = orig[x, int(fonte)]
    # 2) queimado: manchas redondas (ruído suave) que escurecem a lataria
    ruido = Image.new('L', (9, 6))
    ruido.putdata([rnd.randint(0, 255) for _ in range(54)])
    ruido = ruido.resize((w, h), Image.BICUBIC).load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if not a:
                continue
            # vidro: cinza-azulado claro, na metade de cima
            vidro = y < h * 0.6 and b >= r - 6 and max(r, g, b) - min(r, g, b) < 46 and 105 < (r + g + b) / 3 < 232
            lum = 0.3 * r + 0.55 * g + 0.15 * b
            if vidro:
                k = 0.13
                r, g, b = 26 + lum * k * 0.5, 22 + lum * k * 0.45, 22 + lum * k * 0.4
            else:
                q = max(0.0, min(1.0, (ruido[x, y] - 70) / 130.0))         # 0 = lata, 1 = carvão
                q = 0.38 + 0.52 * q
                r, g, b = (c * (1 - q * 0.62) + lum * q * 0.62 for c in (r, g, b))
                e = 1 - 0.68 * q
                r, g, b = r * e + 7 * q, g * e + 4 * q, b * e + 3 * q
            px[x, y] = (int(r), int(g), int(b), a)
    # 3) cacos de vidro e riscos claros da lata rasgada
    d = ImageDraw.Draw(sai)
    for _ in range(int(w / 9)):
        x, y = rnd.uniform(w * 0.08, w * 0.92), rnd.uniform(h * 0.3, h * 0.8)
        if px[int(x), int(y)][3] < 250:
            continue
        n, a = rnd.uniform(3, 9), rnd.uniform(-0.7, 0.7)
        d.line((x, y, x + math.cos(a) * n, y + math.sin(a) * n), fill=rnd.choice([(150, 112, 84, 255), (112, 84, 66, 255), (24, 17, 14, 255)]), width=1)
    # 4) contorno escuro em volta de novo (a mossa cortou o de cima)
    a = sai.getchannel('A')
    beira = ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(5)))
    sai.paste((30, 20, 16), (0, 0, w, h), ImageChops.multiply(beira, Image.new('L', (w, h), 215)))
    sai.putalpha(a)
    return sai


def limpar_magenta_interno(obj, forca):
    px = list(obj.getdata())
    novo = []
    for r, g, b, a in px:
        ex = min(r, b) - g
        if ex > 0 and a:
            a = int(a * max(0.0, 1 - ex / forca))
            r, b = r - ex, b - ex
        novo.append((r, g, b, a))
    obj.putdata(novo)
    return obj


def prova_emenda(tira, x, caminho, fundo=None):
    """Fim da tira antes de x + começo a partir de x (a emenda fica no meio da prova)."""
    w = tira.width
    prova = Image.new('RGBA', (1000, tira.height), fundo or (0, 0, 0, 255))
    a = (x - 400) % w
    trecho = tira.crop((a, 0, a + 400, tira.height)) if a + 400 <= w else None
    if trecho is None:   # passa da ponta: junta o fim e o começo
        trecho = Image.new('RGBA', (400, tira.height))
        trecho.paste(tira.crop((a, 0, w, tira.height)), (0, 0))
        trecho.paste(tira.crop((0, 0, 400 - (w - a), tira.height)), (w - a, 0))
    prova.alpha_composite(trecho.convert('RGBA'), (0, 0))
    prova.alpha_composite(tira.crop((x, 0, x + 600, tira.height)).convert('RGBA'), (400, 0))
    prova.save(caminho)


def processar_padrao(ident, cfg):
    recusar_feito_a_mao(ident)
    entrada = os.path.join(RAIZ, 'imagens', 'cenarios', ident)
    saida = os.path.join(RAIZ, 'assets', 'cenarios', ident)
    provas = os.path.join(CAPTURAS, ident)
    os.makedirs(provas, exist_ok=True)
    tira = fundo_continuo(entrada)
    for k in (() if tira else ('fundo',)) + ('meio', 'folha'):
        if not os.path.exists(os.path.join(entrada, cfg[k])):
            sys.exit('Falta a imagem ' + os.path.join(entrada, cfg[k]))
    url = 'assets/cenarios/%s/' % ident
    relatorio = []
    manifesto = {'camadas': {}, 'objetos': {}}
    sob = cfg['sobreposicao']

    # ---- camada distante (sem recorte)
    if tira is None:
        fundo = Image.open(os.path.join(entrada, cfg['fundo'])).convert('RGB')
        if cfg.get('carimbos'):
            antes = fundo.crop((0, 330, 700, 520))
            for origem, destino, suave in cfg['carimbos']:
                clonar(fundo, origem, destino, suave)
            prova = Image.new('RGB', (700, 390), (255, 255, 255))
            prova.paste(antes, (0, 0))
            prova.paste(fundo.crop((0, 330, 700, 520)), (0, 200))
            prova.save(os.path.join(provas, 'fundo-carimbos-antes-depois.png'))
        tira = emendavel(fundo, sob['fundo']).convert('RGB')
    t = salvar_webp(tira, os.path.join(saida, 'fundo.webp'))
    manifesto['camadas']['fundo'] = {'arquivo': url + 'fundo.webp', 'largura': tira.width, 'altura': tira.height}
    relatorio.append(('fundo.webp', tira.size, t))
    prova_emenda(tira.convert('RGBA'), 0, os.path.join(provas, 'emenda-fundo.png'))

    # ---- camada do meio (recorte do magenta, topo vazio cortado)
    meio = recortar_magenta(Image.open(os.path.join(entrada, cfg['meio'])))
    cx = caixa_alfa(meio)
    meio = meio.crop((0, cx[1], meio.width, meio.height))
    if cfg.get('folhagem'):
        ate, fora = cfg['folhagem']
        meio = borda_de_folhagem(meio, ate - cx[1], fora)
    if cfg.get('agua'):
        meio = igualar_agua(meio, cfg['agua'] - cx[1])
    tira = meio
    if not cfg.get('soAlternado'):
        tira = emendavel(meio, sob['meio'])
        t = salvar_webp(sem_borda_roxa(tira, cfg.get('bordaQuente', 1)), os.path.join(saida, 'meio.webp'))
        manifesto['camadas']['meio'] = {'arquivo': url + 'meio.webp', 'largura': tira.width, 'altura': tira.height}
        relatorio.append(('meio.webp', tira.size, t))
        prova_emenda(tira, 0, os.path.join(provas, 'emenda-meio.png'), (90, 160, 230, 255))
    prova_borda(tira, (tira.width // 2 - 70, 0, tira.width // 2 + 70, 80), 'borda-meio.png', pasta=provas)

    # ---- folha de objetos
    folha = recortar_magenta(Image.open(os.path.join(entrada, cfg['folha'])))
    alfa = folha.getchannel('A')
    caixa_total = caixa_alfa(folha)
    linhas = segmentos(perfil_linhas(alfa, caixa_total), 20, 40)
    nomes_linhas = cfg['nomes']
    if len(linhas) != len(nomes_linhas):
        sys.exit('%s: esperava %d linhas de objetos, achei %d' % (ident, len(nomes_linhas), len(linhas)))
    recortes = {}
    for li, (ly0, ly1) in enumerate(linhas):
        faixa = (caixa_total[0], caixa_total[1] + ly0, caixa_total[2], caixa_total[1] + ly1)
        cols = segmentos(perfil_colunas(alfa, faixa), 12, 60)
        nomes = nomes_linhas[li]
        if len(cols) != len(nomes):
            sys.exit('%s, linha %d: esperava %d objetos, achei %d' % (ident, li + 1, len(nomes), len(cols)))
        for (c0, c1), nome in zip(cols, nomes):
            reg = (faixa[0] + c0, faixa[1], faixa[0] + c1, faixa[3])
            obj = folha.crop(reg)
            obj = obj.crop(caixa_alfa(obj))
            if nome in cfg.get('limpar', {}):
                obj = limpar_magenta_interno(obj, cfg['limpar'][nome])
            pex, pey = pe_do_objeto(obj)
            recortes[nome] = obj
            t = salvar_webp(sem_borda_roxa(obj), os.path.join(saida, 'objetos', nome + '.webp'))
            manifesto['objetos'][nome] = {'arquivo': url + 'objetos/%s.webp' % nome,
                                          'largura': obj.width, 'altura': obj.height, 'peX': pex, 'peY': pey}
            relatorio.append(('objetos/%s.webp' % nome, obj.size, t))
            obj.save(os.path.join(provas, 'objeto-%s.png' % nome))
            bw, bh = min(70, obj.width), min(50, obj.height)
            prova_borda(obj, (obj.width // 2 - bw // 2, 0, obj.width // 2 + bw // 2, bh), 'borda-%s.png' % nome, pasta=provas)

    def guardar(nome, obj):
        pex, pey = pe_do_objeto(obj)
        limpo = sem_borda_roxa(obj)
        t = salvar_webp(limpo, os.path.join(saida, 'objetos', nome + '.webp'))
        manifesto['objetos'][nome] = {'arquivo': url + 'objetos/%s.webp' % nome,
                                      'largura': obj.width, 'altura': obj.height, 'peX': pex, 'peY': pey}
        relatorio.append(('objetos/%s.webp' % nome, obj.size, t))
        limpo.save(os.path.join(provas, 'objeto-%s.png' % nome))

    # ---- imagens de um objeto só e versões destruídas feitas pelo script
    for nome, arquivo in cfg.get('avulsos', {}).items():
        obj = recortar_magenta(Image.open(os.path.join(entrada, arquivo)))
        guardar(nome, obj.crop(caixa_alfa(obj)))
    for i, (nome, novo) in enumerate(cfg.get('destruir', {}).items()):
        guardar(novo, destruir_veiculo(sem_borda_roxa(recortes[nome]), 30 + i))

    for nome, (l, a) in cfg.get('prontas', {}).items():
        manifesto['camadas'][nome] = {'arquivo': url + nome + '.webp', 'largura': l, 'altura': a}

    # ---- meio alternado: [inteira][trecho sem o elemento marcante]
    alt_cfg = cfg.get('alternar')
    if alt_cfg:
        o = sob['meio']
        partes = [meio.crop((tr[0], 0, tr[1], meio.height)) for tr in alt_cfg['trechos']]
        partes = [q.transpose(Image.FLIP_LEFT_RIGHT) if len(tr) > 2 and tr[2] else q for q, tr in zip(partes, alt_cfg['trechos'])]
        sem = partes[0]
        for parte in partes[1:]:
            # emendar(a, b) devolve b com o começo já misturado ao fim de a
            sem_sem_fim = sem.crop((0, 0, sem.width - 120, sem.height))
            junto = Image.new('RGBA', (sem_sem_fim.width + parte.width, sem.height))
            junto.paste(sem_sem_fim, (0, 0))
            junto.paste(emendar(sem, parte, 120).crop((0, 0, parte.width - 120, sem.height)), (sem_sem_fim.width, 0))
            sem = junto.crop((0, 0, sem_sem_fim.width + parte.width - 120, sem.height))
        if alt_cfg.get('espelhar'):
            sem = sem.transpose(Image.FLIP_LEFT_RIGHT)
        folga_ini, folga_fim = alt_cfg.get('folga', (0, 0))
        fim_com, ini_sem = melhor_juncao(meio, sem, folga_fim, folga_ini, o)
        fim_sem, ini_com = melhor_juncao(sem, meio, folga_fim, folga_ini, o)
        print('%s: junções corta %d/%d e %d/%d px' % (ident, fim_com, ini_sem, fim_sem, ini_com))
        com_c = meio.crop((ini_com, 0, meio.width - fim_com, meio.height))
        sem_c = sem.crop((ini_sem, 0, sem.width - fim_sem, sem.height))
        cob = cfg['cobrir']
        com_apos_sem = emendar(sem_c, com_c, o)
        if cob:
            cobrir_juncao(com_apos_sem, list(ULTIMO_CORTE), recortes, cob['alto'], cob['baixo'])
        sem_apos_com = emendar(com_c, sem_c, o)
        if cob:
            cobrir_juncao(sem_apos_com, list(ULTIMO_CORTE), recortes, cob['alto'], cob['baixo'])
        alt = Image.new('RGBA', (com_apos_sem.width + sem_apos_com.width, meio.height))
        alt.paste(com_apos_sem, (0, 0))
        alt.paste(sem_apos_com, (com_apos_sem.width, 0))
        if cfg.get('soltos') is False:
            alt = so_o_que_encosta_na_base(alt)
        if cfg.get('esticar'):
            alt = esticar_agua(alt, cfg['esticar'])
        if cfg.get('rodape'):
            alt, cor = misturar_rodape(alt, cfg['rodape'])
            print('%s: cor da última linha do meio (preencherAbaixo): %s' % (ident, cor))
        t = salvar_webp(sem_borda_roxa(alt, cfg.get('bordaQuente', 1)), os.path.join(saida, 'meio-alternado.webp'))
        manifesto['camadas']['meio-alternado'] = {'arquivo': url + 'meio-alternado.webp',
                                                  'largura': alt.width, 'altura': alt.height}
        relatorio.append(('meio-alternado.webp', alt.size, t))
        prova_emenda(alt, 0, os.path.join(provas, 'emenda-alternada-1.png'), (90, 160, 230, 255))
        prova_emenda(alt, com_apos_sem.width, os.path.join(provas, 'emenda-alternada-2.png'), (90, 160, 230, 255))

    extra = []
    if cfg.get('reservados'):
        extra.append('Versões destruídas (usadas por data/destruicao.js): ' + ', '.join(cfg['reservados']) + '.')
    escrever_manifesto(ident, manifesto, extra)
    imprimir_relatorio(ident, relatorio)


MAPA_TAMANHO = (1920, 1080)   # cada pintura cobre a tela inteira


def processar_mapa():
    """Pinturas da tela "Escolha a fase" (v0.31.0): imagens/cenarios/mapa/panorama*.png, 16:9, sem recorte.
    Amplia para a tela com Lanczos e uma nitidez leve. A proposta-tela-fases.png é só referência: não entra."""
    pasta = os.path.join(RAIZ, 'imagens', 'cenarios', 'mapa')
    nomes = sorted(n for n in os.listdir(pasta) if n.startswith('panorama') and n.endswith('.png'))
    if not nomes:
        sys.exit('Falta imagens/cenarios/mapa/panorama.png')
    for n in nomes:
        img = Image.open(os.path.join(pasta, n)).convert('RGB')
        if abs(img.width / img.height - 16 / 9) > 0.01:
            sys.exit('%s precisa ser 16:9 (tem %dx%d)' % (n, img.width, img.height))
        img = img.resize(MAPA_TAMANHO, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2))
        destino = os.path.join(RAIZ, 'assets', 'cenarios', 'mapa', n[:-4] + '.webp')
        print('mapa: %s -> %dx%d  %.1f KB' % (n, img.width, img.height, salvar_webp(img, destino) / 1024))


def processar_garagem():
    """Fundo da garagem: a imagem inteira, sem recorte nem emenda (só vira WebP)."""
    pasta = os.path.join(RAIZ, 'imagens', 'garagem')
    origem = next((os.path.join(pasta, n) for n in ('hangar.jpg', 'hangar.jpeg', 'hangar.png')
                   if os.path.exists(os.path.join(pasta, n))), None)
    if not origem:
        sys.exit('Falta imagens/garagem/hangar.jpg')
    img = Image.open(origem).convert('RGB')
    destino = os.path.join(RAIZ, 'assets', 'garagem', 'hangar.webp')
    tam = salvar_webp(img, destino)
    escrever_manifesto('garagem', {
        'camadas': {'hangar': {'arquivo': 'assets/garagem/hangar.webp', 'largura': img.width, 'altura': img.height}},
        'objetos': {}
    }, ['Fundo da tela da garagem (sem recorte). Onde fica a plataforma: data/garagem.js.'])
    print('garagem: %s -> assets/garagem/hangar.webp  %dx%d  %.1f KB' % (os.path.basename(origem), img.width, img.height, tam / 1024))


# Vitrines da garagem: ilustrações dos veículos em fundo magenta.
VITRINES = ('tatu', 'jabuti', 'lebre', 'drone', 'coruja', 'abelha', 'tita')
VITRINE_ALTURA = 640     # px: altura máxima guardada (na tela aparece menor ou igual)
# v0.12.0: brilhos misturados ao magenta (jatos da Coruja, borrão das hélices da Abelha).
# O recorte comum deixa o brilho cor-de-rosa e franjas verdes (o magenta tirado "demais").
#   chama:  caixas (x0, y0, x1, y1) da imagem ORIGINAL com o jato: o brilho ali é refeito do
#           zero a partir do canal verde (o magenta não tem verde; o miolo do fogo tem muito):
#           transparência = força do brilho; cor = de laranja (borda) a branco-amarelado (miolo).
#   neutro: pixels meio transparentes viram cinza-claro (borrão de giro sem rosa nem verde).
#   manter: caixas (x0, y0, x1, y1, cor) da imagem ORIGINAL onde o brilho tem cor própria
#           (o bico verde da Abelha): o rosa ali vira essa cor.
VITRINE_BRILHO = {
    'coruja': {'chama': [(420, 395, 525, 505), (845, 395, 935, 505)], 'neutro': True},
    'abelha': {'neutro': True, 'manter': [(690, 520, 860, 640, (120, 235, 140))]},
}


def tratar_brilho(img, cfg, original):
    """Brilho que estava misturado ao magenta (ver VITRINE_BRILHO): sem rosa e sem franja verde."""
    w, h = img.size
    px = img.load()
    orig = original.load()
    manter = cfg.get('manter', [])
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            dentro = lambda c: c[0] <= x < c[2] and c[1] <= y < c[3]
            caixa = next((c for c in manter if dentro(c)), None)
            rosa = b > g + 10 and r > g + 25
            if caixa and a < 235 and max(r, g, b) > 90:
                cr, cg, cb = caixa[4]
                px[x, y] = (cr, cg, cb, int(a * 0.8))
                continue
            if any(dentro(c) for c in cfg.get('chama', [])):
                ro, go, bo = orig[x, y]
                if ro > 200 and ro - go > 15 and bo > go - 40:
                    k = min(1.0, go / 230)
                    # v0.12.0 (coordenador): miolo amarelo-alaranjado mais opaco, para ler como
                    # fogo também no hangar escuro (antes parecia fumaça bege)
                    alfa = int(min(1.0, k * 1.5) ** 1.15 * 255)
                    px[x, y] = (255, int(135 + 95 * k), int(25 + 95 * k), alfa)
                    continue
            if cfg.get('neutro') and a < 225:
                m = max(r, g, b) - min(r, b, g)
                verde = g > max(r, b) + 4
                l = int(0.3 * r + 0.55 * g + 0.15 * b) if not verde else int((r + b) / 2 * 0.6 + g * 0.4)
                # só o borrão claro; o antisserrilhado escuro do contorno fica como está
                if (verde or rosa or m < 60) and max(r, g, b) >= 120:
                    l = max(l, 150)
                    px[x, y] = (l, l, min(255, l + 6), a)
    # Fio arroxeado no contorno (sobra do magenta no JPG, em pixels já opacos perto da borda):
    # tira o roxo sem mexer na transparência (o contorno não afina).
    borda = img.getchannel('A').filter(ImageFilter.MinFilter(5)).load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0 or borda[x, y] == 255:
                continue
            if b > g + 4 and r >= g - 5:
                ex = b - g
                px[x, y] = (min(r, max(g, r - ex)), g, int(g + ex * 0.15), a)
    return img


VITRINE_PRONTA = ('tita',)   # já vêm recortadas em assets/garagem: o script não refaz


def processar_vitrines():
    """imagens/garagem/vitrine-<nome>.jpeg -> assets/garagem/vitrine-<nome>.webp (recortada, transparente)
    e data/garagem-vitrines.js (GERADO). Imagem que ainda não existe é só pulada: o jogo usa o
    desenho por código no lugar. Chegou uma nova? Rode: python ferramentas/processar_cenario.py garagem"""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from processar_chefes import recortar_magenta as recortar   # limpa a franja sem engrossar o contorno
    pasta = os.path.join(RAIZ, 'imagens', 'garagem')
    feitas = {}
    for nome in VITRINES:
        pronta = os.path.join(RAIZ, 'assets', 'garagem', 'vitrine-%s.webp' % nome)
        if nome in VITRINE_PRONTA and os.path.exists(pronta):   # v0.46.1: tirada do modelo 3D, não do JPG
            im = Image.open(pronta)
            feitas[nome] = {'arquivo': 'assets/garagem/vitrine-%s.webp' % nome, 'largura': im.width, 'altura': im.height}
            continue
        origem = next((os.path.join(pasta, 'vitrine-' + nome + e) for e in ('.jpeg', '.jpg', '.png')
                       if os.path.exists(os.path.join(pasta, 'vitrine-' + nome + e))), None)
        if not origem:
            print('vitrine %-7s (ainda sem imagem em imagens/garagem/: o jogo usa o desenho por código)' % nome)
            continue
        img = recortar(Image.open(origem))
        if nome in VITRINE_BRILHO:
            img = tratar_brilho(img, VITRINE_BRILHO[nome], Image.open(origem).convert('RGB'))
        # ruído solto do JPG (alfa muito baixo) some; sobra só o veículo
        img.putalpha(img.getchannel('A').point(lambda v: 0 if v < 20 else v))
        img = img.crop(caixa_alfa(img))
        if img.height > VITRINE_ALTURA:
            img = img.resize((round(img.width * VITRINE_ALTURA / img.height), VITRINE_ALTURA), Image.LANCZOS)
        destino = os.path.join(RAIZ, 'assets', 'garagem', 'vitrine-%s.webp' % nome)
        tam = salvar_webp(img, destino)
        prova_borda(img, (0, img.height // 2, min(260, img.width), min(img.height, img.height // 2 + 200)),
                    'vitrine-%s.png' % nome, 4, os.path.join(RAIZ, 'capturas', 'processamento', 'garagem'))
        feitas[nome] = {'arquivo': 'assets/garagem/vitrine-%s.webp' % nome, 'largura': img.width, 'altura': img.height}
        print('vitrine %-7s %dx%d  %.1f KB' % (nome, img.width, img.height, tam / 1024))
    with open(os.path.join(RAIZ, 'data', 'garagem-vitrines.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script:\n')
        f.write('//   python ferramentas/processar_cenario.py garagem).\n')
        f.write('// Ilustrações da vitrine da garagem. Veículo sem imagem aqui aparece desenhado\n')
        f.write('// por código. Tamanho e posição na tela: data/garagem.js, bloco "vitrine".\n')
        f.write('// ============================================================================\n')
        f.write('export default %s;\n' % js(feitas, ''))


# Logotipo do jogo: um arquivo por tamanho de uso, reduzido aqui (Lanczos) e não na tela.
LOGO_MARGEM = 6                                  # px transparentes em volta do desenho
LOGO_TAMANHOS = (('logo', None), ('logo-menu', 720))   # (nome, largura); None = tamanho original


def processar_logo():
    """imagens/logo/logo.jpeg -> assets/logo/*.webp (transparente, corte justo) e data/logo-imagens.js (GERADO)."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from processar_chefes import recortar_magenta as recortar   # limpa a franja sem engrossar o contorno
    pasta = os.path.join(RAIZ, 'imagens', 'logo')
    origem = next((os.path.join(pasta, 'logo' + e) for e in ('.jpeg', '.jpg', '.png')
                   if os.path.exists(os.path.join(pasta, 'logo' + e))), None)
    if not origem:
        sys.exit('Falta imagens/logo/logo.jpeg')
    img = recortar(Image.open(origem))
    img.putalpha(img.getchannel('A').point(lambda v: 0 if v < 20 else v))   # ruído solto do JPG
    img = img.crop(caixa_alfa(img))
    folga = Image.new('RGBA', (img.width + LOGO_MARGEM * 2, img.height + LOGO_MARGEM * 2))
    folga.paste(img, (LOGO_MARGEM, LOGO_MARGEM))
    feitas = []
    for nome, largura in LOGO_TAMANHOS:
        im = folga if not largura else folga.resize((largura, round(folga.height * largura / folga.width)), Image.LANCZOS)
        destino = os.path.join(RAIZ, 'assets', 'logo', nome + '.webp')
        tam = salvar_webp(im, destino)
        feitas.append("  { arquivo: 'assets/logo/%s.webp', largura: %d, altura: %d }" % (nome, im.width, im.height))
        print('logo %-10s %dx%d  %.1f KB' % (nome, im.width, im.height, tam / 1024))
    prova_borda(folga, (0, 0, 300, folga.height), 'logo.png', 4, os.path.join(RAIZ, 'capturas', 'processamento', 'logo'))
    with open(os.path.join(RAIZ, 'data', 'logo-imagens.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script:\n')
        f.write('//   python ferramentas/processar_cenario.py logo).\n')
        f.write('// Logotipo em imagem, um arquivo por tamanho de uso (o jogo pega o menor que\n')
        f.write('// baste). Onde e de que tamanho aparece: data/ui.js (titulo, menu, ativacao).\n')
        f.write('// ============================================================================\n')
        f.write('export default [\n%s\n];\n' % ',\n'.join(feitas))


def main():
    # v0.14.3: repintura de peças de veículo — o próximo argumento é o veículo (padrão: tita)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if args and args[0] == 'pintado-tanque':
        # v0.16.0: tanque pintado das três vistas laterais (ferramentas/processar_tanque_pintado.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from processar_tanque_pintado import processar_tanque_pintado
        if len(args) < 2:
            sys.exit('Use: python ferramentas/processar_cenario.py pintado-tanque <id> (ex.: tatu)')
        processar_tanque_pintado(args[1])
        return
    if args and args[0] == 'pintado-drone':
        # v0.19.0: drone pintado por diferença entre versões da arte (ferramentas/processar_drone_pintado.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from processar_drone_pintado import processar_drone_pintado
        if len(args) < 2:
            sys.exit('Use: python ferramentas/processar_cenario.py pintado-drone <id> (ex.: abelha)')
        processar_drone_pintado(args[1])
        return
    if args and args[0] == 'pintado-voador':
        # v0.29.0: inimigo voador: corpo e asas (ferramentas/processar_voador.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from processar_voador import processar_voador
        if len(args) < 2:
            sys.exit('Use: python ferramentas/processar_cenario.py pintado-voador <id> (ex.: mosquito)')
        processar_voador(args[1])
        return
    if args and args[0] == 'pintado-bomba':
        # v0.27.0: inimigo-bomba: corpo e uma roda (ferramentas/processar_bomba.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from processar_bomba import processar_bomba
        if len(args) < 2:
            sys.exit('Use: python ferramentas/processar_cenario.py pintado-bomba <id> (ex.: formiga)')
        processar_bomba(args[1])
        return
    if args and args[0] in ('pintado-torre', 'pintado-aereo'):
        # v0.23.0: torres e apoio aéreo pintados (ferramentas/processar_torre_aereo.py)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from processar_torre_aereo import processar
        if len(args) < 2:
            sys.exit('Use: python ferramentas/processar_cenario.py pintado-torre torre-canhao | pintado-aereo helicoptero')
        processar(args[0][8:], args[1])
        return
    if args and args[0] in ('exportar-pecas', 'repintura'):
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        veiculo = args[1] if len(args) > 1 else 'tita'
        if args[0] == 'exportar-pecas':
            from exportar_pecas import exportar_pecas
            exportar_pecas(veiculo, abrir='--sem-abrir' not in sys.argv)
        else:
            from repintar_pecas import repintar_pecas
            repintar_pecas(veiculo, teste='--teste' in sys.argv)
        return
    pedidos = [a for a in sys.argv[1:] if not a.startswith('--')] or ['campos'] + list(CENARIOS) + ['mapa', 'garagem', 'historia', 'chefes', 'base', 'logo']
    for ident in pedidos:   # antes de gravar qualquer coisa
        recusar_feito_a_mao(ident)
    for ident in pedidos:
        if ident == 'chefes':
            # Chefões a partir das imagens (ferramentas/processar_chefes.py)
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from processar_chefes import processar_chefes
            processar_chefes()
        elif ident == 'historia':
            # Quadros, retratos e falas da história (ferramentas/processar_historia.py)
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from processar_historia import processar_historia
            processar_historia()
        elif ident == 'pecas':
            # Peças de veículo em imagem (v0.14.1, teste do Titã: ferramentas/processar_pecas.py)
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from processar_pecas import processar_pecas
            processar_pecas()
        elif ident == 'pintado':
            # Titã pintado: peças recortadas das vistas laterais (v0.15.0: ferramentas/processar_pintado.py)
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from processar_pintado import processar_pintado
            processar_pintado()
        elif ident == 'base':
            # Base Esperança da fase bônus em imagem (v0.14.2: ferramentas/processar_base.py)
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from processar_base import processar_base
            processar_base()
        elif ident == 'logo':
            processar_logo()
        elif ident == 'campos':
            main_campos()
        elif ident == 'mapa':
            processar_mapa()
        elif ident == 'garagem':
            processar_garagem()
            processar_vitrines()
        elif ident in CENARIOS:
            processar_padrao(ident, CENARIOS[ident])
        else:
            sys.exit('Cenário desconhecido: %s (use campos, %s, mapa, garagem, historia, chefes, pecas, pintado, base ou logo)' % (ident, ', '.join(CENARIOS)))


if __name__ == '__main__':
    main()
