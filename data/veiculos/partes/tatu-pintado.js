// ============================================================================
// TATU PINTADO (v0.16.0) — de onde sai cada peça do tanque pintado.
// Lido por ferramentas/processar_tanque_pintado.py:
//     python ferramentas/processar_cenario.py pintado-tanque tatu
// que gera assets/veiculos/tatu-pintado.webp (atlas) e data/veiculos/pecas-pintadas-tatu.js.
//
// Três imagens da MESMA vista lateral (mesmo tamanho, mesma escala e posição; o script confere):
//   original  = vista do meio da folha de giro (torre, cano, piloto, antena, escotilha)
//   semTorre  = a mesma vista sem torre/cano/piloto/antena (rodas, roda dentada, polia, roletes, esteira)
//   casco     = a mesma vista sem torre e sem rodas/esteira (casco e braços da suspensão)
// A torre sai da DIFERENÇA entre original e semTorre; rodas e esteira, entre semTorre e casco.
//
// Tudo em PIXELS da imagem (x para a direita, y para baixo). Polígono = lista x, y, x, y...
// Círculo = [x, y, raio]. Para outro tanque: copie este arquivo como <id>-pintado.js e meça
// de novo (o script grava provas com as medidas em capturas/processamento/pintado-<id>/).
// ============================================================================
export default {
  id: 'tatu',
  imagens: { original: 'tatu-turnaround', semTorre: 'tatu-sem-torre', casco: 'tatu-casco-puro' },
  // Retângulos onde cada par de imagens deve ser igual (confere o alinhamento):
  //   original x semTorre (casco e rodagem) e semTorre x casco (só o casco, acima das rodas).
  alinhar: { original: [[450, 420, 900, 470], [450, 560, 900, 600]], semTorre: [[450, 420, 900, 470]] },
  // Só esta área é usada (a vista do meio da folha de giro).
  vista: [400, 130, 1000, 620],
  limiar: 40,             // diferença de cor que separa uma imagem da outra

  // Escala: metros do jogo por pixel. v0.16.3: ORDEM DE TAMANHO Tatu < Lebre < Jabuti < Titã (ver
  // imagens/LEIAME.md). O Tatu, tanque inicial, é o menor: casco pintado ~3,3 m (caixa física 3,4 m).
  escala: 0.0072,
  origemX: 663,           // x do centro do casco (pixel)
  sola: 606,              // y da sola da esteira (pixel)
  chao: -1.02,            // onde a sola fica, em m abaixo do centro do casco (= rodas.alturaY - rodas.raio)
  // Linha escura nas bordas de corte (cor, largura em px): como a linha da arte.
  contorno: { cor: [46, 32, 26], largura: 2.2 },

  // ---------------------------------------------------------- peças fixas
  //   fonte: original | semTorre | casco;  diferenca: só o que muda entre "fonte" e a imagem
  //   de baixo (original→semTorre, semTorre→casco);  menos: outras peças descontadas;
  //   preencher: cor lisa por baixo (parte escondida que pode aparecer);  semContorno: sem a linha.
  pecas: {
    casco: { fonte: 'casco', poligono: [400, 370, 1000, 370, 1000, 620, 400, 620], semContorno: true },
    torre: { fonte: 'original', diferenca: true, poligono: [524, 296, 800, 296, 800, 414, 524, 414],
      menos: ['piloto', 'cano', 'antena'],
      // embaixo das mãos do piloto (aparece quando ele se abaixa)
      preencher: [{ poligono: [664, 296, 704, 296, 704, 306, 664, 306], cor: [96, 116, 50] }] },
    piloto: { fonte: 'original', poligono: [606, 140, 706, 140, 706, 297, 700, 297, 700, 306, 664, 306, 664, 297, 606, 297] },
    antena: { fonte: 'original', poligono: [514, 220, 552, 220, 552, 310, 514, 310] },   // fina: sem "diferenca" (o filtro apagaria a haste)
    // v0.16.1: tampa da escotilha separada da torre (fecha quando o tanque capota); gira na dobradiça
    escotilha: { fonte: 'original', poligono: [552, 206, 604, 206, 609, 284, 610, 300, 552, 300] },
    cano: { fonte: 'original', diferenca: true, poligono: [772, 330, 990, 330, 990, 380, 772, 380],
      // continua para dentro do mantelete (aparece com a mira alta)
      preencher: [{ poligono: [736, 345, 776, 345, 776, 366, 736, 366], cor: [92, 110, 46] }] }
  },

  // ---------------------------------------------------------- juntas (pixels)
  juntas: {
    cano: [758, 355],       // pivô do cano no mantelete (gira com a mira)
    boca: [978, 355],       // centro da boca (tiro e clarão)
    antena: [546, 312],     // base da antena (balança)
    escotilha: [601, 296],  // dobradiça da tampa (fecha deitando para a direita, sobre o piloto)
    olho: [673, 222, 6, 13] // olho do piloto: centro e raios (pisca)
  },

  // ---------------------------------------------------------- rodagem (da imagem semTorre)
  //   centro e raio (pixels) de cada roda; esteira = raio do MEIO dos elos em volta dela.
  //   guia (polia), motriz (roda dentada) e roletes ficam presos no casco; as rodas de apoio
  //   acompanham a altura das rodas da física (suspensão), até "curso" metros.
  rodagem: {
    guia: { centro: [466, 528], raio: 33, esteira: 36 },
    motriz: { centro: [867, 527], raio: 30, esteira: 34 },
    roletes: [{ centro: [566, 510], raio: 17, esteira: 18.5 }, { centro: [769, 510], raio: 17, esteira: 18.5 }],
    apoio: { centros: [[532, 566], [600, 566], [668, 565], [737, 565], [806, 565]], raio: 33, esteira: 35.5 },
    curso: 0.12
  },

  // ---------------------------------------------------------- esteira
  //   trecho: retângulo [x0, y0, x1, y1] de um pedaço RETO dos elos pintados (borda de fora em
  //   cima), com um número inteiro de elos; linha = y do meio dos elos dentro do trecho;
  //   passo = comprimento de um elo (px); fases = desenhos pré-prontos por elo (mais = mais liso).
  //   meiaAltura = meia espessura da faixa dos elos (sempre inteira); limiarFundo = quão longe da
  //   cor do casco (que aparece entre os dentes, na última linha do trecho) um pixel é esteira.
  esteira: { trecho: [590, 484, 750, 510], linha: 7.5, meiaAltura: 5, limiarFundo: 22, passo: 20, fases: 8 }
};
