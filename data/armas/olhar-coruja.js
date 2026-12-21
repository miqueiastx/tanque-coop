// ============================================================================
// FICHA DE ARMA — raio do "Olhar de Coruja" (ativo do drone, v0.12.0)
// Tiro carregado que ATRAVESSA inimigos: "perfura" = quantos inimigos ele ainda
// atravessa depois do primeiro (cada um leva o dano uma vez). Sai reto (sem gravidade)
// na direção do inimigo escolhido (src/game/efeitos-ativos.js, acao 'carregado').
// ============================================================================
export default {
  id: 'olhar-coruja',
  nome: 'Olhar de Coruja',
  sons: { explosao: 'impacto_missil' },

  velocidade: 60,
  gravidadeMult: 0,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 1,            // 60 m
  perfura: 4,              // até 5 inimigos na mesma linha

  doDrone: true,           // dano conta como do drone ao encher o especial do tanque
  dano: 55,
  raioExplosao: 1,
  impulso: 2.5,

  projetil: { forma: 'bala', raio: 0.32, cor: '#fffbe6', corRastro: '#ffb437' },
  explosao: { particulas: 6, cores: ['#fffbe6', '#ffd166', '#ff9f2a'], tamanho: 0.2, tremor: 0.15, vibracao: 0 },
  disparo: { particulas: 5, cor: '#ffd166', vibracao: 0.4 }
};
