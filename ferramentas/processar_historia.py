# -*- coding: utf-8 -*-
"""
HISTÓRIA: processa os quadros, os retratos e as falas (originais fora do git)
em arquivos prontos para o jogo. Reprodutível: rode de novo sempre que trocar
um arquivo (mesmo nome), sem mexer em código.

    python ferramentas/processar_cenario.py historia      (ou: python ferramentas/processar_historia.py)
    (uma fala só é convertida de novo se o WAV for mais novo que a saída; --falas-todas força todas)

Entradas (NÃO vão para o git; veja imagens/LEIAME.md e falas/LEIAME.md):
  imagens/historia/<nome>.jpg|.jpeg|.png    quadros das cenas (abertura-01, vitoria-colosso...)
  imagens/personagens/retrato-<id>.jpeg     (v0.14.1) RETRATOS em fundo MAGENTA, uma expressão por
                                            vista, da esquerda para a direita (ordem em EXPRESSOES)
  imagens/personagens/<id>.jpg|.jpeg|.png   ficha antiga em fundo BRANCO com duas vistas; só é usada
                                            se não houver retrato-<id> (a vista da ESQUERDA vira o retrato)
  falas/<nome>.wav                          falas (qualquer taxa; mono ou estéreo)

Saídas (vão para o git):
  assets/historia/<nome>.webp               quadro (largura até LARGURA_MAX, sem aumentar)
  assets/historia/retratos/<id>-<expressao>.webp   retrato de cada expressão (transparente)
  assets/historia/retratos/<id>.webp        retrato da ficha antiga (só sem retrato-<id>)
  assets/falas/<nome>.mp3 e <nome>.m4a      fala em MP3 e em AAC (codificadores do Windows, ver
                                            converter_fala.ps1). O jogo escolhe o formato que o
                                            navegador toca e, se um falhar, tenta o outro.
  data/historia/arquivos.js                 tamanhos e durações (GERADO; as fichas das cenas usam os nomes)
  capturas/processamento/historia/          provas: retratos sobre fundo escuro e claro (fora do git)

Só usa Pillow e a biblioteca padrão. As falas usam o PowerShell do Windows.
"""
import os
import sys
import wave
import subprocess
from PIL import Image, ImageDraw, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTENSOES = ('.jpg', '.jpeg', '.png')

# ---- quadros
LARGURA_MAX = 1920     # quadros maiores são reduzidos; menores ficam como estão (nada de aumentar)
QUALIDADE_QUADRO = 84  # WebP: 84 deixa os traços nítidos na TV com ~100-200 KB por quadro

# ---- retratos
BRANCO = 232           # canal mínimo >= isto conta como fundo branco (antes da inundação)
BORDA_SUAVE = 150      # na borda, canal mínimo <= isto já é 100% opaco
BOLSAO_MINIMO = 60     # px: bolsão branco fechado menor que isto fica (brilhos)
BOLSAO_BRANCO = 249    # bolsão fechado com média >= isto é branco do fundo (vira transparente)
ALTURA_RETRATO = 480   # px (o jogo mostra bem menor; sobra nitidez)
QUALIDADE_RETRATO = 90
VAO_ENTRE_VISTAS = 20  # colunas vazias que separam as duas vistas
LARGURA_MINIMA = 150   # grupos de colunas mais estreitos (brilhos soltos) não contam como vista
# v0.14.1: nomes das expressões de cada retrato-<id>, na ordem das vistas (esquerda -> direita).
# O primeiro nome é a expressão padrão (a ficha do personagem diz qual usar em cada fala).
EXPRESSOES = {
    'vortex': ['normal', 'bravo'],       # debochado falando, mão levantada | bravo gritando, com fumacinhas
    'aurora': ['feliz', 'preocupada'],   # feliz falando | determinada/preocupada
}

# ---- falas
KBPS_FALA = 48         # mono, 48 kbit/s = voz limpa, ~6 KB por segundo
# Formatos gerados, na ORDEM em que o jogo tenta: MP3 primeiro (o Chromium/Edge decodifica
# MP3 com decodificador próprio, em qualquer aparelho); AAC (.m4a) de reserva, que depende
# do decodificador do sistema.
FORMATOS_FALA = ('mp3', 'm4a')


def achar(pasta, nome):
    for ext in EXTENSOES:
        c = os.path.join(pasta, nome + ext)
        if os.path.exists(c):
            return c
    return None


def listar_imagens(pasta):
    if not os.path.isdir(pasta):
        return []
    vistos = {}
    for n in sorted(os.listdir(pasta)):
        base, ext = os.path.splitext(n)
        if ext.lower() in EXTENSOES and base not in vistos:
            vistos[base] = os.path.join(pasta, n)
    return sorted(vistos.items())


