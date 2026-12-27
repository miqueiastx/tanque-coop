# ============================================================================
# LICENÇAS — escreve docs/LICENCAS-AUDIO.md a partir do manifesto dos candidatos
# (sons/candidatos/manifesto.json) e do índice das bibliotecas. Roda sozinho no
# fim de "sons.py preparar"; também dá para chamar: python ferramentas/sons/sons.py licencas
# Cada arquivo usado como candidato aparece UMA vez, com biblioteca, pacote,
# licença e data do arquivo, e a lista dos eventos em que aparece.
# ============================================================================
import json
import os

from sons import RAIZ, SONS, LICENCAS

DOC = os.path.join(RAIZ, 'docs', 'LICENCAS-AUDIO.md')

CABECALHO = """# Licenças do áudio (bibliotecas profissionais)

> Gerado por `ferramentas/sons/sons.py` (não edite à mão: rode `python ferramentas/sons/sons.py licencas`).
> Lista **todos os arquivos usados como candidatos** na página de escuta (`ferramentas/escuta.html`).
> Quando um som for para o jogo (próxima etapa), esta lista diz de onde ele veio e com que licença.
> **Obrigatório para vender o jogo.**

## As três bibliotecas

| Biblioteca | Pasta (fora do git) | Licença | O que permite | O que NÃO pode |
|---|---|---|---|---|
| **Kenney** (kenney.nl) | `sons/bibliotecas/kenney/` | CC0 1.0 — domínio público (arquivo `License.txt` de cada pacote) | uso pessoal, educacional e comercial; mudar à vontade; crédito não exigido | — |
| **Sonniss — GDC 2026 Game Audio Bundle** (sonniss.com) | `sons/bibliotecas/sonniss-2026/` | "Sonniss #GameAudioGDC Bundle Licensing Agreement" — royalty-free, mundial, não exclusiva (`License - GDC Game Audio.pdf`) | usar e modificar em projetos pessoais e comerciais, sem crédito, sem pagar por uso, em quantos projetos quiser (jogos incluídos) | vender os sons **soltos, como vieram** (só dentro do jogo); dizer que é autor da gravação original; **usar para treinar, desenvolver ou melhorar inteligência artificial** |
| **Pixabay** (pixabay.com/music) | `sons/bibliotecas/musica/<momento>/` | Pixabay Content License | uso comercial em jogo, sem crédito obrigatório, pode editar | vender ou distribuir o arquivo de música **solto** (fora do jogo); usar de forma enganosa ou ofensiva |

Observações:
- Os arquivos originais **não entram no git** (`.gitignore`: `sons/bibliotecas/`), porque não podem ser redistribuídos soltos.
  No jogo vão só as versões tratadas (MP3), embutidas no jogo — o que as três licenças permitem.
- Sonniss: o tratamento feito aqui (cortar, normalizar, mudar a velocidade, misturar) é edição comum de áudio com scripts
  (`ferramentas/sons/audio.py`); nenhum som foi usado para treinar ou alimentar IA. Mantenha assim.
- Pixabay: guarde o nome do arquivo baixado (ele tem o autor e o número da faixa, ex.: `atlasaudio-happy-cartoon-617572`);
  é a prova de onde veio. A data abaixo é a do arquivo no disco (quando foi baixado/copiado).
- Crédito é opcional nas três. Se quiser: "Sons: Kenney (kenney.nl), Sonniss GDC Game Audio Bundle; músicas: Pixabay".

## Vozes da história (assets/falas/)

As falas da história **não vêm destas bibliotecas**: são vozes geradas por IA para o jogo, com texto próprio. A lista (quem fala, texto e
duração), as vozes usadas e o formato ficam em `falas/LEIAME.md`. Na v0.36.0 entraram nove, da fase 5 (Orla do Rio).

"""


def gerar():
    man = json.load(open(os.path.join(SONS, 'candidatos', 'manifesto.json'), encoding='utf-8'))
    idx = {it['id']: it for it in json.load(open(os.path.join(SONS, 'indice-bibliotecas.json'), encoding='utf-8'))['arquivos']}
    usos = {}
    for ev in man['eventos']:
        for n, c in enumerate(ev['candidatos'], 1):
            for f in [c['fonte']] + c.get('camadas', []):
                usos.setdefault(f, []).append('%s#%d' % (ev['id'], n))
    linhas = [CABECALHO]
    for bib in ('kenney', 'sonniss-2026', 'musica'):
        arqs = sorted(f for f in usos if idx.get(f, {}).get('biblioteca') == bib)
        lic = LICENCAS[bib]
        linhas.append('## %s — %d arquivos\n\nFonte: %s · Licença: %s\n' % (lic['fonte'], len(arqs), lic['fonte'], lic['licenca']))
        linhas.append('| Arquivo | Pacote | Data | Usado em (evento#candidato) |\n|---|---|---|---|')
        for f in arqs:
            it = idx[f]
            nome = os.path.basename(f)
            linhas.append('| `%s` | %s | %s | %s |' % (nome.replace('|', '/'), it['pacote'].replace('|', '/'), it.get('data', ''), ', '.join(usos[f])))
        linhas.append('')
    total = sum(len(v) for v in usos.values())
    linhas.append('---\nTotal: %d arquivos de origem em %d usos (manifesto de %s).\n' % (len(usos), total, man.get('gerado', '')))
    antes = open(DOC, encoding='utf-8').read() if os.path.exists(DOC) else ''
    with open(DOC, 'w', encoding='utf-8') as h:
        h.write('\n'.join(linhas))
    print('gravado', os.path.relpath(DOC, RAIZ), '-', len(usos), 'arquivos')
    if NO_JOGO_INI in antes:      # mantém a seção "No jogo" (feita por "aplicar")
        sec = NO_JOGO_INI + antes.split(NO_JOGO_INI, 1)[1].split(NO_JOGO_FIM, 1)[0] + NO_JOGO_FIM
        txt = open(DOC, encoding='utf-8').read()
        i = txt.find('\n## Kenney')
        with open(DOC, 'w', encoding='utf-8') as h:
            h.write(txt[:i] + '\n' + sec + '\n' + txt[i:])
    eventos_doc(man)


