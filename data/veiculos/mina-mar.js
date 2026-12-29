// ============================================================================
// FICHA DE INIMIGO DO FUNDO DO MAR — "Mina flutuante" (v0.55.0)
// Boia na altura dela e vem bem devagar para o jogador. Perto, acende, pisca e explode. Atirando de longe, ela explode
// sozinha e leva junto quem estiver perto (regra do bloco "bomba": data/veiculos/formiga.js).
// Nada sem corpo físico, como o Mosquito. Quem manda nela: src/game/nadadores.js. Distâncias em metros, tempos em segundos.
// ============================================================================
export default {
  id: 'mina-mar',
  nome: 'Mina flutuante',
  sons: { acende: 'formiga_acende' },
  vida: 46,
  pontos: 130,
  diamantes: 2,

  ia: { tipo: 'nadador' },
  acerto: [{ x: 0, y: 0, raio: 0.95 }],

  voador: {
    maximoVivos: 4,
    altura: [2.4, 9],          // em que altura do chão ela nasce (sorteio entre as duas)
    alturaSolo: 1.6,
    espaco: 4,                 // distância mínima entre duas
    velocidade: 1.5,           // m/s vindo para o jogador
    acompanha: 0.25,           // quanto ela sobe ou desce atrás do jogador (0 = nada, 1 = tanto quanto anda)
    suavidade: 1.4, giroMaximo: 4,
    ondula: 0,
    tela: { folga: 0.2, topo: 0.12 },
    acender: 2.4,              // metros entre ela e o jogador para acender
    segue: 0.2,                // fração da velocidade que ela mantém depois de acesa
    desligado: 1.2
  },
  bomba: { arma: 'bomba-mar', tempoAceso: 1.3, pisca: [0.2, 0.06], cadeia: { raio: 4.4, intervalo: 0.1 } },

  visual: { desenho: 'nadador', jeito: 'mina', estilo: 'brutal', tamanho: 1.15, balanco: 0.16, helice: 0, luz: { cor: '#ff3a24', raio: 0.34, raioAcesa: 1.2, tinta: 0.38 } }
};
