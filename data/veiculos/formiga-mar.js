// ============================================================================
// FICHA DE INIMIGO DO FUNDO DO MAR — "Formiga-hélice" (v0.55.0): a Formiga-bomba com uma hélice no lugar das rodas.
// Vem nadando atrás do jogador, ondulando; encosta, acende e explode. Campos explicados em data/veiculos/mina-mar.js.
// ============================================================================
import pecas from './pecas-pintadas-formiga.js';   // a mesma imagem da Formiga

export default {
  id: 'formiga-mar',
  nome: 'Formiga-hélice',
  sons: { acende: 'formiga_acende' },
  vida: 40,
  pontos: 130,
  diamantes: 2,

  ia: { tipo: 'nadador' },
  acerto: [{ x: -0.82, y: 0.08, raio: 0.55 }, { x: 0, y: 0, raio: 0.5 }, { x: 0.85, y: 0.12, raio: 0.45 }],

  voador: {
    maximoVivos: 5,
    altura: [2.2, 8],
    alturaSolo: 1.2,
    espaco: 2.6,
    velocidade: 4.6,
    acompanha: 1,
    suavidade: 1.8, giroMaximo: 32,
    ondula: 1.1,               // metros que ela sobe e desce enquanto vem
    tela: { folga: 0.2, topo: 0.12 },
    acender: 0.8,
    segue: 0.45,
    desligado: 1.2
  },
  bomba: { arma: 'bomba-mar', tempoAceso: 0.8, pisca: [0.13, 0.04], cadeia: { raio: 4, intervalo: 0.08 } },

  visual: { desenho: 'nadador', jeito: 'helice', formiga: pecas, estilo: 'brutal', tamanho: 1.08, balanco: 0.05, helice: 26, luz: { cor: '#ff3a24', raio: 0.34, raioAcesa: 1.0, tinta: 0.38 } }
};
