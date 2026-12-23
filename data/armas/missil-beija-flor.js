// ============================================================================
// FICHA DE ARMA — mísseis pequenos do Beija-flor (só durante o TURBO)
// ----------------------------------------------------------------------------
// Durante o turbo o drone troca a metralhadora por esta arma (veja armaTurbo
// em data/suportes/beija-flor.js).
// guiado (opcional, vale para qualquer arma): ao atirar, procura o inimigo
// mais próximo dentro do cone (graus para cada lado da mira) e do alcance
// (metros) e vira até ele no máximo curvaMaxima graus por segundo.
// ============================================================================
export default {
  id: 'missil-beija-flor',
  nome: 'Mísseis do Beija-flor',
  sons: { tiro: 'missil_drone', explosao: 'impacto_missil' },

  velocidade: 30,
  gravidadeMult: 0,
  intervaloTiro: 0.3,
  dispersao: 2,
  recuo: 0,
  tempoVida: 2.5,

  dano: 18,
  raioExplosao: 1.3,
  impulso: 2,

  guiado: { cone: 25, alcance: 32, curvaMaxima: 150 },

  projetil: { raio: 0.09, forma: 'missil', comprimento: 0.55, cor: '#bfe9ff', corPonta: '#ffe066',
    corRastro: '#e8f6ff', corChama: '#ffd166', rastro: 0.1 },

  explosao: { particulas: 6, cores: ['#fff3b0', '#ffb347', '#ff7b39'], tamanho: 0.16, tremor: 0, vibracao: 0 },
  // v0.18.2: clarao = luz na boca do cano (raio em m, tempo em s); faiscas e gotas saem dali
  disparo: { particulas: 2, cor: '#bfe9ff', vibracao: 0,
    clarao: { cor: '#7fd3ff', miolo: '#ffffff', raio: 0.38, tempo: 0.07 }, faiscas: { quantidade: 3, cor: '#ffe066' } }
};
