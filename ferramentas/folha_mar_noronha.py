"""Folha pequena do Netuno na agua, so para o filme de vitoria da fase 6.

Le data/historia/quadros-noronha.js e recorta os 8 quadros "nmar" das folhas filme-netuno-1/2.webp
numa folha so (filme-netuno-mar.webp), e escreve data/historia/quadros-noronha-mar.js.
O filme gasta uns 11 MB a menos de imagem aberta. Refazer sempre que as folhas do Netuno mudarem:
    python ferramentas/folha_mar_noronha.py
"""
import json, re
from pathlib import Path
from PIL import Image
RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / 'assets/historia/noronha'
txt = (RAIZ / 'data/historia/quadros-noronha.js').read_text(encoding='utf-8')
qs = json.loads(re.search(r"nmar: \{ folha: 'netuno', q: (\[\[.*?\]\]) \}", txt).group(1))
folhas = [Image.open(PASTA / f'filme-netuno-{i}.webp').convert('RGBA') for i in (1, 2)]
COL, M = 3, 2
L, A = max(q[3] for q in qs) + M, max(q[4] for q in qs) + M
nova, novos = Image.new('RGBA', (L * COL, A * -(-len(qs) // COL))), []
for i, q in enumerate(qs):
    x, y = i % COL * L, i // COL * A
    nova.paste(folhas[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4])), (x, y))
    novos.append([0, x, y, *q[3:]])
nova.save(PASTA / 'filme-netuno-mar.webp', quality=92, method=6, exact=False)
(RAIZ / 'data/historia/quadros-noronha-mar.js').write_text(
    "// Gerado por ferramentas/folha_mar_noronha.py: não editar. Os quadros \"nmar\" do Netuno numa folha só (filme de vitória da fase 6).\n"
    "export const FOLHAS_MAR = ['assets/historia/noronha/filme-netuno-mar.webp'];\n"
    f"export const NMAR = {{ folha: 'netuno-mar', q: {json.dumps(novos, separators=(',', ':'))} }};\n", encoding='utf-8', newline='\n')
print(nova.size, round(nova.width * nova.height * 4 / 1e6, 1), 'MB aberta')
