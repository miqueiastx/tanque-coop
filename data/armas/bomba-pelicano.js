// ============================================================================
// FICHA DE ARMA — bomba do papo do Pelicano (LB): cai reta embaixo dele. Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'bomba-pelicano',
  nome: 'Bomba do Papo',
  sons: { tiro: 'bomba_aviao', explosao: 'explosao_gigante' },

  velocidade: 0,
  gravidadeMult: 1.2,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 4,

  dano: 95,
  raioExplosao: 3.4,
  fracaoChefe: 0.6,        // no chefão, só esta fração do dano
  cratera: { raio: 1.5, profundidade: 0.2 },
  impulso: 22,

  projetil: { forma: 'bomba', raio: 0.4, cor: '#33485c', corRastro: '#ffb347' },
  explosao: { particulas: 34, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.42, tremor: 0.45, vibracao: 0.5 },
  disparo: { particulas: 4, cor: '#ffcf70', vibracao: 0.2 }
};
