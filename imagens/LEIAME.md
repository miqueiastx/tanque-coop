# Pasta `imagens/` — originais de arte (fora do git)

Só este LEIAME entra no repositório. As imagens ficam apenas na máquina de
quem as criou (são grandes e não são usadas diretamente pelo jogo).

```
imagens/
  cenarios/            VIRAM ASSETS DO JOGO (processadas pelo script)
    campos/
      fundo-ceu-montanhas.jpg      céu + cordilheira → camada de fundo
      meio-campos-com-moinho.jpg   campos com moinho → camada do meio
      meio-campos-sem-moinho.jpg   campos sem moinho → camada do meio
      objetos-folha.jpg            folha de objetos em fundo magenta
    canion/                        fase 2 (Cânion Dourado)
      fundo.jpg                    céu dourado, mesas e arcos ao longe → camada de fundo
      meio.jpg                     dunas, cactos, arco de pedra, estradinha; topo magenta → camada do meio
      objetos-folha.jpg            casa de adobe (inteira e destruída), caixa d'água, saguaro,
                                   cacto redondo, moita seca, roda de carroça, pedra grande,
                                   pedra pequena, barril, placa — fundo magenta
    neve/                          fase 3 (Picos Gelados)
      fundo.jpg                    céu azul-gelo com aurora, montanhas nevadas → camada de fundo
      meio.jpg                     pinheiros, lago congelado, pedras; topo magenta → camada do meio
      objetos-folha.jpg            cabana (inteira e destruída), pinheiro grande, pinheiro pequeno,
                                   boneco de neve, cristal de gelo, pedra nevada grande e pequena,
                                   trenó, cerca — fundo magenta
    ponte/                         fase 4 (Terceira Ponte), PNG
      fundo-continuo.png           céu, cidade distante e água (1104x756, já emendado) → camada de fundo
      fundo.png                    o mesmo sem emenda, só de reserva (não é usado)
      meio.png                     costa com o morro e o convento, água embaixo; topo magenta → camada do meio
      objetos-folha.png            2 fileiras de 5: carro, van, ônibus, barreira, poste / cones, placa em branco,
                                   barril, pneus, caixa de pesca; fundo magenta
      pilar.png                    um pilar da ponte, topo plano, fundo magenta
      abertura.png                 pintura da ponte inteira: ainda NÃO usada (história da fase)
    base-1-inteira ... base-5-ruina  BASE ESPERANÇA da fase bônus (v0.19.0), fundo magenta, um prédio por
                                   imagem → assets/bonus/base-esperanca-<estágio>.webp
  garagem/                         tela da GARAGEM (menu principal > Garagem)
    hangar.jpg (ou .jpeg)          interior de hangar com a plataforma giratória vazia no centro
                                   → só convertido para WebP, sem recorte
  historia/                        QUADROS DA HISTÓRIA (v0.8.0) → assets/historia/<nome>.webp
    abertura-01 … abertura-04      abertura (antes da fase 1, na primeira vez)
    vitoria-colosso                depois de vencer o Colosso (fase 1)
    vitoria-fortaleza              depois de vencer a Fortaleza (fase 2)
    vitoria-mamute                 depois de vencer o Mamute (fase 3)
  personagens/                     RETRATOS (v0.14.1) em fundo MAGENTA, uma expressão por vista
    retrato-vortex.jpeg            esquerda = normal (debochado), direita = bravo (com fumacinhas)
    retrato-aurora.jpeg            esquerda = feliz, direita = preocupada (determinada)
                                   → assets/historia/retratos/<id>-<expressão>.webp
    aurora, vortex                 fichas antigas em fundo branco (só usadas se não houver retrato-<id>)
  pecas/                           PEÇAS DE VEÍCULO EM IMAGEM (v0.14.1, TESTE) → assets/veiculos/
    tita-pecas.jpeg                peças do Titã soltas em fundo magenta (3/4, sem rótulos)
    tita-folha-para-repintar.png   (v0.14.3) GERADA: peças do Titã por código, para repintar
    tita-folha-para-repintar.json  GERADO: mapa da folha (caixas e máscaras); não apague
    tita-folha-repintada.png       a folha REPINTADA (você salva aqui) → assets/veiculos/tita-repintada.webp
  logo/                            LOGOTIPO OFICIAL (v0.10.1) → assets/logo/
    logo.jpeg                      "STEEL FAUNA" em aço e dourado, fundo magenta #FF00FF
  referencias/         SÓ MODELO DE DESENHO — NÃO entram no jogo
    tanque-jogador.jpg   referência do Tatu (verde, robô de olhos ciano)
    tanque-inimigo.jpg   referência dos inimigos (vermelho-escuro, espinhos)
    drone.jpg            referência do Beija-Flor
    tanque-jabuti.jpg    referência do Jabuti (pesado: casco de tartaruga areia/oliva, saias, robô laranja)
    tanque-lebre.jpg     referência da Lebre (leve: azul e branco com faixas, aerofólio, cano duplo)
    helicoptero.jpeg     referência do helicóptero do especial do Tatu (v0.7.1)
    chefe-colosso.jpeg, chefe-fortaleza.jpeg, chefe-mamute.jpeg   referências dos chefões (v0.8.0)
```
(As imagens podem ter a extensão `.jpeg` — o script aceita as duas.)

