# ============================================================================
# ÁUDIO (biblioteca das ferramentas de som) — ler WAV, medir e preparar sons
# só com o Python padrão (sem numpy, sem ffmpeg). As contas pesadas usam o
# módulo audioop (feito em C, vem com o Python 3.11).
#
# Medidas (as mesmas das ferramentas profissionais, em versão simples):
#   loudness integrada (LUFS) — ITU-R BS.1770: filtro K, blocos de 400 ms com
#       75% de sobreposição, porta absoluta -70 e relativa -10. Som com menos de
#       400 ms: o som inteiro vira um bloco só.
#   pico (dBFS)  — maior amostra (0 dBFS = o máximo antes de distorcer)
#   graves/agudos — % da energia abaixo de 200 Hz / acima de 3 kHz (ideia do espectro)
#   regiões — trechos com som separados por silêncio (vários "takes" num arquivo)
#
# Preparo: recortar trecho, filtro passa-baixa + troca de taxa para 44 100 Hz,
# mono, tirar silêncio, fade, laço sem estalo (mistura o fim no começo),
# normalizar a loudness da categoria sem passar de -1 dBFS de pico.
# Quem usa: ferramentas/sons/sons.py
# ============================================================================
import array
import math
import os
import struct
import sys
import warnings

with warnings.catch_warnings():
    warnings.simplefilter('ignore', DeprecationWarning)
    import audioop

TAXA = 44100           # taxa de todos os candidatos (o MP3 aceita 32/44,1/48 kHz)
TETO_PICO = -1.0       # dBFS: nenhum candidato passa disso (folga para o MP3)
W = 4                  # largura de trabalho: 32 bits inteiros (folga e precisão)
ESCALA = 2 ** 31 - 1


def db(x):
    return -120.0 if x <= 0 else 20 * math.log10(x)


# ---------------------------------------------------------------- leitura WAV
def longo(caminho):
    """Caminho que o Windows aceita mesmo passando de 260 letras (alguns pacotes da Sonniss
    têm nomes enormes). Fora do Windows, ou se já tem o prefixo, devolve igual."""
    if os.name != 'nt' or caminho.startswith('\\\\?\\'):
        return caminho
    return '\\\\?\\' + os.path.abspath(caminho)


