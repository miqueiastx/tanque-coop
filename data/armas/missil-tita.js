// ============================================================================
// FICHA DE ARMA — míssil do ombro do Robô Titã: a SALVA (peça 'salva' do LB, v0.28.0; até a
// v0.27.1 era o tiro básico). Campos explicados em data/armas/canhao-tatu.js e missil-tatu.js.
// Quantos saem, a mira e a chance de acertar ficam na peça: data/equipamentos/tanque-ativos.js.
// ============================================================================
export default {
  id: 'missil-tita',
  nome: 'Míssil do Titã',
  sons: { tiro: 'missil_voo', explosao: 'explosao' },

  velocidade: 22,
  gravidadeMult: 0,        // voa reto (sem curva da gravidade)
  intervaloTiro: 0.8,      // não é usado na salva (campo obrigatório)
  dispersao: 3,
  recuo: 0,
  tempoVida: 2.6,          // ~57 m

  dano: 38,                // 4 por salva = 152 se todos acertarem
  raioExplosao: 2.3,
  cratera: { raio: 1.1, profundidade: 0.2 },
  impulso: 7,

  projetil: { raio: 0.15, forma: 'missil', comprimento: 0.85, cor: '#dfe3c8', corPonta: '#e04a3a',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.16 },
  explosao: { particulas: 16, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.3, tremor: 0.25, vibracao: 0.25 },
  disparo: { particulas: 6, cor: '#ffe9a8', vibracao: 0.3 }
};
