// ============================================================================
// FICHA DE VEÍCULO — "Rinoceronte" (inimigo pesado)
// Campos iguais aos de data/veiculos/besouro.js.
// ============================================================================
export default {
  id: 'rinoceronte',
  nome: 'Rinoceronte',
  // Sons (ids de data/audio/efeitos.js). Inimigos não têm som de motor (economiza CPU).
  sons: { destruido: 'explosao_inimigo', desvirar: 'desvirar' },
  vida: 240,
  pontos: 300,
  diamantes: 6,               // diamantes ganhos ao destruir

  chassi: { largura: 4.0, altura: 1.1, chanfro: 0.45, densidade: 1.6, atrito: 0.5, amortecimentoGiro: 0.5 },
  torre: { x: 0.2, y: 0.6, raio: 0.8 },
  rodas: {
    raio: 0.45, posicoesX: [-1.5, -0.5, 0.5, 1.5], alturaY: -0.7,
    densidade: 1.3, atrito: 0.95, suspensaoHz: 4, amortecimento: 0.8
  },
  motor: { velocidade: 11, torque: 45 },
  canhao: {
    arma: 'canhao-inimigo',
    anguloMin: -5, anguloMax: 65, anguloInicial: 30,
    velocidadeGiro: 45, comprimento: 1.9, espessura: 0.28,
    multiplicadorDano: 1.6  // o mesmo canhão inimigo, mas batendo mais forte
  },
  // Inimigos desviram sozinhos (tempoSegurar não se aplica a eles).
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },

  ia: {
    distanciaPreferida: 22,
    distanciaMinima: 12,
    alcance: 38,
    imprecisao: 4,
    atrasoPrimeiroTiro: 2.5,
    pausaExtraTiro: 1.5,
    intervaloMira: 0.8
  },

  explosaoMorte: { particulas: 50, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'], tamanho: 0.5, tremor: 0.8 },

  // Desenho em partes: molde 'brutal' carregado (pesado, mais espinhos e placas).
  visual: {
    estilo: 'brutal',
    detalhes: { espinhos: 6, ferrugem: 7, paineis: 2, rachaduras: 3 }
  },
  aparencia: {
    corChassi: '#5d5f73', corBorda: '#2a2b38', corTorre: '#717489',
    corCano: '#2e2f3b', corRodas: '#b9b9c6', corEsteira: '#1f1f24', corDetalhe: '#ff5e5e'
  }
};
