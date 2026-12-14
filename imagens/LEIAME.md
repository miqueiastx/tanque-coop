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
  garagem/                         tela da GARAGEM (menu principal > Garagem)
    hangar.jpg (ou .jpeg)          interior de hangar com a plataforma giratória vazia no centro
                                   → só convertido para WebP, sem recorte
  referencias/         SÓ MODELO DE DESENHO — NÃO entram no jogo
    tanque-jogador.jpg   referência do Tatu (verde, robô de olhos ciano)
    tanque-inimigo.jpg   referência dos inimigos (vermelho-escuro, espinhos)
    drone.jpg            referência do Beija-Flor
    tanque-jabuti.jpg    referência do Jabuti (pesado: casco de tartaruga areia/oliva, saias, robô laranja)
    tanque-lebre.jpg     referência da Lebre (leve: azul e branco com faixas, aerofólio, cano duplo)
```
(As imagens podem ter a extensão `.jpeg` — o script aceita as duas.)

## Cenários
`python ferramentas/processar_cenario.py` lê `imagens/cenarios/<id>/` (campos,
canion e neve) e gera `assets/cenarios/<id>/*.webp` e `data/cenarios/<id>.js`.
Para um só: `python ferramentas/processar_cenario.py neve`. Rode de novo sempre
que trocar uma imagem (mesmo nome de arquivo). Fundo magenta puro (#FF00FF)
onde deve ficar transparente. Provas (emendas, bordas ampliadas, objetos) vão
para `capturas/processamento/` (fora do git).

Nomes dos objetos gerados (o que a ficha do mapa usa):

| cenário | objetos |
|---|---|
| campos | casa, casa-destruida*, arvore, cipreste, arbusto, cerca, pedra-grande, pedra-pequena, feno, placa |
| canion | casa-adobe, casa-adobe-destruida*, caixa-dagua, saguaro, cacto-redondo, moita-seca, roda-carroca, pedra-grande, pedra-pequena, barril, placa |
| neve | cabana, cabana-destruida*, pinheiro-grande, pinheiro-pequeno, boneco-neve, cristal-gelo, pedra-grande, pedra-pequena, treno, cerca |

\* versões destruídas: processadas e guardadas para a etapa de destruição (ainda sem uso).

Camadas geradas: campos → `montanhas`, `campos`, `campos-sem-moinho`,
`campos-alternado`; canion e neve → `fundo`, `meio`, `meio-alternado`.
O "alternado" junta a imagem do meio inteira com um trecho dela SEM o elemento
marcante (moinho, arco de pedra, lago), para ele não aparecer duas vezes na
mesma tela. No fundo do cânion, os dois arcos pequenos ao longe são cobertos
por um trecho de paredão da própria imagem ("carimbos" no script), para o arco
grande do meio ser o único. Se trocar uma imagem, confira essas posições
(em px da imagem original) na receita `CENARIOS` do script.

## Garagem
`python ferramentas/processar_cenario.py garagem` converte `imagens/garagem/hangar.jpg`
em `assets/garagem/hangar.webp` (mesmo tamanho, sem recorte nem emenda) e gera
`data/cenarios/garagem.js` (camada `hangar`). A posição e o tamanho da plataforma
giratória na imagem (onde o tanque aparece) ficam em `data/garagem.js`: se trocar
a imagem, confira esses números.

## Referências
São imagens de inspiração (geradas por IA, em três-quartos). Os veículos do
jogo são desenhados POR CÓDIGO, em perfil, a partir das fichas em
`data/veiculos`, `data/chefes`, `data/torres` e `data/suportes`. Nada desta
pasta é copiado para `assets/`.
