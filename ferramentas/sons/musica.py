# ============================================================================
# MÚSICA — preparo das faixas candidatas (estéreo, 44 100 Hz):
#   - procura um PONTO DE LAÇO limpo: dois instantes A e B (B - A entre "lacoMin"
#     e "lacoMax" segundos) em que a música "soa igual" nos segundos seguintes
#     (energia em 3 faixas de frequência, quadro de 0,1 s); depois acerta B na
#     amostra (correlação da forma de onda) e mistura os 60 ms antes de B com os
#     60 ms antes de A. Tocando [0, B) e voltando para A, a emenda não aparece.
#     Se nada parecer bom (semelhança baixa), faz o laço simples: corta e mistura
#     o fim no começo (a página avisa "laço simples").
#   - versão curta (vitória): corta perto de "curta" segundos, no quadro mais
#     forte (batida) por perto, com fade de saída.
#   - normaliza a loudness (-18 LUFS por padrão) com pico até -1 dBFS.
# ============================================================================
import array
import math

import audio
from audio import audioop

QUADRO = 0.1        # segundos por quadro de análise
JANELA = 6.0        # segundos comparados depois de A e de B
TAXA_AN = 11025


def caracteristicas(m11):
    """Energia (log) em 3 faixas por quadro de 0,1 s, a partir do mono em 11 025 Hz."""
    xs = audio.para_float(m11)
    n = int(TAXA_AN * QUADRO)
    aL = math.exp(-2 * math.pi * 250 / TAXA_AN)
    aH = math.exp(-2 * math.pi * 2500 / TAXA_AN)
    zL = zH = xa = 0.0
    f, eT, eL, eH, k = [], 0.0, 0.0, 0.0, 0
    for x in xs:
        zL = (1 - aL) * x + aL * zL
        hp = aH * (zH + x - xa)
        zH, xa = hp, x
        eT += x * x
        eL += zL * zL
        eH += hp * hp
        k += 1
        if k == n:
            mid = max(0.0, eT - eL - eH)
            f.append((math.log10(eL + 1e-9), math.log10(mid + 1e-9), math.log10(eH + 1e-9)))
            eT = eL = eH = 0.0
            k = 0
    return f


def achar_laco(f, dur, laco_min, laco_max, inicio_min=1.0):
    """Melhor (A, B, semelhança) — semelhança 0..1 (1 = idênticos)."""
    n = len(f)
    W = int(JANELA / QUADRO)
    # centraliza cada faixa (tira a média) para comparar forma, não volume absoluto
    med = [sum(v[i] for v in f) / n for i in range(3)]
    g = [(v[0] - med[0], v[1] - med[1], v[2] - med[2]) for v in f]
    melhor = (0, 0, -1.0)
    lmin, lmax = int(laco_min / QUADRO), int(laco_max / QUADRO)
    amin = int(inicio_min / QUADRO)
    for L in range(lmin, min(lmax, n - W - amin) + 1):
        # distância média por quadro entre f[i] e f[i+L]
        d = [abs(g[i][0] - g[i + L][0]) + abs(g[i][1] - g[i + L][1]) + abs(g[i][2] - g[i + L][2]) for i in range(n - L)]
        if len(d) < W + amin:
            continue
        s = sum(d[amin:amin + W])
        for a in range(amin, n - L - W):
            if a > amin:
                s += d[a + W - 1] - d[a - 1]
            sim = 1.0 / (1.0 + s / W)
            # leve preferência por laços mais longos (menos repetição)
            nota = sim + 0.02 * (L - lmin) / max(1, lmax - lmin)
            if nota > melhor[2]:
                melhor = (a, a + L, nota, sim)
    if melhor[2] < 0:
        return None
    a, b, _, sim = melhor
    return a * QUADRO, b * QUADRO, sim


def acertar(m11, a, b, raio=0.06):
    """Ajusta B (segundos) para a forma de onda depois de B bater com a depois de A."""
    xs = array.array('i')
    xs.frombytes(m11)
    ia, ib = int(a * TAXA_AN), int(b * TAXA_AN)
    jan = int(0.25 * TAXA_AN)
    r = int(raio * TAXA_AN)
    ref = xs[ia:ia + jan]
    if len(ref) < jan:
        return b, 0.0
    nr = math.sqrt(sum(v * v for v in ref)) or 1
    melhor, mb = -2, ib
    for k in range(-r, r + 1, 2):
        s = xs[ib + k: ib + k + jan]
        if len(s) < jan:
            continue
        ns = math.sqrt(sum(v * v for v in s)) or 1
        c = sum(p * q for p, q in zip(ref, s)) / (nr * ns)
        if c > melhor:
            melhor, mb = c, ib + k
    return mb / TAXA_AN, melhor


