// ============================================================================
// FICHA DE ARMA — onda de choque do Ataque em Mergulho do Netuno (Y). Não tem projétil: a explosão nasce onde ele bate.
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'onda-netuno',
  nome: 'Ataque em Mergulho',
  sons: { explosao: 'explosao_gigante' },

  velocidade: 0,
  gravidadeMult: 0,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 1,

  dano: 260,
  raioExplosao: 10,
  fracaoChefe: 0.8,
  cratera: { raio: 2, profundidade: 0.22 },
  impulso: 40,

  projetil: { raio: 0.2, cor: '#ffb347', corRastro: '#ffd166' },
  explosao: { particulas: 60, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.55, tremor: 0.9, vibracao: 1 },
  disparo: { particulas: 0, cor: '#ffcf70', vibracao: 0 }
};