# ------------------------------------------------------------------ quadros
def processar_quadros():
    entrada = os.path.join(RAIZ, 'imagens', 'historia')
    saida = os.path.join(RAIZ, 'assets', 'historia')
    os.makedirs(saida, exist_ok=True)
    quadros = {}
    for nome, origem in listar_imagens(entrada):
        img = Image.open(origem).convert('RGB')
        if img.width > LARGURA_MAX:
            img = img.resize((LARGURA_MAX, round(img.height * LARGURA_MAX / img.width)), Image.LANCZOS)
        destino = os.path.join(saida, nome + '.webp')
        img.save(destino, 'WEBP', quality=QUALIDADE_QUADRO, method=6)
        tam = os.path.getsize(destino)
        quadros[nome] = {'arquivo': 'assets/historia/%s.webp' % nome, 'largura': img.width, 'altura': img.height}
        print('  quadro  %-22s %dx%d  %6.1f KB  (original %s, %.0f KB)' % (
            nome, img.width, img.height, tam / 1024, os.path.basename(origem), os.path.getsize(origem) / 1024))
    return quadros


# ------------------------------------------------------------------ retratos
def recortar_branco(img):
    """RGBA: o branco ligado à borda da imagem fica transparente (o branco DENTRO do
    desenho, cercado pelo contorno, continua). Borda suavizada e sem halo branco."""
    img = img.convert('RGB')
    w, h = img.size
    px = img.load()
    # máscara: 255 = parece fundo branco
    mascara = Image.new('L', (w, h), 0)
    mp = mascara.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if min(r, g, b) >= BRANCO:
                mp[x, y] = 255
    # inundação a partir das bordas: só o branco que toca a borda é fundo (vira 128)
    for sx, sy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)):
        if mp[sx, sy] == 255:
            ImageDraw.floodfill(mascara, (sx, sy), 128)
    # bolsões brancos FECHADOS (ex.: vão entre o braço e um cabo): viram fundo se forem
    # branco liso como o do fundo; branco com sombreado (corpo da Aurora) continua
    minimo = Image.new('L', (w, h))
    mn = minimo.load()
    for y in range(h):
        for x in range(w):
            mn[x, y] = min(px[x, y])
    from PIL import ImageStat
    for y in range(0, h, 3):
        for x in range(0, w, 3):
            if mp[x, y] != 255:
                continue
            ImageDraw.floodfill(mascara, (x, y), 60)
            comp = mascara.point(lambda v: 255 if v == 60 else 0)
            n = comp.histogram()[255]
            liso = n >= BOLSAO_MINIMO and ImageStat.Stat(minimo, comp).mean[0] >= BOLSAO_BRANCO
            ImageDraw.floodfill(mascara, (x, y), 128 if liso else 200)
    fundo = mascara.point(lambda v: 255 if v == 128 else 0)
    perto = fundo.filter(ImageFilter.MaxFilter(5))   # 2 px em volta do fundo
    fp, pp = fundo.load(), perto.load()
    saida = Image.new('RGBA', (w, h))
    sp = saida.load()
    for y in range(h):
        for x in range(w):
            if fp[x, y]:
                sp[x, y] = (255, 255, 255, 0)
                continue
            r, g, b = px[x, y]
            if not pp[x, y]:
                sp[x, y] = (r, g, b, 255)
                continue
            # borda: quanto mais branco, mais transparente; tira o branco misturado na cor
            m = min(r, g, b)
            a = max(0.0, min(1.0, (255 - m) / float(255 - BORDA_SUAVE)))
            if a <= 0.02:
                sp[x, y] = (255, 255, 255, 0)
                continue
            lim = lambda c: int(max(0, min(255, (c - 255 * (1 - a)) / a)))
            sp[x, y] = (lim(r), lim(g), lim(b), int(a * 255))
    return saida


def vistas(rgba):
    """Caixas (x0, y0, x1, y1) de cada vista, da esquerda para a direita (colunas vazias separam)."""
    w, h = rgba.size
    ap = rgba.getchannel('A').load()
    cols = [sum(1 for y in range(0, h, 2) if ap[x, y] > 128) for x in range(w)]
    grupos, ini, vazio, fim = [], None, 0, 0
    for x, n in enumerate(cols + [0] * (VAO_ENTRE_VISTAS + 1)):
        if n > 1:
            if ini is None:
                ini = x
            vazio = 0
            fim = x
        elif ini is not None:
            vazio += 1
            if vazio > VAO_ENTRE_VISTAS:
                grupos.append((ini, fim + 1))
                ini = None
    caixas = []
    for x0, x1 in [g for g in grupos if g[1] - g[0] >= LARGURA_MINIMA]:
        c = rgba.getchannel('A').crop((x0, 0, x1, h)).point(lambda v: 255 if v > 24 else 0).getbbox()
        caixas.append((x0 + c[0], c[1], x0 + c[2], c[3]))
    return caixas