def curta(d, canais, f, alvo_s, fade_s=1.4):
    """Versão curta: termina na batida mais forte perto de alvo_s, com fade."""
    i0, i1 = int((alvo_s - 1.5) / QUADRO), int((alvo_s + 1.5) / QUADRO)
    tot = [10 ** v[0] + 10 ** v[1] + 10 ** v[2] for v in f]
    melhor, im = -1, int(alvo_s / QUADRO)
    for i in range(max(1, i0), min(len(tot) - 1, i1)):
        sub = tot[i] - tot[i - 1]
        if sub > melhor:
            melhor, im = sub, i
    fim = im * QUADRO + fade_s
    q = audio.W * canais
    d = d[:int(fim * audio.TAXA) * q]
    return audio.fade(d, canais, 0, fade_s), fim


def preparar_musica(ev, cand, item, caminho, cat):
    w = audio.Wav(caminho)
    d = w.ler(0, None)
    d, nc = audio.estereo(d, w.canais)
    if w.taxa != audio.TAXA:
        d = audio.reamostrar(d, nc, w.taxa)
    d = audio.aparar(d, nc, limiar_ini=-60, limiar_fim=-60, folga_fim=0.05)
    m = audio.mono(d, nc)
    m11, _ = audioop.ratecv(m, audio.W, 1, audio.TAXA, TAXA_AN, None)
    f = caracteristicas(m11)
    dur = len(d) / (audio.W * nc) / audio.TAXA
    info = {'duracaoOriginal': round(w.duracao, 2)}
    q = audio.W * nc
    if cand.get('curta'):
        d, fim = curta(d, nc, f, cand['curta'])
        info['versao'] = 'curta'
    else:
        lmin = cand.get('lacoMin', min(45.0, dur * 0.4))
        lmax = cand.get('lacoMax', min(150.0, dur - JANELA - 2))
        r = achar_laco(f, dur, lmin, lmax) if lmax > lmin else None
        if r and r[2] >= cand.get('semelhancaMin', 0.72):
            a, b, sim = r
            b, corr = acertar(m11, a, b)
            X = 0.06
            ia, ib, nx = int(a * audio.TAXA), int(b * audio.TAXA), int(X * audio.TAXA)
            arr = array.array('i')
            arr.frombytes(d[:ib * q])
            ant = array.array('i')
            ant.frombytes(d[(ia - nx) * q: ia * q])
            for k in range(nx):
                t = (k + 0.5) / nx
                go, gi = math.cos(0.5 * math.pi * t), math.sin(0.5 * math.pi * t)
                for c in range(nc):
                    j = (ib - nx + k) * nc + c
                    arr[j] = int(max(-audio.ESCALA, min(audio.ESCALA, arr[j] * go + ant[k * nc + c] * gi)))
            d = arr.tobytes()
            info['laco'] = {'inicio': round(ia / audio.TAXA, 4), 'fim': round(ib / audio.TAXA, 4),
                            'amostrasInicio': ia, 'amostrasFim': ib, 'semelhanca': round(sim, 3), 'correlacao': round(corr, 3),
                            'tipo': 'ponto achado'}
        else:
            # laço simples: limita a duração e mistura 1,5 s do fim no começo
            maxd = cand.get('max', 150.0)
            d = d[:int(maxd * audio.TAXA) * q]
            d = audio.laco(d, nc, 1.5)
            ib = len(d) // q
            info['laco'] = {'inicio': 0.0, 'fim': round(ib / audio.TAXA, 4), 'amostrasInicio': 0, 'amostrasFim': ib,
                            'semelhanca': round(r[2], 3) if r else 0, 'tipo': 'simples (fim misturado no começo)'}
        d = audio.fade(d, nc, 0.004, 0)
    alvo = cand.get('alvo', ev.get('alvo', cat['alvo']))
    d, lufs, pico, limitado, _ = audio.normalizar(d, nc, alvo, limite_db=0)
    info.update({'duracao': round(len(d) / q / audio.TAXA, 2), 'lufs': round(lufs, 1), 'pico': round(pico, 1), 'alvo': alvo})
    if limitado:
        info['limitadoPeloPico'] = True
    return d, nc, info
