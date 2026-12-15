// ============================================================================
// FICHA DE ARMA — bomba do bombardeiro (especial do Jabuti)
// Cai da barriga do avião com parte da velocidade dele (não é guiada).
// ============================================================================
export default {
  id: 'bomba-bombardeiro',
  nome: 'Bomba do Bombardeiro',
  sons: { tiro: 'bomba_aviao', explosao: 'explosao' },

  velocidade: 0,           // não usado (sai com a velocidade do avião)
  gravidadeMult: 1,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 5,

  dano: 70,
  raioExplosao: 3.4,
  cratera: { raio: 2.2, profundidade: 0.45 },   // buraco no chão (metros)
  impulso: 22,

  projetil: { forma: 'bomba', raio: 0.3, cor: '#3b4a5a', corRastro: '#ffd27a' },
  explosao: { particulas: 26, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#6b6b6b'], tamanho: 0.38, tremor: 0.35, vibracao: 0.2 },
  disparo: { particulas: 0, cor: '#ffd27a', vibracao: 0 }
};
