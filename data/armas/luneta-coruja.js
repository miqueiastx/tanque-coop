// ============================================================================
// FICHA DE ARMA — canhão-luneta da Coruja (drone do Jogador 2, v0.12.0)
// Campos explicados em data/armas/canhao-tatu.js; "guiado" em missil-beija-flor.js.
// Tiro LENTO e FORTE de longe: uma bolinha de luz âmbar que quase não cai e se
// curva de leve para o inimigo mais perto da mira (a criança não precisa acertar
// em cheio). É de brinquedo: latão com lente âmbar, nada de fuzil.
// ============================================================================
export default {
  id: 'luneta-coruja',
  nome: 'Canhão-luneta',
  sons: { tiro: 'luneta_tiro', explosao: 'impacto_bala' },

  velocidade: 46,
  gravidadeMult: 0.05,     // quase reto: alcance longo
  intervaloTiro: 0.6,      // lento (o Beija-flor: 0,12)
  dispersao: 0.5,
  recuo: 0,
  tempoVida: 1.4,          // ~64 m

  dano: 27,                // forte (o Beija-flor: 6 por bala)
  raioExplosao: 0.8,
  impulso: 1.6,

  // ajuda generosa: procura até 14° para cada lado e 60 m, e curva até 70°/s
  guiado: { cone: 14, alcance: 60, curvaMaxima: 70 },

  projetil: { forma: 'bala', raio: 0.16, cor: '#fff1c2', corRastro: '#ffb437' },
  explosao: { particulas: 5, cores: ['#fff1c2', '#ffb437', '#ff8a2a'], tamanho: 0.16, tremor: 0, vibracao: 0 },
  disparo: { particulas: 2, cor: '#ffcf6b', vibracao: 0.15 }
};
