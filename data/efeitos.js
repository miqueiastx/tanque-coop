// ============================================================================
// EFEITOS — explosões, fogo, fumaça, poeira e faíscas (v0.25.0)
// ----------------------------------------------------------------------------
// As figuras vêm de assets/efeitos/efeitos.webp (feitas por código nosso:
// ferramentas/gerar_efeitos.py, depois ferramentas/preparar_efeitos.py).
// Aqui ficam tamanhos, tempos e quantidades. NADA daqui muda dano, raio de dano,
// tremor, vibração ou som: isso está na ficha de cada arma.
//
// Na ficha de uma arma, veículo ou chefe:
//   explosao.corFigura = '#rrggbb'  explosão de outra cor (o gelo do Mamute); sem isto, fogo
//   disparo.estrela    = metros     clarão em estrela na boca do canhão
// Na ficha do mapa: chao.poeira = cor da poeira das rodas, das quedas e dos pousos.
// Distâncias em metros, tempos em segundos, giros em graus.
// ============================================================================
export default {
  explosao: {
    pequena: 0.9,              // raio (m) até aqui (balas): só uma labareda e faíscas, sem fumaça
    labareda: { tamanho: 1.1, minimo: 0.35, vida: 0.2 },   // tamanho x raio
    tamanho: 0.95,             // raio do desenho = raio da explosão x isto...
    maximo: 3.3,               // ...até este raio; as maiores crescem com as explosões extras em volta
    maximoChefe: 4.4,          // o mesmo, na explosão final de um chefe
    duracao: [0.7, 0.9],       // da menor à maior
    raios: [1, 4],             // raios em que valem as duas durações
    // quanto dura cada um dos 10 quadros (é uma proporção: os 3 primeiros passam rápido)
    quadros: [0.5, 0.5, 0.6, 1, 1.1, 1.1, 1.1, 1.1, 1.1, 1],
    // transparência por cima da que já está na figura: a fumaça do fim deixa ver o que está atrás
    opacidade: [1, 1, 1, 1, 0.95, 0.86, 0.68, 0.54, 0.46, 0.42],
    giro: 18,                  // giro sorteado, para um lado ou para o outro
    sobe: 0.5,                 // m/s: a bola sobe um pouco
    // bombas grandes, veículos e chefes: estrela por baixo e explosões desencontradas
    grande: 3.2,               // a partir deste raio
    estrela: { tamanho: 1.35, duracao: 0.16 },              // tamanho x raio do desenho
    extras: { quantidade: 2, chefe: 3, tamanho: [0.55, 0.75], distancia: 0.85, atraso: [0.07, 0.24] },   // distancia x raio do desenho
    // soltos, por metro de raio, e o máximo
    faiscas: { porMetro: 1.4, maximo: 7 },
    fogo: { porMetro: 0.8, maximo: 4, tamanho: 0.16, vida: [0.25, 0.45] },
    fumaca: { porMetro: 0.4, maximo: 2, tamanho: 0.2, vida: [0.6, 1] },
    anel: { espessura: 0.09, opacidade: 0.4 }
  },

  // fumaça: cresce de "nasce" até "cresce" vezes o tamanho, gira devagar e some
  // ritmo e tamanho valem para escapamento, motor avariado, destroços e fúria do chefe: cada gomo já é um montinho, então
  // saem menos baforadas (0.5 = metade) e um pouco maiores
  fumaca: { nasce: 0.5, cresce: 1.5, opacidade: 0.72, giro: 40, ritmo: 0.5, tamanho: 1.12 },
  fogo: { giro: 90 },

  // POEIRA na cor do chão do mapa (chao.poeira)
  poeira: {
    opacidade: 0.78,
    // rodas: a partir de "velocidade" (m/s), uma baforada a cada "intervalo"
    rodas: { velocidade: 3.5, intervalo: 0.13, tamanho: 0.45, vida: 0.6 },
    // pouso: queda mais rápida que "velocidade"; quantidade de baforadas para os dois lados
    pouso: { velocidade: 4.5, quantidade: 6, tamanho: 0.6, vida: 0.75 },
    cratera: { porMetro: 1, maximo: 3, tamanho: 0.6, vida: 0.9 },   // bomba no chão
    impacto: { quantidade: 4, tamanho: 0.5, vida: 0.65 }               // Mola Maluca, socos
  },

  chefeFuria: { baforadas: 14 },      // fumaça quando o chefe fica furioso (antes: 40 bolinhas)
  estrelaTiro: { duracao: 0.08 },     // disparo.estrela

  // Folha das figuras, preparada antes da partida na resolução em uso.
  //   nitidez  = escala da figura = escala da tela x fator (entre "minima" e 1)
  //   tintas   = altura reservada para as cores (px, na escala 1)
  //   raio     = fração do quadro que vale como "raio" de cada figura
  //   grao     = tamanho da figura dos grãozinhos; reforco = compensa o cinza da figura clara
  //   limiteEscura = cinza mais escuro que isto (0 a 255) usa a fumaça escura
  nitidez: { fator: 1.1, minima: 0.6 },
  folha: { tintas: 200, grao: 0.36, reforco: 1.22, limiteEscura: 165,
    raio: { explosao: 0.39, fogo: 0.31, escura: 0.3, clara: 0.3, estrela: 0.42 } }
};
