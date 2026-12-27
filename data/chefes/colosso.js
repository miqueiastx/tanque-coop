// ============================================================================
// FICHA DE CHEFÃO — "Colosso"
// ----------------------------------------------------------------------------
// Um chefe usa TODOS os campos de um veículo (veja data/veiculos/tatu.js:
// chassi, torre, rodas, motor, canhao, desvirar, explosaoMorte, visual) e
// mais os blocos de chefe: comportamento, movimento, entrada, ataques e estagios.
// Distâncias em metros, tempos em segundos, ângulos em graus.
// ============================================================================
import imagens from './imagens.js';   // gerado pelo script (partes da imagem)

export default {
  id: 'colosso',
  nome: 'COLOSSO',            // aparece na barra de vida e no aviso de entrada
  vida: 9000,                 // ~70 s com os bots, ~90 s com jogadores (v0.2.4: 13000; v0.3.0: luta mais curta)
  pontos: 1500,               // pontos por destruir
  pontosBonus: 3000,          // bônus extra por vencer o chefe
  diamantes: 40,                 // diamantes por derrotar o chefe
  duracaoDerrota: 2.2,        // segundos de explosões em sequência antes da explosão final
  // Sons (ids de data/audio/efeitos.js)
  //   entrada = quando aparece; estagio = ao mudar de estágio; destruido = explosão final
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); expressao = cara do retrato (v0.14.1);
  //   subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-colosso-vortex', quem: 'vortex', expressao: 'normal',
    legenda: 'Conheçam o Colosso, o tanque mais gigante que eu já construí!',
    subtitulo: 'O tanque gigante', anguloPose: 50
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  // ----------------------------------------------------------- corpo (veículo)
  chassi: {
    largura: 10, altura: 2.4, chanfro: 1.0,
    densidade: 1.6, atrito: 0.6, amortecimentoGiro: 2,
    centroMassa: { x: 0, y: -0.7 },   // bem baixo: estável
    // Nunca capota: acima deste ângulo, o giro é travado e corrigido.
    estabilidade: { anguloMaximo: 28, giroVolta: 25 }
  },
  torre: { x: -0.5, y: 1.65, raio: 1.4 },   // círculo de acerto da torre (v0.8.1: ajustado à torre da imagem)
  rodas: {
    raio: 0.9, posicoesX: [-4, -2, 0, 2, 4], alturaY: -1.5,
    densidade: 1.5, atrito: 1.0, suspensaoHz: 3, amortecimento: 0.85
  },
  motor: { velocidade: 4, torque: 220 },   // lento e forte
  canhao: {
    arma: 'canhao-colosso',
    anguloMin: -20, anguloMax: 175,       // 175 = consegue mirar para trás
    anguloInicial: 20, velocidadeGiro: 90,
    comprimento: 3.4, espessura: 0.55,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.7, tremor: 1 },

  // Desenho pintado, visto de lado (v0.24.0): imagens/pecas/colosso-perfil.png, recortada em
  // partes pelo script (data/chefes/partes/colosso.js -> data/chefes/imagens.js). Anima:
  // rodas e esteira, balanço do casco, os dois canhões (giro leve, coice e clarão, tiros
  // alternados), morteiro (coice), olhos do robô, luzes da torre, fúria e piscada de dano.
  visual: {
    imagem: imagens.colosso,
    imagemAntiga: imagens['colosso-antigo'],   // chave "Chefões antigos" do laboratório (só carrega se ligar)
    animacao: {
      balanco: 0.05, balancoParado: 0.012, giroCanhao: [12, 22], coice: 0.35, coiceMorteiro: 0.3,
      furia: { cor: '#ff2a1a', tinta: 0.35, aura: 0.95, raioAura: 22, fumaca: 2.5 }
    },
    fumacaEscape: { intervalo: 0.3, vida: 1.4, tamanho: 0.6, cor: '#77706e' }
  },

  // ----------------------------------------------------------- comportamento
  comportamento: {
    primeiroAtaque: 2.5,      // segundos depois de aparecer até o primeiro ataque
    pausaEntreAtaques: 1.6    // descanso entre um ataque e o próximo
  },
  movimento: {
    distanciaPreferida: 22,   // fica a esta distância do tanque
    tolerancia: 3,            // folga antes de andar de novo
    recuar: true,             // se o tanque chegar perto demais, dá ré
    // Se tentar andar e ficar parado (preso num morro), dá ré um pouco e tenta de novo.
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: {
    distancia: 40,            // metros à frente do tanque onde aparece
    alturaQueda: 3,           // cai deste tanto acima do chão
    tempoCamera: 1.8          // segundos em que a câmera mostra o chefe (jogadores continuam no controle)
  },

  // ----------------------------------------------------------- ataques
  // Todo ataque tem: tipo, peso (chance de ser escolhido), recarga (segundos até repetir)
  // e, opcional, alcance (só usa se o tanque estiver até essa distância).
  //   rajada:        tiros, intervalo, imprecisao (graus), preparo (s), arma (padrão: a do canhão), som
  //   bomba_gigante: arma, quantidade, espalhamento (m entre bombas), anguloLancamento (graus),
  //                  preparo (s levantando o cano), previsao (0 = mira onde o tanque está; 1 = onde ele
  //                  vai estar), escalaRaio (multiplica o raio da arma),
  //                  aviso: { antecedencia (s antes do impacto), cor, som (toca quando o aviso aparece) }
  //   invocar:       inimigo (id em data/veiculos/), quantidade, limiteVivos, intervalo, distancia, som
  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 45, tiros: 5, intervalo: 0.28, imprecisao: 5, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5, arma: 'bomba-colosso', quantidade: 1, anguloLancamento: 72,
      preparo: 0.9, previsao: 0.6, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'besouro', quantidade: 2, limiteVivos: 2, intervalo: 0.9,
      distancia: 3, som: 'chefe_invocar' }
  ],

  // ----------------------------------------------------------- estágios
  // Quando a vida cai abaixo de vidaAbaixo (0.5 = 50%), entra no estágio.
  //   cadencia: >1 ataca mais seguido   dano: multiplica o dano   velocidade: multiplica a velocidade
  //   ataques: (opcional) troca a lista de ataques   brilho: cor da aura   mensagem: aviso na tela
  estagios: [
    {
      vidaAbaixo: 0.5, mensagem: 'O COLOSSO ESTÁ FURIOSO!', brilho: '#ff3b30',
      cadencia: 1.3, dano: 1, velocidade: 1.6,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 4, alcance: 45, tiros: 6, intervalo: 0.24, imprecisao: 5, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 3.5, arma: 'bomba-colosso', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.7, previsao: 0.6, escalaRaio: 1.35,
          aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 12, inimigo: 'besouro', quantidade: 2, limiteVivos: 3, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    }
  ]
};
