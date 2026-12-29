// ============================================================================
// FICHA DE CHEFÃO QUE VOA — "Arara-robô" (fase 5, Orla do Rio, v0.36.0)
// ----------------------------------------------------------------------------
// O drone derruba, o tanque castiga. A luta (src/game/arara.js):
//   1) VOANDO: o corpo é blindado; ela vai e vem por cima do tanque e ataca, um ataque por vez;
//   2) a TURBINA é o ponto fraco (o dano do drone vale o dobro nela; o tanque também acerta);
//   3) turbina quebrada: ela CAI longe do tanque e fica no chão levando dano cheio; depois sacode e decola.
// Não tem corpo físico (como o Mosquito): nunca prende nem empurra ninguém contra a borda. Por isso não tem
// rodas, motor nem canhão. Metros, segundos e graus; nas áreas e lugares, x é para a FRENTE dela e y para cima, a
// partir do ombro. As peças do desenho estão em src/engine/arte-arara.js.
// ============================================================================
export default {
  id: 'arara',
  nome: 'ARARA-ROBÔ',
  vida: 9500,
  pontos: 2800,
  pontosBonus: 4800,
  diamantes: 80,
  duracaoDerrota: 3.2,
  zoom: 0.78,                 // câmera da luta (os outros chefes: ajustes.camera.chefe.zoom): cabem ela no alto, a sombra e o tanque
  sons: { entrada: 'arara_grito', estagio: 'arara_grito', destruido: 'chefe_derrotado', blindado: 'polvo_blindado' },
  apresentacao: {
    fala: 'chefe-arara-vortex', quem: 'vortex', expressao: 'normal',
    legenda: 'Conheçam a minha arara! Ela não repete o que os outros falam... ela solta bomba!',
    subtitulo: 'O terror dos céus do Rio',
    zoom: [0.84, 0.92],     // zoom da câmera na apresentação, do começo ao fim (os outros chefes: data/historia/reproducao.js)
    dica: 'araraDica', dicaFala: 'dica-arara-aurora',     // só na primeira vez: frase da Aurora (data/textos.js) e a voz dela
    // v0.50.0: balão da dica embaixo, no calçadão, para nunca tapar a Arara. x = do meio da tela até o retrato; y = meio dele
    dicaLugar: { x: -610, y: 1000, altura: 104, larguraTexto: 580, tamanho: 30 }
  },
  piscarDano: { duracao: 0.06, intensidade: 0.3 },

  chassi: { largura: 8, altura: 4 },   // só o tamanho (câmera, explosões, lugar no mapa): ela não tem corpo físico
  blindagem: 0.25,            // voando: só esta fração do dano entra no corpo
  acerto: [
    { x: 3.2, y: 0.2, raio: 1.75 },       // cabeça
    { x: -0.6, y: -0.8, raio: 2 },        // corpo
    { x: -4.6, y: -1.6, raio: 1.3 }      // cauda
  ],

  // ----------------------------------------------------------- voo
  voo: {
    altura: 10, ondula: 0.7,  // do ombro até o chão: de 9,3 a 10,7
    adiante: 4.5,             // o meio do vai e vem fica à frente do tanque (o canhão dele só aponta para a frente)
    alcance: 8.5,             // até onde ela vai para cada lado desse meio
    ritmo: 0.75,              // rapidez do vai e vem
    velocidade: 11, velocidadeAtaque: 17,
    chegada: 13, velocidadeChegada: 16,   // na apresentação: para a tantos metros do tanque
    margem: 9,                // distância das bordas do mapa
    camera: 9,                // a câmera olha para ela até esta distância do tanque
    batida: 5.2, som: 'arara_asa'
  },

  // ----------------------------------------------------------- turbina (ponto fraco)
  turbina: {
    vida: 650,                // multiplicada pela vida da onda
    danoDrone: 2,             // o dano do DRONE nela vale o dobro
    lugar: [-1.6, -1.2], raio: 1.35,
    mira: { cor: '#ffd23f', contorno: '#2a160c' },
    som: 'arara_turbina',
    explosao: { particulas: 34, cores: ['#fff1a8', '#ffb347', '#ff7a2e', '#5a5a5a'], tamanho: 0.45, tremor: 0.4 }
  },

  // ----------------------------------------------------------- ataques
  bombas: {
    arma: 'bomba-arara',
    aviso: 1.5,               // da sombra aparecer até bater. O lugar trava no começo. Nunca encurta nos estágios
    soltar: 0.75,             // quando a bomba sai da garra (dentro do aviso)
    previsao: 0.45, previsaoMaxima: 3,   // mira um pouco à frente de quem está andando
    alcance: 12,              // até onde ela mira para cada lado dela mesma
    espaco: 6, entre: 0.5, livre: 12,    // par de bombas: distância e tempo entre elas; do outro lado sobram estes metros livres
    somAviso: 'polvo_aviso', som: 'arara_bomba',
    sombra: { y: -0.08, altura: 0.5, comeco: 0.25, alfa: 0.72, cor: '#120a14', corBorda: '#ff7a2e', seta: { altura: 5, largura: 1.2 } }   // como a do Polvo
  },
  bico: { arma: 'canhao-arara', distancia: 7 },
  rasante: {
    aviso: 2,                 // da faixa aparecer até ela começar a descer
    largura: 9,               // faixa do chão atingida
    longe: 17, sobe: 12.5,      // de onde ela vem: metros para o lado e altura
    baixo: 2.6,               // altura do ombro dentro da faixa
    velocidade: 26,
    corpo: 3, miolo: 0.55,    // meio comprimento que machuca; fração da meia largura do tanque que conta (raspão não machuca)
    alturaAtinge: 3,          // quem está mais alto que isto (pulando) escapa
    dano: 60, tremor: 0.4,
    somAviso: 'arara_grito', som: 'arara_rasante', antecipaSom: 0.2
  },

  // ----------------------------------------------------------- no chão
  queda: {
    cair: 1.3, tempo: 7,
    longe: 7.5,               // cai à frente do tanque, pelo menos a tantos metros (mais a meia largura dele)
    deitada: 2.1,             // altura do ombro deitada
    empurrao: 40,             // se o tanque correr para baixo dela mesmo assim, sai de leve para o lado
    mensagem: 'ELA CAIU! ATIRE!', tempoMensagem: 2.6,
    fala: 'arara-caiu-aurora',   // só na primeira queda da luta
    som: 'investida_impacto'
  },
  cansaco: { depois: 25, pousar: 1.5, tempo: 4, mensagem: 'ELA CANSOU! ATIRE!' },   // ninguém quebrou a turbina: pousa sozinha
  levantar: { aviso: 1.2, subir: 1.1, pausa: 1.6, som: 'arara_grito' },

  visual: { desenho: 'arara', escala: 0.0145 },   // metros por pixel das peças
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#3f7fbf', '#e0a93a'], tamanho: 0.7, tremor: 1 },

  // ----------------------------------------------------------- comportamento
  comportamento: { primeiroAtaque: 2, pausaEntreAtaques: 1.6 },
  entrada: { distancia: 34, alturaQueda: 10, tempoCamera: 2 },

  ataques: [
    { tipo: 'bombas', peso: 5, recarga: 0, quantidade: 1 },
    { tipo: 'bico', peso: 3, recarga: 5, tiros: 3, intervalo: 0.35, imprecisao: 5, preparo: 0.5 },
    { tipo: 'rasante', peso: 2, recarga: 13 }
  ],
  estagios: [
    {
      vidaAbaixo: 0.6, mensagem: 'A ARARA FICOU BRAVA!', brilho: '#ff8c1a',
      cadencia: 1.15, dano: 1, velocidade: 1.2,
      ataques: [
        { tipo: 'bombas', peso: 5, recarga: 0, quantidade: 2 },
        { tipo: 'bico', peso: 3, recarga: 5, tiros: 3, intervalo: 0.33, imprecisao: 5, preparo: 0.5 },
        { tipo: 'rasante', peso: 2, recarga: 12 }
      ]
    },
    {
      vidaAbaixo: 0.3, mensagem: 'CUIDADO COM O RASANTE!', brilho: '#ff3b30',
      cadencia: 1.2, dano: 1, velocidade: 1.25,
      ataques: [
        { tipo: 'bombas', peso: 4, recarga: 0, quantidade: 2 },
        { tipo: 'bico', peso: 2, recarga: 6, tiros: 3, intervalo: 0.32, imprecisao: 5, preparo: 0.5 },
        { tipo: 'rasante', peso: 5, recarga: 7 },
        { tipo: 'invocar', peso: 2, recarga: 16, inimigo: 'mosquito', limiteVivos: 1, som: 'chefe_invocar' }
      ]
    }
  ]
};
