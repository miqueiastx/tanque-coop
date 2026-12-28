// ============================================================================
// FICHA DE ARMA — metralhadora dupla da Lebre
// Muitos tiros fracos e retos (quase não caem): fácil de acertar, dano baixo.
// ============================================================================
export default {
  id: 'metralhadora-dupla',
  nome: 'Metralhadora Dupla',
  loja: { nome: 'Metralhadora dupla', preco: 0, origem: 'lebre', desenho: 'dupla',   // v0.41.0: cartão na garagem
    explica: 'Dois canos, tiros rápidos e certeiros!',
    pecas: ['Caixa de munição', 'Canos longos', 'Luvas de resfriamento', 'Caixa de latão', 'Bocas incandescentes'] },
  sons: { tiro: 'metralhadora_dupla', explosao: 'impacto_bala' },

  velocidade: 42,
  gravidadeMult: 0.35,
  intervaloTiro: 0.11,     // ~9 tiros por segundo (o Tatu: 1 a cada 0,75 s)
  dispersao: 2.5,          // graus de erro por tiro
  recuo: 0.6,
  tempoVida: 2.2,          // alcance ~90 m

  dano: 8,                 // ~73 de dano por segundo segurando o gatilho (o Tatu: ~53)
  raioExplosao: 0.7,
  impulso: 1.2,

  projetil: { forma: 'bala', raio: 0.1, cor: '#fff3b0', corRastro: '#ffd166' },
  explosao: { particulas: 3, cores: ['#fff3b0', '#ffb347'], tamanho: 0.14, tremor: 0, vibracao: 0 },
  // Turbo do drone: cada tiro vira 2.
  turbo: { rajada: 2, intervalo: 0.05, multiplicadorDano: 0.8 },
  disparo: { particulas: 2, cor: '#fff3b0', vibracao: 0.08 }
};
