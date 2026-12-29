// ============================================================================
// FICHA DE ARMA — torpedo do bico do Pelicano (LB debaixo d'água, no lugar da bomba do papo; v0.55.0).
// Campos explicados em data/armas/canhao-tatu.js. naAgua = os números já são de dentro d'água (não ficam mais lentos).
// ============================================================================
export default {
  id: 'torpedo-pelicano',
  nome: 'Torpedo do Bico',
  naAgua: true,
  sons: { tiro: 'missil_helicoptero', explosao: 'explosao_gigante' },

  velocidade: 17,
  gravidadeMult: 0,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 3.2,

  dano: 95,
  raioExplosao: 3.4,
  fracaoChefe: 0.6,        // no chefão, só esta fração do dano (como a bomba do papo)
  cratera: { raio: 1.5, profundidade: 0.2 },
  impulso: 18,

  projetil: { forma: 'missil', raio: 0.23, comprimento: 1.7, cor: '#f3efe2', corPonta: '#f0963a', corRastro: '#e1faff', corChama: '#bff1ff', fumacaCada: 0.02 },
  explosao: { particulas: 30, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.42, tremor: 0.4, vibracao: 0.5 },
  disparo: { particulas: 4, cor: '#e1faff', vibracao: 0.25 }
};
