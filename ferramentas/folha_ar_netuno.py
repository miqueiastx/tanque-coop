# Folha pequena do Kit de mergulho do Netuno para as fases no ar: só as peças que aparecem voando (sem os rotores de água).
# Lê mergulho.webp e PECAS_MERGULHO (src/engine/netuno-quadros.js); grava mergulho-ar.webp e src/engine/netuno-quadros-ar.js.
# Rode de novo quando o desenho do Netuno mudar: python ferramentas/folha_ar_netuno.py
import json, os, re
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PASTA = os.path.join(R, 'assets', 'veiculos', 'netuno')
texto = open(os.path.join(R, 'src', 'engine', 'netuno-quadros.js'), encoding='utf-8').read()
bloco = re.search(r'PECAS_MERGULHO = \{(.*?)\n\};', texto, re.S).group(1)
pecas = {n: json.loads(q) for n, q in re.findall(r'(\w+): (\[\[.*?\]\])', bloco)}
usa = [n for n in pecas if not re.match(r'r\d[mx]$', n)]
folha = Image.open(os.path.join(PASTA, 'mergulho.webp')).convert('RGBA')
LARG, x, y, linha, saida, lugar = 378, 0, 0, 0, {n: [] for n in usa}, []
for n, i in sorted(((n, i) for n in usa for i in range(len(pecas[n]))), key=lambda t: -pecas[t[0]][t[1]][3]):
    q = pecas[n][i]
    if x + q[2] > LARG: x, y, linha = 0, y + linha + 2, 0
    lugar.append((q, x, y)); saida[n].append((i, [x, y, *q[2:]]))
    x += q[2] + 2; linha = max(linha, q[3])
nova = Image.new('RGBA', (LARG, y + linha))
for q, x, y in lugar: nova.paste(folha.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])), (x, y))
nova.save(os.path.join(PASTA, 'mergulho-ar.webp'), quality=90, method=6)
with open(os.path.join(R, 'src', 'engine', 'netuno-quadros-ar.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// GERADO por ferramentas/folha_ar_netuno.py (não editar à mão): as peças do Kit de mergulho que aparecem no ar, numa folha pequena.\n')
    f.write("export const FOLHA_AR = 'assets/veiculos/netuno/mergulho-ar.webp';\nexport const PECAS_AR = {\n")
    f.write(',\n'.join(f'  {n}: {json.dumps([q for _, q in sorted(saida[n])])}' for n in usa) + '\n};\n')
print(nova.size, nova.width * nova.height * 4 / 1e6, 'MB')