class Wav:
    """Cabeçalho de um WAV (PCM 16/24/32 bits ou ponto flutuante 32 bits)."""

    def __init__(self, caminho):
        self.caminho = caminho = longo(caminho)
        with open(caminho, 'rb') as h:
            r = h.read(12)
            if r[:4] != b'RIFF' or r[8:12] != b'WAVE':
                raise ValueError('não é WAV: ' + caminho)
            self.fmt = None
            while True:
                hd = h.read(8)
                if len(hd) < 8:
                    raise ValueError('WAV sem dados: ' + caminho)
                cid, tam = hd[:4], struct.unpack('<I', hd[4:])[0]
                if cid == b'fmt ':
                    d = h.read(tam)
                    tag, ch, taxa, _, alinh, bits = struct.unpack('<HHIIHH', d[:16])
                    if tag == 0xFFFE and len(d) >= 26:
                        tag = struct.unpack('<H', d[24:26])[0]
                    self.tag, self.canais, self.taxa, self.bits = tag, ch, taxa, bits
                    self.largura = bits // 8
                    self.quadro = alinh
                    if tam % 2:
                        h.read(1)
                elif cid == b'data':
                    self.inicio = h.tell()
                    arq = os.path.getsize(caminho)
                    self.tamanho = min(tam, arq - self.inicio) if tam else arq - self.inicio
                    break
                else:
                    h.seek(tam + (tam % 2), 1)
        if self.tag not in (1, 3):
            raise ValueError('formato WAV não suportado (%d): %s' % (self.tag, caminho))
        self.quadros = self.tamanho // self.quadro
        self.duracao = self.quadros / self.taxa

    def ler(self, ini_s=0.0, dur_s=None):
        """Lê um trecho (segundos) e devolve bytes em 32 bits inteiros, canais intercalados."""
        q0 = max(0, int(ini_s * self.taxa))
        q1 = self.quadros if dur_s is None else min(self.quadros, q0 + int(dur_s * self.taxa))
        with open(self.caminho, 'rb') as h:
            h.seek(self.inicio + q0 * self.quadro)
            raw = h.read((q1 - q0) * self.quadro)
        return self.para32(raw)

    def pedacos(self, segundos=2.0):
        """Percorre o arquivo inteiro em pedaços (bytes 32 bits, canais intercalados)."""
        passo = max(1, int(segundos * self.taxa)) * self.quadro
        with open(self.caminho, 'rb') as h:
            h.seek(self.inicio)
            falta = self.quadros * self.quadro
            while falta > 0:
                raw = h.read(min(passo, falta))
                if not raw:
                    break
                falta -= len(raw)
                raw = raw[:len(raw) - len(raw) % self.quadro]
                yield self.para32(raw)

    def para32(self, raw):
        if self.tag == 3:
            if self.largura != 4:
                raise ValueError('flutuante de %d bits não suportado' % self.bits)
            f = array.array('f')
            f.frombytes(raw)
            if sys.byteorder != 'little':
                f.byteswap()
            a = array.array('i', (int(max(-1.0, min(1.0, x)) * ESCALA) for x in f))
            return a.tobytes()
        if self.largura == 1:
            raw = audioop.bias(raw, 1, -128)
        return raw if self.largura == 4 else audioop.lin2lin(raw, self.largura, 4)


def escrever_wav(caminho, dados32, canais, taxa=TAXA):
    """Grava WAV PCM 16 bits a partir de bytes 32 bits (com pontilhado leve? não: arredonda)."""
    d16 = audioop.lin2lin(dados32, 4, 2)
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, 'wb') as h:
        h.write(b'RIFF' + struct.pack('<I', 36 + len(d16)) + b'WAVE')
        h.write(b'fmt ' + struct.pack('<IHHIIHH', 16, 1, canais, taxa, taxa * canais * 2, canais * 2, 16))
        h.write(b'data' + struct.pack('<I', len(d16)) + d16)


# ---------------------------------------------------------------- canais
def canal(dados32, canais, i):
    """Um canal só (bytes 32 bits)."""
    if canais == 1:
        return dados32
    if canais == 2:
        return audioop.tomono(dados32, W, 1 if i == 0 else 0, 0 if i == 0 else 1)
    a = array.array('i')
    a.frombytes(dados32)
    return a[i::canais].tobytes()


def mono(dados32, canais):
    if canais == 1:
        return dados32
    if canais == 2:
        return audioop.tomono(dados32, W, 0.5, 0.5)
    return audioop.add(audioop.mul(canal(dados32, canais, 0), W, 0.5), audioop.mul(canal(dados32, canais, 1), W, 0.5), W)


def estereo(dados32, canais):
    """Até 2 canais (multicanal: os 2 primeiros)."""
    if canais <= 2:
        return dados32, canais
    return _intercalar(canal(dados32, canais, 0), canal(dados32, canais, 1)), 2


def _intercalar(e, d):
    a, b = array.array('i'), array.array('i')
    a.frombytes(e)
    b.frombytes(d)
    s = array.array('i', bytes(len(e) * 2))
    s[0::2] = a
    s[1::2] = b
    return s.tobytes()


