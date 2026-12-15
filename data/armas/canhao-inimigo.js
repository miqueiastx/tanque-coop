// ============================================================================
// FICHA DE ARMA — canhão padrão dos inimigos
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'canhao-inimigo',
  nome: 'Canhão Inimigo',
  // Sons (ids de data/audio/efeitos.js). Apague uma linha para deixar silencioso.
  sons: { tiro: 'canhao_inimigo', explosao: 'explosao' },

  velocidade: 24,
  gravidadeMult: 1,
  intervaloTiro: 2.2,
  dispersao: 2,
  recuo: 3,
  tempoVida: 6,

  dano: 22,
  raioExplosao: 2.2,
  cratera: { raio: 1.2, profundidade: 0.15 },   // buraco no chão (metros)
  impulso: 12,

  projetil: { raio: 0.16, cor: '#3a1f1f', corRastro: '#ff8a65' },

  explosao: { particulas: 18, cores: ['#ffcf70', '#ff7043', '#5e5e5e'], tamanho: 0.28, tremor: 0.3, vibracao: 0.6 },
  disparo: { particulas: 5, cor: '#ffb07a', vibracao: 0 }
};
