// ============================================================================
// FICHA DE ARMA — CANHÕES DE ANTEBRAÇO do Robô Titã (tiro básico, só dele: sem bloco "loja", não vai para outros tanques).
// Os dois braços se revezam; cada tiro sai da boca do canhão da vez e explode onde bate. Tomou o lugar do punho-foguete.
// Campos explicados em data/armas/canhao-tatu.js. antebraco: os braços ficam na linha da mira (visual.robo.mira) e o tiro
// sai deles (src/engine/arte-tita-3d.js), não do lançador do ombro.
// ============================================================================
export default {
  id: 'canhoes-tita',
  nome: 'Canhões de Antebraço',
  sons: { tiro: 'canhao_pesado', explosao: 'explosao' },
  antebraco: true,

  velocidade: 34,
  gravidadeMult: 0.5,      // mais reto que o canhão do Tatu
  intervaloTiro: 0.62,
  dispersao: 0,
  recuo: 3,
  tempoVida: 5,

  dano: 22,                // v0.45.0: medido com os robôs de teste para o Titã sem melhorias vencer o mesmo que vencia com o punho
  raioExplosao: 2.2,
  fracaoChefe: 0.47,       // no chefão, cada tiro faz só esta fração (os dois braços acertam quase tudo num alvo grande)
  cratera: { raio: 1.1, profundidade: 0.18 },
  impulso: 14,

  projetil: { raio: 0.19, cor: '#2b2b2b', corRastro: '#ffb347' },
  explosao: { particulas: 20, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.3, tremor: 0.3, vibracao: 0.4 },
  turbo: { rajada: 3, intervalo: 0.12, multiplicadorDano: 0.7 },
  disparo: { particulas: 7, estrela: 0.7, cor: '#ffd27a', vibracao: 0.35 }
};
