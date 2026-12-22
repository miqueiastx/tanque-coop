# ============================================================================
# FERRAMENTA DE SONS — prepara os candidatos de som profissional para a página
# de escuta (ferramentas/escuta.html). NÃO mexe no jogo.
#
# As bibliotecas ficam fora do git, em sons/bibliotecas/ (veja docs/LICENCAS-AUDIO.md):
#   kenney/        CC0 (OGG)
#   sonniss-2026/  GDC 2026 Game Audio Bundle (WAV 24 bits, 48–192 kHz)
#   musica/<momento>/  Pixabay (MP3)
#
# Comandos (rode na pasta do projeto):
#   python ferramentas/sons/sons.py servir        servidor local da página de escuta
#                                                 (http://127.0.0.1:8140/ferramentas/escuta.html)
#                                                 e da página que decodifica OGG/MP3
#   python ferramentas/sons/sons.py catalogar     mede todas as bibliotecas e grava
#                                                 sons/indice-bibliotecas.json (+ .tsv)
#   python ferramentas/sons/sons.py preparar      faz os candidatos (lista em
#                                                 ferramentas/sons/candidatos.py) em
#                                                 sons/candidatos/ + manifesto.json e
#                                                 refaz docs/LICENCAS-AUDIO.md
#   python ferramentas/sons/sons.py preparar --novos   só os candidatos acrescentados no fim (os já
#                                                 ouvidos ficam iguais)
#   python ferramentas/sons/sons.py aplicar       põe no jogo os sons escolhidos (assets/sons/ +
#                                                 data/audio/arquivos.js)
#   python ferramentas/sons/sons.py licencas      só refaz docs/LICENCAS-AUDIO.md
#
# OGG e MP3: o Python não lê. Com o servidor ligado, abra
#   http://127.0.0.1:8140/ferramentas/sons/decodificar.html
# no navegador: ele decodifica cada arquivo (44 100 Hz, 16 bits) e grava o WAV em
# sons/trabalho/decodificado/. Depois rode "catalogar" de novo.
# ============================================================================
import json
import shutil
import os
import sys
import time
import subprocess
import urllib.parse
from concurrent.futures import ProcessPoolExecutor
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import audio  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(AQUI))
SONS = os.path.join(RAIZ, 'sons')
BIB = os.path.join(SONS, 'bibliotecas')
DECOD = os.path.join(SONS, 'trabalho', 'decodificado')
INDICE = os.path.join(SONS, 'indice-bibliotecas.json')
ESCOLHAS = os.path.join(SONS, 'escolhas-audio.json')
PORTA = 8140

LICENCAS = {
    'kenney': {'licenca': 'CC0 1.0 (domínio público)', 'fonte': 'Kenney (kenney.nl)',
               'uso': 'uso comercial livre, crédito não exigido'},
    'sonniss-2026': {'licenca': 'Sonniss GDC Game Audio Bundle — royalty-free', 'fonte': 'Sonniss.com — GDC 2026 Game Audio Bundle',
                     'uso': 'uso comercial em jogos, sem crédito, sem pagamento por uso; não revender os arquivos soltos'},
    'musica': {'licenca': 'Pixabay Content License', 'fonte': 'Pixabay (pixabay.com/music)',
               'uso': 'uso comercial em jogo, crédito não exigido; não revender/distribuir o arquivo solto'},
}


def rel(p):
    return os.path.relpath(p, RAIZ).replace('\\', '/')


