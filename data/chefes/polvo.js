// ============================================================================
// FICHA DE CHEFÃO — "Polvo" (fase 4, Terceira Ponte, v0.32.0)
// ----------------------------------------------------------------------------
// Uma cabeça presa no asfalto e tentáculos que saem de trás da ponte. A luta (src/game/tentaculos.js):
//   1) olho FECHADO: a cabeça é blindada e atira; os tentáculos batem na pista;
//   2) derrubou todos os tentáculos: o olho ABRE e a cabeça leva dano cheio;
//   3) o olho fecha e os tentáculos voltam.
// Papel de cada um: drone nos tentáculos (o dano dele vale o dobro neles), canhão no olho.
// Campos comuns explicados em data/chefes/colosso.js e fortaleza.js. Metros, segundos e graus.
// ============================================================================
import imagens from './imagens.js';   // gerado pelo script (partes da imagem)

export default {
  id: 'polvo',
  nome: 'POLVO',
  vida: 9500,
  pontos: 2600,
  pontosBonus: 4500,
  diamantes: 75,
  duracaoDerrota: 3,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado',
    olhoAbre: 'polvo_olho', olhoFecha: 'polvo_blindado', blindado: 'polvo_blindado' },
  apresentacao: {
    fala: null, quem: 'vortex', expressao: 'normal',      // sem voz: a legenda aparece sempre
    legenda: 'Cuidado com os meus oito abraços! Bom... contei só três. Mas são fortes!',
    subtitulo: 'O gigante do fundo da baía', anguloPose: 4,
    dica: 'polvoDica'                                     // só na primeira vez: frase da Aurora (data/textos.js)
  },
  piscarDano: { duracao: 0.06, intensidade: 0.3 },

  // ----------------------------------------------------------- olho
  olho: {
    blindagem: 0.1,           // fechado: só esta fração do dano entra
    transicao: 0.2,           // segundos para as pálpebras abrirem ou fecharem
    aberto: 7,                // tempo aberto depois que todos os tentáculos caem (um estágio pode trocar: olhoAberto)
    seguranca: { depois: 25, aberto: 4 },   // fechado há "depois" segundos: abre sozinho por "aberto". A luta nunca trava
    mensagem: 'O OLHO ABRIU! ATIRE!', tempoMensagem: 2.6
  },

  // ----------------------------------------------------------- tentáculos
  tentaculos: {
    quantidade: 2,            // um estágio pode trocar: tentaculos
    vida: 900,                // de cada um (multiplicada pela vida da onda)
    danoDrone: 2,             // o dano do DRONE neles vale o dobro
    // o ciclo: balança no alto -> aviso (sombra) -> pancada -> caído (fácil de acertar) -> sobe
    balancar: [2, 3],
    aviso: 1.35,              // sombra crescendo; o lugar trava no começo. Nunca encurta nos estágios
    descida: 0.3,
    caido: 2.5,
    subida: 1.5,
    entrePancadas: 1.4,       // no mínimo, entre a pancada de um e a do outro
    // a pancada
    largura: 3,               // faixa do asfalto atingida
    miolo: 0.55,              // fração da meia largura do tanque que conta (raspão não machuca)
    alturaAtinge: 3,          // quem está mais alto que isto (pulando) escapa
    dano: 72, danoObjetos: 60, tremor: 0.5,
    marca: { raio: 1.3, profundidade: 0.1 },   // queimado e rachaduras na pista
    sombra: { y: -0.08, altura: 0.5, comeco: 0.25, alfa: 0.72, cor: '#120a14', corBorda: '#ff7a2e', seta: { altura: 5, largura: 1.2 } },   // seta = em cima do lugar
    // onde ficam
    chegada: [9, 5.5],        // na chegada do chefe: metros da cabeça e entre eles
    espaco: 4.5,              // entre a base de um e a do outro
    deslizar: 6,              // m/s com que a base persegue o tanque, por trás da ponte
    longeDaCabeca: 30, pertoDaCabeca: 5,   // a base espera entre estas distâncias (metros) da cabeça
    profundidade: 1.5,        // base abaixo da linha das rodas (o flange fica atrás do tabuleiro)
    mureta: 1.09,             // topo da mureta acima da linha das rodas
    fundo: 14, subirDaAgua: 1.4,   // quanto afunda e quanto leva para subir
    pousar: -0.1, sobra: 0.5, // altura da ponta caída; pedaço da fatia vizinha que cobre a curva
    coresAgua: ['#d9f1f5', '#8fc4cf', '#ffffff', '#5f9dab'],
    sons: { aviso: 'polvo_aviso', pancada: 'polvo_pancada', derrubado: 'explosao_inimigo', agua: 'polvo_agua' }
  },
  lugar: { livre: 8 },        // postes, carros e placas a menos disto do centro saem quando ele chega

  // ----------------------------------------------------------- corpo
  chassi: {
    largura: 7.2, altura: 2.8, chanfro: 0.6,
    densidade: 5, atrito: 1, amortecimentoGiro: 4,
    centroMassa: { x: 0, y: -1 },
    estabilidade: { anguloMaximo: 15, giroVolta: 20 }
  },
  torre: { x: -0.7, y: 2.75, raio: 3.25 },        // a cúpula
  acertoExtra: [
    { x: 2.75, y: 2.55, largura: 1.9, altura: 2.8 },   // olho
    { x: 3.75, y: 0, largura: 2.4, altura: 1.8 },      // cano
    { x: -4.05, y: 1.5, largura: 1.6, altura: 1.9 }    // escapamentos
  ],
  rodas: {
    raio: 0.6, posicoesX: [-3, -1, 1, 3], alturaY: -1,
    densidade: 3, atrito: 1.2, suspensaoHz: 4, amortecimento: 0.9
  },
  motor: { velocidade: 1, torque: 600 },
  canhao: {
    arma: 'canhao-polvo',
    anguloMin: -10, anguloMax: 60,
    anguloInicial: 0, velocidadeGiro: 60,
    comprimento: 3, espessura: 1.6,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#d9822b', '#6b4a53'], tamanho: 0.7, tremor: 1 },

  visual: {
    imagem: imagens.polvo,
    ajusteY: -0.28,           // a base entra um pouco no asfalto
    animacao: {
      balanco: 0, balancoParado: 0.006, giroCanhao: 3, coice: 0.32,
      furia: { cor: '#ff2a1a', tinta: 0.3, aura: 0.9, raioAura: 20, fumaca: 2.5 }
    },
    fumacaEscape: { intervalo: 0.35, vida: 1.5, tamanho: 0.6, cor: '#8a8078' }
  },

  // ----------------------------------------------------------- comportamento
  comportamento: { primeiroAtaque: 3, pausaEntreAtaques: 2 },
  movimento: {
    fixo: true, preso: true,  // cai, fica preso no asfalto e acompanha a inclinação da ponte
    distanciaPreferida: 0, tolerancia: 0,
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1
  },
  entrada: { distancia: 36, alturaQueda: 5, tempoCamera: 2 },

  // Só com o olho fechado.
  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4.5, alcance: 60, tiros: 3, intervalo: 0.35, imprecisao: 5, preparo: 0.5 }
  ],

  // tentaculos, olhoAberto, ritmoTentaculos (v0.32.0): trocam os números da luta a partir deste estágio.
  estagios: [
    {
      vidaAbaixo: 0.6, mensagem: 'O POLVO FICOU BRAVO!', brilho: '#ff8c1a',
      cadencia: 1.15, dano: 1, velocidade: 1, ritmoTentaculos: 1.25,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 4.5, alcance: 60, tiros: 3, intervalo: 0.32, imprecisao: 5, preparo: 0.5 },
        { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'mosquito', quantidade: 1, limiteVivos: 1, som: 'chefe_invocar' }
      ]
    },
    {
      vidaAbaixo: 0.3, mensagem: 'TRÊS TENTÁCULOS! CUIDADO!', brilho: '#ff3b30',
      cadencia: 1.25, dano: 1, velocidade: 1, ritmoTentaculos: 1.25, tentaculos: 3, olhoAberto: 8
    }
  ]
};
