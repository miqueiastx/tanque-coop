// ============================================================================
// COMO AS CENAS SÃO TOCADAS (tempos em segundos; tamanhos em pixels da tela
// 1920x1080). Vale para todas as cenas (data/historia/<cena>.js) e para a
// apresentação dos chefões (bloco "apresentacao", mais abaixo).
// ============================================================================
export default {
  faixas: 0.1,            // altura de cada faixa de cinema (fração da altura da tela)
  entrada: 0.7,           // faixas entrando no começo
  transicao: 0.9,         // dissolve entre um quadro e o próximo
  duracaoMinima: 4,       // quadro sem "duracaoMinima" na ficha fica pelo menos isto
  atrasoFala: 0.5,        // a fala começa um pouco depois do quadro aparecer
  respiro: 0.9,           // depois que a fala acaba, o quadro ainda fica isto antes de avançar
  leitura: { base: 2, porLetra: 0.07 },   // fala sem voz: tempo para ler a legenda (segundos + segundos por letra)
  // Regra: a primeira vez de cada cena vai até o fim; da segunda em diante, A pula.
  travaPular: 0.5,        // A só pula depois disto (evita pular sem querer)
  saida: 1.0,             // escurecer no fim da cena
  saidaPulando: 0.45,     // escurecer quando pula
  esperarCarregar: 5,     // espera no máximo isto pelas imagens antes de começar
  tempoFinal: 3,          // "Continua..." na tela (a ficha da cena pode pedir outro: tempoFinal)
  tamanhoFinal: 110,
  // Legenda: UMA faixa na parte de baixo, por cima da faixa de cinema (a ilustração fica livre),
  // com o retrato pequeno de quem fala ao lado e o nome dele na cor do personagem.
  legenda: {
    tamanho: 30,          // letra da legenda (legível a 3 m numa TV de 50")
    tamanhoMinimo: 24,    // se o texto passar de maxLinhas, a letra diminui até isto
    maxLinhas: 2,
    tamanhoNome: 26,      // nome ao lado do retrato quando a legenda está desligada
    larguraMax: 1380,     // largura máxima do texto
    folga: 10,            // espaço em cima e embaixo do texto dentro da faixa
    // v0.14.1: retrato sem moldura, "saindo" da caixa: a base do desenho fica na base da caixa
    // e a cabeça passa por cima dela (a expressão vem da fala: campo "expressao" no quadro)
    retrato: 210,         // altura do retrato
    larguraUtil: 0.78,    // fração da largura do retrato que empurra o texto (o resto fica por cima da borda)
    baseRetrato: 0,       // desloca a base do retrato (positivo = mais para baixo)
    alturaCaixa: 0,       // altura mínima da caixa do texto quando há retrato (0 = só o texto)
    balanco: { altura: 5, pulso: 0.022, ritmo: 9 },   // enquanto fala: pula até "altura" px e pulsa
    espaco: 22,           // entre o retrato e o texto
    margem: 60,           // retrato sozinho (legendas desligadas): distância da borda esquerda
    fundo: 'rgba(8,6,4,0.62)'
  },
  // Dica "A Pular", no alto à direita: distância da borda direita e altura do centro
  ajuda: { direita: 40, y: 54 },
  // Padrões das Opções (o jogador muda em Opções e fica salvo no progresso)
  padroes: {
    legendas: true
  },

  // APRESENTAÇÃO DOS CHEFÕES (toda vez que o chefe chega; mesma regra de pular das cenas). A fala, a legenda e
  // o nome ficam no bloco "apresentacao" da ficha de cada chefe (data/chefes/).
  apresentacao: {
    // v0.8.2: mais longa (~8,5 s no total com a volta) e com a câmera mais lenta.
    duracao: 7.4,         // pelo menos isto (se a fala for maior, espera a fala + respiro)
    respiro: 0.8,
    cameraIda: 1.8,       // a câmera desliza até o chefe (segundos)
    cameraVolta: 1.4,     // e volta para o tanque no fim
    zoom: 1.0,            // zoom quando a câmera chega no chefe (1 = normal; maior = mais perto)
    zoomFinal: 1.14,      // e vai aproximando devagar até isto no fim do close
    // pose: canhão erguendo até "angulo" (graus; a ficha do chefe pode pedir outro:
    // apresentacao.anguloPose), fumaça do escape (chance por quadro) e o som de entrada
    pose: { inicio: 1.7, duracao: 3.6, angulo: 45, fumaca: 0.7 },
    // cartão "CHEFÃO / NOME / subtítulo": no alto à esquerda, longe do corpo do chefe
    // (x, y = posição do começo do nome, em fração da tela)
    cartao: { inicio: 1.6, tamanho: 96, subtitulo: 36, x: 0.05, y: 0.25 },
    posicaoChefe: 0.6,    // onde o centro do chefe fica na tela (0.5 = meio; maior = mais à direita)
    // altura (fração da tela, de cima) do chão embaixo do chefe: a esteira fica acima
    // da faixa de baixo e da legenda (não é cortada)
    pisoChefe: 0.77,
    // faixas de cinema da apresentação: finas e iguais em cima e embaixo (fração da altura)
    faixas: 0.055,
    // legenda numa caixa flutuante acima da faixa de baixo (não engrossa a faixa)
    legendaFlutuante: { margem: 14, raio: 18, folgaLados: 28 },
    atrasoFala: 1.8,
    travaPular: 0.5       // A só pula depois disto
  }
};
