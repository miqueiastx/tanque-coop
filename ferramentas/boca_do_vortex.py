# -*- coding: utf-8 -*-
"""Boca do Vórtex: recalcula o campo "boca" das falas dos filmes a partir da gravação.

O campo "boca" (data/historia/filmes*.js) tem 15 números por segundo de voz, de 0 (fechada) a 9 (toda
aberta), tirados do volume da própria gravação. Se a voz mudar, a boca antiga fica fora do tempo: rode isto.

  python ferramentas/boca_do_vortex.py             recalcula e grava todas as falas que têm "boca"
  python ferramentas/boca_do_vortex.py --conferir  só mostra o que mudaria (não grava nada)

Lê os originais em falas/<nome>.wav (WAV, 16 bits, qualquer taxa; ficam fora do git). Não precisa instalar nada.
Fala nova com boca: escreva boca: '' na fala do roteiro e rode o script.
Conta: volume médio (RMS) de cada 1/15 de segundo dividido por 0,2076 x o RMS da fala toda, sem a parte
quebrada e no máximo 9. Assim uma gravação baixa abre a boca tanto quanto uma alta.
"""
import array
import glob
import math
import os
import re
import sys
import wave

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POR_SEGUNDO = 15
DEGRAU = 0.2076          # quanto do volume médio da fala vale um número
FALA = re.compile(r"(fala: '([^']+)'[^\n]*?boca: ')([^']*)(')")


def rms(v):
    return math.sqrt(sum(x * x for x in v) / len(v)) if len(v) else 0.0


def boca(caminho):
    with wave.open(caminho, 'rb') as w:
        if w.getsampwidth() != 2:
            sys.exit('%s: precisa ser WAV de 16 bits' % caminho)
        taxa, canais = w.getframerate(), w.getnchannels()
        som = array.array('h', w.readframes(w.getnframes()))[::canais]
    if sys.byteorder == 'big':
        som.byteswap()
    n = int(len(som) * POR_SEGUNDO / taxa)
    k = taxa / POR_SEGUNDO
    partes = [rms(som[int(i * k):int((i + 1) * k)]) for i in range(n)]
    degrau = DEGRAU * rms(partes) or 1.0
    return ''.join(str(min(9, int(v / degrau))) for v in partes)


def main():
    conferir, achou, mudou = '--conferir' in sys.argv, 0, 0
    for arq in sorted(glob.glob(os.path.join(RAIZ, 'data', 'historia', 'filmes*.js'))):
        with open(arq, encoding='utf-8', newline='') as f:
            antes = f.read()

        def trocar(m):
            nonlocal achou, mudou
            achou += 1
            voz = os.path.join(RAIZ, 'falas', m.group(2) + '.wav')
            if not os.path.exists(voz):
                print('  %-28s sem o original em falas/: ficou como estava' % m.group(2))
                return m.group(0)
            nova = boca(voz)
            igual = nova == m.group(3)
            mudou += not igual
            print('  %-28s %3d números  %s' % (m.group(2), len(nova), 'já estava certa' if igual else 'MUDOU (tinha %d)' % len(m.group(3))))
            return m.group(1) + nova + m.group(4)

        depois = FALA.sub(trocar, antes)
        if depois != antes and not conferir:
            with open(arq, 'w', encoding='utf-8', newline='') as f:
                f.write(depois)
            print('  gravado: ' + os.path.relpath(arq, RAIZ))
    print('%d fala(s) com boca, %d diferente(s)%s' % (achou, mudou, ' (nada gravado)' if conferir and mudou else ''))


if __name__ == '__main__':
    main()
