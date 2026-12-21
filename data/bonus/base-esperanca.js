// ============================================================================
// FICHA DA BASE ESPERANÇA — a estrutura que o jogador defende nas fases bônus
// "Defenda a Base" (data/bonus/defenda-*.js). Fica parada no chão, no lado
// esquerdo; os tiros e explosões dos inimigos a danificam (os dos jogadores não).
// Desenho (v0.14.2): a ILUSTRAÇÃO imagens/cenarios/base-esperanca.jpeg (intacta e
// danificada), recortada pelo script (python ferramentas/processar_cenario.py base)
// e pré-desenhada uma vez (src/engine/base-defesa.js). Enquanto a imagem não chega,
// aparece o castelinho desenhado por código (bloco "cores").
// ============================================================================
import baseImagens from './base-imagens.js';   // GERADO pelo script (onde cada vista ficou no atlas)

export default {
  id: 'base-esperanca',
  nome: 'Base Esperança',
  vida: 1400,              // a base cai quando chega a 0 (a partida acaba; o jogador leva os diamantes)
  largura: 8,              // metros (a caixa que os tiros acertam; a câmera também usa)
  altura: 6,
  enterrar: 0.2,           // quanto o pé fica abaixo do chão

  // ILUSTRAÇÃO (v0.14.2). Pontos em pixels da imagem original (imagens/cenarios/base-esperanca.jpeg).
  //   escala: metros por pixel (0,0155 = o prédio fica com ~8 m de largura e a cúpula a ~6,5 m do chão).
  //   ancora de cada vista: o ponto que fica no chão, no meio da base (pé do prédio embaixo da cúpula);
  //     as duas vistas se alinham por ele, para a troca não "pular".
  //   trocaAbaixo: fração da vida abaixo da qual a base aparece danificada; transicao: segundos da troca suave.
  //   piscar: ao levar dano, a base pisca desta cor (alfa = força) por "duracao" segundos.
  //   pedacinhos: ao levar dano, soltam-se "quantidade" pedacinhos/poeira (no máximo a cada "intervalo" s;
  //     no perfil leve a quantidade cai junto com as outras partículas), das cores da lista.
  //   queda: vida 0 = explosão (campos como os das fichas de veículo) + tremor da câmera; a base
  //     fica danificada e escurecida ("escurecer": 0 = normal, 1 = preta), em "transicao" segundos.
  //   neve: na fase com neve (defenda-neve.js: neveNoTelhado), montinhos de neve nos telhados:
  //     linhas [x0, y0, x1, y1] (pixels, na BEIRA DE CIMA de cada telhado) de cada vista, "espessura"
  //     em pixels, cor, cor da sombra e do contorno.
  imagem: {
    atlas: baseImagens['base-esperanca'],
    escala: 0.0155,
    intacta: { ancora: [282, 632] },
    danificada: { ancora: [934, 634] },
    trocaAbaixo: 0.5,
    transicao: 0.6
  },
  piscar: { cor: '#ffffff', alfa: 0.45, duracao: 0.1 },
  pedacinhos: { quantidade: 6, intervalo: 0.15, cores: ['#d8d2c2', '#a59c8a', '#7f8a92', '#c9b48a'] },
  queda: {
    explosao: { particulas: 40, tamanho: 0.6, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'] },
    raio: 4, tremor: 0.8, escurecer: 0.45, transicao: 0.5
  },
  neve: {
    intacta: [[148, 372, 460, 372], [106, 490, 256, 487], [320, 451, 448, 451], [454, 451, 594, 478]],
    danificada: [[801, 374, 1116, 374], [782, 488, 911, 486], [966, 488, 1078, 455], [1084, 453, 1244, 478]],
    espessura: 17, cor: '#f4f9ff', sombra: '#bcd3e8', contorno: '#4d5d70'
  },

  // Castelinho por código (reserva enquanto a imagem não carrega).
  cores: {
    parede: '#d9b98a', paredeClara: '#ecd3a6', paredeEscura: '#b48f5f',
    telhado: '#3f7fc4', telhadoClaro: '#6fa6e0', telhadoEscuro: '#2a5a8e',
    porta: '#7a4b2a', janela: '#ffe08a', bandeira: '#ffd91f', mastro: '#8e8070'
  }
};
