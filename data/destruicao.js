// ============================================================================
// DESTRUIÇÃO — peças que voam ao destruir veículos, torres e chefes (v0.10.0),
//              objetos do cenário que quebram, tombam ou desabam e crateras
//              no chão (v0.10.1).
// ----------------------------------------------------------------------------
// Aqui ficam os valores PADRÃO. Onde mudar cada coisa:
//   peças de UM veículo, torre ou chefe -> bloco "destruicao" na ficha dele
//                                          (só os campos que quiser trocar)
//   quantas peças ao mesmo tempo        -> data/ajustes.js, limites.pecas
//                                          (e data/qualidade.js, perfil "leve")
//   cratera de UMA arma                 -> bloco "cratera" na ficha da arma:
//                                          cratera: { raio: 1.4, profundidade: 0.22 } (metros;
//                                          sem o bloco, a arma não cava)
//   cores da cratera                    -> chao.cratera na ficha do mapa
// Peças e objetos são só visuais: não empurram nem bloqueiam ninguém. As crateras são de
// verdade: os veículos descem e sobem por elas.
// ============================================================================
export default {
  ligada: true,            // false = como até a v0.9.1 (só a explosão)

  // PEÇAS DE VEÍCULOS E TORRES
  //   pedacos  = [colunas, linhas] em que o casco é quebrado
  //   forca    = velocidade (m/s) com que as peças saem do centro da explosão
  //   subir    = empurrão extra para cima (m/s)
  //   giro     = rotação inicial máxima (graus por segundo)
  //   vida     = segundos até sumir; "sumir" = duração do desaparecimento
  //   quique   = 0 não quica, 1 volta com a mesma força; atrito = quanto freia no chão
  //   fumacaCada = segundos entre baforadas das peças maiores (0 = sem fumaça)
  //   fumacaPecas = quantas das peças maiores soltam fumaça
  //   rodas    = quantas rodas saltam (as primeiras da lista)
  //   piloto   = true: o piloto robô sai pulando (pula em pé e some)
  veiculos: {
    pedacos: [3, 2], forca: 7, subir: 5, giro: 420, vida: 4.5, sumir: 0.8,
    quique: 0.38, atrito: 0.7, fumacaCada: 0.16, fumacaPecas: 3, rodas: 4, piloto: true
  },
  // CHEFES: enquanto o chefe explode, canhões, morteiro e rodas se soltam um a um;
  // na explosão final o corpo se parte. "soltarAte" = fração da duracaoDerrota
  // em que a última parte inteira já saiu.
  chefes: {
    pedacos: [4, 2], forca: 10, subir: 8, giro: 260, vida: 6.5, sumir: 1.2,
    quique: 0.34, atrito: 0.7, fumacaCada: 0.12, fumacaPecas: 6, rodas: 8, piloto: false, soltarAte: 0.85
  },
  corFumaca: '#3b3b3b',

  // CRATERAS (explosões que acertam o chão)
  //   profundidadeMaxima = metros que um ponto pode afundar no total, por mais tiros que leve
  //   repeticoes  = uma arma sozinha cava no máximo profundidade x repeticoes no mesmo ponto
  //   inclinacaoMaxima = quão íngreme a borda pode ficar (0,55 = sobe 55 cm a cada metro).
  //     É o que deixa o tanque sair do buraco (testado com 0,55).
  //   alturaMaxima = explosão mais alta que isto (metros acima do chão) não cava
  //   marcas      = quantas marcas (chamuscado e rachaduras) ficam guardadas; passou disso, as
  //                 duas mais próximas viram uma só. O buraco no chão continua.
  //   respingo    = grãos de terra por metro de raio
  crateras: { ligada: true, profundidadeMaxima: 1.5, repeticoes: 3, inclinacaoMaxima: 0.55, alturaMaxima: 1, marcas: 40, respingo: 9 },

  // DESENHO DO CHÃO. O chão nunca é redesenhado por quadro: fica pronto em blocos (imagens) e a
  // explosão repinta, uma vez, só a faixa atingida do bloco dela, já com marcas e rachaduras.
  //   larguraBloco    = metros por bloco (menor = cada explosão mexe em menos memória de vídeo)
  //   blocosGuardados = blocos prontos na memória (o jogo nunca guarda menos que a visão pede)
  //   pontosPorMetro  = detalhe do contorno (a física tem 2 por metro; mais que 4 não se nota)
  chao: { larguraBloco: 12, blocosGuardados: 12, pontosPorMetro: 4 },

  // OBJETOS DO CENÁRIO. Uma tabela por cenário (campos, canion, neve, ponte, rio = nomes de
  // data/cenarios/). Objeto que não está na tabela é indestrutível (as pedras).
  //   acao = o que acontece quando a resistência acaba:
  //     'trocar'  vira a imagem "para" (outro objeto do mesmo cenário) e solta pedaços
  //     'tombar'  cai girando em volta do pé, quica e some. Com "para", cai já com essa outra imagem, do
  //               mesmo tamanho (v0.35.0: o poste da orla cai apagado)
  //     'quebrar' parte-se em "pedacos" [colunas, linhas]; voam até "pecas" deles
  //     'bolas'   desmancha em bolas: lista de [x, y, raio] em frações da imagem
  //   resistencia = quanto aguenta. Um tiro do Tatu bem em cima tira 40; a bomba
  //     gigante do Colosso tira ~144 (força = dano da arma x raio / raioReferencia,
  //     e cai com a distância).
  //   alcance   = metros a mais, além do raio da explosão, em que ele ainda sente
  //   cores     = poeira, folhas, lascas; particulas = quantas
  //   som       = id de data/audio/efeitos.js (somQueda: ao bater no chão)
  //   diamantes = prêmio para a dupla quando ele é destruído (0 = nada)
  //   fogo      = (opcional) bola de fogo ao destruir, só de efeito, sem dano: raio (metros), som,
  //     particulas, tamanho e cores, como na "explosao" das armas
  //   forca, subir, giro, vida, sumir, quique, atrito = voo dos pedaços (como acima)
  objetos: {
    raioReferencia: 2.6,
    danoVeiculo: 45,       // força da explosão de um veículo ou torre destruído
    danoChefe: 250,
    fracaoPecas: 1,        // perfil leve: solta só uma parte dos pedaços
    padrao: {
      resistencia: 30, alcance: 0.6, pedacos: [3, 2], pecas: 6, particulas: 14, diamantes: 0,
      som: 'quebra_madeira', cores: ['#8e5f35', '#b07a44', '#6b4328'],
      forca: 5, subir: 4.5, giro: 420, vida: 3.2, sumir: 0.7, quique: 0.35, atrito: 0.7,
      // só 'tombar': arranque (rad/s), peso (1 = queda natural), quique, espera e sumiço (s)
      tombar: { arranque: 0.5, peso: 1.6, quique: 0.3, espera: 0.9, sumir: 0.8 }
    },
    campos: {
      casa:     { acao: 'trocar', para: 'casa-destruida', resistencia: 120, pedacos: [4, 3], pecas: 7, particulas: 34, som: 'desmorona', cores: ['#d8c3a0', '#c9b18c', '#b5523a'] },
      arvore:   { acao: 'tombar', resistencia: 45, particulas: 18, som: 'quebra_madeira', somQueda: 'queda_arvore', cores: ['#6fa03a', '#88ab3d', '#4f7d2c'] },
      cipreste: { acao: 'tombar', resistencia: 38, particulas: 14, som: 'quebra_madeira', somQueda: 'queda_arvore', cores: ['#4f8a3a', '#3b6b2c', '#6fa03a'] },
      arbusto:  { acao: 'quebrar', resistencia: 22, pecas: 4, som: 'queda_arvore', cores: ['#6fa03a', '#88ab3d', '#4f7d2c'] },
      cerca:    { acao: 'quebrar', resistencia: 16, pedacos: [4, 2], pecas: 8 },
      feno:     { acao: 'quebrar', resistencia: 26, particulas: 26, som: 'queda_arvore', cores: ['#e8bf4a', '#d9a62e', '#f4d878'] },
      placa:    { acao: 'quebrar', resistencia: 12, pedacos: [2, 3], pecas: 5 }
    },
    canion: {
      'casa-adobe':  { acao: 'trocar', para: 'casa-adobe-destruida', resistencia: 120, pedacos: [4, 3], pecas: 7, particulas: 34, som: 'desmorona', cores: ['#e0a36a', '#d4884e', '#f0c08a'] },
      'caixa-dagua': { acao: 'tombar', resistencia: 60, particulas: 22, som: 'quebra_madeira', somQueda: 'desmorona', cores: ['#8e5f35', '#b07a44', '#8fd3ff'] },
      saguaro:       { acao: 'tombar', resistencia: 38, somQueda: 'queda_arvore', cores: ['#5f9440', '#7ab04e', '#d4884e'] },
      'cacto-redondo': { acao: 'quebrar', resistencia: 24, som: 'queda_arvore', cores: ['#5f9440', '#7ab04e', '#f08a6a'] },
      'moita-seca':  { acao: 'quebrar', resistencia: 10, pecas: 4, som: 'queda_arvore', cores: ['#a0523d', '#c47a5a', '#7a3b30'] },
      'roda-carroca': { acao: 'quebrar', resistencia: 18, pedacos: [3, 3], pecas: 7 },
      barril:        { acao: 'quebrar', resistencia: 22, pedacos: [3, 2], pecas: 6 },
      placa:         { acao: 'quebrar', resistencia: 12, pedacos: [2, 3], pecas: 5 }
    },
    neve: {
      cabana:   { acao: 'trocar', para: 'cabana-destruida', resistencia: 120, pedacos: [4, 3], pecas: 7, particulas: 34, som: 'desmorona', cores: ['#ffffff', '#dfeaf6', '#8e5f35'] },
      'pinheiro-grande':  { acao: 'tombar', resistencia: 45, particulas: 20, som: 'quebra_madeira', somQueda: 'queda_arvore', cores: ['#ffffff', '#dfeaf6', '#2f6b52'] },
      'pinheiro-pequeno': { acao: 'tombar', resistencia: 34, particulas: 16, som: 'quebra_madeira', somQueda: 'queda_arvore', cores: ['#ffffff', '#dfeaf6', '#2f6b52'] },
      'boneco-neve': { acao: 'bolas', resistencia: 16, pecas: 6, particulas: 26, som: 'queda_arvore', cores: ['#ffffff', '#dfeaf6', '#c4d6ea'], quique: 0.25, vida: 4,
        bolas: [[0.5, 0.68, 0.27], [0.5, 0.33, 0.17], [0.3, 0.6, 0.1], [0.68, 0.55, 0.11], [0.45, 0.85, 0.12]] },
      'cristal-gelo': { acao: 'quebrar', resistencia: 30, pedacos: [4, 3], pecas: 10, particulas: 24, som: 'estilhaco', cores: ['#e8fbff', '#8fe0f5', '#5cc4e8'] },
      treno:    { acao: 'quebrar', resistencia: 18, pedacos: [4, 1], pecas: 4 },
      cerca:    { acao: 'quebrar', resistencia: 16, pedacos: [5, 2], pecas: 8, cores: ['#ffffff', '#8e5f35', '#dfeaf6'] }
    },
    rio: {   // v0.35.0
      quiosque: { acao: 'trocar', para: 'quiosque-destruido', resistencia: 80, pedacos: [4, 3], pecas: 7, particulas: 30, som: 'desmorona', cores: ['#b59a62', '#6b4a34', '#4f7a3a'] },
      'posto-salva-vidas': { acao: 'trocar', para: 'posto-destruido', resistencia: 80, pedacos: [4, 3], pecas: 7, particulas: 28, som: 'desmorona', cores: ['#7a5540', '#5c3f30', '#c9522e'] },
      poste:    { acao: 'tombar', para: 'poste-apagado', resistencia: 40, particulas: 10, som: 'estilhaco', somQueda: 'investida_impacto', cores: ['#3f4650', '#ffe2a0', '#2c323a'] },
      coqueiro: { acao: 'tombar', resistencia: 34, particulas: 16, som: 'quebra_madeira', somQueda: 'queda_arvore', cores: ['#4c7a3c', '#35592f', '#7a5d45'] },
      'guarda-sol': { acao: 'quebrar', resistencia: 12, pedacos: [3, 2], pecas: 6, particulas: 14, cores: ['#4f74b0', '#d8dbe2', '#6b4a34'] },
      pranchas: { acao: 'quebrar', resistencia: 16, pedacos: [4, 2], pecas: 7, particulas: 14, cores: ['#c9a63f', '#b04432', '#3f77b0'] },
      barco:    { acao: 'quebrar', resistencia: 30, pedacos: [4, 2], pecas: 7, particulas: 18, som: 'quebra_madeira', cores: ['#cfd0c4', '#3f8078', '#6b4a34'] },
      banco:    { acao: 'quebrar', resistencia: 30, pedacos: [4, 1], pecas: 5, particulas: 16, som: 'desmorona', cores: ['#a39c93', '#6b4a34', '#66626a'] },
      barreira: { acao: 'quebrar', resistencia: 45, pedacos: [4, 2], pecas: 7, particulas: 22, som: 'desmorona', cores: ['#8b8c99', '#787e90', '#8a4038'] }
    },
    ponte: {   // v0.30.0 (o morro do convento é paisagem: nada chega nele)
      carro:    { acao: 'trocar', para: 'carro-destruido', resistencia: 70, pedacos: [4, 2], pecas: 5, particulas: 26, som: 'estilhaco', cores: ['#6a6462', '#c0452f', '#a9d3df'] },
      van:      { acao: 'trocar', para: 'van-destruida', resistencia: 90, pedacos: [4, 2], pecas: 6, particulas: 28, som: 'estilhaco', cores: ['#6a6462', '#d9a62e', '#a9d3df'] },
      onibus:   { acao: 'trocar', para: 'onibus-destruido', resistencia: 130, pedacos: [5, 3], pecas: 8, particulas: 36, som: 'desmorona', cores: ['#6a6462', '#4b86a8', '#e6dfcf'] },
      poste:    { acao: 'tombar', resistencia: 40, particulas: 10, som: 'estilhaco', somQueda: 'investida_impacto', cores: ['#8a8a8c', '#fff0b8', '#5b5960'] },
      placa:    { acao: 'tombar', resistencia: 34, particulas: 12, som: 'quebra_madeira', somQueda: 'investida_impacto', cores: ['#8a8a8c', '#3f7d5c', '#f4efe2'] },
      barreira: { acao: 'quebrar', resistencia: 45, pedacos: [4, 2], pecas: 7, particulas: 22, som: 'desmorona', cores: ['#d3c7b2', '#b5a896', '#93856f'] },
      cones:    { acao: 'quebrar', resistencia: 10, pedacos: [3, 2], pecas: 5, particulas: 10, cores: ['#f0762b', '#f4efe2', '#c9531a'] },
      pneus:    { acao: 'quebrar', resistencia: 24, pedacos: [3, 2], pecas: 5, som: 'queda_arvore', quique: 0.6, cores: ['#3a3638', '#5b5960', '#2a2626'] },
      caixa:    { acao: 'quebrar', resistencia: 16, pedacos: [3, 2], pecas: 6 },
      barril:   { acao: 'quebrar', resistencia: 22, pedacos: [3, 2], pecas: 6, particulas: 16, som: 'investida_impacto', cores: ['#4a4240', '#b8472e', '#ffb347'],
        fogo: { raio: 1.7, som: 'explosao', particulas: 24, tamanho: 0.32, cores: ['#ffd166', '#ff7b39', '#6b6b6b'] } }
    }
  }
};
