// ============================================================================
// FICHA DE ARMA — canhão da Fortaleza (rajada do chefe da fase 2)
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'canhao-fortaleza',
  nome: 'Canhão da Fortaleza',
  sons: { tiro: 'chefe_rajada', explosao: 'explosao' },

  velocidade: 29,
  gravidadeMult: 1,
  intervaloTiro: 0.3,
  dispersao: 0,
  tempoVida: 6,

  dano: 9,
  raioExplosao: 2.3,
  cratera: { raio: 1, profundidade: 0.1 },   // buraco no chão (metros)
  impulso: 10,

  projetil: { raio: 0.26, cor: '#3b2a14', corRastro: '#ffb347' },

  explosao: { particulas: 16, cores: ['#ffe08a', '#ff8f3c', '#6b5a43'], tamanho: 0.3, tremor: 0.25, vibracao: 0.5 },
  disparo: { particulas: 8, estrela: 0.9, cor: '#ffd27a', vibracao: 0 }
};