# ---------------------------------------------------------------- filtros
def coef_k(taxa):
    """Coeficientes do filtro K (BS.1770) para qualquer taxa: prateleira alta + passa-alta."""
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    A = 10 ** (G / 40)
    w0 = 2 * math.pi * fc / taxa
    al = math.sin(w0) / (2 * Q)
    c = math.cos(w0)
    b0 = A * ((A + 1) + (A - 1) * c + 2 * math.sqrt(A) * al)
    b1 = -2 * A * ((A - 1) + (A + 1) * c)
    b2 = A * ((A + 1) + (A - 1) * c - 2 * math.sqrt(A) * al)
    a0 = (A + 1) - (A - 1) * c + 2 * math.sqrt(A) * al
    a1 = 2 * ((A - 1) - (A + 1) * c)
    a2 = (A + 1) - (A - 1) * c - 2 * math.sqrt(A) * al
    s1 = (b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0)
    Q2, fc2 = 0.5003270373238773, 38.13547087602444
    w0 = 2 * math.pi * fc2 / taxa
    al = math.sin(w0) / (2 * Q2)
    c = math.cos(w0)
    a0 = 1 + al
    s2 = (1 / a0, -2 / a0, 1 / a0, -2 * c / a0, (1 - al) / a0)
    return s1, s2


class Medidor:
    """Medição em fluxo de um canal já na taxa de análise (amostras -1..1)."""

    def __init__(self, taxa):
        self.taxa = taxa
        self.k1, self.k2 = coef_k(taxa)
        self.z = [0.0] * 8
        self.seg = max(1, int(taxa * 0.1))   # sub-bloco de 100 ms
        self.acum, self.n = 0.0, 0
        self.subs = []                         # energia média de cada 100 ms (com filtro K)

    def somar(self, xs):
        b0, b1, b2, a1, a2 = self.k1
        c0, c1, c2, d1, d2 = self.k2
        x1, x2, y1, y2, u1, u2, v1, v2 = self.z
        acum, n, seg, subs = self.acum, self.n, self.seg, self.subs
        for x in xs:
            y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
            x2, x1, y2, y1 = x1, x, y1, y
            v = c0 * y + c1 * u1 + c2 * u2 - d1 * v1 - d2 * v2
            u2, u1, v2, v1 = u1, y, v1, v
            acum += v * v
            n += 1
            if n == seg:
                subs.append(acum / seg)
                acum, n = 0.0, 0
        self.z = [x1, x2, y1, y2, u1, u2, v1, v2]
        self.acum, self.n = acum, n

    def fechar(self):
        if self.n:
            self.subs.append(self.acum / self.n)
            self.acum, self.n = 0.0, 0
        return self.subs


def loudness(subs_por_canal):
    """LUFS integrada + máxima momentânea, a partir das energias de 100 ms de cada canal."""
    n = min(len(s) for s in subs_por_canal) if subs_por_canal else 0
    if n == 0:
        return -120.0, -120.0
    soma = [sum(s[i] for s in subs_por_canal) for i in range(n)]
    if n < 4:
        e = sum(soma) / n
        v = -0.691 + 10 * math.log10(e) if e > 0 else -120.0
        return v, v
    blocos = [(soma[i] + soma[i + 1] + soma[i + 2] + soma[i + 3]) / 4 for i in range(n - 3)]
    lk = lambda e: -0.691 + 10 * math.log10(e) if e > 0 else -120.0
    mom = max(lk(b) for b in blocos)
    g1 = [b for b in blocos if lk(b) > -70]
    if not g1:
        return -120.0, mom
    rel = lk(sum(g1) / len(g1)) - 10
    g2 = [b for b in g1 if lk(b) > rel]
    return lk(sum(g2) / len(g2)), mom


def para_float(dados32):
    a = array.array('i')
    a.frombytes(dados32)
    k = 1.0 / 2147483648.0
    return [v * k for v in a]


