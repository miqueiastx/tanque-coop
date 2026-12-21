# -*- coding: utf-8 -*-
"""
EXPORTAR PEÇAS PARA REPINTAR (v0.14.3): gera a folha com as peças POR CÓDIGO de um veículo,
para serem repintadas fora do jogo (veja imagens/LEIAME.md, "Repintar peças de veículo").

    python ferramentas/processar_cenario.py exportar-pecas tita
    (ou: python ferramentas/exportar_pecas.py tita [--sem-abrir])

As peças são desenhadas pelo próprio jogo (o desenho é JavaScript), então o script:
  1. sobe um servidor local só para isto (127.0.0.1, porta livre), servindo a pasta do projeto;
  2. abre no navegador padrão a página ferramentas/exportar-pecas.html?veiculo=<id>;
  3. a página desenha a folha e manda de volta a imagem e o mapa;
  4. o script grava os dois em imagens/pecas/ e termina.
Com --sem-abrir, só mostra o endereço (abra você mesmo).

Saídas (NÃO vão para o git, como as outras imagens de imagens/):
  imagens/pecas/<id>-folha-para-repintar.png    folha 5120x2880, fundo magenta #FF00FF, sem texto
  imagens/pecas/<id>-montado-referencia.png     (v0.14.4) o veículo montado, grande, fundo magenta
  imagens/pecas/<id>-folha-para-repintar.json   mapa: caixa de cada peça na folha, caixa em metros
                                                e máscara (PNG da peça original, em base64)
Só usa a biblioteca padrão.
"""
import functools
import http.server
import os
import re
import sys
import threading
import webbrowser
from urllib.parse import urlparse, parse_qs

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = os.path.join(RAIZ, 'imagens', 'pecas')
ESPERA = 180   # segundos esperando a página mandar a folha
NOME_OK = re.compile(r'^[a-z0-9-]+-(folha-para-repintar\.(png|json)|montado-referencia\.png)$')


def exportar_pecas(veiculo='tita', abrir=True):
    recebidos = set()
    pronto = threading.Event()

    class Pedido(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def end_headers(self):
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()

        def do_POST(self):
            u = urlparse(self.path)
            nome = (parse_qs(u.query).get('nome') or [''])[0]
            if u.path != '/salvar' or not NOME_OK.match(nome) or not nome.startswith(veiculo + '-'):
                self.send_response(403); self.end_headers(); return
            corpo = self.rfile.read(int(self.headers.get('Content-Length', 0)))
            os.makedirs(PASTA, exist_ok=True)
            with open(os.path.join(PASTA, nome), 'wb') as f:
                f.write(corpo)
            print('  gravado imagens/pecas/%s (%.0f KB)' % (nome, len(corpo) / 1024))
            recebidos.add(nome)
            self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
            if len(recebidos) >= 3:
                pronto.set()

    servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Pedido, directory=RAIZ))
    url = 'http://127.0.0.1:%d/ferramentas/exportar-pecas.html?veiculo=%s' % (servidor.server_address[1], veiculo)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    print('exportar peças para repintar (%s):' % veiculo)
    print('  página: %s' % url)
    if abrir:
        webbrowser.open(url)
    else:
        print('  (abra o endereço acima no navegador)')
    ok = pronto.wait(ESPERA)
    servidor.shutdown()
    if not ok:
        sys.exit('  a página não mandou a folha em %d s (veja a página: ela também tem links para baixar)' % ESPERA)
    print('  pronto. Repinte a folha e salve como imagens/pecas/%s-folha-repintada.png (mesmo tamanho ou mesma proporção),' % veiculo)
    print('  depois rode: python ferramentas/processar_cenario.py repintura %s' % veiculo)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    exportar_pecas(args[0] if args else 'tita', abrir='--sem-abrir' not in sys.argv)
