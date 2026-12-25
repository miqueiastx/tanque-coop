// ============================================================================
// FICHA DE ARMA — canhão do Mamute (rajada do chefe da fase 3)
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'canhao-mamute',
  nome: 'Canhão do Mamute',
  sons: { tiro: 'chefe_rajada', explosao: 'explosao' },

  velocidade: 30,
  gravidadeMult: 1,
  intervaloTiro: 0.3,
  dispersao: 0,
  tempoVida: 6,

  dano: 8,
  raioExplosao: 2.4,
  cratera: { raio: 1, profundidade: 0.1 },   // buraco no chão (metros)
  impulso: 12,

  projetil: { raio: 0.26, cor: '#1c2a3a', corRastro: '#8fd3ff' },

  explosao: { corFigura: '#a5d6f0', particulas: 18, cores: ['#e8f6ff', '#8fd3ff', '#4f6b8a'], tamanho: 0.3, tremor: 0.3, vibracao: 0.5 },
  disparo: { particulas: 8, estrela: 0.9, cor: '#bfe8ff', vibracao: 0 }
};
