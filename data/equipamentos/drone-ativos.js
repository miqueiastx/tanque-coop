// ============================================================================
// EQUIPAMENTOS — ATIVOS DO DRONE (v0.11.0): vão nos encaixes A, B e X.
// ----------------------------------------------------------------------------
// Mesmo formato dos ativos do tanque (data/equipamentos/tanque-ativos.js), mas a
// habilidade é um efeito no tanque (campos das habilidades do drone: veja
// data/suportes/beija-flor.js). Catálogo do DRONE: vale para qualquer drone futuro.
// O botão é o do encaixe (A, B ou X), não o da peça: dá para pôr o Turbo no A.
// Escudo e Conserto eram melhorias do drone até a v0.10.3: os níveis comprados
// passaram para cá (mesmos preços e efeitos; "custos" próprios).
//
// v0.11.2: ativos que agem nos INIMIGOS em vez de no tanque têm o bloco "acao"
// (o "efeito" fica vazio). src/game/efeitos-ativos.js faz:
//   acao.tipo 'chuva'     = "quantidade" projéteis da "arma" caem nos inimigos a até
//                           "alcance" m do tanque (no máximo "alvosMaximo" alvos);
//   acao.tipo 'arremesso' = um projétil no inimigo mais perto (chefe primeiro).
//   tempoVoo = s até o projétil cair; multDano = multiplica o dano da arma (nível).
//   efeitoAlvo = efeito que fica em quem a arma acerta, por "duracao" s (a da
//   habilidade); chefe = fração do efeito que vale no chefe (0,5 = metade).
//
// v0.12.0 (drones Coruja e Abelha):
//   acao.tipo 'carregado' = o drone brilha por "carga" s e solta UM tiro da "arma" reto no
//                           inimigo mais alinhado com a mira (até "cone" graus para cada lado e
//                           "alcance" m; sem ninguém no cone, o mais perto do drone). A arma pode
//                           atravessar inimigos ("perfura" na ficha da arma).
//   acao.tipo 'enxame'    = "quantidade" mini-abelhas a mais em volta do tanque durante a
//                           habilidade (src/game/mini-abelhas.js), picando inimigos a até
//                           "alcance" m do tanque a cada "intervalo" s com a "arma".
//   Com "acao", o "efeito" (se tiver campos) também vale no tanque: o Enxame cura aos poucos.
//   Ativos que vêm com um drone: comprados junto com ele (ou avulsos) e usáveis em qualquer drone.
// ============================================================================
export default {
  escudo: {
    nome: 'Escudo', icone: 'escudo', preco: 0,
    descricao: 'Bolha que segura o dano do tanque.',
    explica: 'Uma bolha protege o tanque dos tiros!',
    custos: [150, 300, 500, 800, 1200],
    mostrar: { texto: 'deixa passar {n}% do dano', valores: [25, 22.5, 20, 17.5, 15, 12.5] },
    poder: [0, 1.5, 3, 4.5, 6, 7.5],
    habilidade: {
      nome: 'Escudo', custo: 40, duracao: 4, recarga: 8,
      sons: { liga: 'escudo_liga', desliga: 'escudo_desliga' },  // ao usar / quando o efeito acaba
      efeito: { danoRecebidoMult: 0.25, grupo: 'protecao' },   // grupo: não soma com o Guarda-chuva de Aço (vale o mais forte)
      // bolha em volta do desenho do veículo (v0.13.1): elipse = caixa do desenho x escala
      // + folga (metros); aparecer = segundos encolhendo até o tamanho certo ao ligar
      visual: { tipo: 'bolha', cor: '#5fd3ff', escala: 1.12, folga: 0.2, aparecer: 0.2 }
    },
    niveis: [{ 'efeito.danoRecebidoMult': 0.225 }, { 'efeito.danoRecebidoMult': 0.2 }, { 'efeito.danoRecebidoMult': 0.175 },
      { 'efeito.danoRecebidoMult': 0.15 }, { 'efeito.danoRecebidoMult': 0.125 }]
  },
  conserto: {
    nome: 'Conserto', icone: 'chave', preco: 0,
    descricao: 'Conserta a vida do tanque.',
    explica: 'O drone conserta o tanque e a vida volta!',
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
    explica: 'O canhão atira em rajada e o drone solta mísseis!',
    mostrar: { texto: '{n} s de turbo', valores: [5, 5.15, 5.3, 5.45, 5.6, 5.8] },
    poder: [0, 1, 2, 3, 4, 4.5],
    habilidade: {
      nome: 'Turbo', custo: 30, duracao: 5, recarga: 10,
      sons: { liga: 'turbo', armas: 'turbo_misseis' },  // ao usar; armas = troca para mísseis
      efeito: { armasTurbo: true, cargaEspecialMult: 1.5 },
      visual: { tipo: 'brilho', cor: '#ffb030' }
    },
    niveis: [{ duracao: 5.15 }, { duracao: 5.3 }, { duracao: 5.45 }, { duracao: 5.6 }, { duracao: 5.8 }]
  },

  // Chuva de Estalinhos (v0.11.2; avulsa por 600). 6 estalinhos de 12 = 72 de dano.
  estalinhos: {
    nome: 'Chuva de Estalinhos', icone: 'estalinho', preco: 600,
    descricao: 'Estalinhos juninos caem nos inimigos perto do tanque.',
    explica: 'Estalinhos caem nos inimigos perto do tanque!',
    mostrar: { texto: '{n} de dano', valores: [72, 74, 76, 78, 80, 82] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Estalinhos', custo: 35, duracao: 1, recarga: 9,
      efeito: {},
      acao: { tipo: 'chuva', arma: 'estalinho', quantidade: 6, alcance: 16, alvosMaximo: 3, tempoVoo: 0.7, multDano: 1,
        som: 'estalinhos_jogar' },
      visual: { tipo: 'estalinhos', cor: '#e23b3b' }
    },
    niveis: [{ 'acao.multDano': 1.028 }, { 'acao.multDano': 1.056 }, { 'acao.multDano': 1.083 }, { 'acao.multDano': 1.111 }, { 'acao.multDano': 1.139 }]
  },

  // Bexiga de Tinta (v0.11.2; avulsa por 700). Pinta o inimigo por 5 s: ele leva 15% a mais
  // de dano de todos (no chefe, metade: 7,5%).
  bexiga: {
    nome: 'Bexiga de Tinta', icone: 'bexiga', preco: 700,
    descricao: 'Pinta um inimigo: ele leva mais dano de todos.',
    explica: 'O inimigo pintado leva mais dano de todos!',
    mostrar: { texto: '+{n}% de dano no pintado', valores: [15, 16, 17, 18, 19, 20] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Bexiga', custo: 30, duracao: 5, recarga: 10,
      efeito: {},
      acao: { tipo: 'arremesso', arma: 'bexiga-tinta', alcance: 22, tempoVoo: 0.6, som: 'bexiga_jogar',
        efeitoAlvo: { chefe: 0.5, efeito: { danoRecebidoMult: 1.15 },
          visual: { tipo: 'tinta', cor: '#8f5bff', cores: ['#8f5bff', '#ff5fa2', '#3fd1ff'], respingo: 8 } } },
      visual: { tipo: 'bexiga', cor: '#b48cff' }
    },
    niveis: [{ 'acao.efeitoAlvo.efeito.danoRecebidoMult': 1.16 }, { 'acao.efeitoAlvo.efeito.danoRecebidoMult': 1.17 },
      { 'acao.efeitoAlvo.efeito.danoRecebidoMult': 1.18 }, { 'acao.efeitoAlvo.efeito.danoRecebidoMult': 1.19 },
      { 'acao.efeitoAlvo.efeito.danoRecebidoMult': 1.2 }]
  },

  // Olhar de Coruja (v0.12.0): vem com a Coruja; avulso por 800. Tiro carregado que atravessa
  // até 5 inimigos em linha (55 de dano em cada).
  olhar: {
    nome: 'Olhar de Coruja', icone: 'olho', preco: 800,
    descricao: 'Tiro carregado que atravessa os inimigos.',
    explica: 'Um tiro forte que atravessa os inimigos!',
    mostrar: { texto: '{n} de dano em cada um', valores: [55, 57, 59, 61, 63, 65] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Olhar', custo: 40, duracao: 0.5, recarga: 9,
      efeito: {},
      acao: { tipo: 'carregado', arma: 'olhar-coruja', carga: 0.45, cone: 40, alcance: 55, multDano: 1,
        somCarga: 'olhar_carregar', som: 'olhar_disparo' },
      visual: { tipo: 'olhar', cor: '#ffb437' }
    },
    niveis: [{ 'acao.multDano': 1.036 }, { 'acao.multDano': 1.073 }, { 'acao.multDano': 1.109 }, { 'acao.multDano': 1.145 }, { 'acao.multDano': 1.182 }]
  },

  // Enxame (v0.12.0): vem com a Abelha; avulso por 900. 4 mini-abelhas a mais por 8 s: curam o
  // tanque aos poucos (5 de vida por segundo = 40) e picam inimigos perto dele.
  enxame: {
    nome: 'Enxame', icone: 'abelha', preco: 900,
    descricao: 'Mini-abelhas curam o tanque aos poucos e picam inimigos perto.',
    explica: 'Abelhinhas curam o tanque e picam inimigos!',
    mostrar: { texto: '{n} de vida por segundo', valores: [4, 4.3, 4.6, 4.9, 5.2, 5.5] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Enxame', custo: 40, duracao: 8, recarga: 14,
      sons: { liga: 'enxame' },
      efeito: { curaPorSegundo: 4 },
      // v0.12.0, bots: com 4 abelhas a cada 1,1 s e cura 5/s, a Abelha sem melhorias vencia a fase 3 demais
      acao: { tipo: 'enxame', arma: 'ferrao-mini-abelha', quantidade: 3, alcance: 9, intervalo: 1.4, raio: 2 },
      visual: { tipo: 'cruzes', cor: '#ffd23f' }
    },
    niveis: [{ 'efeito.curaPorSegundo': 4.3 }, { 'efeito.curaPorSegundo': 4.6 }, { 'efeito.curaPorSegundo': 4.9 },
      { 'efeito.curaPorSegundo': 5.2 }, { 'efeito.curaPorSegundo': 5.5 }]
  },

  // Apagão (v0.37.0): vem com o Vaga-lume; avulso por 900. Uma onda sai do drone e desliga quem alcança por
  // "duracao" s (src/game/apagao.js). acao: alcance em m; velocidade da onda em m/s; chefe = velocidade e
  // recarga dos chefes durante o efeito (0,6 = 40% mais devagar: eles não desligam).
  apagao: {
    nome: 'Apagão', icone: 'apagao', preco: 900,
    descricao: 'Uma onda desliga os robôs em volta. Chefes só ficam mais lentos.',
    explica: 'Desliga os robôs em volta por 2 segundos!',
    mostrar: { texto: '{n} s desligados', valores: [2, 2.1, 2.2, 2.3, 2.4, 2.5] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Apagão', custo: 40, duracao: 2, recarga: 14,
      efeito: {},
      acao: { tipo: 'apagao', alcance: 16, velocidade: 34, chefe: 0.6, som: 'vaga_apagao', somAcorda: 'vaga_acorda' },
      visual: { tipo: 'apagao', cor: '#8fdcff' }
    },
    niveis: [{ duracao: 2.1 }, { duracao: 2.2 }, { duracao: 2.3 }, { duracao: 2.4 }, { duracao: 2.5 }]
  },

  // Ímã (v0.54.0): só o copiloto do Pelicano usa (data/suportes/copiloto-pelicano.js). acao: puxa por "duracao" s os inimigos da
  // lista "leves" a até "alcance" m para baixo do canhão, a "velocidade" m/s (src/game/pelicano.js).
  'ima-pelicano': {
    nome: 'Ímã', icone: 'ima', preco: 0,
    descricao: 'Puxa os inimigos leves para baixo do canhão.',
    explica: 'Um ímã puxa os robôs leves para perto do canhão!',
    mostrar: { texto: '{n} s de ímã', valores: [2.6, 2.7, 2.8, 2.9, 3, 3.1] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: {
      nome: 'Ímã', custo: 35, duracao: 2.6, recarga: 11,
      efeito: {},
      acao: { tipo: 'ima', alcance: 15, velocidade: 11, leves: ['besouro', 'formiga', 'mosquito', 'formiga-mar', 'mina-mar'], som: 'sinal_mau' },
      visual: { tipo: 'ima', cor: '#b9a6ff' }
    },
    niveis: [{ duracao: 2.7 }, { duracao: 2.8 }, { duracao: 2.9 }, { duracao: 3 }, { duracao: 3.1 }]
  }
};
