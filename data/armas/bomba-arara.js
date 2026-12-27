// ============================================================================
// FICHA DE ARMA — bomba que a Arara-robô solta da garra (chefe da fase 5). Cai reta: quem marca o tempo é o
// aviso da ficha dela (data/chefes/arara.js, bombas). A sombra no chão tem o tamanho exato do raioExplosao.
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'bomba-arara',
  nome: 'Bomba da Arara',
  sons: { tiro: 'arara_bomba', explosao: 'explosao_gigante' },

  velocidade: 20,
  gravidadeMult: 1,
  intervaloTiro: 1,
  dispersao: 0,
  tempoVida: 4,

  dano: 62,
  raioExplosao: 2.8,
  cratera: { raio: 1.6, profundidade: 0.2 },   // no calçadão só marca
  impulso: 25,

  projetil: { forma: 'bomba', raio: 0.5, cor: '#1c1c22', corRastro: '#ff7a2e' },

  explosao: { particulas: 40, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.5, tremor: 0.6, vibracao: 0.8 },
  disparo: { particulas: 6, estrela: 0.6, cor: '#ffcf70', vibracao: 0 }
};
