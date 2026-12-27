// ============================================================================
// FICHA DE CHEFÃO — "Fortaleza" (fase 2)
// ----------------------------------------------------------------------------
// Um bunker gigante com canhão no topo. Não anda (movimento.fixo): cai do
// céu à frente do tanque e fica ali. Ataca com rajadas, um trio de morteiros
// com aviso no chão e chama TORRES pequenas (ataque invocar com uma ficha de
// data/torres/). Campos explicados em data/chefes/colosso.js.
// ============================================================================
import imagens from './imagens.js';   // gerado pelo script (partes da imagem)

export default {
  id: 'fortaleza',
  nome: 'FORTALEZA',
  vida: 8000,
  pontos: 1800,
  pontosBonus: 3500,
  diamantes: 55,
  duracaoDerrota: 2.4,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); expressao = cara do retrato (v0.14.1);
  //   subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-fortaleza-vortex', quem: 'vortex', expressao: 'bravo',
    legenda: 'Ninguém passa pela minha Fortaleza! Nem tentem!',
    subtitulo: 'O bunker que não se mexe', anguloPose: 35
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  // ----------------------------------------------------------- corpo
  // Rodas pequenas e escondidas (aparencia.semRodas): só servem para apoiar no chão.
  chassi: {
    largura: 9, altura: 3.6, chanfro: 1.4,
    densidade: 4, atrito: 1, amortecimentoGiro: 4,
    centroMassa: { x: 0, y: -1.2 },
    estabilidade: { anguloMaximo: 15, giroVolta: 20 }
  },
  torre: { x: 0.2, y: 2.05, raio: 1.5 },   // círculo de acerto da torre (v0.8.1: ajustado à torre da imagem)
  rodas: {
    raio: 0.6, posicoesX: [-3.4, -1.1, 1.1, 3.4], alturaY: -1.6,
    densidade: 3, atrito: 1.2, suspensaoHz: 4, amortecimento: 0.9
  },
  motor: { velocidade: 1, torque: 600 },
  canhao: {
    arma: 'canhao-fortaleza',
    anguloMin: -20, anguloMax: 175,
    anguloInicial: 25, velocidadeGiro: 80,
    comprimento: 4.2, espessura: 0.7,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#d9822b', '#6b5a43'], tamanho: 0.7, tremor: 1 },

  // Desenho a partir da imagem do usuário (v0.8.1): imagens/chefes/fortaleza.jpeg recortada
  // em partes pelo script (data/chefes/partes/fortaleza.js -> data/chefes/imagens.js). Parada:
  // anima o canhão (giro leve, coice, clarão), os morteiros (coice), as luzes de alerta, o robô
  // da janela, as torrinhas que saem dos nichos ao invocar, a fúria e a piscada de dano.
  visual: {
    imagem: imagens.fortaleza,
    animacao: {
      balanco: 0, balancoParado: 0.006, giroCanhao: [14, 22], coice: 0.4, coiceMorteiro: 0.3,
      furia: { cor: '#ff2a1a', tinta: 0.35, aura: 0.95, raioAura: 22, fumaca: 2.5 }
    },
    fumacaEscape: { intervalo: 0.4, vida: 1.4, tamanho: 0.55, cor: '#8a8078' }
  },

  // ----------------------------------------------------------- comportamento
  comportamento: { primeiroAtaque: 2.5, pausaEntreAtaques: 1.5 },
  movimento: {
    fixo: true,               // não anda: fica onde caiu
    distanciaPreferida: 0, tolerancia: 0,
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: { distancia: 42, alturaQueda: 3, tempoCamera: 2 },

  // ----------------------------------------------------------- ataques
  // invocar com espacamento: cada torre chamada fica "espacamento" metros depois da anterior.
  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 55, tiros: 6, intervalo: 0.24, imprecisao: 6, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5.5, arma: 'morteiro-fortaleza', quantidade: 2, espalhamento: 6,
      anguloLancamento: 70, preparo: 0.9, previsao: 0.5, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 16, inimigo: 'torre-metralhadora', quantidade: 2, limiteVivos: 2, intervalo: 0.8,
      distancia: 5, espacamento: 6, som: 'chefe_invocar' }
  ],

  estagios: [
    {
      vidaAbaixo: 0.5, mensagem: 'A FORTALEZA ABRIU FOGO TOTAL!', brilho: '#ff8c1a',
      cadencia: 1.25, dano: 1, velocidade: 1,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3.5, alcance: 55, tiros: 8, intervalo: 0.2, imprecisao: 6, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 4.5, arma: 'morteiro-fortaleza', quantidade: 3, espalhamento: 6,
          anguloLancamento: 70, preparo: 0.7, previsao: 0.5, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 13, inimigo: 'torre-metralhadora', quantidade: 3, limiteVivos: 3, intervalo: 0.7,
          distancia: 5, espacamento: 6, som: 'chefe_invocar' }
      ]
    }
  ]
};