def salvar_retrato(rgba, caixa, nome, saida, provas, origem):
    x0, y0, x1, y1 = caixa
    m = 6
    rgba = rgba.crop((max(0, x0 - m), max(0, y0 - m), min(rgba.width, x1 + m), min(rgba.height, y1 + m)))
    if rgba.height > ALTURA_RETRATO:
        rgba = rgba.resize((round(rgba.width * ALTURA_RETRATO / rgba.height), ALTURA_RETRATO), Image.LANCZOS)
    destino = os.path.join(saida, nome + '.webp')
    rgba.save(destino, 'WEBP', quality=QUALIDADE_RETRATO, method=6)
    prova_retrato(rgba, os.path.join(provas, 'retrato-' + nome + '.png'))
    print('  retrato %-22s %dx%d  %6.1f KB  (%s)' % (nome, rgba.width, rgba.height, os.path.getsize(destino) / 1024, os.path.basename(origem)))
    return {'arquivo': 'assets/historia/retratos/%s.webp' % nome, 'largura': rgba.width, 'altura': rgba.height}


def vista_da_esquerda(rgba):
    """Caixa (x0, y0, x1, y1) da primeira vista (da esquerda) da ficha do personagem."""
    w, h = rgba.size
    alfa = rgba.getchannel('A')
    ap = alfa.load()
    cols = [sum(1 for y in range(0, h, 2) if ap[x, y] > 128) for x in range(w)]
    grupos, ini, vazio = [], None, 0
    for x, n in enumerate(cols + [0] * (VAO_ENTRE_VISTAS + 1)):
        if n > 1:
            if ini is None:
                ini = x
            vazio = 0
            fim = x
        elif ini is not None:
            vazio += 1
            if vazio > VAO_ENTRE_VISTAS:
                grupos.append((ini, fim + 1))
                ini = None
    grupos = [g for g in grupos if g[1] - g[0] >= LARGURA_MINIMA]
    if not grupos:
        return alfa.getbbox()
    x0, x1 = grupos[0]
    caixa = alfa.crop((x0, 0, x1, h)).point(lambda v: 255 if v > 24 else 0).getbbox()
    return (x0 + caixa[0], caixa[1], x0 + caixa[2], caixa[3])


def prova_retrato(rgba, caminho):
    w, h = rgba.size
    prova = Image.new('RGB', (w * 2 + 30, h + 20), (255, 255, 255))
    for i, cor in enumerate(((40, 34, 48), (250, 236, 200))):
        fundo = Image.new('RGB', (w, h), cor)
        fundo.paste(rgba, (0, 0), rgba)
        prova.paste(fundo, (10 + i * (w + 10), 10))
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    prova.save(caminho)


def processar_retratos():
    entrada = os.path.join(RAIZ, 'imagens', 'personagens')
    saida = os.path.join(RAIZ, 'assets', 'historia', 'retratos')
    provas = os.path.join(RAIZ, 'capturas', 'processamento', 'historia')
    os.makedirs(saida, exist_ok=True)
    retratos = {}
    imagens = dict(listar_imagens(entrada))
    # v0.14.1: retrato-<id> em fundo magenta, uma vista por expressão
    from processar_chefes import recortar_magenta
    for nome, origem in sorted(imagens.items()):
        if not nome.startswith('retrato-'):
            continue
        pid = nome[len('retrato-'):]
        nomes = EXPRESSOES.get(pid)
        rgba = recortar_magenta(Image.open(origem))
        cx = vistas(rgba)
        if not nomes or len(cx) != len(nomes):
            raise SystemExit('ERRO: %s tem %d vistas; EXPRESSOES[%r] = %r' % (os.path.basename(origem), len(cx), pid, nomes))
        for expr, caixa in zip(nomes, cx):
            retratos[pid + '-' + expr] = salvar_retrato(rgba, caixa, pid + '-' + expr, saida, provas, origem)
    for nome, origem in sorted(imagens.items()):
        if nome.startswith('retrato-') or ('retrato-' + nome) in imagens:
            continue   # ficha antiga substituída pelo retrato-<id>
        rgba = recortar_branco(Image.open(origem))
        x0, y0, x1, y1 = vista_da_esquerda(rgba)
        m = 6
        rgba = rgba.crop((max(0, x0 - m), max(0, y0 - m), min(rgba.width, x1 + m), min(rgba.height, y1 + m)))
        if rgba.height > ALTURA_RETRATO:
            rgba = rgba.resize((round(rgba.width * ALTURA_RETRATO / rgba.height), ALTURA_RETRATO), Image.LANCZOS)
        destino = os.path.join(saida, nome + '.webp')
        rgba.save(destino, 'WEBP', quality=QUALIDADE_RETRATO, method=6)
        prova_retrato(rgba, os.path.join(provas, 'retrato-' + nome + '.png'))
        retratos[nome] = {'arquivo': 'assets/historia/retratos/%s.webp' % nome, 'largura': rgba.width, 'altura': rgba.height}
        print('  retrato %-22s %dx%d  %6.1f KB  (vista da esquerda de %s)' % (
            nome, rgba.width, rgba.height, os.path.getsize(destino) / 1024, os.path.basename(origem)))
    return retratos


