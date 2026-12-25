// ============================================================================
// FICHA DE ARMA — canhão principal do Colosso (usado no ataque "rajada")
// Campos explicados em data/armas/canhao-tatu.js. No chefe, quem decide quando
// atirar é a lista de ataques da ficha do chefe (intervaloTiro não é usado).
// ============================================================================
export default {
  id: 'canhao-colosso',
  nome: 'Canhão do Colosso',
  sons: { tiro: 'chefe_rajada', explosao: 'explosao' },

  velocidade: 27,
  gravidadeMult: 1,
  intervaloTiro: 0.3,
  dispersao: 0,
  tempoVida: 6,

  dano: 11,
  raioExplosao: 2.2,
  cratera: { raio: 1, profundidade: 0.1 },   // buraco no chão (metros)
  impulso: 10,

  projetil: { raio: 0.24, cor: '#2a1a12', corRastro: '#ff9a3c' },

  explosao: { particulas: 16, cores: ['#ffcf70', '#ff7043', '#5e5e5e'], tamanho: 0.3, tremor: 0.25, vibracao: 0.5 },
  disparo: { particulas: 8, estrela: 0.9, cor: '#ffb07a', vibracao: 0 }
};
