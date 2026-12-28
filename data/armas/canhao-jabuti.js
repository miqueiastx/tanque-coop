// ============================================================================
// FICHA DE ARMA — canhão pesado do Jabuti
// Mais lento que o do Tatu, mas com dano e explosão maiores.
// ============================================================================
export default {
  id: 'canhao-jabuti',
  nome: 'Canhão do Jabuti',
  loja: { nome: 'Canhão pesado', preco: 0, origem: 'jabuti', desenho: 'pesado',   // v0.41.0: cartão na garagem
    explica: 'Demora mais, mas a explosão é enorme!',
    pecas: ['Anéis de reforço', 'Cano grosso com freio de boca', 'Escudo e recuo', 'Abraçadeiras de latão', 'Canhão de cerco'] },
  sons: { tiro: 'canhao_jabuti', explosao: 'explosao' },

  velocidade: 29,          // m/s (o Tatu: 30)
  gravidadeMult: 1,
  intervaloTiro: 1.25,     // segundos entre tiros (o Tatu: 0,75)
  dispersao: 0,
  recuo: 9,
  tempoVida: 6,

  dano: 78,                // o Tatu: 40
  raioExplosao: 3.2,       // o Tatu: 2,6
  cratera: { raio: 1.8, profundidade: 0.32 },   // buraco no chão (metros)
  impulso: 24,

  projetil: { raio: 0.25, cor: '#2b2b2b', corRastro: '#ffe9a8' },
  explosao: { particulas: 30, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.38, tremor: 0.45, vibracao: 0.6 },
  // Turbo do drone: 2 tiros por aperto (o canhão já é lento).
  turbo: { rajada: 2, intervalo: 0.16, multiplicadorDano: 0.75 },
  disparo: { particulas: 9, estrela: 0.85, cor: '#ffd27a', vibracao: 0.5 }
};