# ------------------------------------------------------------------ falas
def duracao_wav(caminho):
    with wave.open(caminho, 'rb') as w:
        return w.getnframes() / float(w.getframerate())


def processar_falas():
    entrada = os.path.join(RAIZ, 'falas')
    saida = os.path.join(RAIZ, 'assets', 'falas')
    os.makedirs(saida, exist_ok=True)
    script = os.path.join(RAIZ, 'ferramentas', 'converter_fala.ps1')
    falas = {}
    if not os.path.isdir(entrada):
        return falas
    for n in sorted(os.listdir(entrada)):
        base, ext = os.path.splitext(n)
        if ext.lower() != '.wav':
            continue
        origem = os.path.join(entrada, n)
        dur = duracao_wav(origem)
        falas[base] = {'arquivos': {f: 'assets/falas/%s.%s' % (base, f) for f in FORMATOS_FALA},
                       'duracao': round(dur, 2)}
        tamanhos = []
        for fmt in FORMATOS_FALA:
            destino = os.path.join(saida, base + '.' + fmt)
            # O codificador do Windows não gera bytes idênticos a cada vez: só converte de novo
            # se o WAV for mais novo que a saída (ou com --falas-todas), para não sujar o git.
            if os.path.exists(destino) and os.path.getmtime(destino) >= os.path.getmtime(origem) and '--falas-todas' not in sys.argv:
                tamanhos.append('%s já convertido' % fmt)
                continue
            r = subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script,
                                origem, destino, str(KBPS_FALA)], capture_output=True, text=True)
            if r.returncode != 0 or not os.path.exists(destino):
                sys.exit('Falha ao converter %s em %s:\n%s%s' % (n, fmt, r.stdout, r.stderr))
            tamanhos.append('%s %.1f KB' % (fmt, os.path.getsize(destino) / 1024))
        print('  fala    %-28s %5.2f s  %s  (WAV %.0f KB)' % (
            base, dur, ', '.join(tamanhos), os.path.getsize(origem) / 1024))
    return falas


# ------------------------------------------------------------------ manifesto
def js(v, ind='  '):
    if isinstance(v, dict):
        if not v:
            return '{}'
        itens = ',\n'.join('%s  %s: %s' % (ind, ("'%s'" % k) if '-' in k else k, js(x, ind + '  ')) for k, x in v.items())
        return '{\n' + itens + '\n' + ind + '}'
    if isinstance(v, str):
        return "'%s'" % v
    return repr(v)


def processar_historia():
    print('história:')
    dados = {'quadros': processar_quadros(), 'retratos': processar_retratos(), 'falas': processar_falas()}
    caminho = os.path.join(RAIZ, 'data', 'historia', 'arquivos.js')
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// ============================================================================\n')
        f.write('// GERADO por ferramentas/processar_historia.py — NÃO edite à mão (rode o script:\n')
        f.write('//   python ferramentas/processar_cenario.py historia).\n')
        f.write('// Quadros (imagens/historia/), retratos (imagens/personagens/) e falas (falas/)\n')
        f.write('// já processados: tamanho em pixels e duração em segundos. As fichas das cenas\n')
        f.write('// (data/historia/*.js) usam só os NOMES; trocar um arquivo não muda nada aqui\n')
        f.write('// além dos números.\n')
        f.write('// ============================================================================\n')
        f.write('export default {\n')
        f.write('  quadros: %s,\n' % js(dados['quadros'], '  '))
        f.write('  retratos: %s,\n' % js(dados['retratos'], '  '))
        f.write('  falas: %s\n};\n' % js(dados['falas'], '  '))
    print('  -> data/historia/arquivos.js')


if __name__ == '__main__':
    processar_historia()
