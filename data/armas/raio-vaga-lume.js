// ============================================================================
// FICHA DE ARMA — "Raio saltador" do Vaga-lume (drone do Jogador 2, v0.37.0)
// Tipo novo, SEM projétil (bloco "raio"; quem faz é src/game/raio.js): a descarga acerta na hora o primeiro
// inimigo perto da mira e SALTA para os vizinhos. Ótima contra grupos, fraca contra um alvo só.
// ============================================================================
export default {
  id: 'raio-vaga-lume',
  nome: 'Raio saltador',
  sons: { tiro: 'vaga_raio' },

  velocidade: 100,         // só para a mira (assistência e piloto automático); com gravidade 0, mira reta
  gravidadeMult: 0,
  intervaloTiro: 0.45,
  dispersao: 0,
  recuo: 0,

  dano: 15,                // no primeiro alvo (o Beija-flor: 6 a cada 0,12 s)

  raio: {
    cone: 12,              // acerta o primeiro inimigo a até estes graus da mira, para cada lado
    alcance: 26,           // m, da ponta da arma
    salto: 7,              // m de um alvo até o próximo
    fracoes: [1, 0.7, 0.5],   // parte do dano no 1º, 2º e 3º alvo (o tamanho da lista = máximo de alvos)
    // desenho: linha quebrada que muda de forma a cada "forma" s e some em "duracao" s
    duracao: 0.3, forma: 0.075, largura: 0.09, quebra: 0.32,   // largura e quebra (o quanto entorta) em m
    cor: '#7fd6ff', miolo: '#f2fcff',
    clarao: 0.75,          // raio (m) da luz em cada alvo
    faisca: 1.3            // m do raiozinho na ponta da arma quando não há alvo
  },

  // clarao = luz na boca do cano (raio em m, tempo em s)
  disparo: { particulas: 0, tamanho: 0.1, cor: '#bfeaff', vibracao: 0.08,
    clarao: { cor: '#7fd6ff', miolo: '#f2fcff', raio: 0.22, tempo: 0.07 } }
};
