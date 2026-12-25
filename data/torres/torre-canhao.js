// ============================================================================
// FICHA DE TORRE — "Torre Canhão" (pesada)
// Campos explicados em data/torres/torre-metralhadora.js.
// ============================================================================
import pecasPintadas from './pecas-pintadas-torre-canhao.js';   // GERADO: torre pintada (v0.23.0)

export default {
  id: 'torre-canhao',
  nome: 'Torre Canhão',
  vida: 320,
  pontos: 350,
  diamantes: 14,
  arma: 'canhao-torre',
  alcance: 42,             // enxerga mais longe que a metralhadora

  mira: {
    velocidadeGiro: 55,    // gira devagar: dá para fugir do primeiro tiro
    imprecisao: 4,
    anguloMin: 5,
    anguloMax: 175,
    tempoAtivar: 1.4,
    toleranciaTiro: 6
  },
  rajada: { tiros: 1, pausa: 2.8 },   // um tiro forte de cada vez

  corpo: { largura: 3.2, altura: 2.6, raioCabeca: 1.0, comprimentoCano: 2.4, espessuraCano: 0.38, canos: 1, enterrar: 0.5 },

  sons: { ativar: 'torre_alerta', destruido: 'explosao_inimigo' },
  explosaoMorte: { particulas: 40, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.42, tremor: 0.5 },

  // Desenho em partes (src/engine/arte-torre.js): casamata de concreto (corConcreto)
  // com sacos de areia (corSacos), colar blindado (corCorpo, corFaixa), cúpula
  // giratória (corCabeca). corMetal = espinhos; corLuz = lâmpada de alerta.
  // modo, pintado e virar: ver data/torres/torre-metralhadora.js.
  aparencia: {
    modo: 'pintado', pintado: pecasPintadas, virar: { margem: 8, tempo: 0.24, aperto: 0.24 },
    corBase: '#8d8780', corConcreto: '#8f8a82', corSacos: '#b8a27a', corCorpo: '#9c3a2c', corCabeca: '#47403f', corCano: '#3a3436',
    corMetal: '#6d6567', corFaixa: '#f2c230', corLuz: '#ff3b30'
  }
};
