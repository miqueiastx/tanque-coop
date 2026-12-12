// ============================================================================
// FICHA DE MAPA — "Picos Gelados" (fase 3: neve)
// Campos explicados em data/mapas/campos-ondulados.js (sol e clima em
// data/mapas/canion-dourado.js).
// ============================================================================
export default {
  id: 'picos-gelados',
  nome: 'Picos Gelados',

  gravidade: 12,
  atritoChao: 0.7,         // neve: escorrega um pouco mais

  terreno: {
    semente: 113,
    comprimento: 1500,
    resolucao: 1,
    alturaBase: 0,
    inicioPlano: 25,
    transicao: 30,
    paredeBorda: 12,
    camadas: [
      { amplitude: 8, comprimentoOnda: 64 },   // rampas suaves (máx. ~24°): o gelo já escorrega
      { amplitude: 2.4, comprimentoOnda: 20 },
      { amplitude: 0.5, comprimentoOnda: 5 }
    ]
  },

  posicaoInicial: 14,

  cores: {
    ceuTopo: '#7d93b5',
    ceuBase: '#dfe8f3',
    morrosFundo: '#a9b9cf',  // montanhas azuladas ao longe
  },

  // Chão estilizado: neve fofa por cima, gelo e pedra embaixo (sem tufos de grama).
  chao: {
    profundidade: 4.2,
    grama: { cor: '#f5f9ff', corClara: '#ffffff', corEscura: '#b9c9dc', espessura: 0.6, brilho: 0.14, gomo: 1.2, gomoFundo: 0.2 },
    camadas: [
      { profundidade: 0, cor: '#a3b6ca' },
      { profundidade: 1.6, cor: '#8fa3b8' },
      { profundidade: 3.0, cor: '#74879c' }
    ],
    pedrinhas: { espaco: 1.7, chance: 0.4, raio: [0.12, 0.28], cor: '#c7d4e2' },
    tufos: { espaco: 3, chance: 0, altura: 0.3, largura: 0.3, cor: '#ffffff' }
  },

  fundo: { amplitude: 12, comprimentoOnda: 26, altura: 9, paralaxe: 0.3 },

  sol: { x: 380, y: 170, raio: 70, cor: '#f4f7ff', brilho: 'rgba(240, 245, 255, 0.3)' },
  clima: { tipo: 'neve', quantidade: 90, cor: 'rgba(255, 255, 255, 0.85)', velocidade: 90, tamanho: 4 }
};