NO_JOGO_INI = '<!-- no-jogo:inicio -->'
NO_JOGO_FIM = '<!-- no-jogo:fim -->'


def texto_no_jogo(efeitos, musica):
    """Seção "No jogo": só os arquivos que estão em assets/sons/ (gerada por "aplicar")."""
    L = [NO_JOGO_INI, '## No jogo (assets/sons/) — %d arquivos' % (len(efeitos) + len(musica)), '',
         'Os únicos sons das bibliotecas que vão junto com o jogo publicado. Refeita por `sons.py aplicar`.', '',
         '| Arquivo no jogo | Evento (candidato) | Origem | Licença |', '|---|---|---|---|']
    for k in sorted(efeitos):
        e = efeitos[k]
        L.append('| `assets/sons/%s` | %s (#%d) | `%s` | %s |' % (e['arquivo'], e['evento'], e['escolha'], e['fonte'], e['licenca']))
    for k in sorted(musica):
        e = musica[k]
        L.append('| `assets/sons/%s` | %s (#%d) | `%s` | %s |' % (e['arquivo'], e['evento'], e['escolha'], e['fonte'], e['licenca']))
    L += ['', NO_JOGO_FIM]
    return '\n'.join(L)


def secao_no_jogo(efeitos, musica):
    txt = open(DOC, encoding='utf-8').read() if os.path.exists(DOC) else ''
    novo = texto_no_jogo(efeitos, musica)
    if NO_JOGO_INI in txt:
        a, resto = txt.split(NO_JOGO_INI, 1)
        txt = a + novo + resto.split(NO_JOGO_FIM, 1)[1]
    else:
        i = txt.find('\n## Kenney')
        txt = txt[:i] + '\n' + novo + '\n' + txt[i:] if i >= 0 else txt + '\n' + novo + '\n'
    with open(DOC, 'w', encoding='utf-8', newline='\n') as h:
        h.write(txt)
    print('gravado', os.path.relpath(DOC, RAIZ), '(seção "No jogo")')


def eventos_doc(man):
    """docs/EVENTOS-SOM.md: todos os eventos de som do jogo, onde tocam e os candidatos."""
    import candidatos as C
    cats = man['categorias']
    por_id = {e['id']: e for e in man['eventos']}
    L = ['# Eventos de som do jogo (v0.17.0)', '',
         '> Gerado por `ferramentas/sons/sons.py preparar` a partir de `ferramentas/sons/candidatos.py`.',
         '> "Hoje" = id do som sintetizado em `data/audio/efeitos.js` (ou faixa de `data/audio/musica.js`).',
         '> Candidatos: ouça e escolha em `ferramentas/escuta.html` (veja `docs/COMO-PERSONALIZAR.md`, "Sons profissionais").', '']
    for k, cat in cats.items():
        evs = [e for e in C.EVENTOS if e['categoria'] == k]
        if not evs:
            continue
        L += ['## ' + cat['nome'], '', '| Evento | Hoje | Onde toca | Candidatos |', '|---|---|---|---|']
        for e in evs:
            m = por_id.get(e['id'], {'candidatos': []})
            nomes = '; '.join('%d) %s' % (i, os.path.basename(c['fonte']).rsplit('.', 1)[0][:48]) for i, c in enumerate(m['candidatos'], 1))
            L.append('| **%s** `%s` | %s | %s | %s |' % (e['nome'], e['id'], e['atual'] or '— (mudo)', e['onde'].replace('|', '/'), nomes or '—'))
        L.append('')
    L += ['Ids de `data/audio/efeitos.js` sem uso hoje (nenhuma ficha toca): ' + ', '.join('`%s`' % i for i in C.SEM_USO) + '.', '']
    with open(os.path.join(RAIZ, 'docs', 'EVENTOS-SOM.md'), 'w', encoding='utf-8') as h:
        h.write('\n'.join(L))
    print('gravado docs/EVENTOS-SOM.md')


if __name__ == '__main__':
    gerar()
