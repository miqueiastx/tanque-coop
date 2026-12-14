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
  toqueCurto: 0.35,       // A solto antes disto = próximo quadro
  travaAvancar: 0.4,      // A não avança nos primeiros instantes de um quadro (evita pular dois)
  segurarPular: 0.9,      // segurar A ou Menu por isto = pula a cena inteira
  saida: 1.0,             // escurecer no fim da cena
  saidaPulando: 0.45,     // escurecer quando pula
  esperarCarregar: 5,     // espera no máximo isto pelas imagens antes de começar
  tempoFinal: 3,          // "Continua..." na tela (a ficha da cena pode pedir outro: tempoFinal)
  tamanhoFinal: 110,
  legenda: {
    tamanho: 52,          // letra da legenda (legível a 3 m numa TV)
    tamanhoNome: 34,
    larguraMax: 1500,
    folga: 26,            // espaço entre o texto e a borda da caixa
    acimaDaFaixa: 18,     // a caixa fica logo acima da faixa de cinema de baixo
    retrato: 190,         // diâmetro do retrato de quem fala
    margem: 60,
    fundo: 'rgba(24,16,12,0.78)'
  },
  // Padrões das Opções (o jogador muda em Opções e fica salvo no progresso)
  padroes: {
    legendas: true,
    apresentacaoChefe: 'primeira'   // 'primeira' = só a primeira vez de cada chefe; 'sempre'
  },

  // APRESENTAÇÃO DOS CHEFÕES (quando o chefe chega na fase). A fala, a legenda e
  // o nome ficam no bloco "apresentacao" da ficha de cada chefe (data/chefes/).
  apresentacao: {
    duracao: 5,           // pelo menos isto (se a fala for maior, espera a fala + respiro)
    respiro: 0.6,
    cameraIda: 0.9,       // a câmera desliza até o chefe
    cameraVolta: 0.8,     // e volta para o tanque no fim
    zoom: 1.05,           // zoom da câmera no chefe (1 = normal; maior = mais perto)
    // pose: canhão erguendo até "angulo" (graus; a ficha do chefe pode pedir outro:
    // apresentacao.anguloPose), fumaça do escape (chance por quadro) e o som de entrada
    pose: { inicio: 0.9, duracao: 2.4, angulo: 45, fumaca: 0.7 },
    cartao: { inicio: 0.8, tamanho: 120, subtitulo: 44, altura: 0.4 },  // altura = centro do cartão (fração da tela)
    atrasoFala: 1.0,
    travaPular: 0.5       // A só pula depois disto
  }
};
