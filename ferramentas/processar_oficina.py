"""Folhas de pecas da garagem nova (v0.39.0; v0.41.0: tres tanques e as armas numa folha so).

  python ferramentas/processar_oficina.py <pasta com pecas-<tanque>.json e .webp> tatu|lebre|jabuti|armas ...

Tanque: grava assets/garagem/oficina-<id>.webp com as pecas dele SEM as armas, e troca os blocos "alvo" e "pecas" de data/oficina/<id>.js.
armas: junta as cinco armas (cada uma tirada da folha do tanque de origem) em assets/garagem/oficina-armas.webp e troca os mesmos
blocos de data/oficina/armas.js. As posicoes das armas sao contadas a partir do ENCAIXE delas na torre (EIXO), que cada tanque
diz onde fica (campo "eixo"): por isso a mesma peca serve nos tres.
Na folha de origem, a-X e a versao de X sem o anel da torre: ela fica no lugar de X. O anel solto (soquete) so entra na folha do
tanque que nao o tem pintado na torre (Lebre).
"""
import json, re, sys
from PIL import Image

LARG, FOLGA = 2000, 3
EIXO = {'tatu': (782, 325), 'lebre': (780, 248), 'jabuti': (834, 261)}
DONO = {'canhao': 'tatu', 'metra': 'tatu', 'raio': 'tatu', 'dupla': 'lebre', 'pesado': 'jabuti'}
COM_ANEL = ('lebre',)
pasta = sys.argv[1]
arma_de = lambda n: next((a for a in DONO if re.fullmatch(r'(?:[aboni]-)*%s-\d' % a, n)), None)


def ler(tanque):
    """(pecas ja sem o anel da torre, alvo, imagem)"""
    P = json.load(open('%s/pecas-%s.json' % (pasta, tanque), encoding='utf-8'))
    im = Image.open('%s/pecas-%s.webp' % (pasta, tanque)).convert('RGBA')
    alvo = P.pop('_alvo', {})
    P = {k: v for k, v in P.items() if not k.startswith('_')}
    novas = {k[2:]: v for k, v in P.items() if k.startswith('a-')}
    return {k: justa(im, novas.get(k, v)) for k, v in P.items() if not k.startswith('a-')}, alvo, im


def justa(im, v):
    """tira a sobra vazia em volta do desenho (um pontinho quase invisível longe dele aumentava o recorte)"""
    u, w, l, a = v[:4]
    b = im.crop((u, w, u + l, w + a)).split()[3].point(lambda t: 255 * (t > 40)).getbbox()
    e, c, d, f = b[0], b[1], l - b[2], a - b[3]
    if max(e, c, d, f) <= 4: return v
    e, c, d, f = (max(0, q - 2) for q in (e, c, d, f))
    return [u + e, w + c, l - e - d, a - c - f, *([v[4] + e, v[5] + c] if len(v) > 5 and (v[4] or v[5]) else v[4:])]


def bloco(itens):
    linhas, atual = [], '   '
    for t in itens:
        if len(atual + t) > 168: linhas.append(atual); atual = '   '
        atual += t
    linhas.append(atual.rstrip(','))
    return '\n'.join(linhas)


def gravar(nome, P, alvo):
    """P: {nome: (imagem, [x, y, l, a, X, Y])}"""
    pos, x, y, alto = {}, FOLGA, FOLGA, 0
    for k in sorted(P, key=lambda n: (-P[n][1][3], -P[n][1][2])):   # prateleiras: as mais altas primeiro
        w, h = P[k][1][2:4]
        if x + w + FOLGA > LARG: x, y, alto = FOLGA, y + alto + FOLGA, 0
        pos[k] = (x, y); x += w + FOLGA; alto = max(alto, h)
    out = Image.new('RGBA', (LARG, y + alto + FOLGA))
    for k, (a, b) in pos.items():
        im, (u, v, w, h) = P[k][0], P[k][1][:4]
        out.paste(im.crop((u, v, u + w, v + h)), (a, b))
    out.save('assets/garagem/oficina-%s.webp' % nome, quality=92, alpha_quality=100, method=6)
    arq = 'data/oficina/%s.js' % nome
    s = open(arq, encoding='utf-8').read()
    for campo, texto in (('alvo', bloco(" '%s': [%s, %s]," % (k, *v) for k, v in alvo.items())),
                         ('pecas', bloco(" '%s': [%s]," % (k, ', '.join(map(str, (*pos[k], *P[k][1][2:])))) for k in P))):
        s, n = re.subn(r'(\n  %s: \{\n).*?(\n  \})' % campo, lambda m: m.group(1) + texto + m.group(2), s, count=1, flags=re.S)
        assert n == 1, 'bloco %s nao encontrado em %s' % (campo, arq)
    open(arq, 'w', encoding='utf-8', newline='').write(s)
    print(nome, out.size, len(P), 'pecas')


for alvo_nome in sys.argv[2:]:
    if alvo_nome != 'armas':
        P, alvo, im = ler(alvo_nome)
        gravar(alvo_nome, {k: (im, v) for k, v in P.items() if not arma_de(k) and (k != 'soquete' or alvo_nome in COM_ANEL)},
               {k: v for k, v in alvo.items() if not arma_de(k)})
        continue
    G, A = {}, {}
    for t, (ex, ey) in EIXO.items():
        P, alvo, im = ler(t)
        for k, v in P.items():
            if DONO.get(arma_de(k)) == t: G[k] = (im, v if k.startswith('i-') else [*v[:4], v[4] - ex, v[5] - ey])
        A.update({k: [v[0] - ex, v[1] - ey] for k, v in alvo.items() if DONO.get(arma_de(k)) == t})
    gravar('armas', G, A)
