# ============================================================================
# APLICAR — põe no jogo os sons escolhidos na página de escuta.
#   python ferramentas/sons/sons.py aplicar
# Lê sons/escolhas-audio.json e sons/candidatos/manifesto.json, copia SÓ os MP3
# escolhidos para assets/sons/ e escreve data/audio/arquivos.js (a ficha que o
# jogo lê). Evento sem escolha, com "nenhum serve" ou com nota "mantenha o de
# hoje" / "mantém o original" continua com o som sintetizado. Arquivo velho que não é mais usado sai
# de assets/sons/. Também refaz a seção "No jogo" de docs/LICENCAS-AUDIO.md.
# ============================================================================
import json
import os
import shutil
import time
import unicodedata

from sons import RAIZ, SONS, ESCOLHAS, rel

MANIFESTO = os.path.join(SONS, 'candidatos', 'manifesto.json')
PASTA = os.path.join(RAIZ, 'assets', 'sons')
FICHA = os.path.join(RAIZ, 'data', 'audio', 'arquivos.js')

# Evento de música -> faixa do jogo (data/audio/musica.js e data/audio/mistura.js).
FAIXAS = {'musica_menu': 'menu', 'musica_campos': 'campos', 'musica_canion': 'canion', 'musica_neve': 'picos',
          'musica_chefe': 'chefe', 'musica_vitoria': 'vitoria'}
# Nota que pede o som sintetizado (sem ligar para acentos): "mantenha o de hoje", "mantém o original", "deixe o de hoje"...
MANTER = ('mantem', 'mantenha', 'manter', 'deixe o de hoje', 'o de hoje', 'deixe o original')


def manter_hoje(nota):
    n = ''.join(c for c in unicodedata.normalize('NFD', (nota or '').lower()) if not unicodedata.combining(c))
    return any(m in n for m in MANTER)


def js(v):
    return json.dumps(v, ensure_ascii=False)


def aplicar():
    esc = json.load(open(ESCOLHAS, encoding='utf-8'))['eventos']
    man = json.load(open(MANIFESTO, encoding='utf-8'))
    eventos = {e['id']: e for e in man['eventos']}
    atraso = man.get('atrasoMp3', 0)
    efeitos, musica, sinte, avisos, usados = {}, {}, [], [], set()
    os.makedirs(PASTA, exist_ok=True)
    for ev_id, e in esc.items():
        ev = eventos.get(ev_id)
        if not ev:
            avisos.append('%s: não existe mais no manifesto (ignorado)' % ev_id)
            continue
        n = e.get('escolha')
        if not n or e.get('nenhumServe') or manter_hoje(e.get('nota')):
            sinte.append((ev_id, 'nota: ' + e['nota'] if manter_hoje(e.get('nota')) else 'sem escolha'))
            continue
        if n > len(ev['candidatos']):
            avisos.append('%s: escolha %d não existe (o evento tem %d candidatos)' % (ev_id, n, len(ev['candidatos'])))
            continue
        c = ev['candidatos'][n - 1]
        if e.get('arquivo') and e['arquivo'] != c['arquivo']:
            avisos.append('%s: a escolha aponta %s mas o candidato %d é %s (vale o do manifesto)' % (ev_id, e['arquivo'], n, c['arquivo']))
        orig = os.path.join(RAIZ, c['arquivo'])
        if not os.path.exists(orig):
            avisos.append('%s: falta %s (rode "sons.py preparar")' % (ev_id, c['arquivo']))
            continue
        info = {'escolha': n, 'duracao': c['duracao'], 'lufs': c['lufs'], 'pico': c['pico'], 'canais': c['canais'],
                'fonte': c['fonte'], 'licenca': c['licenca']}
        if ev['categoria'] == 'musica':
            faixa = FAIXAS.get(ev_id)
            if not faixa:
                avisos.append('%s: música sem faixa no jogo' % ev_id)
                continue
            nome = 'musica-%s.mp3' % faixa
            la = c.get('laco') or {}
            if la:
                info['laco'] = {'inicio': round(la.get('amostrasInicio', 0) / 44100, 5),
                                'fim': round(la.get('amostrasFim', int(c['duracao'] * 44100)) / 44100, 5),
                                'tipo': la.get('tipo', '')}
            musica[faixa] = dict(arquivo=nome, evento=ev_id, **info)
        else:
            efeito = (ev.get('atual') or '').replace('continuo:', '')
            if not efeito or ':' in efeito:
                avisos.append('%s: evento novo sem som no jogo ainda (precisa de um gancho no código)' % ev_id)
                continue
            nome = efeito + '.mp3'
            if c.get('laco'):     # som contínuo: o arquivo inteiro repete (laço sem estalo feito no preparo)
                info['laco'] = {'inicio': 0, 'fim': round(c['laco'].get('amostras', int(c['duracao'] * 44100)) / 44100, 5)}
            efeitos[efeito] = dict(arquivo=nome, evento=ev_id, **info)
        shutil.copy2(orig, os.path.join(PASTA, nome))
        usados.add(nome)
    # arquivos que ficaram de fora
    for f in os.listdir(PASTA):
        if f.endswith('.mp3') and f not in usados:
            os.remove(os.path.join(PASTA, f))
    total = sum(os.path.getsize(os.path.join(PASTA, f)) for f in usados)
    escrever_ficha(atraso, efeitos, musica, total)
    import licencas
    licencas.secao_no_jogo(efeitos, musica)
    print('aplicado: %d efeitos + %d músicas em assets/sons/ (%.2f MB); %d seguem sintetizados'
          % (len(efeitos), len(musica), total / 1e6, len(sinte)))
    for a in avisos:
        print('AVISO', a)
    return efeitos, musica, sinte, avisos


def escrever_ficha(atraso, efeitos, musica, total):
    L = ['// ============================================================================',
         '// ÁUDIO — ARQUIVOS (sons profissionais escolhidos de ouvido)',
         '// ----------------------------------------------------------------------------',
         '// GERADO por "python ferramentas/sons/sons.py aplicar" a partir de',
         '// sons/escolhas-audio.json. Não edite à mão: escolha na página',
         '// ferramentas/escuta.html, salve e rode "aplicar" de novo.',
         '// Efeito que não está aqui toca o sintetizado (data/audio/efeitos.js).',
         '// Volumes, grupos e variação: data/audio/mistura.js.',
         '//   duracao (s), lufs e pico (dBFS) = medidas do arquivo; laco = trecho que repete',
         '//   (segundos, sem contar o atraso do MP3); fonte/licenca = de onde veio',
         '//   (docs/LICENCAS-AUDIO.md, seção "No jogo").',
         '// ============================================================================',
         'export default {',
         "  pasta: 'assets/sons/',",
         '  // segundos de silêncio que o decodificador põe no começo de cada MP3: o jogo pula',
         '  atrasoMp3: %s,' % js(atraso),
         '  // total dos arquivos: %.2f MB (gerado em %s)' % (total / 1e6, time.strftime('%Y-%m-%d %H:%M')),
         '  efeitos: {']
    for k in sorted(efeitos):
        L.append('    %s: %s,' % (k, js(efeitos[k])))
    L += ['  },', '  // faixa do jogo -> arquivo (menu, campos, canion, picos = Neve, chefe, vitoria)', '  musica: {']
    for k in sorted(musica):
        L.append('    %s: %s,' % (k, js(musica[k])))
    L += ['  }', '};', '']
    with open(FICHA, 'w', encoding='utf-8', newline='\n') as h:
        h.write('\n'.join(L))
    print('gravado', rel(FICHA))


if __name__ == '__main__':
    aplicar()
