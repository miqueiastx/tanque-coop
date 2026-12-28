"""Folha de pecas da garagem nova (v0.39.0): junta num atlas so o que o jogo usa.

  python ferramentas/processar_oficina.py <pasta com pecas.json e pecas.webp> <id do tanque>

Grava assets/garagem/oficina-<id>.webp e troca o bloco "pecas" de data/oficina/<id>.js.
Na folha de origem, a-X e a versao de X sem o soquete: ela fica no lugar de X. O soquete solto sai, porque a torre ja vem com ele.
"""
import json, re, sys
from PIL import Image

LARG, FOLGA = 2000, 3
pasta, tanque = sys.argv[1], sys.argv[2]
P = json.load(open(pasta + '/pecas.json', encoding='utf-8'))
im = Image.open(pasta + '/pecas.webp').convert('RGBA')
alvo = P.pop('_alvo', None)
novas = {k[2:]: v for k, v in P.items() if k.startswith('a-')}
P = {k: novas.get(k, v) for k, v in P.items() if not k.startswith('a-') and k != 'soquete'}

# prateleiras: as mais altas primeiro
pos, x, y, alto = {}, FOLGA, FOLGA, 0
for k in sorted(P, key=lambda n: (-P[n][3], -P[n][2])):
    w, h = P[k][2], P[k][3]
    if x + w + FOLGA > LARG: x, y, alto = FOLGA, y + alto + FOLGA, 0
    pos[k] = (x, y); x += w + FOLGA; alto = max(alto, h)
out = Image.new('RGBA', (LARG, y + alto + FOLGA))
for k, (a, b) in pos.items():
    u, v, w, h = P[k][:4]
    out.paste(im.crop((u, v, u + w, v + h)), (a, b))
out.save('assets/garagem/oficina-%s.webp' % tanque, quality=92, alpha_quality=100, method=6)

linhas, atual = [], '   '
for k in P:
    t = " '%s': [%s]," % (k, ', '.join(map(str, (*pos[k], *P[k][2:]))))
    if len(atual + t) > 168: linhas.append(atual); atual = '   '
    atual += t
linhas.append(atual.rstrip(','))
arq = 'data/oficina/%s.js' % tanque
s = open(arq, encoding='utf-8').read()
s, n = re.subn(r'(\n  pecas: \{\n).*?(\n  \}\n\};)', lambda m: m.group(1) + '\n'.join(linhas) + m.group(2), s, flags=re.S)
assert n == 1, 'bloco pecas nao encontrado em ' + arq
open(arq, 'w', encoding='utf-8', newline='').write(s)
print(out.size, len(P), 'pecas')