def listar_bibliotecas():
    """Todos os arquivos de áudio das bibliotecas: (caminho, biblioteca, pacote)."""
    saida = []
    pre = audio.longo(BIB)[:-len(BIB)] if os.name == 'nt' else ''
    for raiz, _, arqs in os.walk(audio.longo(BIB)):
        raiz = raiz[len(pre):]
        for a in sorted(arqs):
            ext = a.lower().rsplit('.', 1)[-1]
            if ext not in ('wav', 'ogg', 'mp3'):
                continue
            if a.lower() == 'preview.ogg':
                continue
            c = os.path.join(raiz, a)
            partes = os.path.relpath(c, BIB).replace('\\', '/').split('/')
            bib = partes[0]
            if bib == 'sonniss-2026':
                pacote = partes[2] if len(partes) > 3 else partes[1]
            else:
                pacote = partes[1] if len(partes) > 2 else ''
            saida.append((c, bib, pacote))
    return saida


def decodificado(c):
    """Onde fica o WAV decodificado de um OGG/MP3."""
    r = os.path.relpath(c, BIB)
    return os.path.join(DECOD, os.path.splitext(r)[0] + '.wav')


def _medir(args):
    c, bib, pacote = args
    ext = c.lower().rsplit('.', 1)[-1]
    item = {'id': os.path.relpath(c, BIB).replace('\\', '/'), 'biblioteca': bib, 'pacote': pacote,
            'nome': os.path.splitext(os.path.basename(c))[0], 'formato': ext,
            'bytes': os.path.getsize(audio.longo(c)), 'data': time.strftime('%Y-%m-%d', time.localtime(os.path.getmtime(audio.longo(c))))}
    alvo = c if ext == 'wav' else decodificado(c)
    if not os.path.exists(audio.longo(alvo)):
        item['pendente'] = 'decodificar (abra ferramentas/sons/decodificar.html com o servidor ligado)'
        return item
    try:
        w = audio.Wav(alvo)
        m = audio.medir_arquivo(w)
        if ext != 'wav':
            m['origemDecodificada'] = rel(alvo)
        item.update(m)
    except Exception as e:  # arquivo estranho: registra e segue
        item['erro'] = str(e)
    return item


def catalogar():
    lista = listar_bibliotecas()
    antigo = {}
    if os.path.exists(INDICE):
        for it in json.load(open(INDICE, encoding='utf-8'))['arquivos']:
            antigo[it['id']] = it
    fazer, prontos = [], []
    for c, bib, pac in lista:
        i = os.path.relpath(c, BIB).replace('\\', '/')
        a = antigo.get(i)
        if a and 'lufs' in a and a.get('bytes') == os.path.getsize(audio.longo(c)):
            prontos.append(a)
        else:
            fazer.append((c, bib, pac))
    # os maiores primeiro (dividem melhor entre os processos)
    fazer.sort(key=lambda t: -os.path.getsize(audio.longo(t[0])))
    print('arquivos: %d (já medidos: %d, a medir: %d)' % (len(lista), len(prontos), len(fazer)), flush=True)
    ini = time.time()
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) - 1)) as ex:
        for n, it in enumerate(ex.map(_medir, fazer, chunksize=1), 1):
            prontos.append(it)
            if n % 20 == 0 or n == len(fazer):
                print('  %d/%d  (%.0f s)' % (n, len(fazer), time.time() - ini), flush=True)
    prontos.sort(key=lambda it: it['id'])
    resumo = {}
    for it in prontos:
        r = resumo.setdefault(it['biblioteca'], {'arquivos': 0, 'bytes': 0, 'segundos': 0.0, 'pendentes': 0})
        r['arquivos'] += 1
        r['bytes'] += it['bytes']
        r['segundos'] = round(r['segundos'] + it.get('duracao', 0), 1)
        r['pendentes'] += 1 if 'pendente' in it or 'erro' in it else 0
    doc = {
        'leia': 'Índice das bibliotecas de som (sons/bibliotecas/, fora do git). Gerado por '
                'ferramentas/sons/sons.py catalogar. lufs = loudness integrada (BS.1770, ±0,5 dB); '
                'lufsMomMax = maior loudness em 400 ms; pico em dBFS; graves/agudos = %% da energia '
                'abaixo de 200 Hz / acima de 3 kHz; regioes = [início s, duração s, pico dB] dos trechos com som.',
        'licencas': LICENCAS, 'resumo': resumo, 'arquivos': prontos}
    with open(INDICE, 'w', encoding='utf-8') as h:
        json.dump(doc, h, ensure_ascii=False, indent=0)
    with open(INDICE[:-5] + '.tsv', 'w', encoding='utf-8') as h:
        h.write('biblioteca\tpacote\tnome\tduracao_s\ttaxa\tcanais\tlufs\tpico_dbfs\tgraves%\tagudos%\tregioes\tarquivo\n')
        for it in prontos:
            h.write('\t'.join(str(x) for x in (it['biblioteca'], it['pacote'], it['nome'], it.get('duracao', ''), it.get('taxa', ''),
                                                it.get('canais', ''), it.get('lufs', ''), it.get('pico', ''), it.get('graves', ''),
                                                it.get('agudos', ''), len(it.get('regioes', [])), it['id'])) + '\n')
    print('gravado', rel(INDICE), json.dumps(resumo, ensure_ascii=False))


