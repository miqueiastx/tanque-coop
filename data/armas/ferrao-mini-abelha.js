// ============================================================================
// FICHA DE ARMA — picada das mini-abelhas (v0.12.0)
// Não é atirada: a mini-abelha voa até o inimigo e pica (src/game/mini-abelhas.js).
// Usa a explosão comum (dano, pontos e diamantes como qualquer tiro do drone).
// ============================================================================
export default {
  id: 'ferrao-mini-abelha',
  nome: 'Picada',
  sons: { explosao: 'abelha_picada' },

  velocidade: 0,
  gravidadeMult: 0,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 0.1,

  doDrone: true,           // dano conta como do drone ao encher o especial do tanque
  dano: 7,
  raioExplosao: 0.4,
  impulso: 0.3,

  projetil: { forma: 'bola', raio: 0.1, cor: '#ffd23f' },
  explosao: { particulas: 2, cores: ['#ffd23f', '#fff3b0'], tamanho: 0.1, tremor: 0, vibracao: 0 },
  disparo: { particulas: 0, cor: '#ffd23f', vibracao: 0 }
};
