// ============================================================================
// BASE ESPERANÇA (v0.19.0) — de onde sai o recorte de cada estágio.
// Lido por ferramentas/processar_base.py (python ferramentas/processar_cenario.py base).
// Limites de vida, âncoras, fumaça e fogo ficam em data/bonus/base-esperanca.js.
// Tudo em PIXELS da imagem. Polígono = x, y, x, y... (folgado: a terra em volta é apagada)
//   limparChao: abaixo da linha "abaixoDe" só fica o que está na silhueta do estágio "molde" e os
//     objetos de "manter" ("exatos" = polígono já justo, para objeto de contorno aberto); "tirar" = partes do molde que não existem neste estágio.
//   sombra: buraco no meio do prédio preenchido com esta cor, por trás da pintura.
// ============================================================================
export default {
  estagios: {
    inteira: { imagem: 'base-1-inteira' },
    leve: { imagem: 'base-2-dano-leve' },
    danificada: { imagem: 'base-3-danificada' },
    critica: {
      imagem: 'base-4-critica',
      limparChao: {
        molde: 'danificada', abaixoDe: 612,
        manter: [
          [529, 660, 555, 646, 576, 650, 577, 658, 555, 671, 529, 666],
          [615, 648, 627, 643, 644, 647, 644, 659, 633, 664, 616, 660],
          [753, 647, 771, 639, 797, 646, 797, 659, 781, 667, 753, 661],
          [830, 625, 850, 625, 850, 643, 834, 643]
        ]
      }
    },
    ruina: {
      imagem: 'base-5-ruina',
      sombra: [{ poligono: [828, 512, 878, 512, 878, 562, 828, 562], cor: [44, 47, 50] }],
      limparChao: {
        molde: 'danificada', abaixoDe: 612,
        tirar: [[684, 630, 728, 630, 728, 645, 684, 645]],
        exatos: [[532, 659, 542, 650, 574, 654, 573, 658, 553, 668, 532, 662]],
        manter: [
          [615, 648, 627, 643, 644, 648, 644, 660, 633, 665, 616, 661],
          [753, 647, 771, 639, 797, 646, 797, 659, 781, 668, 753, 662],
          [868, 640, 885, 632, 900, 637, 900, 649, 883, 655, 868, 651],
          [673, 616, 684, 607, 700, 606, 736, 604, 742, 616, 740, 634, 728, 643, 694, 651, 680, 645],
          [788, 612, 832, 616, 832, 640, 800, 634, 788, 626],
          [828, 625, 890, 612, 890, 628, 862, 634, 850, 645, 830, 643]
        ]
      }
    }
  }
};
