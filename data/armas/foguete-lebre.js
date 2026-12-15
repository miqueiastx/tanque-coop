// ============================================================================
// FICHA DE ARMA — foguetinho do leque (LB da Lebre, tipo 'leque')
// Não é teleguiado: sai reto e cai um pouco.
// ============================================================================
export default {
  id: 'foguete-lebre',
  nome: 'Foguete',
  sons: { tiro: 'foguetes_leque', explosao: 'explosao' },

  velocidade: 30,
  gravidadeMult: 0.2,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 3,

  dano: 28,
  raioExplosao: 2,
  cratera: { raio: 1.1, profundidade: 0.14 },   // buraco no chão (metros)
  impulso: 8,

  projetil: { raio: 0.1, forma: 'missil', comprimento: 0.6, cor: '#e8f0f6', corPonta: '#2f7fd1',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.1 },
  explosao: { particulas: 12, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.24, tremor: 0.12, vibracao: 0.1 },
  disparo: { particulas: 3, cor: '#ffe9a8', vibracao: 0.1 }
};
