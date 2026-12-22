# ============================================================================
# PREPARAR CANDIDATOS — lê ferramentas/sons/candidatos.py (a lista de eventos e
# de candidatos de cada um) e gera, para cada candidato:
#   sons/trabalho/wav/<evento>/<n>.wav   (44 100 Hz, 16 bits, já tratado)
#   sons/candidatos/<evento>/<n>.mp3     (o que a página de escuta toca)
#   sons/candidatos/manifesto.json       (tudo o que a página precisa saber)
# Tratamento de cada efeito (nesta ordem):
#   trecho/região do arquivo -> mono -> passa-baixa + 44 100 Hz (e "vel", se houver)
#   -> tira silêncio -> corta na duração máxima com fade -> fade curto nas pontas
#   (ou laço sem estalo) -> loudness da categoria, com pico no máximo -1 dBFS.
# Música: estéreo, procura um ponto de laço limpo (veja musica.py), normaliza.
# Uso: python ferramentas/sons/sons.py preparar [evento ...]   (sem nada = todos)
# ============================================================================
import json
import os
import subprocess
import time

import audio
import candidatos as C
import musica
from sons import RAIZ, SONS, BIB, LICENCAS, decodificado, rel

WAVS = os.path.join(SONS, 'trabalho', 'wav')
SAIDA = os.path.join(SONS, 'candidatos')
MANIFESTO = os.path.join(SAIDA, 'manifesto.json')
CONVERSOR = os.path.join(RAIZ, 'ferramentas', 'sons', 'converter_lote.ps1')


def indice():
    doc = json.load(open(os.path.join(SONS, 'indice-bibliotecas.json'), encoding='utf-8'))
    return {it['id']: it for it in doc['arquivos']}


PACOTES_K = {'impact': 'kenney_impact-sounds', 'interface': 'kenney_interface-sounds',
             'sci-fi': 'kenney_sci-fi-sounds', 'ui': 'kenney_ui-audio'}


def resolver(f, idx):
    """'K:pacote/nome', 'S:pedaço do nome' ou 'musica/...' -> item do índice."""
    if f.startswith('K:'):
        pac, nome = f[2:].split('/', 1)
        achados = [it for it in idx.values() if it['biblioteca'] == 'kenney' and it['pacote'] == PACOTES_K[pac] and it['nome'] == nome]
    elif f.startswith('S:'):
        parte = f[2:]
        achados = [it for it in idx.values() if it['biblioteca'] == 'sonniss-2026' and parte in it['nome']]
    else:
        achados = [idx[f]] if f in idx else []
    if len(achados) != 1:
        raise ValueError('%s: %s' % (f, 'não achei' if not achados else 'mais de um: ' + ', '.join(a['nome'] for a in achados[:4])))
    return achados[0]


def primeira_amostra(d, canais, limiar=0.001):
    """Segundos até a 1ª amostra acima do limiar (a página usa para achar o atraso do MP3)."""
    import array as _a
    a = _a.array('i')
    a.frombytes(audio.mono(d, canais))
    t = int(limiar * 2147483647)
    for i, v in enumerate(a):
        if v > t or v < -t:
            return round(i / audio.TAXA, 5)
    return 0.0


def fonte_mono(cand, item):
    """Lê o pedaço do candidato (ou de uma camada) já em mono 44 100 Hz."""
    w = audio.Wav(arquivo_fonte(item['id']))
    ini, dur = trecho(cand, item)
    if 'pico' in cand:
        ini, dur = no_pico(w, ini, dur, cand['pico'])
    d = audio.mono(w.ler(ini, dur), w.canais)
    d = audio.reamostrar(d, 1, w.taxa, cand.get('vel', 1.0))
    if cand.get('reverso'):
        import array as _a
        a = _a.array('i')
        a.frombytes(d)
        a.reverse()
        d = a.tobytes()
    return d, ini, dur


def no_pico(w, ini, dur, pico):
    """Acha o quadro de 50 ms mais forte do trecho e devolve [pico - antes, pico + depois]."""
    d = audio.mono(w.ler(ini, dur), w.canais)
    n = max(1, int(w.taxa * 0.05)) * audio.W
    melhor, im = -1, 0
    for k in range(0, len(d) - n, n):
        r = audio.audioop.rms(d[k:k + n], audio.W)
        if r > melhor:
            melhor, im = r, k
    t = ini + im / audio.W / w.taxa
    a = max(ini, t - pico[0])
    return a, min(ini + dur, t + pico[1]) - a


def misturar(base, camada, ganho_db, atraso_s):
    q = audio.W
    off = int(atraso_s * audio.TAXA) * q
    camada = audio.audioop.mul(camada, q, 10 ** (ganho_db / 20))
    tam = max(len(base), off + len(camada))
    base = base + bytes(tam - len(base))
    pedaco = base[off:off + len(camada)]
    pedaco = audio.audioop.add(pedaco, camada[:len(pedaco)], q)
    return base[:off] + pedaco + base[off + len(pedaco):]


