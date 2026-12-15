// ============================================================================
// FICHA DE ARMA — míssil teleguiado do Tatu (habilidade LB)
// ----------------------------------------------------------------------------
// Usada pela habilidade 'missil_teleguiado' (veja data/veiculos/tatu.js). O
// guiamento (cone, alcance, curva) fica na ficha da habilidade; aqui ficam
// velocidade, dano, raio e visual. gravidadeMult 0 = voa reto (não cai).
// ============================================================================
export default {
  id: 'missil-tatu',
  nome: 'Míssil do Tatu',
  sons: { tiro: 'missil_voo', explosao: 'explosao' },

  velocidade: 24,
  gravidadeMult: 0,
  intervaloTiro: 0,        // não usado (a recarga é a da habilidade)
  dispersao: 0,
  tempoVida: 4,            // segundos de voo; depois some

  // v0.5.1: a habilidade solta 3 mísseis por vez (era 1 de dano 90, raio 2,6, impulso 14).
  dano: 35,
  raioExplosao: 2.2,
  cratera: { raio: 1.4, profundidade: 0.25 },   // buraco no chão (metros)
  impulso: 8,

  // forma 'missil' = corpo alongado com chama; comprimento em metros;
  // rastro = segundos de rastro desenhado atrás.
  projetil: { raio: 0.16, forma: 'missil', comprimento: 1.1, cor: '#dfe6ea', corPonta: '#e53935',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.18 },

  explosao: { particulas: 24, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.32, tremor: 0.4, vibracao: 0.4 },
  disparo: { particulas: 8, cor: '#ffe9a8', vibracao: 0.4 }
};
