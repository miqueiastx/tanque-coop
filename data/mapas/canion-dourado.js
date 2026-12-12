// ============================================================================
// FICHA DE MAPA — "Cânion Dourado" (fase 2: deserto)
// Campos explicados em data/mapas/campos-ondulados.js.
// Mais acidentado: morros mais altos e vales mais fundos (cuidado: rampas
// muito íngremes — amplitude grande com comprimentoOnda curto — o tanque não sobe).
// ============================================================================
export default {
  id: 'canion-dourado',
  nome: 'Cânion Dourado',

  gravidade: 12,
  atritoChao: 0.85,        // areia: um pouco menos de aderência

  terreno: {
    semente: 31,
    comprimento: 1500,
    resolucao: 1,
    alturaBase: 0,
    inicioPlano: 25,
    transicao: 25,
    paredeBorda: 12,
    camadas: [
      { amplitude: 10, comprimentoOnda: 80 },   // morros mais altos que nos Campos (rampa máx. ~29°)...
      { amplitude: 2, comprimentoOnda: 20 },    // ...mas que o tanque ainda sobe
      { amplitude: 0.5, comprimentoOnda: 5 }
    ]
  },

  posicaoInicial: 14,

  cores: {
    ceuTopo: '#f7a64b',
    ceuBase: '#ffe2a6',
    morrosFundo: '#c9733f',  // paredões do cânion ao longe
  },

  // Chão estilizado (campos explicados em data/mapas/campos-ondulados.js): areia por cima, rocha embaixo.
  chao: {
    profundidade: 4.2,
    grama: { cor: '#e8b46a', corClara: '#f7d394', corEscura: '#b97f3e', espessura: 0.45, brilho: 0.14, gomo: 1.1, gomoFundo: 0.12 },
    camadas: [
      { profundidade: 0, cor: '#c98a4b' },
      { profundidade: 1.5, cor: '#b0713a' },
      { profundidade: 2.9, cor: '#8f552c' }
    ],
    pedrinhas: { espaco: 1.8, chance: 0.4, raio: [0.12, 0.3], cor: '#e0b07a' },
    tufos: { espaco: 4, chance: 0.25, altura: 0.38, largura: 0.28, cor: '#b9a64a' }
  },

  fundo: { amplitude: 9, comprimentoOnda: 30, altura: 7, paralaxe: 0.35 },

  // Sol (opcional): círculo fixo no céu, em pixels da tela 1920x1080.
  sol: { x: 1500, y: 190, raio: 90, cor: '#fff3c4', brilho: 'rgba(255, 220, 140, 0.35)' },
  // Clima (opcional): partículas na tela. tipo 'poeira' anda de lado; 'neve' cai.
  clima: { tipo: 'poeira', quantidade: 40, cor: 'rgba(255, 230, 180, 0.55)', velocidade: 220, tamanho: 3 }
};