# O MP3 do Windows, decodificado pelo Edge/Chrome, sai 529 amostras (12 ms) atrasado e perde o
# mesmo tanto no fim (medido por correlação com o WAV na v0.17.0). A página e o jogo pulam esse
# atraso; aqui o fim ganha um enchimento para nada se perder: silêncio nos sons comuns e, nos
# laços, a continuação do próprio laço (assim o ponto de volta fica dentro do arquivo).
ATRASO_MP3 = 529
ENCHER = 0.1


def enchimento(d, nc, info):
    q = audio.W * nc
    n = int(ENCHER * audio.TAXA)
    laco = info.get('laco')
    if laco:
        ini = laco.get('amostrasInicio', 0)
        return d + d[ini * q:(ini + n) * q]
    return d + bytes(n * q)


def arquivo_fonte(fid):
    c = os.path.join(BIB, fid)
    return c if fid.lower().endswith('.wav') else decodificado(c)


def trecho(cand, item):
    """(início, duração) em segundos do pedaço do arquivo que vira candidato."""
    if 't' in cand:
        a, b = cand['t']
        return a, b - a
    if 'pico' in cand and 'r' not in cand:
        return 0.0, item['duracao']
    regs = item.get('regioes') or [[0, item['duracao'], 0]]
    i = cand.get('r', 0)
    if i >= len(regs):
        raise ValueError('região %d não existe em %s (tem %d)' % (i, item['id'], len(regs)))
    ini, dur, _ = regs[i]
    prox = regs[i + 1][0] if i + 1 < len(regs) else item['duracao']
    folga = cand.get('rabo', 0.35)
    fim = min(prox - 0.02, ini + dur + folga)
    ini = max(0.0, ini - 0.012)
    return ini, max(0.05, fim - ini)