# ---------------------------------------------------------------- servidor local
class Pagina(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):
        if '/sons-api/' in (self.path or ''):
            sys.stderr.write('%s\n' % (fmt % args))

    def responder(self, codigo, obj):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/sons-api/decodificar':
            faltam = []
            for c, _, _ in listar_bibliotecas():
                if not c.lower().endswith('.wav') and not os.path.exists(decodificado(c)):
                    faltam.append({'origem': '/' + rel(c), 'destino': rel(decodificado(c))})
            return self.responder(200, faltam)
        return super().do_GET()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        corpo = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        if u.path == '/sons-api/gravar':
            destino = os.path.normpath(os.path.join(RAIZ, q.get('caminho', [''])[0]))
            if not destino.startswith(DECOD + os.sep) or not destino.lower().endswith('.wav'):
                return self.responder(403, {'erro': 'só grava WAV em sons/trabalho/decodificado/'})
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            with open(destino, 'wb') as h:
                h.write(corpo)
            return self.responder(200, {'ok': rel(destino), 'bytes': len(corpo)})
        if u.path == '/sons-api/escolhas':
            try:
                obj = json.loads(corpo.decode('utf-8'))
            except Exception:
                return self.responder(400, {'erro': 'JSON inválido'})
            # cópia do arquivo anterior antes de gravar por cima (sons/trabalho/escolhas-anteriores/)
            if os.path.exists(ESCOLHAS):
                pasta = os.path.join(SONS, 'trabalho', 'escolhas-anteriores')
                os.makedirs(pasta, exist_ok=True)
                shutil.copy2(ESCOLHAS, os.path.join(pasta, time.strftime('escolhas-%Y%m%d-%H%M%S.json')))
            with open(ESCOLHAS, 'w', encoding='utf-8') as h:
                json.dump(obj, h, ensure_ascii=False, indent=2)
            return self.responder(200, {'ok': rel(ESCOLHAS)})
        return self.responder(404, {'erro': 'não existe'})


def servir(porta=PORTA):
    s = ThreadingHTTPServer(('127.0.0.1', porta), Pagina)
    print('Página de escuta: http://127.0.0.1:%d/ferramentas/escuta.html  (Ctrl+C para parar)' % porta, flush=True)
    s.serve_forever()


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'servir':
        servir(int(sys.argv[2]) if len(sys.argv) > 2 else PORTA)
    elif cmd == 'catalogar':
        catalogar()
    elif cmd == 'preparar':
        import preparar
        import licencas
        preparar.preparar(sys.argv[2:])
        licencas.gerar()
    elif cmd == 'aplicar':
        import aplicar
        aplicar.aplicar()
    elif cmd == 'licencas':
        import licencas
        licencas.gerar()
    else:
        print('use: python ferramentas/sons/sons.py servir | catalogar | preparar [evento ...] | aplicar | licencas')
