// ============================================================================
// DESTRUIÇÃO (v0.10.0) — peças que voam ao destruir veículos, torres e chefes.
// (Crateras e cenário que quebra ainda não existem: ver docs/BACKLOG.md.)
// ----------------------------------------------------------------------------
// Aqui ficam os valores PADRÃO. Onde mudar cada coisa:
//   peças de UM veículo, torre ou chefe -> bloco "destruicao" na ficha dele
//                                          (só os campos que quiser trocar)
//   quantas peças ao mesmo tempo        -> data/ajustes.js, limites.pecas
//                                          (e data/qualidade.js, perfil "leve")
// É tudo visual e leve: peças não empurram nem bloqueiam ninguém.
// ============================================================================
export default {
  ligada: true,            // false = como até a v0.9.1 (só a explosão)

  // PEÇAS DE VEÍCULOS E TORRES
  //   pedacos  = [colunas, linhas] em que o casco é quebrado
  //   forca    = velocidade (m/s) com que as peças saem do centro da explosão
  //   subir    = empurrão extra para cima (m/s)
  //   giro     = rotação inicial máxima (graus por segundo)
  //   vida     = segundos até sumir; "sumir" = duração do desaparecimento
  //   quique   = 0 não quica, 1 volta com a mesma força; atrito = quanto freia no chão
  //   fumacaCada = segundos entre baforadas das peças maiores (0 = sem fumaça)
  //   fumacaPecas = quantas das peças maiores soltam fumaça
  //   rodas    = quantas rodas saltam (as primeiras da lista)
  //   piloto   = true: o piloto robô sai pulando (pula em pé e some)
  veiculos: {
    pedacos: [3, 2], forca: 7, subir: 5, giro: 420, vida: 4.5, sumir: 0.8,
    quique: 0.38, atrito: 0.7, fumacaCada: 0.16, fumacaPecas: 3, rodas: 4, piloto: true
  },
  // CHEFES: enquanto o chefe explode, canhões, morteiro e rodas se soltam um a um;
  // na explosão final o corpo se parte. "soltarAte" = fração da duracaoDerrota
  // em que a última parte inteira já saiu.
  chefes: {
    pedacos: [4, 2], forca: 10, subir: 8, giro: 260, vida: 6.5, sumir: 1.2,
    quique: 0.34, atrito: 0.7, fumacaCada: 0.12, fumacaPecas: 6, rodas: 8, piloto: false, soltarAte: 0.85
  },
  corFumaca: '#3b3b3b'
};
