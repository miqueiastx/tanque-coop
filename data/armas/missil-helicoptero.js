// ============================================================================
// FICHA DE ARMA — míssil do helicóptero de apoio (especial do Tatu)
// ============================================================================
export default {
  id: 'missil-helicoptero',
  nome: 'Míssil do Apoio Aéreo',
  sons: { tiro: 'missil_helicoptero', explosao: 'explosao' },  // v0.5.1: som próprio (antes dividia o do LB)

  velocidade: 26,
  gravidadeMult: 0,
  intervaloTiro: 0,        // não usado (o ritmo é o do helicóptero)
  dispersao: 0,
  tempoVida: 3.5,

  dano: 70,
  raioExplosao: 2.4,
  cratera: { raio: 1.5, profundidade: 0.28 },   // buraco no chão (metros)
  impulso: 10,

  projetil: { raio: 0.14, forma: 'missil', comprimento: 0.9, cor: '#e8f0f6', corPonta: '#4f86b5',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.15 },

  explosao: { particulas: 20, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.3, tremor: 0.3, vibracao: 0 },
  disparo: { particulas: 4, cor: '#ffe9a8', vibracao: 0 }
};
