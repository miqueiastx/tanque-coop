// ============================================================================
// EQUIPAMENTOS — ATIVOS DO DRONE (v0.11.0): vão nos encaixes A, B e X.
// ----------------------------------------------------------------------------
// Mesmo formato dos ativos do tanque (data/equipamentos/tanque-ativos.js), mas a
// habilidade é um efeito no tanque (campos das habilidades do drone: veja
// data/suportes/beija-flor.js). Catálogo do DRONE: vale para qualquer drone futuro.
// O botão é o do encaixe (A, B ou X), não o da peça: dá para pôr o Turbo no A.
// Escudo e Conserto eram melhorias do drone até a v0.10.3: os níveis comprados
// passaram para cá (mesmos preços e efeitos; "custos" próprios).
// ============================================================================
export default {
  escudo: {
    nome: 'Escudo', icone: 'escudo', preco: 0,
    descricao: 'Bolha que segura o dano do tanque.',
    custos: [150, 300, 500, 800, 1200],
    mostrar: { texto: 'deixa passar {n}% do dano', valores: [25, 22.5, 20, 17.5, 15, 12.5] },
    poder: [0, 1.5, 3, 4.5, 6, 7.5],
    habilidade: {
      nome: 'Escudo', custo: 40, duracao: 4, recarga: 8,
      sons: { liga: 'escudo_liga', desliga: 'escudo_desliga' },  // ao usar / quando o efeito acaba
      efeito: { danoRecebidoMult: 0.25 },
      visual: { tipo: 'bolha', cor: '#5fd3ff' }
    },
    niveis: [{ 'efeito.danoRecebidoMult': 0.225 }, { 'efeito.danoRecebidoMult': 0.2 }, { 'efeito.danoRecebidoMult': 0.175 },
      { 'efeito.danoRecebidoMult': 0.15 }, { 'efeito.danoRecebidoMult': 0.125 }]
  },
  conserto: {
    nome: 'Conserto', icone: 'chave', preco: 0,
    descricao: 'Conserta a vida do tanque.',
    custos: [150, 300, 500, 800, 1200],
    mostrar: { texto: '{n} de vida por segundo', valores: [30, 33.6, 37.5, 42, 46.5, 51] },
    poder: [0, 1.2, 2.5, 4, 5.5, 7],
    habilidade: {
      nome: 'Conserto', custo: 35, duracao: 2, recarga: 10,
      sons: { liga: 'conserto' },  // ao usar
      efeito: { curaPorSegundo: 30 },
      visual: { tipo: 'cruzes', cor: '#6dff7a' }
    },
    niveis: [{ 'efeito.curaPorSegundo': 33.6 }, { 'efeito.curaPorSegundo': 37.5 }, { 'efeito.curaPorSegundo': 42 },
      { 'efeito.curaPorSegundo': 46.5 }, { 'efeito.curaPorSegundo': 51 }]
  },
  turbo: {
    nome: 'Turbo', icone: 'raio', preco: 0,
    descricao: 'Canhão em rajada e drone com mísseis.',
    mostrar: { texto: '{n} s de turbo', valores: [5, 5.15, 5.3, 5.45, 5.6, 5.8] },
    poder: [0, 1, 2, 3, 4, 4.5],
    habilidade: {
      nome: 'Turbo', custo: 30, duracao: 5, recarga: 10,
      sons: { liga: 'turbo', armas: 'turbo_misseis' },  // ao usar; armas = troca para mísseis
      efeito: { armasTurbo: true, cargaEspecialMult: 1.5 },
      visual: { tipo: 'brilho', cor: '#ffb030' }
    },
    niveis: [{ duracao: 5.15 }, { duracao: 5.3 }, { duracao: 5.45 }, { duracao: 5.6 }, { duracao: 5.8 }]
  }
};
