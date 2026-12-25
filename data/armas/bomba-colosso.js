// ============================================================================
// FICHA DE ARMA — bomba gigante do Colosso (ataque "bomba_gigante")
// Lançada alto, em arco. O chefe calcula a velocidade para cair no alvo, até o
// máximo de "velocidade". O aviso vermelho no chão usa o mesmo raioExplosao.
// O escudo do drone reduz este dano normalmente (danoRecebidoMult).
// ============================================================================
export default {
  id: 'bomba-colosso',
  nome: 'Bomba do Colosso',
  sons: { tiro: 'bomba_lancamento', explosao: 'explosao_gigante' },

  velocidade: 40,          // velocidade MÁXIMA de lançamento (m/s)
  gravidadeMult: 1,
  intervaloTiro: 1,
  dispersao: 0,
  tempoVida: 10,           // segundos no ar antes de sumir (precisa ser maior que o voo)

  dano: 75,                // dano no centro (cai até a borda do raio)
  raioExplosao: 5,         // metros; o círculo de aviso tem este tamanho
  cratera: { raio: 3.6, profundidade: 0.9 },   // buraco no chão (metros)
  impulso: 45,             // empurrão físico forte

  projetil: { forma: 'bomba', raio: 0.55, cor: '#1c1c22', corRastro: '#ff3b30' },

  explosao: { particulas: 70, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a', '#2d2d2d'], tamanho: 0.6, tremor: 1, vibracao: 1 },
  disparo: { particulas: 14, estrela: 1.2, cor: '#ffcf70', vibracao: 0 }
};
