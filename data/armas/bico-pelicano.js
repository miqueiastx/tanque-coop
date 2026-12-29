// ============================================================================
// FICHA DE ARMA — canhão do bico do Pelicano (Jogador 1, o piloto). Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'bico-pelicano',
  nome: 'Canhão do Bico',
  sons: { tiro: 'canhao_pesado', explosao: 'explosao' },

  velocidade: 36,
  gravidadeMult: 0.35,     // quase reto: ele atira de cima, voando
  intervaloTiro: 0.6,
  dispersao: 0,
  recuo: 0,
  tempoVida: 4,

  dano: 34,
  raioExplosao: 2.2,
  cratera: { raio: 1, profundidade: 0.15 },
  impulso: 12,

  projetil: { raio: 0.19, cor: '#2b2b2b', corRastro: '#ffb347' },
  explosao: { particulas: 20, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.3, tremor: 0.25, vibracao: 0.35 },
  disparo: { particulas: 6, estrela: 0.6, cor: '#ffd27a', vibracao: 0.3 }
};
