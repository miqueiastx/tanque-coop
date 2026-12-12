// ============================================================================
// FICHA DE TORRE — "Torre Canhão" (pesada)
// Campos explicados em data/torres/torre-metralhadora.js.
// ============================================================================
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

  corpo: { largura: 2.6, altura: 3.2, raioCabeca: 1.0, comprimentoCano: 2.4, espessuraCano: 0.38, canos: 1, enterrar: 0.5 },

  sons: { ativar: 'torre_alerta', destruido: 'explosao_inimigo' },
  explosaoMorte: { particulas: 40, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.42, tremor: 0.5 },

  aparencia: {
    corBase: '#5f5a52', corCorpo: '#6e6a60', corCabeca: '#4f5b4a', corCano: '#2a2a2a',
    corBorda: '#1e1c18', corFaixa: '#e0533a', corLuz: '#ff3b30'
  }
};
