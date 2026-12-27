// ============================================================================
// FICHA DE SUPORTE — "Abelha" (drone do Jogador 2, v0.12.0)
// ----------------------------------------------------------------------------
// Papel: CURANDEIRA. Tiro fraco; Conserto cura mais e o Escudo segura mais;
// mini-abelhas acompanham o tanque e picam inimigos que chegam perto.
// Campos iguais aos do Beija-flor (data/suportes/beija-flor.js); aqui só o que muda
// tem comentário. Distâncias em metros, tempos em segundos.
// ============================================================================
import pecasPintadas from './pecas-pintadas-abelha.js';   // GERADO pelo script (atlas e medidas da arte)

export default {
  id: 'abelha',
  nome: 'Abelha',

  seguir: { distanciaAtras: 2.6, altura: 5, alturaMinimaSolo: 3, suavidade: 3.2, oscilacao: 0.22 },

  arma: 'ferrao-abelha',   // bico de cura: gotinhas verdes, fracas
  multiplicadorDano: 1,

  mira: {
    // v0.36.1: os números do Beija-flor (o porquê está em beija-flor.js); só o freio é um pouco maior
    velocidadeMaxima: 150, expoente: 2, limiarAnalogico: 0.3, aproximacao: 6, suavidade: 11,
    assistencia: { forca: 5, freio: 0.25, puxarParado: false, cone: 18, alcance: 30 },
    reticula: null
  },

  // Um pouco mais de energia que o Beija-flor (100 e 10/s): usa mais vezes o Escudo e o Conserto.
  // (v0.12.0, bots: com 115 e 11/s, cura 1,2 e escudo 0,85 o tanque sem melhorias vencia a fase 3
  // 7 de 12 vezes — quase imortal. Ficou nos números abaixo.)
  energia: { maxima: 105, regeneracao: 10.3 },

  habilidades: {},
  equipamentos: {
    // Vem com o Enxame no X (comprado junto com o drone).
    inicial: { a: 'escudo', b: 'conserto', x: 'enxame' },
    // Multiplica campos das habilidades do drone (qualquer peça), depois do nível:
    // cura 10% a mais; o Escudo deixa passar 8% menos dano (25% -> 23%).
    reforco: { 'efeito.curaPorSegundo': 1.1, 'efeito.danoRecebidoMult': 0.92 }
  },

  // MINI-ABELHAS que acompanham o tanque a partida toda (src/game/mini-abelhas.js).
  // O Enxame (data/equipamentos/drone-ativos.js) põe mais algumas por um tempo.
  //   quantidade = quantas; arma = picada (data/armas/); alcance = m do tanque até o
  //   inimigo; intervalo = s entre picadas de cada uma; raio = m da roda em volta do tanque.
  ajudantes: { quantidade: 2, arma: 'ferrao-mini-abelha', alcance: 8, intervalo: 1.5, raio: 1.7 },

  garagem: {
    nome: 'Abelha',
    vitrine: 'abelha',
    preco: 2200,
    descricao: 'Curandeira: cura e protege mais, e mini-abelhas picam quem chega perto. Tiro fraco.',
    feminino: true,        // "B da Abelha" (títulos da garagem)
    atributos: { ataque: 3, cura: 9, energia: 7 },
    melhorias: {
      energia: { nome: 'Bateria', icone: 'energia', atributo: 'energia', texto: '+{n}% de energia',
        explica: 'Cabe mais energia! Dá para usar mais poderes seguidos.',
        valor: { rotulo: 'Energia', campo: 'energia.maxima' },
        campos: ['energia.maxima'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] },
      regeneracao: { nome: 'Gerador', icone: 'raio', texto: '+{n}% de energia/segundo',
        explica: 'A energia volta mais rápido!',
        valor: { rotulo: 'Energia por segundo', campo: 'energia.regeneracao' },
        campos: ['energia.regeneracao'], niveis: [1.1, 1.2, 1.32, 1.45, 1.6] },
      dano: { nome: 'Ferrão', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano (tiros e abelhinhas)',
        explica: 'Os tiros e as abelhinhas ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'multiplicadorDano', vezes: 'arma.dano' },
        campos: ['multiplicadorDano'], niveis: [1.08, 1.16, 1.25, 1.35, 1.45] }
    }
  },

  iaAutomatica: { alcance: 24, imprecisao: 5, danoParaEscudo: 40, janelaDano: 2 },

  // DESENHO (v0.19.0). modo: 'pintado' = peças recortadas da arte (padrão; src/engine/arte-drone-pintado.js);
  // 'codigo' = o desenho antigo por formas, que também aparece enquanto a imagem não chega.
  //   pintado: gerado por "python ferramentas/processar_cenario.py pintado-drone abelha" (tamanho, arma, olhos,
  //     hélices e portinha: data/suportes/partes/abelha-pintado.js). Do bloco "arma" ele usa só recuo e tempoRecuo.
  //   piscarOlhos: a cada "intervalo" s, os olhos fecham por "duracao" s.
  //   brilhoCura: luz na lente enquanto um poder que cura está ligado (raio em m).
  //   piscar: cor e força (alfa) do pisca de dano. O drone não tem vida: com piscarComTanque ele pisca
  //     junto quando o TANQUE leva dano, por "duracao" s.
  //   portinha: de onde saem as mini-abelhas do Enxame (x tamanho; vale para o desenho por código).
  // Por código (src/engine/arte-drones.js, "abelha"): corpo-ovo amarelo com listras
  // pretas, rosto creme com olhos cianos e sorriso, antenas, cauda com ferrão e aletas,
  // 3 hélices girando em cima, portinha das mini-abelhas e o bico de cura verde embaixo.
  aparencia: {
    modo: 'pintado',
    pintado: pecasPintadas,
    piscarOlhos: { intervalo: 3.6, duracao: 0.24 },
    brilhoCura: { cor: '#6dff7a', raio: 0.42 },
    piscar: { cor: '#ffffff', alfa: 0.6, duracao: 0.12 }, piscarComTanque: false,
    portinha: [0.04, -0.17],
    // mini-abelhas: largura (m); no Enxame saem pela portinha, uma a cada "intervalo" s, e levam "tempo" s até a roda
    miniAbelha: { largura: 0.72, saida: { tempo: 0.8, intervalo: 0.22 } },

    desenho: 'abelha',
    tamanho: 0.7,
    // v0.18.2: arma (x tamanho): pivo = ponto do corpo onde gira (x para a frente, y para cima); cano = do
    // pivô até a boca, de onde sai o tiro; recuo = quanto o cano volta ao atirar, em tempoRecuo s (só visual)
    arma: { pivo: [0.15, -0.82], cano: 0.98, recuo: 0.14, tempoRecuo: 0.1 },
    corCorpo: '#f2b52a', corClaro: '#ffd45e', corEscuro: '#c78a12',
    corListra: '#34302c',
    corCreme: '#f3e6c8', corCremeEscuro: '#d6c49e',
    corOlho: '#4fe3ff', corMetal: '#9aa3ab', corMetalEscuro: '#5f6870',
    corHelice: '#dfe5ea',
    corBico: '#5fe36a',
    corAsaMini: '#e3dcff',
    inclinacaoMaxima: 20,
    inclinacaoPorVelocidade: 2.4
  }
};
