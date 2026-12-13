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
  referencias/         SÓ MODELO DE DESENHO — NÃO entram no jogo
    tanque-jogador.jpg   referência do Tatu (verde, robô de olhos ciano)
    tanque-inimigo.jpg   referência dos inimigos (vermelho-escuro, espinhos)
    drone.jpg            referência do Beija-Flor
```

## Cenários
`python ferramentas/processar_cenario.py` lê `imagens/cenarios/campos/` e gera
`assets/cenarios/campos/*.webp` e `data/cenarios/campos.js`. Rode de novo
sempre que trocar uma imagem (mesmo nome de arquivo). Fundo magenta puro
(#FF00FF) onde deve ficar transparente.

## Referências
São imagens de inspiração (geradas por IA, em três-quartos). Os veículos do
jogo são desenhados POR CÓDIGO, em perfil, a partir das fichas em
`data/veiculos`, `data/chefes`, `data/torres` e `data/suportes`. Nada desta
pasta é copiado para `assets/`.
