// ============================================================================
// MAPA DE FASES — a tela "Escolha a fase" (v0.31.0): uma pintura de tela cheia com um
// marcador redondo por fase, em cima da estrada pintada.
// ----------------------------------------------------------------------------
// Coordenadas em pixels da tela 1920x1080 (x para a direita, y para baixo).
// FASE NOVA: 1) a ficha em data/fases/ e em listaFases (data/index.js); 2) o marcador aqui.
// MAPA MAIS LARGO: acrescente outra pintura em "pinturas". Elas ficam lado a lado e a tela rola sozinha até a
// fase escolhida. Um texto simples vale 1920 px; se for mais larga: { arquivo, largura } (1920 a 4096 px).
// O x dos marcadores conta o mapa inteiro: a segunda pintura vai de 1920 a 4454.
// ============================================================================
export default {
  // Geradas de imagens/cenarios/mapa/ por: python ferramentas/processar_cenario.py mapa
  pinturas: ['assets/cenarios/mapa/panorama.webp', { arquivo: 'assets/cenarios/mapa/panorama-2.webp', largura: 2534 }],
  ceu: '#a9cbd8',           // só esta cor aparece enquanto a pintura não chega

  // Um marcador por fase (id da fase -> centro do marcador).
  marcadores: {
    'fase-1': { x: 262, y: 782 },
    'fase-2': { x: 761, y: 705 },
    'fase-3': { x: 1078, y: 556 },
    'fase-4': { x: 1385, y: 668 },
    'fase-5': { x: 3400, y: 740 }
  },
  // Fases ainda ESCONDIDAS ("escondida: true" na ficha) que já aparecem no fim do mapa, com cadeado e
  // "Em breve". Não podem ser jogadas por aqui e não contam no progresso.
  emBreve: [],

  // ESTRADAS pintadas no mapa (px de cada pintura): por elas passa a viagem dos filmes (src/game/filme-atores.js).
  // tras = de que ponto a que ponto o morro esconde; oculta = o contorno do morro; caixa = onde ele está.
  estradas: {
    'campos-canion': { pontos: [[226, 772], [262, 812], [322, 838], [372, 856], [430, 842], [560, 818], [650, 806], [722, 774], [764, 738], [758, 706]] },
    'canion-neve': { pontos: [[758, 706], [782, 678], [860, 656], [950, 628], [1030, 606], [1068, 582], [1076, 556]] },
    'neve-ponte': { pontos: [[1076, 556], [1054, 528], [1022, 512], [1044, 493], [1120, 480], [1190, 468], [1290, 466], [1410, 476], [1500, 490], [1478, 513], [1420, 536], [1375, 553], [1340, 574], [1325, 602], [1334, 634], [1362, 661], [1412, 692]], tras: [5, 8], morro: [[1165, 472], [1500, 490]],
      oculta: [[[1163, 486], [1168, 455], [1184, 424], [1240, 414], [1300, 420], [1345, 440], [1400, 428], [1450, 430], [1476, 452], [1484, 492], [1400, 545], [1300, 520], [1280, 488]]], caixa: [1150, 400, 350, 150] },
    // v0.36.0: na segunda pintura (o x conta dentro dela). O tanque entra atrás do morro e reaparece na avenida.
    'costa-rio': { pintura: 'assets/cenarios/mapa/panorama-2.webp', largura: 2534, noite: true, escala: 0.74,
      pontos: [[900, 830], [1000, 805], [1068, 765], [1098, 715], [1072, 660], [1004, 612], [996, 590], [1018, 573], [1060, 568], [1250, 600], [1430, 655], [1450, 700], [1480, 750], [1540, 792], [1630, 832], [1730, 865], [1840, 895]], tras: [8, 10], morro: [[1040, 570], [1436, 668]],
      oculta: [[[1024, 604], [1030, 566], [1085, 536], [1140, 496], [1250, 440], [1420, 470], [1434, 560], [1426, 640], [1424, 700], [1440, 738], [1400, 765], [1120, 700], [1078, 640]]], caixa: [1015, 435, 430, 335] }
  },

  // CAMINHO DO ROBÔ entre os marcadores (v0.39.0, src/game/robo-mapa.js): 'fase de saída>fase de chegada', em px do mapa
  // inteiro, sem repetir os marcadores. morros = contorno do que passa na frente da estrada. jaTracado = até ali a linha
  // tracejada já existe (é a mesma estrada do trecho anterior). FASE NOVA: sem trecho aqui, o robô só não anda até ela.
  caminho: {
    'fase-1>fase-2': { pontos: [[262, 812], [322, 838], [372, 856], [430, 842], [560, 818], [650, 806], [722, 774], [764, 738]] },
    'fase-2>fase-3': { pontos: [[782, 678], [860, 656], [950, 628], [1030, 606], [1068, 582]] },
    'fase-3>fase-4': { pontos: [[1054, 528], [1022, 512], [1044, 493], [1138, 480], [1290, 478], [1410, 484], [1500, 490], [1478, 513], [1420, 536], [1375, 553], [1340, 574], [1325, 602], [1334, 634], [1362, 661]],
      morros: [[[1163, 486], [1168, 455], [1184, 424], [1240, 414], [1300, 420], [1345, 440], [1400, 428], [1450, 430], [1476, 452], [1484, 492], [1400, 545], [1300, 520], [1280, 488]]] },
    'fase-4>fase-5': { jaTracado: [1488, 498],
      pontos: [[1362, 661], [1334, 634], [1325, 602], [1340, 574], [1375, 553], [1420, 536], [1478, 513], [1497, 480],
        [1504, 447], [1540, 434], [1700, 443], [1845, 455], [1936, 466], [2027, 481], [2109, 499], [2163, 514], [2195, 534], [2191, 555], [2141, 582], [2104, 607], [2098, 634], [2118, 666], [2163, 693], [2254, 725], [2322, 752], [2411, 783], [2489, 797], [2572, 819], [2655, 833], [2739, 840],
        [2820, 830], [2920, 805], [2988, 765], [3018, 715], [2992, 660], [2924, 612], [2916, 590], [2938, 573], [2980, 568], [3170, 600], [3350, 655], [3370, 700]],
      morros: [[[2944, 604], [2950, 566], [3005, 536], [3060, 496], [3170, 440], [3340, 470], [3354, 560], [3346, 640], [3344, 700], [3360, 738], [3320, 765], [3040, 700], [2998, 640]]] }
  },

  marcador: { raio: 26, raioEscolhido: 34, anel: 6, brilho: 30, pulso: 0.03 },   // px; pulso = quanto cresce e encolhe
  cores: { normal: '#fff3dc', escolhido: '#f6c453', bloqueado: '#c9c2b8', numero: '#3a2417', anel: '#ffffff', brilho: '255,226,140' },

  titulo: { tamanho: 40 },
  diamantes: { altura: 48, tamanho: 30, fundo: 'rgba(42, 26, 16, 0.62)' },
  // Rodapé: degradê escuro (transparente em cima). nome e linha = altura do meio de cada linha de texto.
  rodape: {
    altura: 190, cor: '30, 18, 10', forca: 0.88,
    nome: { y: 950, tamanho: 50 },
    linha: { y: 1006, tamanho: 28, espaco: 34, cor: '#f6e9cf', destaque: '#ffd84a' },
    botoes: { tamanho: 28, raio: 19, espaco: 30 },
    poder: { acima: '#9be57a', perto: '#ffcf5c', abaixo: '#ff9a86' }   // seu Poder: alcança, perto, abaixo
  }
};