## Cenários
`python ferramentas/processar_cenario.py` lê `imagens/cenarios/<id>/` (campos,
canion, neve e ponte) e gera `assets/cenarios/<id>/*.webp` e `data/cenarios/<id>.js`.
Para um só: `python ferramentas/processar_cenario.py neve`. Rode de novo sempre
que trocar uma imagem (mesmo nome de arquivo). Fundo magenta puro (#FF00FF)
onde deve ficar transparente. Provas (emendas, bordas ampliadas, objetos) vão
para `capturas/processamento/` (fora do git).

Nomes dos objetos gerados (o que a ficha do mapa usa):

| cenário | objetos |
|---|---|
| campos | casa, casa-destruida*, arvore, cipreste, arbusto, cerca, pedra-grande, pedra-pequena, feno, placa |
| canion | casa-adobe, casa-adobe-destruida*, caixa-dagua, saguaro, cacto-redondo, moita-seca, roda-carroca, pedra-grande, pedra-pequena, barril, placa |
| ponte | carro, van, onibus (e as três `-destruido*`/`-destruida*`), barreira, poste, cones, placa, barril, pneus, caixa, pilar |
| neve | cabana, cabana-destruida*, pinheiro-grande, pinheiro-pequeno, boneco-neve, cristal-gelo, pedra-grande, pedra-pequena, treno, cerca |

\* versões destruídas: aparecem quando uma explosão derruba a casa (`data/destruicao.js`).

Camadas geradas: campos → `montanhas`, `campos`, `campos-sem-moinho`,
`campos-alternado`; canion e neve → `fundo`, `meio`, `meio-alternado`.
O "alternado" junta a imagem do meio inteira com um trecho dela SEM o elemento
marcante (moinho, arco de pedra, lago), para ele não aparecer duas vezes na
mesma tela.

**Mapa de fases (v0.31.0):** `imagens/cenarios/mapa/panorama.png` (16:9) vira `assets/cenarios/mapa/panorama.webp`, 1920x1080, com
`python ferramentas/processar_cenario.py mapa`. `proposta-tela-fases.png` é só a referência aprovada da tela: não entra no jogo.

**Ponte (v0.30.0):** a receita `ponte` guarda só `fundo` e `meio-alternado`. O convento aparece uma vez a cada 1464 px da imagem; o
trecho sem ele junta as duas pontas da costa. O script também iguala o tom da água dos dois lados do morro, estica a água para
baixo e pinta a última linha de uma cor só, para emendar com a cor que o jogo põe embaixo (`preencherAbaixo` no mapa). As versões
destruídas do carro, da van e do ônibus são feitas pelo script (vidros pretos, queimado, teto amassado).

**Fundo contínuo (v0.21.1):** se existir `fundo-continuo.png` na pasta do cenário, ela vai direto para a camada
distante, sem emenda e sem carimbos. Precisa repetir de ponta a ponta: a última coluna encosta na primeira, sem
degrau (1344x756, fundo opaco). Hoje os quatro cenários usam uma. Apague ou renomeie para voltar ao modo antigo,
descrito a seguir: as pontas de `fundo.jpg` são sobrepostas (o que pode cortar nuvens e picos) e, no
fundo do cânion, os dois arcos pequenos ao longe são cobertos
por um trecho de paredão da própria imagem ("carimbos" no script), para o arco
grande do meio ser o único. Se trocar uma imagem, confira essas posições
(em px da imagem original) na receita `CENARIOS` do script.

## Chefões
`python ferramentas/processar_cenario.py chefes` (script: `ferramentas/processar_chefes.py`)
lê `imagens/chefes/<id>.jpeg` (perfil virado para a ESQUERDA, fundo magenta #FF00FF) e:

- recorta o magenta com limpeza de franja: "quanto de magenta" = min(R, B) − G; borda
  semitransparente com a cor descontaminada. Branco, gelo e azul claro (G alto) nunca
  somem — o gelo do Mamute fica inteiro;
- separa as PARTES descritas em `data/chefes/partes/<id>.js` (canos, morteiro, nichos,
  rodas, faixa da esteira, metade de cima/de baixo do casco) num atlas
  `assets/chefes/<id>.webp` e escreve `data/chefes/imagens.js` (GERADO);
- provas em `capturas/processamento/chefes/`: recorte sobre fundo escuro e claro, partes
  marcadas e o atlas.

No jogo (v0.22.0), o atlas é copiado uma vez para uma tela no tamanho certo antes da luta; o arquivo
não muda e não é preciso gerar nada de novo.

**Colosso de lado (v0.24.0)**: vem de `imagens/pecas/` (fora do git), PNG 1344x756, fundo #FF00FF, olhando para a ESQUERDA,
as duas na mesma posição: `colosso-perfil` (completo) e `colosso-sem-canos` (sem os dois canhões e o tubo do morteiro).
A segunda só completa o que os canos escondiam; o furo redondo das bases não vai para o jogo. A imagem antiga
(`imagens/chefes/colosso.jpeg`) continua usada pela reserva `colosso-antigo`.

**Mamute de lado (v0.26.0)**: também de `imagens/pecas/`, mesmo tamanho e fundo: `mamute-perfil` (completo) e
`mamute-sem-canos` (sem o canhão nem os dois tubos do morteiro). Aqui a segunda imagem é a base do mantelete e do morteiro: o
canhão, com a luva, é desenhado por cima. O fundo deixou um fio roxo no gelo e na neve; o script tira (`limparRoxo`). A imagem
antiga (`imagens/chefes/mamute.jpeg`) continua usada pela reserva `mamute-antigo`.

Para trocar um chefe: mesma imagem/nome, ajuste os pontos da ficha de partes, rode o
script. Detalhes em `docs/COMO-PERSONALIZAR.md` ("Chefe desenhado por IMAGEM").

## Garagem
`python ferramentas/processar_cenario.py garagem` converte `imagens/garagem/hangar.jpg`
em `assets/garagem/hangar.webp` (mesmo tamanho, sem recorte nem emenda) e gera
`data/cenarios/garagem.js` (camada `hangar`). A posição e o tamanho da plataforma
giratória na imagem (onde o tanque aparece) ficam em `data/garagem.js`: se trocar
a imagem, confira esses números.

**Vitrines (v0.9.0)**: `imagens/garagem/vitrine-tatu.jpeg`, `vitrine-jabuti.jpeg`, `vitrine-lebre.jpeg`
e `vitrine-drone.jpeg` (e, depois, coruja, abelha e `vitrine-tita.jpeg` — v0.13.0) (veículo de lado, virado para a direita, fundo magenta #FF00FF) viram
`assets/garagem/vitrine-<nome>.webp` recortados, e o script gera `data/garagem-vitrines.js`.
Veículo sem imagem aparece na garagem desenhado por código. Para trocar ou acrescentar uma
imagem, basta rodar o mesmo comando e fazer commit de `assets/garagem/` e `data/garagem-vitrines.js`.
Tamanho e posição na tela: `data/garagem.js`, bloco `vitrine`.

`imagens/historia/titulo.jpeg` é o fundo da tela de título e do menu (céu livre no alto, no centro,
para o logotipo); é processada junto com os quadros da história.

Refeita na v0.10.1 (a tela do Vórtex mostra um robô com espiral).

## Logotipo
`python ferramentas/processar_cenario.py logo` recorta `imagens/logo/logo.jpeg` (fundo magenta
#FF00FF, com limpeza de franja e corte justo) e gera `assets/logo/logo.webp` (tamanho original,
para o título), `assets/logo/logo-menu.webp` (720 px, para menu e ativação) e
`data/logo-imagens.js`. O jogo escolhe o menor arquivo que basta para o tamanho na tela. Posição e
largura em cada tela: `data/ui.js` (`titulo.logo`, `menu.logo`, `ativacao.logo`). Se a imagem não
carregar, aparece o logotipo desenhado por código. Prova da borda: `capturas/processamento/logo/`.

## História (quadros e retratos)
`python ferramentas/processar_cenario.py historia` processa tudo da história (o script
de verdade é `ferramentas/processar_historia.py`; ele também converte as falas, veja
`falas/LEIAME.md`):

- **Quadros**: cada imagem de `imagens/historia/` vira `assets/historia/<nome>.webp`
  (WebP qualidade 84; largura até 1920 — imagens menores ficam do tamanho que estão).
- **Retratos (v0.14.1)**: `imagens/personagens/retrato-<id>.jpeg` (fundo MAGENTA, uma vista por
  expressão, lado a lado) tem o magenta recortado com limpeza de franja; cada vista vira
  `assets/historia/retratos/<id>-<expressão>.webp` (transparente, até 480 px de altura). A ordem
  das vistas → expressões fica em `EXPRESSOES` no script (vortex: normal, bravo; aurora: feliz,
  preocupada). Para outra expressão, acrescente uma vista à imagem e um nome na lista, e o
  retrato em `data/historia/personagens.js` (`retratos`). As fichas antigas em fundo branco
  (`<id>.jpeg`) só são usadas se não houver `retrato-<id>`. Provas sobre fundo escuro e claro
  em `capturas/processamento/historia/`.
- O script escreve `data/historia/arquivos.js` (tamanhos e durações, GERADO).

**Como trocar um quadro** (ex.: as vitórias provisórias): salve a imagem nova com o
MESMO nome em `imagens/historia/` (`.jpg`, `.jpeg` ou `.png`, de preferência 16:9),
rode `python ferramentas/processar_cenario.py historia` e faça commit de
`assets/historia/` e `data/historia/arquivos.js`. Nenhum código muda. O movimento de
câmera de cada quadro (zoom e deslizamento) fica na ficha da cena em
`data/historia/` — confira se o enquadramento ainda faz sentido com a imagem nova.
Para um quadro NOVO (outro nome), acrescente-o também na lista `quadros` da ficha da cena.

## Base Esperança em cinco estágios (fase bônus, v0.19.0)
`python ferramentas/processar_cenario.py base` (script `ferramentas/processar_base.py`) recorta o fundo magenta de
`imagens/cenarios/base-1-inteira`, `base-2-dano-leve`, `base-3-danificada`, `base-4-critica` e `base-5-ruina` e gera um
arquivo por estágio, `assets/bonus/base-esperanca-<estágio>.webp`, mais `data/bonus/base-imagens.js` (GERADO). São
arquivos separados para o jogo manter na memória só o estágio atual e o próximo. Provas: `capturas/processamento/base/`.

A ficha do recorte é `data/bonus/partes/base-esperanca.js`: a imagem de cada estágio e a limpeza. A mancha de terra das
imagens 4 e 5 é tirada usando a silhueta da 3 como molde (`limparChao`), com os tijolos e a laje na lista `manter`; o
buraco na garagem da 5 é preenchido por `sombra`. **Para trocar uma imagem**: mesmo nome, mesmo tamanho e o prédio no
mesmo lugar, SEM terra no chão (aí `limparChao` nem é preciso). Rode o script e confira na ficha
`data/bonus/base-esperanca.js` a `ancora`, os pontos de fumaça (`saidas`) e as linhas de `neve`.

## Titã: design novo (v0.14.4)
Desde a v0.14.4 o Titã por código é um desenho novo, feito a partir da vitrine
(`imagens/garagem/vitrine-tita.jpeg`): o mesmo robô visto de perfil, com 34 peças pré-desenhadas
(motor: `src/engine/arte-tita-novo.js`). O desenho antigo continua na ficha:
`visual.robo.design: 'antigo'` em `data/veiculos/tita.js` (até o coordenador aprovar o novo).

Peças (o "n" 0 = lado da frente, 1 = lado de trás, mais escuro): tronco (placas de peito, recorte da
cabine com o piloto), mochila (2 bocais), quadril, saia em 3 placas (frente, lado, trás), cabeça
(visor ciano, antena, "orelha" lateral), lançador (6 pontas), e para cada lado: ombreira grande,
braço, cotovelo, antebraço (o da frente com propulsores no pulso; o de trás com um cilindro),
mão/punho (placas nos nós dos dedos), coxa, joelheira, canela (propulsor na panturrilha),
calcanhar, dedos do pé, junta, e o pistão de cada membro em 2 partes (cilindro e haste).
Cada peça tem uma extensão escondida dentro da junta, para não abrir fresta quando dobra.
Juntas e movimento secundário: `docs/COMO-PERSONALIZAR.md` (Como criar um veículo novo).

## Titã pintado: de onde vem cada peça (v0.15.0; padrão desde a v0.15.1)
O Nano Banana não acerta peças soltas de perfil. O que funciona:
1. a **folha de giro** (`imagens/pecas/tita-turnaround.jpeg`): a vista do MEIO é um perfil exato;
2. **editar essa vista lateral** pedindo para tirar o braço (`imagens/pecas/tita-lateral-sem-braco.jpeg`):
   a edição mantém o ângulo, então as duas imagens ficam na mesma escala e alinhadas (o script confere).

Fundo magenta #FF00FF nas duas. `python ferramentas/processar_cenario.py pintado` (script
`ferramentas/processar_pintado.py`, ficha `data/veiculos/partes/tita-pintado.js`) recorta as peças nas
juntas do esqueleto e gera `assets/veiculos/tita-pintado.webp` (atlas) + `data/veiculos/pecas-pintadas.js`
(peças e esqueleto em metros). Provas: `capturas/processamento/pintado/`.

| Peça | Imagem |
|---|---|
| tronco (com cabine, piloto, mochila e cintura), cabeça, lançador (9 pontas), placa do quadril, coxa, joelho, joelheira, canela (com propulsor), tornozelo, calcanhar, dedos | `tita-lateral-sem-braco` |
| ombreira em camadas, braço, cotovelo, antebraço (propulsores e cabos), punho | vista do meio de `tita-turnaround` (o braço sai pela DIFERENÇA entre as duas imagens) |

A perna e o braço de trás são cópias mais escuras das da frente (a perna de trás que aparece na arte foi
deixada fora dos recortes). Onde a arte não tem a parte escondida da junta, o script pinta por baixo uma cor
lisa escura (`preencher` na ficha): embaixo do lançador, cintura embaixo da placa do quadril, pescoço, coxa
embaixo da placa e do joelho, topo da canela, embaixo da canela e do calcanhar no pé, topo do braço embaixo
da ombreira, antebraço embaixo do cotovelo. `--ver-preenchimento` pinta essas partes de vermelho vivo para
conferir onde aparecem. A imagem opcional `tita-pecas-da-lateral.jpeg` não é usada.

**Acabamento como num rig (v0.15.1):**
- **Bordas de corte com contorno**: onde a peça foi separada do resto da arte (do lado de fora havia arte,
  não magenta), o script pinta uma linha marrom escura na espessura da linha da arte (`contorno` na ficha:
  cor e largura em pixels). A borda natural da arte já tem a linha dela. As partes completadas também
  ganham essa linha na borda.
- **Máscaras suaves**: polígonos desenhados 4x maiores e reduzidos; a máscara do braço (diferença entre
  as imagens) é alisada e desfocada de leve, sem degraus.
- **Joelheira presa na canela** (como na arte). Atrás dela, a coxa tem uma **caixa redonda do joelho**
  (círculo cinza escuro com contorno): quando o joelho dobra, aparece como a peça mecânica da junta, em vez
  de um buraco. Antes ela girava no meio entre coxa e canela e, na caminhada, ficava "flutuando".
- **Tamanho**: `escala` 12% maior que na v0.15.0; a origem é calculada para a sola (`juntas.sola`) cair no
  chão do jogo (`chao`).
- **Lançador**: gira no encaixe da arte (`juntas.lancador`) e os mísseis saem do centro da boca
  (`bocaLancador`), não mais da "torre" da física.

Trocar a arte: gere uma folha de giro nova, edite a vista do meio sem o braço, salve as duas com os mesmos
nomes, confira as juntas (pixels) na ficha e rode o script. O Titã pintado é o padrão
(`visual.modo: 'pintado'` em `data/veiculos/tita.js`); o desenho por código fica de reserva (`'codigo'`
na ficha ou a chave "Titã por código" do laboratório, `?lab=1`).

## Pintar um drone: passo a passo (v0.19.0; Abelha, Beija-flor e Coruja pintados)
O drone é montado por DIFERENÇA entre versões da MESMA arte: cada imagem tem uma coisa a menos, no mesmo
tamanho e no mesmo lugar (1344x756, fundo magenta #FF00FF). O que está numa e não está na outra vira peça.

| Arquivo da Abelha | O que é | De lá sai |
|---|---|---|
| `garagem/vitrine-abelha.jpeg` | a arte original, com 2 mini-abelhas voando | mini-abelha (original menos limpa) |
| `pecas/abelha-limpa.jpeg` | sem as mini-abelhas e sem o brilho verde | arma, suporte (limpa menos sem-arma) |
| `pecas/abelha-sem-arma.jpeg` | a anterior, sem arma, suporte e mangueira | pás das hélices (sem-arma menos sem-hélices) |
| `pecas/abelha-sem-helices.jpeg` | a anterior, sem pás e sem borrão; motores mantidos | corpo |

Imagens dos outros dois (a original em .jpeg, as demais em .png; os dois formatos servem). Edite sempre a imagem
ANTERIOR, uma coisa por vez, pedindo "mantenha todo o resto exatamente igual, mesmo tamanho e posição":
- **Beija-flor**: `beija-flor-limpa` (sem efeitos), `beija-flor-sem-arma`, `beija-flor-sem-helices`.
- **Coruja**: `coruja-limpa` (sem as chamas dos jatinhos), `coruja-sem-arma` (sem a luneta), `coruja-sem-asas`.

Passo a passo (exemplo: `beija-flor`):
1. Salve as imagens em `imagens/pecas/`. O script recusa se o corpo não coincidir.
2. Copie `data/suportes/partes/abelha-pintado.js` para `beija-flor-pintado.js`, troque `imagens` e meça em pixels:
   polígono folgado de cada peça (a diferença faz o recorte fino), pivô e boca da arma, olhos, discos das
   hélices. O ângulo em que a arma aponta na arte é MEDIDO pelo script e descontado no jogo.
3. Rode `python ferramentas/processar_cenario.py pintado-drone beija-flor` e confira as provas em
   `capturas/processamento/drone-beija-flor/` (`medidas.png` e as peças sobre fundo claro e escuro).
4. Na ficha do drone: `import pecasPintadas from './pecas-pintadas-beija-flor.js'` e, em `aparencia`,
   `modo: 'pintado'`, `pintado: pecasPintadas`, `piscarOlhos`, `brilhoCura` e `piscar` (veja a Abelha).
5. Para voltar ao desenho por código: `modo: 'codigo'` ou a chave "Drones por código" do laboratório.

O que a Abelha ensinou:
- O disco rosado do giro NÃO é recortado (`fundo: 'disco'` tira o rosado das pás); o jogo desenha o disco.
- O suporte fica parado por cima da arma e esconde o encaixe. O pedaço da arma atrás dele é completado (`estender`).
- A mangueira é desenhada pelo jogo, porque precisa esticar quando a arma gira.
- Peças obrigatórias no motor: `corpo` e `arma`; suporte, hélices, asas, olhos, mangueira e portinha são opcionais.

O que o Beija-flor e a Coruja ensinaram (v0.21.0; campos opcionais do arquivo de partes, quem não usa não muda):
- **Arma da mesma cor do que está atrás** (cinza sobre cinza): a diferença abre buracos. `semDiferenca: true` usa só o
  polígono, traçado rente à linha escura; `contornar: true` faz a linha em volta da parte completada.
- **Arma atrás de uma perna e na frente da outra**: a perna da frente vira a peça `suporte` (desenhada por cima); a
  de trás fica no corpo. O pedaço da arma escondido é completado com `estender` (agora também para a esquerda).
- **Entalhe no cubo do motor** quando as pás saem: `retoques: [{ poligono, cor }, { linha, largura }]` tapa.
- **Arma em perspectiva**: `arma.eixo: [[x, y], [x, y]]` (dois pontos no meio do cano) no lugar da medida automática.
  `arma.aumento` desenha a arma maior que na arte (Beija-flor: 1.2, para ler na TV).
- **Asas** (`asas: [{ peca, eixo, lado, frente, chama }]`): `eixo` é o ombro; a asa de trás precisa de `emendar`, que a
  continua por baixo do corpo para não abrir vão ao bater. A chama do jatinho é desenhada pelo jogo.
- **Olho-câmera** (`olhoMira`): um reflexo do jogo anda dentro do vidro para onde a mira aponta; o vidro é da arte.
- `franjaSuave: true` tira só o tom magenta da borda, sem trocar a cor (não serrilha cinzas claros).

## Pintar uma torre ou uma aeronave (v0.23.0)
Como nos drones: versões da MESMA arte (1344x756, fundo #FF00FF, virada para a direita), cada uma com uma coisa a menos.

| Imagens em `pecas/` | O que sai delas |
|---|---|
| `torre-canhao`, `torre-canhao-cupula-lisa` | cano (da primeira); base, cúpula e lâmpada (da lisa) |
| `torre-metralhadora`, `torre-metralhadora-cupula-lisa` | o mesmo; os dois canos são uma peça só |
| `helicoptero-limpo`, `helicoptero-sem-helices` | pá do rotor, rotor de cauda; corpo com as hastes |
| `bombardeiro-limpo`, `bombardeiro-sem-helices` | pás das duas hélices; corpo, cones, bandeja e tampa da baia |
| `jato-limpo` | corpo (os dois jatos da formação usam a mesma imagem) |

1. Salve as imagens. Os pares precisam coincidir pixel a pixel; o script confere.
2. As medidas ficam em `data/torres/partes/<torre>-pintado.js` e `data/apoio/partes/<aeronave>-pintado.js`, em pixels e
   comentadas: polígonos, eixo do cano, boca, lâmpada, seteira, rotor, hélices, saída do tiro, turbina e olhos.
3. Rode `python ferramentas/processar_cenario.py pintado-torre torre-canhao` ou `pintado-aereo helicoptero` e olhe as provas em
   `capturas/processamento/` (peças sobre fundo claro e escuro).
4. Na ficha: `modo: 'pintado'` e `pintado: <import>`. Para voltar: `modo: 'codigo'` ou as chaves "Torres por código" e
   "Apoio aéreo por código" do laboratório.

O que esta leva ensinou:
- **Cano**: o encaixe curvo da arte só serve num ângulo. `montar` descarta o encaixe e estica o tubo até o eixo, atrás da cúpula.
- **Lâmpada**: o clarão vermelho pintado é apagado (`apagar`, `tingir`); aceso, apagado e piscando são do jogo.
- **Boca do cano**: tem de cair em `corpo.comprimentoCano` da ficha. O jogo avisa ao abrir se fugir mais de 7%.
- **Torres parecidas**: a gola da metralhadora foi puxada para o laranja (`trocar`) para não se confundir com o canhão.
- **Porta de bombas**: `tampa` pinta a barriga fechada; a bandeja aberta é a da arte.

## Formiga-bomba (v0.27.0)
Duas versões da MESMA arte em `pecas/` (PNG 1344x756, fundo #FF00FF, virada para a direita):

| Imagem | O que sai dela |
|---|---|
| `formiga-sem-rodas` | o corpo inteiro, com os braços e os cubos |
| `formiga-perfil` | uma roda só (a da frente, a única sem o corpo por cima); o jogo repete e gira |

Medidas em `data/veiculos/partes/formiga-pintado.js` (centros das rodas, luz, olho, escapamento, escala). Rode
`python ferramentas/processar_cenario.py pintado-bomba formiga`; as provas ficam em `capturas/processamento/bomba-formiga/`.
- **Braço de trás**: na versão sem rodas ele termina num corte reto. A roda da frente cobre o corte; por isso a roda
  desenhada só sobe e desce até `visual.curso` (0,12 m) na ficha.
- **`reducao: [2, 5]`**: a arte é bem maior que a formiga na tela; sem reduzir no script, os gomos do pneu serrilham.

## Mosquito-robô (v0.29.0)
Duas versões da MESMA arte em `pecas/` (PNG 1344x756, fundo #FF00FF, virada para a direita, tudo na mesma posição):

| Imagem | O que sai dela |
|---|---|
| `mosquito-sem-asas` | o corpo inteiro e o disco da dobradiça, que cobre a raiz da asa da frente |
| `mosquito-perfil` | as duas asas: o que é diferente entre as duas imagens |

Medidas em `data/veiculos/partes/mosquito-pintado.js` (dobradiças, disco, ferrão, olho, barriga, escala). Rode
`python ferramentas/processar_cenario.py pintado-voador mosquito`; as provas ficam em `capturas/processamento/voador-mosquito/`.
- **Ordem do desenho**: asa de trás, corpo, asa da frente, disco.
- **As asas se cruzam na arte**: cada uma sai de um contorno (`area`); se a da frente vier com uma tira da outra, aperte o contorno.
- **Ferrão**: aponta uns 37 graus para baixo na arte; o jogo gira o corpo para ele apontar para o drone.

## Pintar um tanque: passo a passo (v0.16.0; Tatu pintado)
O tanque é montado com peças recortadas de TRÊS imagens da mesma vista lateral (mesmo tamanho, mesma
escala e posição nas três; fundo magenta #FF00FF), em `imagens/pecas/` (fora do git):

| Arquivo | O que é | De lá sai |
|---|---|---|
| `<id>-turnaround.jpeg` | folha de giro com 3 vistas; só a do MEIO é usada (perfil virado para a direita, cano na horizontal) | torre (com a escotilha), cano, piloto, antena |
| `<id>-sem-torre.jpeg` | a mesma vista do meio sem torre/cano/piloto/antena (com o anel da torre no casco) | rodas, roda dentada, polia, roletes e um trecho reto dos elos |
| `<id>-casco-puro.jpeg` | a mesma vista sem torre E sem rodas/esteira (fundo do casco e braços da suspensão) | casco |

A torre sai da DIFERENÇA entre a folha de giro e a vista sem torre; rodas e esteira, entre a vista sem
torre e o casco puro. Cada roda é um círculo e GIRA no jogo. A esteira não é recortada inteira: o script
guarda um trecho reto dos elos (com os dentes) e o jogo faz a textura correr em volta das rodas — a parte
de cima pré-desenhada em vários deslocamentos por elo (o quadro só escolhe qual), a parte de baixo em
poucos trechos retos que seguem as rodas de apoio (suspensão). Bordas de corte ganham a linha marrom
escura da arte; partes escondidas que podem aparecer (o cano dentro do mantelete, a borda da torre sob as
mãos do piloto) são pintadas por baixo com cor lisa (`preencher`).

Passo a passo para o próximo tanque (ex.: `jabuti`):
1. Gere as três imagens no Nano Banana (prompts abaixo) e salve como `imagens/pecas/jabuti-turnaround.jpeg`,
   `jabuti-sem-torre.jpeg` e `jabuti-casco-puro.jpeg`. Confira que as três têm o mesmo tamanho e que o
   tanque está no mesmo lugar (o script recusa se não estiverem alinhadas).
2. Copie `data/veiculos/partes/tatu-pintado.js` para `jabuti-pintado.js` e meça em pixels: retângulo da
   vista, polígonos de torre/piloto/antena/cano, pivô e boca do cano, base da antena, olho do piloto,
   centro e raio de cada roda (e o raio do MEIO dos elos em volta dela), sola da esteira, um trecho reto
   dos elos com número inteiro de elos. `escala`: metros por pixel para a arte caber no casco da ficha;
   `chao` = `rodas.alturaY - rodas.raio` da ficha do tanque.
3. Rode `python ferramentas/processar_cenario.py pintado-tanque jabuti` (ou com `--ver-preenchimento` para
   ver as partes completadas em vermelho). Confira as provas em `capturas/processamento/pintado-jabuti/`:
   `medidas-semTorre.png` mostra os círculos das rodas (azul) e o caminho da esteira (vermelho) sobre a
   arte; `medidas-original.png`, os polígonos e as juntas; `pecas.png`, as peças soltas.
4. Na ficha do tanque (`data/veiculos/jabuti.js`): `import pecasPintadas from './pecas-pintadas-jabuti.js'` e,
   no bloco `visual`, `modo: 'pintado'` e `pintado: pecasPintadas`. Pronto: o motor monta sozinho.
5. Para voltar ao desenho por código: `modo: 'codigo'` ou a chave "Tanques por código" do laboratório.

O que o Jabuti ensinou (v0.16.2) — confira antes de medir o próximo (Lebre):
- **Nomes de rodagem**: `guia` é a roda da ESQUERDA da imagem e `motriz` a da DIREITA (só para o caminho
  da esteira; não importa qual é a dentada). Roletes de retorno escondidos: `roletes: []`.
- **Saia por cima das rodas**: se o casco cobre o alto das rodas e da esteira, crie a peça `saia` (fonte
  `casco`, polígono da parte do casco que fica na frente das rodas, `semContorno`). O motor desenha a saia
  DEPOIS das rodas, e o script completa a parte escondida de cada roda girando a parte visível
  (`simetria`, em graus, por roda: 45 para 8 raios/furos, 30 para a dentada de 12 dentes). A esteira de
  cima é gerada mesmo assim (aparece ao capotar e nas pontas).
- **Cubos no casco puro**: dois círculos pequenos nos lugares da dentada/polia na imagem do casco puro são
  parte do casco (ficam por baixo das rodas) — não meça como roda.
- **Esteira inclinada ou sem trecho reto limpo**: `esteira.girar: { centro, graus }` gira a vista sem torre
  antes de recortar; `repetirElo: true` repete o PRIMEIRO elo do trecho (elos tortos na arte); `cortarCores`
  apaga cores que não são elo (magenta, casco) nas linhas fora da faixa. O passo medido pelo script é só
  informativo.
- **Opcionais**: `antena` (sem ela, nem peça nem junta), `escotilha`, `olho2` (o segundo olho também pisca;
  qualquer junta `olho*`). Peças obrigatórias: casco, torre, piloto, cano.
- **Escala** (corrigido na v0.16.3): a escala da arte segue a ORDEM DE TAMANHO abaixo, não a caixa física.

O que a Lebre ensinou (v0.16.3):
- **Cano duplo**: os dois canos são UMA peça (`cano`) girando no pivô do mantelete; `boca` é o ponto entre
  as bocas (de onde o tiro sai: a metralhadora não alterna os canos) e `bocas: [[x, y], [x, y]]` põe um
  clarão menor em cada boca. `preencher` com uma barra para cada cano (não um bloco).
- **Escapamento**: junta `escape` (boca do cano de escape): a fumacinha e as chamas do Nitro saem dali (sem
  ela, do ponto do desenho por código).
- **Aerofólio**: peça `asa` (fonte `casco`) + junta `asa` (base dos suportes); tire a asa do casco e da
  saia (`menos: ['asa']`). Vibra só em alta velocidade (`visual.asaVibra` na ficha do tanque, radianos).
- **Esteira só embaixo**: quando a de cima fica sob a saia e a de baixo é reta, `girar` 180° em volta do
  meio de UM elo limpo (entre duas rodas, sem roda por cima) e `repetirElo`. Passo inteiro (Lebre: 24).
- **Piloto e torre**: a torre é desenhada DEPOIS do piloto; um `preencher` embaixo do piloto vira uma faixa
  por cima dele. Termine o polígono do piloto na borda da torre (só as mãos passam).
- **Fio roxo no contorno de um cenário** (v0.21.0): o pixel transparente continuava magenta por baixo e o WebP espalhava
  essa cor para a borda. O script agora dá aos pixels invisíveis a cor da vizinhança (`sem_borda_roxa`).
- **Franja roxa** (magenta misturado na borda do JPEG): o script troca pela cor do contorno sozinho.

O que o Rinoceronte e o Besouro ensinaram (v0.20.0; inimigos, mesmo script e mesmo motor):
- **Imagens**: `.jpeg`, `.jpg` ou `.png`, com os nomes `rinoceronte-turnaround`, `-sem-torre`, `-casco-puro` (e o
  mesmo para `besouro`). A arte olha para a DIREITA; o jogo espelha sozinho quando o inimigo anda para a esquerda.
- **Roda dentada com os dentes à mostra**: `guia.dentes: { de, ate, angulo: [a, b] }`. A esteira esconde metade dos
  dentes na arte; o script copia em volta da roda o setor limpo entre os ângulos `a` e `b` (graus, sentido horário a
  partir da direita, de meio dente a meio dente, sobre o fundo magenta).
- **Cubos da suspensão** que só existem na vista sem torre: `casco.sobrepor` (círculos e polígonos de outra imagem
  colados no casco).
- **Dois escapamentos**: junta `escapes: [[x, y], [x, y]]` (a fumacinha alterna), além de `escape`.
- **Roletes**: o raio `esteira` precisa deixar o alto do rolete um fio ACIMA da reta entre a roda da esquerda e a da
  direita; se ficar abaixo, a linha vermelha da prova dá uma volta inteira no rolete.
- **Colar do mantelete**: no `cano`, inclua o colar que sai da torre; ele gira junto e não abre buraco com a mira alta.

**Ordem de tamanho dos tanques** (decisão de v0.16.3; a criança tem de ver quem é leve e quem é pesado):
Tatu (inicial) < Lebre (leve: mais comprida que o Tatu) < Jabuti (pesado: claramente maior) < Titã.
Inimigos (v0.20.0): Besouro claramente menor que o Tatu; Rinoceronte um pouco maior que o Tatu e menor que o Jabuti.
A caixa física e os números NÃO mudam; muda só `escala` na ficha de partes. A arte pode passar um pouco
da caixa física (Jabuti: ~0,35 m de cada lado). Escalas atuais (m por pixel): Tatu 0,0072, Lebre 0,0072,
Jabuti 0,0092, Rinoceronte 0,0084, Besouro 0,0059. Ao fazer um tanque novo, compare na captura de escala (Tatu, Lebre, Jabuti, Titã, Colosso).

Prompts de referência no Nano Banana (os do coordenador não estão gravados no projeto: troque por eles
quando quiser; o que importa é o resultado descrito):
1. **Folha de giro**: "Folha de personagem (turnaround) de um tanque de guerra cartunesco [descrição do
   tanque], estilo de jogo 2D desenhado à mão com contorno marrom escuro, três vistas lado a lado na mesma
   escala: frente, perfil exato virado para a direita com o cano na horizontal (no meio) e traseira. Piloto
   robô saindo da escotilha aberta, antena. Fundo magenta puro #FF00FF, sem sombra no chão, sem texto."
2. **Sem torre** (editar a imagem 1): "Na vista do meio, remova a torre, o cano, o piloto, a escotilha e a
   antena; deixe o anel da torre no topo do casco. Não mude mais nada: mesmo tamanho, mesma posição,
   mesmas rodas e esteira. Apague as outras duas vistas (fundo magenta #FF00FF)."
3. **Casco puro** (editar a imagem 2): "Remova também todas as rodas, a roda dentada, a polia, os roletes e
   a esteira, mostrando a parte de baixo do casco e os braços da suspensão. Não mude mais nada: mesmo
   tamanho e mesma posição do casco; fundo magenta #FF00FF."

## Repintar peças de veículo (v0.14.3; folha maior na v0.14.4)
Caminho para trocar a pintura do Titã sem mexer na forma: as peças desenhadas por código viram uma
folha, a folha é repintada fora do jogo (à mão ou com IA) e volta recortada pela forma ORIGINAL.

1. **Exportar**: `python ferramentas/processar_cenario.py exportar-pecas tita`. O script sobe um
   servidor local só para isso e abre o navegador em `ferramentas/exportar-pecas.html`; a página
   desenha as peças e o script grava `imagens/pecas/tita-folha-para-repintar.png` (5120x2880, fundo
   magenta #FF00FF, sem texto; peças ~5,5x o tamanho de jogo, cada uma na pose neutra, com espaço
   entre elas; no canto de baixo à direita o Titã montado, parado, como referência), a imagem
   `tita-montado-referencia.png` (só o Titã montado, grande, fundo magenta) e o mapa
   `tita-folha-para-repintar.json` (caixa de cada peça na folha, caixa em metros e a máscara, um
   PNG da peça original). Com `--sem-abrir` ele só mostra o endereço. Se o script não receber, a
   página mostra links para baixar os três arquivos. O mapa
   guarda o design de onde a folha saiu (`design`: 'novo' ou 'antigo').
2. **Repintar**: pinte por cima de cada peça SEM mudar a forma nem o lugar; o fundo continua
   magenta. Salve como `imagens/pecas/tita-folha-repintada.png` (também `.jpg`, `.jpeg` ou `.webp`).
   Pode ter outro tamanho, desde que seja 16:9 (ela é ajustada; proporção diferente gera aviso).
   O Titã montado do canto é só referência: não é usado na volta.
3. **Voltar**: `python ferramentas/processar_cenario.py repintura tita`. Para cada peça: o CONTORNO
   (alfa) vem da máscara original, a COR vem da repintura; onde a repintura deixou magenta dentro
   da peça (falha ou pintura que vazou), fica a cor original (o script avisa quanto). Gera
   `assets/veiculos/tita-repintada.webp` + `data/veiculos/pecas-repintadas.js` e a prova
   `capturas/processamento/repintura/tita-pecas.png`. Faça commit desses dois arquivos.
   A repintura só vale para o design de onde a folha saiu (`design` em `pecas-repintadas.js`).
4. **Ver no jogo**: `visual.modo: 'pecas'` em `data/veiculos/tita.js`, ou a chave "Titã com peças IA"
   do laboratório (`?lab=1`). Com a repintura presente, o modo 'pecas' usa ela (sem ela, as peças do
   Nano Banana). Esqueleto, animação, chamas, punho voando, lançador perdendo pontas: tudo igual.

`--teste` no passo 3 usa a própria folha exportada (sem repintar), só para conferir o caminho.
Peças da folha (design novo, 34): as da seção "Titã: design novo" acima; os olhos do piloto piscam
por código; o lançador "sem ponta" é a peça repintada + o bocal vazio por código. A chama e o clarão
continuam por código. (Design antigo: tronco, cabeça, lançador, braços, punho, coxa, canela, pé, junta.)
Se o desenho por código mudar, exporte a folha de novo (as caixas mudam).

## Peças de veículo em imagem (v0.14.1, TESTE do Titã)
`python ferramentas/processar_cenario.py pecas` (script `ferramentas/processar_pecas.py`) lê
cada ficha `data/veiculos/partes/<id>.js`, recorta as peças de `imagens/pecas/<id>-pecas.jpeg`
(fundo magenta) e gera `assets/veiculos/<id>-pecas.webp` (atlas) + `data/veiculos/pecas-imagens.js`.
Na ficha de partes, cada peça tem `caixa` (retângulo na imagem), `ancora` (junta que prende no
esqueleto) e, nos membros, `ponta` (a outra junta: o membro estica de uma à outra) ou, nas peças
fixas, `escala` (metros por pixel). Prova com caixas e juntas: `capturas/processamento/pecas/`.
Ligar no jogo: `visual.modo: 'pecas'` na ficha do Titã, ou a chave "Titã com peças IA" do
laboratório (`?lab=1`). **O que pedir numa imagem nova**: peças de PERFIL (vistas de lado, não 3/4),
punho separado do antebraço, mochila vista de lado, o lançador de lado com a boca para a
direita (o jogo aceita qualquer número de pontas; esta tem 9), a coxa e a canela finas (encaixam no joelho) e o pé de lado com o calcanhar à esquerda.

## Efeitos: explosão, gomos e clarão (v0.25.0)

Desenhados **por código nosso**, sem imagem de fora. Dois passos:

1. `python ferramentas/gerar_efeitos.py imagens/pecas` desenha três PNG com transparência (precisa de `numpy` e `opencv-python`):
   - `efeitos-explosao.png` (2560x512): 2 variações (linhas) x 10 quadros de 256 px; centro da explosão em (0,50; 0,54) do quadro;
   - `efeitos-gomos.png` (512x384): 4 variações de 128 px; linhas: fogo, fumaça escura, fumaça clara;
   - `efeitos-clarao.png` (512x256): 2 clarões em estrela, centro no meio.
2. `python ferramentas/preparar_efeitos.py` corta as sobras, junta tudo em `assets/efeitos/efeitos.webp` e escreve
   `data/efeitos-figuras.js` (precisa só do Pillow).

As outras cores (poeira de cada mapa, tinta, gelo) são tingidas pelo jogo a partir da fumaça clara, antes da partida.

## Referências
São imagens de inspiração (geradas por IA, em três-quartos). Os veículos do
jogo são desenhados POR CÓDIGO, em perfil, a partir das fichas em
`data/veiculos`, `data/chefes`, `data/torres` e `data/suportes`. Nada desta
pasta é copiado para `assets/`.
