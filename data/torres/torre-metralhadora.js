// ============================================================================
// FICHA DE TORRE — "Torre Metralhadora" (leve)
// ----------------------------------------------------------------------------
// Torre = inimigo PARADO, preso no chão. As fases dizem onde cada torre fica
// (data/fases/, lista "torres"). Ela só acorda quando o tanque entra no alcance;
// aí gira o cano e atira em rajadas. O tanque pode passar direto por ela (não
// é obrigatório destruir), mas ela continua atirando enquanto ele estiver perto.
// Distâncias em metros, tempos em segundos, ângulos em graus.
// ============================================================================
import pecasPintadas from './pecas-pintadas-torre-metralhadora.js';   // GERADO: torre pintada (v0.23.0)

export default {
  id: 'torre-metralhadora',
  nome: 'Torre Metralhadora',
  vida: 140,
  pontos: 150,             // pontos por destruir
  diamantes: 6,               // diamantes por destruir
  arma: 'metralhadora-torre', // ficha de data/armas/
  alcance: 30,             // só acorda com o tanque até esta distância

  mira: {
    velocidadeGiro: 120,   // graus por segundo que o cano gira
    imprecisao: 5,         // erro de mira em graus (mais = erra mais)
    anguloMin: 5,          // limites do cano (0 = para a direita, 90 = para cima, 180 = para a esquerda)
    anguloMax: 175,
    tempoAtivar: 0.8,      // segundos entre acordar e o primeiro tiro (tempo para o jogador reagir)
    toleranciaTiro: 8      // só atira com o cano a menos disto (graus) da mira certa
  },
  // Rajada: "tiros" seguidos (no ritmo do intervaloTiro da arma), depois "pausa".
  rajada: { tiros: 5, pausa: 1.6 },

  // Tamanho: largura/altura do corpo, cabeça (raio), cano, quanto fica enterrado no chão.
  // v0.6.0: casamata mais larga e baixa (antes 1,6 x 2,6, um pilar).
  corpo: { largura: 2.3, altura: 2.1, raioCabeca: 0.7, comprimentoCano: 1.4, espessuraCano: 0.16, canos: 2, enterrar: 0.4 },

  // Sons (ids de data/audio/efeitos.js): ativar = quando acorda; destruido = explosão final.
  sons: { ativar: 'torre_alerta', destruido: 'explosao_inimigo' },
  explosaoMorte: { particulas: 26, cores: ['#ffd166', '#ff7b39', '#6b6b6b'], tamanho: 0.32, tremor: 0.35 },

  // Desenho em partes (src/engine/arte-torre.js): casamata de concreto (corConcreto)
  // com sacos de areia (corSacos), colar blindado (corCorpo, corFaixa), cúpula
  // giratória (corCabeca). corMetal = espinhos; corLuz = lâmpada de alerta.
  // modo (v0.23.0): 'pintado' = arte recortada (src/engine/arte-torre-pintada.js, reserva automática
  // enquanto a imagem não chega) | 'codigo' = o desenho em partes abaixo.
  // virar: a cúpula vira de lado quando a mira passa "margem" graus da vertical; tempo (s) e aperto
  // (quanto a cúpula se estreita no meio do giro, 0 a 1).
  aparencia: {
    modo: 'pintado', pintado: pecasPintadas, virar: { margem: 8, tempo: 0.24, aperto: 0.24 },
    corBase: '#8d8780', corConcreto: '#8f8a82', corSacos: '#b8a27a', corCorpo: '#7a3328', corCabeca: '#5a5254', corCano: '#3a3436',
    corMetal: '#6d6567', corFaixa: '#f2c230', corLuz: '#ff3b30'
  }
};
