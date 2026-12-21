// ============================================================================
// PERSONAGENS DA HISTÓRIA — quem fala nas cenas e nas apresentações dos chefes.
//   nome       aparece na legenda, na cor do personagem
//   retratos   (v0.14.1) um retrato por EXPRESSÃO: { expressao: nome em data/historia/arquivos.js }.
//              Os retratos vêm de imagens/personagens/retrato-<id>.jpeg (fundo magenta, uma vista
//              por expressão; os nomes das expressões ficam em ferramentas/processar_historia.py).
//              Sem "retratos" = fala sem retrato (narrador).
//   expressao  expressão padrão (a fala que não diz "expressao" usa esta)
//   cor        cor do nome
//   escalaRetrato  tamanho do retrato na legenda (1 = a altura de data/historia/reproducao.js)
// Cada fala escolhe a expressão com o campo "expressao" (no quadro da cena, no bloco
// "apresentacao" do chefe e, para a Aurora guia, em data/ui.js, bloco "aurora").
// O retrato aparece SEM moldura, saindo da caixa da legenda (tamanhos em
// data/historia/reproducao.js, bloco "legenda").
// ============================================================================
export default {
  narrador: { nome: 'Narrador', cor: '#ffe9a8' },
  // AURORA: IA do bem, nasceu na Base Esperança (olhos azuis)
  //   feliz = sorrindo, falando | preocupada = determinada, séria
  aurora: { nome: 'AURORA', cor: '#6fe4ff', retratos: { feliz: 'aurora-feliz', preocupada: 'aurora-preocupada' }, expressao: 'feliz', escalaRetrato: 0.85 },
  // VÓRTEX: IA do mal trapalhona, controla os robôs de visor vermelho
  //   normal = debochado, mão levantada | bravo = gritando, soltando fumacinha
  vortex: { nome: 'VÓRTEX', cor: '#ff7a66', retratos: { normal: 'vortex-normal', bravo: 'vortex-bravo' }, expressao: 'normal', escalaRetrato: 1.15 }
};
