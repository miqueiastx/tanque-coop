// ============================================================================
// FICHA DE SUPORTE — "Coruja" (drone do Jogador 2, v0.12.0)
// ----------------------------------------------------------------------------
// Papel: ATIRADORA DE LONGE. Tiro lento e forte, de longe, com MIRA ASSISTIDA
// generosa (o Jogador 2 pode ser uma criança pequena: basta apontar mais ou menos).
// Em troca: menos energia e o Conserto cura um pouco menos.
// v0.12.1: é a especialista em CHEFES (danoChefe); nas ondas continua mais fraca que o Beija-flor.
// Campos iguais aos do Beija-flor (data/suportes/beija-flor.js); aqui só o que muda
// tem comentário. Distâncias em metros, tempos em segundos.
// ============================================================================
import pecasPintadas from './pecas-pintadas-coruja.js';   // GERADO pelo script (atlas e medidas da arte)

export default {
  id: 'coruja',
  nome: 'Coruja',

  seguir: { distanciaAtras: 3.5, altura: 6, alturaMinimaSolo: 3, suavidade: 3, oscilacao: 0.3 },

  arma: 'luneta-coruja',   // canhão-luneta de latão com lente âmbar (tiro guiado de leve)
  multiplicadorDano: 1,
  // v0.12.1: ESPECIALISTA EM CHEFES. Multiplica o dano das armas do drone (tiro, Olhar,
  // mini-abelhas) só contra chefes. Sem este campo = 1 (Beija-flor e Abelha).
  // Ajustado pelos bots: no máximo, com o Tatu, o Mamute cai em ~39–42 s (o Beija-flor: 39 s).
  danoChefe: 1.4,

  mira: {
    velocidadeMaxima: 150,   // v0.36.1: 170 -> 150 e aproximacao 12 -> 6 (veja beija-flor.js)
    expoente: 2,
    limiarAnalogico: 0.3,
    aproximacao: 6,
    suavidade: 11,
    // Assistência GENEROSA (o Beija-flor: a mesma força, cone 18°, 30 m, sem puxar parado): procura
    // inimigos até 24° da mira e 60 m, puxa com força e continua puxando com o analógico
    // solto. Com a curva do tiro (arma, bloco guiado), errar fica difícil.
    assistencia: { forca: 5, freio: 0.35, puxarParado: true, cone: 24, alcance: 60 },
    reticula: null
  },

  // Menos energia que o Beija-flor (100 e 10/s).
  energia: { maxima: 85, regeneracao: 9 },

  habilidades: {},
  equipamentos: {
    // Vem com o Olhar de Coruja no X (comprado junto com o drone).
    inicial: { a: 'escudo', b: 'conserto', x: 'olhar' },
    // Multiplica campos das habilidades do drone (qualquer peça), depois do nível:
    // a Coruja cura 15% menos (Conserto e Enxame).
    reforco: { 'efeito.curaPorSegundo': 0.85 }
  },

  garagem: {
    nome: 'Coruja',
    vitrine: 'coruja',
    preco: 2000,
    descricao: 'Atiradora de longe: tiro forte que acha o alvo sozinho. Menos energia e menos cura.',
    // Barras da página (0 a 10): o Beija-flor é 5/5/5.
    feminino: true,        // "B da Coruja" (títulos da garagem)
    atributos: { ataque: 8, cura: 3, energia: 4 },
    melhorias: {
      energia: { nome: 'Bateria', icone: 'energia', atributo: 'energia', texto: '+{n}% de energia',
        explica: 'Cabe mais energia! Dá para usar mais poderes seguidos.',
        valor: { rotulo: 'Energia', campo: 'energia.maxima' },
        campos: ['energia.maxima'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] },
      regeneracao: { nome: 'Gerador', icone: 'raio', texto: '+{n}% de energia/segundo',
        explica: 'A energia volta mais rápido!',
        valor: { rotulo: 'Energia por segundo', campo: 'energia.regeneracao' },
        campos: ['energia.regeneracao'], niveis: [1.1, 1.2, 1.32, 1.45, 1.6] },
      dano: { nome: 'Mira', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano do drone',
        explica: 'Os tiros do drone ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'multiplicadorDano', vezes: 'arma.dano' },
        campos: ['multiplicadorDano'], niveis: [1.08, 1.16, 1.25, 1.35, 1.45] }
    }
  },

  // Piloto automático (só 1 controle): enxerga mais longe e erra menos.
  iaAutomatica: { alcance: 40, imprecisao: 2, danoParaEscudo: 45, janelaDano: 2 },

  // Desenho em partes (src/engine/arte-drones.js, "coruja"): corpo de lata marrom com peito
  // creme, rosto creme com olhos âmbar grandes e bico, orelhas, asas de penas que batem,
  // jatinhos nos ombros e o canhão-luneta embaixo (latão, cano escuro, lente âmbar).
  // v0.21.0: 'pintado' = peças recortadas da arte (padrão; src/engine/arte-drone-pintado.js; campos explicados em
  // data/suportes/abelha.js e medidas em data/suportes/partes/coruja-pintado.js); 'codigo' = o desenho acima,
  // que também aparece enquanto a imagem não chega.
  //   amplitudeAsas: graus que a asa sobe e desce no ombro (batidaAsas, mais abaixo, é a velocidade).
  //   chama (jatinhos): cores de fora, meio e dentro; treme = quanto o tamanho oscila (0 a 1); correndo = quanto
  //     cresce com o drone correndo (0.6 = 60% a mais) a partir de velocidadeCheia (m/s).
  aparencia: {
    modo: 'pintado',
    pintado: pecasPintadas,
    piscarOlhos: { intervalo: 4.2, duracao: 0.26 },
    piscar: { cor: '#ffffff', alfa: 0.6, duracao: 0.12 }, piscarComTanque: false,
    amplitudeAsas: 8,
    chama: { cores: ['#ff8a3c', '#ffc95c', '#fff6d8'], treme: 0.16, correndo: 0.6, velocidadeCheia: 7 },
    desenho: 'coruja',
    tamanho: 0.72,
    // v0.18.2: arma (x tamanho): pivo = ponto do corpo onde gira (x para a frente, y para cima); cano = do
    // pivô até a boca, de onde sai o tiro; recuo = quanto o cano volta ao atirar, em tempoRecuo s (só visual)
    arma: { pivo: [0.11, -1.05], cano: 1.22, recuo: 0.28, tempoRecuo: 0.22 },
    corCorpo: '#a8713f', corClaro: '#cf9a62', corEscuro: '#7a4a26',
    corCreme: '#efe2c4', corCremeEscuro: '#cdbb98',
    corOlho: '#f2a91b', corPupila: '#3a2410',
    corBico: '#6b4a34',     // bico (v0.12.1: mais escuro, para aparecer no disco claro)
    corLatao: '#d8a93a', corLataoEscuro: '#9c7424',
    corCano: '#3d3f44', corLente: '#ffb437',
    corPena: '#d9c7a3', corPenaPonta: '#a8713f',
    corJato: '#ffcf6b',
    batidaAsas: 2.2,        // batidas por segundo (asas). v0.21.0: 7 -> 2.2 (a 7 a arte pintada ficava nervosa)
    inclinacaoMaxima: 18,
    inclinacaoPorVelocidade: 2.2
  }
};
