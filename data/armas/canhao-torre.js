// ============================================================================
// FICHA DE ARMA — canhão das torres pesadas
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'canhao-torre',
  nome: 'Canhão da Torre',
  sons: { tiro: 'canhao_inimigo', explosao: 'explosao' },

  velocidade: 27,
  gravidadeMult: 1,
  intervaloTiro: 0.1,
  dispersao: 1,
  recuo: 0,
  tempoVida: 6,

  dano: 30,
  raioExplosao: 2.6,
  cratera: { raio: 1.3, profundidade: 0.2 },   // buraco no chão (metros)
  impulso: 14,

  projetil: { raio: 0.2, cor: '#2a1a14', corRastro: '#ff7043' },

  explosao: { particulas: 22, cores: ['#ffcf70', '#ff7043', '#5e5e5e'], tamanho: 0.3, tremor: 0.35, vibracao: 0.6 },
  disparo: { particulas: 8, estrela: 0.6, cor: '#ffb07a', vibracao: 0 }
};