# ---------------------------------------------------------------- medir arquivo inteiro
def medir_arquivo(wav, taxa_analise=None):
    """Mede um Wav inteiro. Devolve dict com duração, pico, LUFS, bandas e regiões."""
    if taxa_analise is None:
        taxa_analise = 16000 if wav.duracao <= 60 else 8000
    nc = min(2, wav.canais)
    meds = [Medidor(taxa_analise) for _ in range(nc)]
    estados = [None] * nc
    estado_m = None
    pico = 0
    # bandas (no mono): passa-baixa 200 Hz e passa-alta 3 kHz de 1 polo
    aL = math.exp(-2 * math.pi * 200 / taxa_analise)
    aH = math.exp(-2 * math.pi * 3000 / taxa_analise)
    eT = eL = eH = 0.0
    zL = zH = xa = 0.0
    quadro = max(1, int(taxa_analise * 0.05))   # 50 ms para as regiões
    rms50, acc, na = [], 0.0, 0
    for d in wav.pedacos():
        pico = max(pico, audioop.max(d, W))
        for i in range(nc):
            c = canal(d, wav.canais, i)
            c, estados[i] = audioop.ratecv(c, W, 1, wav.taxa, taxa_analise, estados[i])
            meds[i].somar(para_float(c))
        m = mono(d, wav.canais)
        m, estado_m = audioop.ratecv(m, W, 1, wav.taxa, taxa_analise, estado_m)
        for x in para_float(m):
            eT += x * x
            zL = (1 - aL) * x + aL * zL
            eL += zL * zL
            hp = aH * (zH + x - xa)
            zH, xa = hp, x
            eH += hp * hp
            acc += x * x
            na += 1
            if na == quadro:
                rms50.append(math.sqrt(acc / quadro))
                acc, na = 0.0, 0
    lufs, mom = loudness([m.fechar() for m in meds])
    return {
        'duracao': round(wav.duracao, 3), 'taxa': wav.taxa, 'canais': wav.canais, 'bits': wav.bits,
        'lufs': round(lufs, 1), 'lufsMomMax': round(mom, 1), 'pico': round(db(pico / 2147483648.0), 1),
        'graves': round(100 * eL / eT, 1) if eT else 0, 'agudos': round(100 * eH / eT, 1) if eT else 0,
        'regioes': regioes(rms50, 0.05)
    }


def regioes(rms, passo, max_regioes=40):
    """Trechos com som: acima de (pico - 35 dB) ou -55 dBFS, juntando buracos < 0,25 s."""
    if not rms:
        return []
    dbs = [db(v) for v in rms]
    lim = max(max(dbs) - 35, -55)
    trechos, ini = [], None
    for i, v in enumerate(dbs + [-200]):
        if v > lim and ini is None:
            ini = i
        elif v <= lim and ini is not None:
            trechos.append([ini, i])
            ini = None
    juntos = []
    for t in trechos:
        if juntos and (t[0] - juntos[-1][1]) * passo < 0.25:
            juntos[-1][1] = t[1]
        else:
            juntos.append(t)
    saida = []
    for a, b in juntos:
        if (b - a) * passo < 0.03:
            continue
        saida.append([round(a * passo, 2), round((b - a) * passo, 2), round(max(dbs[a:b]), 1)])
    return saida[:max_regioes]


