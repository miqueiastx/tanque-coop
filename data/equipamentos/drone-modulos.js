// ============================================================================
// EQUIPAMENTOS — MÓDULOS DO DRONE (v0.11.0): encaixes de módulo 1 e 2 do drone.
// ----------------------------------------------------------------------------
// Mesmo formato dos módulos do tanque (data/equipamentos/tanque-modulos.js). Os campos
// são da ficha do drone; "*" vale para todas as habilidades (A, B e X).
// Sinais do drone: 'tiroDrone' (tiro do drone), 'usarDrone' (A/B/X usado),
// 'prontaDrone' (A/B/X recarregou). anel/faiscas saem no drone, anelTanque no tanque.
// ============================================================================
export default {
  pilha: {
    nome: 'Pilha Reserva', icone: 'energia', preco: 400,
    descricao: 'A, B e X gastam menos energia.',
    explica: 'Os poderes A, B e X gastam menos energia!',
    campos: ['habilidades.*.custo'],
    valores: [0.88, 0.86, 0.85, 0.84, 0.83, 0.82],
    mostrar: { texto: '-{n}% de energia gasta' }, pesoPoder: 0.25,
    sinal: { quando: 'usarDrone', faiscas: 8, cor: '#7fe8ff' }
  },
  bico: {
    nome: 'Bico Afiado', icone: 'bico', preco: 500,
    descricao: 'Tiros do drone batem mais forte.',
    explica: 'Os tiros do drone ficam mais fortes!',
    campos: ['multiplicadorDano'],
    valores: [1.12, 1.14, 1.15, 1.16, 1.17, 1.18],
    mostrar: { texto: '+{n}% de dano do drone' }, pesoPoder: 0.15,
    sinal: { quando: 'tiroDrone', faiscas: 2, cor: '#ffe14d' }
  },
  abraco: {
    nome: 'Abraço Comprido', icone: 'ampulheta', preco: 500,
    descricao: 'Escudo, Conserto e Turbo duram mais.',
    explica: 'Os poderes do drone duram mais tempo!',
    campos: ['habilidades.*.duracao'],
    valores: [1.12, 1.14, 1.15, 1.16, 1.17, 1.18],
    mostrar: { texto: '+{n}% de duração' }, pesoPoder: 0.2,
    sinal: { quando: 'usarDrone', anelTanque: 3.2, cor: '#ffd9f2' }
  },
  relogio: {
    nome: 'Reloginho Apressado', icone: 'relogio', preco: 500,
    descricao: 'A, B e X voltam mais cedo.',
    explica: 'Os poderes A, B e X voltam mais cedo!',
    campos: ['habilidades.*.recarga'],
    valores: [0.88, 0.86, 0.85, 0.84, 0.83, 0.82],
    mostrar: { texto: '-{n}% de recarga (A B X)' }, pesoPoder: 0.2,
    sinal: { quando: 'prontaDrone', anel: 1.4, faiscas: 4, cor: '#b6f07a' }
  }
};