def preparar_efeito(ev, cand, item, cat, idx):
    d, ini, dur = fonte_mono(cand, item)
    camadas = []
    for m in cand.get('mais', []):
        it2 = resolver(m['f'], idx)
        d2, _, _ = fonte_mono(m, it2)
        d2 = audio.aparar(d2, 1)
        d = misturar(d, d2, m.get('ganho', 0), m.get('atraso', 0))
        camadas.append(it2['id'])
    if not cand.get('semAparar'):
        d = audio.aparar(d, 1, limiar_ini=cand.get('limiarIni', -45))
    laco = ev.get('laco', cat.get('laco', False))
    maxd = cand.get('max', ev.get('max', cat.get('max', 2.0)))
    info = {}
    if laco:
        mist = cand.get('mistura', ev.get('mistura', 0.25))
        q = audio.W
        d = d[:int((maxd + mist) * audio.TAXA) * q]
        d = audio.laco(d, 1, mist)
        info['laco'] = {'amostras': len(d) // q}
    else:
        d, cortou = audio.cortar(d, 1, maxd, cand.get('fadeCorte', min(0.35, 0.3 * maxd)))
        d = audio.fade(d, 1, 0.002, cand.get('fade', 0.03))
        if cortou:
            info['cortado'] = True
    alvo = cand.get('alvo', ev.get('alvo', cat['alvo']))
    d, lufs, pico, limitado, reducao = audio.normalizar(d, 1, alvo, limite_db=cand.get('limitador', ev.get('limitador', cat.get('limitador', 3))))
    if reducao:
        info['limitadorDb'] = reducao
    info.update({'trecho': [round(ini, 3), round(ini + dur, 3)], 'duracao': round(len(d) / audio.W / audio.TAXA, 3),
                 'lufs': round(lufs, 1), 'pico': round(pico, 1), 'alvo': alvo})
    if limitado:
        info['limitadoPeloPico'] = True
    for k in ('vel', 'reverso'):
        if k in cand:
            info[k] = cand[k]
    if 'pico' in cand:
        info['janelaNoPico'] = cand['pico']
    if camadas:
        info['camadas'] = camadas
    return d, 1, info


def preparar(filtro):
    """filtro: ids de eventos (vazio = todos). Com '--novos', só faz os candidatos que ainda
    não estão no manifesto (os acrescentados no fim da lista); os já feitos — inclusive os
    que você já ouviu e escolheu — ficam exatamente como estão (mesmo MP3, mesmo número)."""
    so_novos = '--novos' in filtro
    filtro = [f for f in filtro if f != '--novos']
    idx = indice()
    eventos = [e for e in C.EVENTOS if not filtro or e['id'] in filtro]
    antigo = {}
    if (filtro or so_novos) and os.path.exists(MANIFESTO):
        antigo = {e['id']: e for e in json.load(open(MANIFESTO, encoding='utf-8'))['eventos']}
    lista_mp3, saida_ev, problemas = [], {}, []
    t0 = time.time()
    for ev in eventos:
        cat = C.CATEGORIAS[ev['categoria']]
        cands = []
        ja = antigo.get(ev['id'], {}).get('candidatos', []) if so_novos else []
        if so_novos and len(ja) > len(ev['candidatos']):
            raise SystemExit('%s: o manifesto tem mais candidatos que a lista; não apague candidatos, só acrescente no fim' % ev['id'])
        for n, cand in enumerate(ev['candidatos'], 1):
            if n <= len(ja):
                cands.append(ja[n - 1])      # já feito: fica igual
                continue
            try:
                item = resolver(cand['f'], idx)
                if 'duracao' not in item:
                    raise ValueError('fonte sem medida (rode catalogar): ' + item['id'])
                if item['biblioteca'] == 'musica':
                    d, nc, info = musica.preparar_musica(ev, cand, item, arquivo_fonte(item['id']), cat)
                else:
                    d, nc, info = preparar_efeito(ev, cand, item, cat, idx)
                info['inicioSom'] = primeira_amostra(d, nc)
            except Exception as e:
                problemas.append('%s #%d: %s' % (ev['id'], n, e))
                continue
            nome = '%s-%d' % (ev['id'], n)
            wav = os.path.join(WAVS, ev['id'], nome + '.wav')
            mp3 = os.path.join(SAIDA, ev['id'], nome + '.mp3')
            d = enchimento(d, nc, info)
            audio.escrever_wav(wav, d, nc)
            os.makedirs(os.path.dirname(mp3), exist_ok=True)
            kbps = cand.get('kbps', cat.get('kbps', 96)) if nc == 2 or ev['categoria'] == 'musica' else cand.get('kbps', 96)
            lista_mp3.append('%s|%s|%d|%d' % (wav, mp3, kbps, nc))
            lic = LICENCAS[item['biblioteca']]
            cands.append(dict(info, arquivo=rel(mp3), fonte=item['id'], biblioteca=item['biblioteca'], pacote=item['pacote'],
                              licenca=lic['licenca'], canais=nc, kbps=kbps, nota=cand.get('nota', '')))
            if cand.get('novo'):
                cands[-1]['novo'] = cand['novo']
            print('  %-28s #%d  %5.2f s  %6.1f LUFS  pico %5.1f%s' % (ev['id'], n, info['duracao'], info['lufs'], info['pico'],
                                                                     '  (limitado pelo pico)' if info.get('limitadoPeloPico') else ''), flush=True)
        saida_ev[ev['id']] = {k: v for k, v in ev.items() if k != 'candidatos'}
        saida_ev[ev['id']]['candidatos'] = cands
    # MP3 (codificador do Windows), em lote
    if lista_mp3:
        lst = os.path.join(SONS, 'trabalho', 'lista-mp3.txt')
        with open(lst, 'w', encoding='utf-8') as h:
            h.write('\n'.join(lista_mp3))
        r = subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', CONVERSOR, lst],
                           capture_output=True, text=True)
        print(r.stdout.strip(), r.stderr.strip()[:500])
    for e in saida_ev.values():
        for c in e['candidatos']:
            p = os.path.join(RAIZ, c['arquivo'])
            if not c.get('bytes'):
                c['bytes'] = os.path.getsize(p) if os.path.exists(p) else 0
    todos = dict(antigo)
    todos.update(saida_ev)
    ordem = [e['id'] for e in C.EVENTOS if e['id'] in todos]
    doc = {'leia': 'Gerado por ferramentas/sons/sons.py preparar. Não edite: mude ferramentas/sons/candidatos.py. '
                   'atrasoMp3 = segundos de silêncio que o decodificador põe no começo de cada MP3 (pule na hora de tocar); '
                   'cada arquivo tem ~0,1 s de enchimento no fim (laços: continuação do laço).',
           'atrasoMp3': round(ATRASO_MP3 / audio.TAXA, 6),
           'gerado': time.strftime('%Y-%m-%d %H:%M'), 'categorias': C.CATEGORIAS, 'licencas': LICENCAS,
           'eventos': [todos[i] for i in ordem], 'problemas': problemas}
    with open(MANIFESTO, 'w', encoding='utf-8') as h:
        json.dump(doc, h, ensure_ascii=False, indent=1)
    total = sum(c['bytes'] for e in doc['eventos'] for c in e['candidatos'])
    print('eventos %d, candidatos %d, %.1f MB, %.0f s' % (len(doc['eventos']), sum(len(e['candidatos']) for e in doc['eventos']),
                                                          total / 1e6, time.time() - t0))
    for p in problemas:
        print('PROBLEMA', p)
