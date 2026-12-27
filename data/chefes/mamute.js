// ============================================================================
// FICHA DE CHEFÃO — "Mamute" (fase 3)
// ----------------------------------------------------------------------------
// Tanque gigante de gelo, com presas na frente. Mais forte que o Colosso e
// com DOIS estágios de fúria (60% e 30% de vida), cada um mais rápido e com
// mais bombas; no último chama rinocerontes. Campos explicados em
// data/chefes/colosso.js.
// ============================================================================
import imagens from './imagens.js';   // gerado pelo script (partes da imagem)

export default {
  id: 'mamute',
  nome: 'MAMUTE',
  vida: 8500,
  pontos: 2200,
  pontosBonus: 4500,
  diamantes: 80,
  duracaoDerrota: 2.6,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); expressao = cara do retrato (v0.14.1);
  //   subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-mamute-vortex', quem: 'vortex', expressao: 'normal',
    legenda: 'No gelo, quem manda é o Mamute! Brrr, que medo... de vocês não!',
    subtitulo: 'O tanque das presas de gelo', anguloPose: 45
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  chassi: {
    largura: 11, altura: 2.8, chanfro: 1.2,
    densidade: 1.7, atrito: 0.6, amortecimentoGiro: 2,
    centroMassa: { x: 0, y: -0.8 },
    estabilidade: { anguloMaximo: 28, giroVolta: 25 }
  },
  torre: { x: -0.5, y: 2.6, raio: 1.6 },   // círculo de acerto da torre (v0.8.1: ajustado à torre da imagem)
  // Presas: levam tiro também. x, y = centro (metros; x para a FRENTE do casco), largura e altura.
  // (v0.26.0: medido sobre a arte de lado; duas áreas cobrem 97% do que passa do casco, com pouco ar em volta)
  acertoExtra: [
    { x: 5.85, y: -0.95, largura: 0.8, altura: 1.0 },   // curva de baixo
    { x: 6.5, y: -0.3, largura: 0.6, altura: 1.1 }      // ponta
  ],
  rodas: {
    raio: 0.95, posicoesX: [-4.4, -2.6, -0.9, 0.9, 2.6, 4.4], alturaY: -1.7,
    densidade: 1.5, atrito: 1.0, suspensaoHz: 3, amortecimento: 0.85
  },
  motor: { velocidade: 4.5, torque: 300 },
  canhao: {
    arma: 'canhao-mamute',
    anguloMin: -20, anguloMax: 175,
    anguloInicial: 20, velocidadeGiro: 95,
    comprimento: 3.8, espessura: 0.6,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { corFigura: '#a5d6f0', particulas: 90, cores: ['#ffffff', '#cfeeff', '#8fd3ff', '#4f6b8a'], tamanho: 0.7, tremor: 1 },

  // Desenho visto exatamente de lado (v0.26.0): imagens/pecas/mamute-perfil.png recortada em
  // partes pelo script (data/chefes/partes/mamute.js -> data/chefes/imagens.js). Anima: rodas
  // e esteira em volta inteira, balanço do casco, canhão (giro leve, coice, clarão, bobina acesa), morteiro
  // duplo (coice, uma bomba de cada tubo), olhos do robô e do mamute, fumaça fria do escapamento, fúria e piscada de dano.
  visual: {
    imagem: imagens.mamute,
    imagemAntiga: imagens['mamute-antigo'],   // chave "Chefões antigos" do laboratório (só carrega se ligar)
    animacao: {
      balanco: 0.05, balancoParado: 0.012, giroCanhao: [18, 22], coice: 0.35, coiceMorteiro: 0.3,
      furia: { cor: '#ff3a2a', tinta: 0.35, aura: 0.95, raioAura: 22, fumaca: 2.5 }
    },
    fumacaEscape: { intervalo: 0.3, vida: 1.6, tamanho: 0.6, cor: '#dfeaf2' }   // fumaça fria
  },

  comportamento: { primeiroAtaque: 2.2, pausaEntreAtaques: 1.4 },
  movimento: {
    distanciaPreferida: 21, tolerancia: 3, recuar: true,
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: { distancia: 40, alturaQueda: 3, tempoCamera: 1.8 },

  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 48, tiros: 6, intervalo: 0.26, imprecisao: 5, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5, arma: 'bomba-mamute', quantidade: 1, anguloLancamento: 72,
      preparo: 0.8, previsao: 0.6, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'besouro', quantidade: 2, limiteVivos: 2, intervalo: 0.9,
      distancia: 3, som: 'chefe_invocar' }
  ],

  // Dois estágios de fúria.
  estagios: [
    {
      vidaAbaixo: 0.6, mensagem: 'O MAMUTE ESTÁ FURIOSO!', brilho: '#3fb6ff',
      cadencia: 1.2, dano: 1.05, velocidade: 1.4,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3.5, alcance: 48, tiros: 7, intervalo: 0.22, imprecisao: 5, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 4, arma: 'bomba-mamute', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.7, previsao: 0.6, escalaRaio: 1.2,
          aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 12, inimigo: 'besouro', quantidade: 2, limiteVivos: 3, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    },
    {
      vidaAbaixo: 0.3, mensagem: 'NEVASCA DE AÇO!', brilho: '#ff3b30',
      cadencia: 1.35, dano: 1.1, velocidade: 1.6,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3, alcance: 48, tiros: 8, intervalo: 0.2, imprecisao: 5, preparo: 0.25 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 3.5, arma: 'bomba-mamute', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.6, previsao: 0.6, escalaRaio: 1.3,
          aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'rinoceronte', quantidade: 1, limiteVivos: 2, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    }
  ]
};
