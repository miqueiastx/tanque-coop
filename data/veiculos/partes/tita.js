// ============================================================================
// PEÇAS DO TITÃ EM IMAGEM (v0.14.1, TESTE) — lida por ferramentas/processar_pecas.py,
// que recorta imagens/pecas/tita-pecas.jpeg (fundo magenta), monta o atlas
// assets/veiculos/tita-pecas.webp e escreve data/veiculos/pecas-imagens.js (GERADO).
// O jogo usa as peças só com visual.modo = 'pecas' na ficha do Titã (data/veiculos/tita.js)
// ou com a chave "Titã com peças IA" do modo laboratório; o padrão é o desenho por código.
//
// Todos os pontos estão em PIXELS da imagem original (origem no canto de cima à esquerda).
//   caixa    [x0, y0, x1, y1] em volta da peça
//   poligono (opcional) só o que fica dentro dele (separa o punho do antebraço)
//   ancora   ponto da peça que vai na junta do esqueleto (ombro, quadril, pescoço...)
//   ponta    (membros) a outra junta: a peça gira e estica para ir de uma junta à outra
//   escala   (peças sem ponta) metros por pixel (no tamanho do robô sem a escala 1,25)
//   largura  (membros) engorda ou afina a peça na direção de lado (1 = proporção da imagem)
// O esqueleto (onde fica cada junta) é o mesmo do desenho por código: src/engine/arte-tita.js.
// Trocou a imagem? Ajuste os pontos e rode: python ferramentas/processar_cenario.py pecas
// Provas (peças com os pontos marcados): capturas/processamento/pecas/.
//
// Escreva só números, textos entre aspas simples, listas e { chaves: valores }
// (o script lê este arquivo sem JavaScript).
// ============================================================================
export default {
  imagem: 'tita-pecas',        // imagens/pecas/tita-pecas.jpeg (.jpg/.png também)
  pecas: {
    // tronco com a cabine de vidro vazia (o piloto entra por cima) e o quadril
    tronco: { caixa: [116, 44, 424, 420], ancora: [330, 176], escala: 0.0062,
      // vidro da cabine (o piloto fica atrás dele: o vidro é pintado de novo, translúcido, por cima)
      vidro: [268, 150, 300, 112, 360, 106, 393, 130, 399, 182, 386, 228, 346, 241, 290, 233, 266, 200] },
    piloto: { caixa: [528, 96, 676, 228], ancora: [602, 165], escala: 0.0036,
      olhos: [583, 146, 622, 146] },                 // centro dos dois olhos (piscam por código)
    cabeca: { caixa: [768, 76, 908, 220], ancora: [848, 210], escala: 0.0048 },
    // lançador: 9 pontas na imagem (o desenho por código tem 6); cada tiro apaga uma
    // (a escala sai do comprimento do lançador da ficha: a caixa da imagem fica do tamanho dele)
    lancador: { caixa: [1024, 96, 1200, 232], ancora: [1106, 222],
      pontas: [1122, 120, 1144, 120, 1167, 120, 1122, 145, 1144, 145, 1167, 145, 1122, 168, 1144, 168, 1167, 168], raioPonta: 8 },
    mochila: { caixa: [116, 472, 320, 696], ancora: [212, 688], escala: 0.0042 },
    // braços: ombro (ancora) -> cotovelo (ponta)
    bracoFrente: { caixa: [436, 288, 576, 500], ancora: [555, 368], ponta: [470, 468], largura: 1 },
    bracoTras: { caixa: [640, 288, 764, 500], ancora: [690, 366], ponta: [712, 472], largura: 1 },
    // antebraço da frente sem o punho: cotovelo -> centro do punho
    antebracoFrente: { caixa: [1024, 296, 1216, 520], ancora: [1077, 328], ponta: [1170, 474], largura: 1,
      poligono: [1024, 296, 1216, 296, 1216, 424, 1162, 421, 1117, 441, 1108, 520, 1024, 520] },
    // punho-foguete (o Soco-Foguete lança só esta peça)
    punho: { caixa: [1104, 420, 1216, 520], ancora: [1170, 474],
      poligono: [1110, 446, 1160, 423, 1216, 427, 1216, 520, 1110, 520] },
    // antebraço de trás (canhãozinho): cotovelo -> boca
    antebracoTras: { caixa: [836, 312, 972, 484], ancora: [877, 338], ponta: [929, 447], largura: 1 },
    // pernas: quadril -> joelho (coxa), joelho -> tornozelo (canela)
    coxa: { caixa: [604, 532, 776, 708], ancora: [681, 572], ponta: [668, 676], largura: 0.6 },
    canela: { caixa: [400, 536, 536, 708], ancora: [417, 599], ponta: [474, 672], largura: 0.6 },
    pe: { caixa: [852, 608, 1044, 712], ancora: [928, 641], escala: 0.0033 }
  }
};