# ---------------------------------------------------------------- preparo
def passa_baixa(dados32, canais, taxa, corte, taps=63):
    """FIR passa-baixa (sinc com janela Blackman) feito com audioop: soma de cópias deslocadas."""
    fc = corte / taxa
    if fc >= 0.49:
        return dados32
    m = taps - 1
    h = []
    for n in range(taps):
        x = n - m / 2
        s = 2 * fc if x == 0 else math.sin(2 * math.pi * fc * x) / (math.pi * x)
        w = 0.42 - 0.5 * math.cos(2 * math.pi * n / m) + 0.08 * math.cos(4 * math.pi * n / m)
        h.append(s * w)
    soma = sum(h)
    h = [v / soma for v in h]
    q = W * canais
    pad = bytes(q * (m // 2))
    x = pad + dados32 + pad
    tam = len(dados32)
    saida = bytes(tam)
    for n, c in enumerate(h):
        if abs(c) < 1e-6:
            continue
        pedaco = x[n * q: n * q + tam]
        saida = audioop.add(saida, audioop.mul(pedaco, W, c), W)
    return saida


def reamostrar(dados32, canais, taxa_ent, velocidade=1.0, taxa_sai=TAXA):
    """Troca a taxa para 44 100 Hz. velocidade > 1 = mais curto e mais agudo (tipo fita)."""
    ent_efetiva = taxa_ent * velocidade
    corte = min(20000.0, 0.45 * taxa_sai) / velocidade
    if ent_efetiva > taxa_sai or velocidade != 1.0:
        dados32 = passa_baixa(dados32, canais, taxa_ent, min(corte, 0.45 * taxa_ent))
    if abs(ent_efetiva - taxa_sai) < 0.5:
        return dados32
    out, _ = audioop.ratecv(dados32, W, canais, int(round(ent_efetiva)), taxa_sai, None)
    return out


def medir(dados32, canais, taxa=TAXA):
    """LUFS integrada, momentânea máx e pico de um trecho já preparado.
    Trechos longos (música) são medidos em 22 050 Hz: mesma conta, metade do tempo."""
    meds = []
    longo = len(dados32) // (W * canais) > 20 * taxa
    for i in range(min(2, canais)):
        c = canal(dados32, canais, i)
        t = taxa
        if longo:
            c, _ = audioop.ratecv(c, W, 1, taxa, 22050, None)
            t = 22050
        m = Medidor(t)
        m.somar(para_float(c))
        meds.append(m.fechar())
    lufs, mom = loudness(meds)
    return lufs, mom, db(audioop.max(dados32, W) / 2147483648.0)


def aparar(dados32, canais, limiar_ini=-50, limiar_fim=-55, folga_ini=0.004, folga_fim=0.03, taxa=TAXA):
    """Tira o silêncio do começo e do fim (limiares relativos ao pico)."""
    a = array.array('i')
    a.frombytes(mono(dados32, canais))
    if not a:
        return dados32
    p = max(abs(min(a)), abs(max(a))) or 1
    t1 = p * 10 ** (limiar_ini / 20)
    t2 = p * 10 ** (limiar_fim / 20)
    i0 = next((i for i, v in enumerate(a) if abs(v) > t1), 0)
    i1 = next((len(a) - 1 - i for i, v in enumerate(reversed(a)) if abs(v) > t2), len(a) - 1)
    i0 = max(0, i0 - int(folga_ini * taxa))
    i1 = min(len(a), i1 + int(folga_fim * taxa))
    q = W * canais
    return dados32[i0 * q: i1 * q]


def fade(dados32, canais, ini_s, fim_s, taxa=TAXA):
    """Fade de entrada e de saída (curva cosseno)."""
    a = array.array('i')
    a.frombytes(dados32)
    nq = len(a) // canais
    ni = min(nq, int(ini_s * taxa))
    nf = min(nq, int(fim_s * taxa))
    for k in range(ni):
        g = 0.5 - 0.5 * math.cos(math.pi * k / ni)
        for c in range(canais):
            a[k * canais + c] = int(a[k * canais + c] * g)
    for k in range(nf):
        g = 0.5 - 0.5 * math.cos(math.pi * k / nf)
        j = nq - 1 - k
        for c in range(canais):
            a[j * canais + c] = int(a[j * canais + c] * g)
    return a.tobytes()


def cortar(dados32, canais, max_s, fade_s, taxa=TAXA):
    """Limita a duração: corta em max_s com fade de saída de fade_s."""
    q = W * canais
    n = int(max_s * taxa)
    if len(dados32) // q <= n:
        return dados32, False
    return fade(dados32[:n * q], canais, 0, fade_s, taxa), True


def laco(dados32, canais, mistura_s, taxa=TAXA):
    """Laço sem estalo: os últimos mistura_s segundos entram por cima do começo
    (fade cruzado de potência igual). O resultado fica mistura_s mais curto e
    o fim emenda no começo sem degrau."""
    a = array.array('i')
    a.frombytes(dados32)
    nq = len(a) // canais
    x = min(int(mistura_s * taxa), nq // 3)
    corpo = a[:(nq - x) * canais]
    rabo = a[(nq - x) * canais:]
    for k in range(x):
        t = (k + 0.5) / x
        gi = math.sin(0.5 * math.pi * t)          # começo entrando
        go = math.cos(0.5 * math.pi * t)          # fim saindo
        for c in range(canais):
            i = k * canais + c
            v = corpo[i] * gi + rabo[i] * go
            corpo[i] = int(max(-ESCALA, min(ESCALA, v)))
    return corpo.tobytes()


def limitar(dados32, teto_lin, ataque_s=0.002, soltura_s=0.06, taxa=TAXA):
    """Limitador com antecipação (mono): abaixa só os picos acima do teto, sem distorcer.
    O ganho desce suave ANTES do pico (ataque) e volta devagar (soltura)."""
    from collections import deque
    a = array.array('i')
    a.frombytes(dados32)
    n = len(a)
    teto = teto_lin * 2147483647
    la = max(1, int(ataque_s * taxa))
    # 1) ganho necessário em cada amostra; 2) mínimo nas próximas 2*la amostras (antecipação)
    alvo = [teto / abs(v) if abs(v) > teto else 1.0 for v in a]
    g = [1.0] * n
    fila = deque()
    for i in range(n - 1, -1, -1):
        x = alvo[i]
        while fila and fila[-1][0] >= x:
            fila.pop()
        fila.append((x, i))
        while fila[0][1] > i + 2 * la:
            fila.popleft()
        g[i] = fila[0][0]
    # 3) média móvel de la amostras (a descida vira rampa, sem degrau) e soltura lenta
    rel = math.exp(-1.0 / max(1, soltura_s * taxa))
    soma, atual = float(la), 1.0
    janela = deque([1.0] * la)
    for i in range(n):
        janela.append(g[i])
        soma += g[i] - janela.popleft()
        h = soma / la
        atual = h if h < atual else rel * atual + (1 - rel) * h
        a[i] = int(a[i] * atual)
    return a.tobytes()


def normalizar(dados32, canais, alvo_lufs, teto=TETO_PICO, taxa=TAXA, limite_db=0):
    """Ganho para chegar na loudness alvo sem passar do teto de pico. Se faltar folga,
    o limitador pode cortar até limite_db dos picos (só mono); o resto vira menos volume.
    Devolve (dados, lufs_final, pico_final, limitado_pelo_pico, db_limitados)."""
    lufs, mom, pico = medir(dados32, canais, taxa)
    if lufs <= -100:
        return dados32, lufs, pico, False, 0
    ganho = alvo_lufs - lufs
    reducao = 0.0
    if pico + ganho > teto and limite_db > 0 and canais == 1:
        reducao = min(limite_db, pico + ganho - teto)
        # põe o pico no teto e limita "reducao" dB abaixo dele (o ganho depois sobe tudo);
        # assim nada passa da escala inteira antes do limitador
        tmp = audioop.mul(dados32, W, 10 ** ((teto - pico) / 20))
        dados32 = limitar(tmp, 10 ** ((teto - reducao) / 20))
        lufs, mom, pico = medir(dados32, canais, taxa)
        ganho = alvo_lufs - lufs
    limitado = pico + ganho > teto + 0.05
    if limitado:
        ganho = teto - pico
    out = audioop.mul(dados32, W, 10 ** (ganho / 20))
    # ganho puro: a loudness e o pico mudam exatamente "ganho" dB (não precisa medir de novo)
    return out, lufs + ganho, pico + ganho, limitado, round(reducao, 1)
