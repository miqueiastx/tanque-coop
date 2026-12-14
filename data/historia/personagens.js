// ============================================================================
// PERSONAGENS DA HISTÓRIA — quem fala nas cenas e nas apresentações dos chefes.
//   nome          aparece embaixo do retrato (ou em cima da legenda, sem retrato)
//   retrato       nome do retrato em data/historia/arquivos.js (vem de
//                 imagens/personagens/<nome>.jpg); null = sem retrato (narrador)
//   cor           cor do nome e da borda da legenda
//   fundoRetrato  cor do círculo atrás do retrato
//   zoomRetrato   1 = o retrato inteiro cabe no círculo; maior = mais perto do rosto
//   ajusteRetrato desloca o retrato dentro do círculo (fração do raio: x, y)
// ============================================================================
export default {
  narrador: { nome: 'Narrador', retrato: null, cor: '#ffe9a8' },
  // AURORA: IA do bem, nasceu na Base Esperança (olhos azuis)
  aurora: { nome: 'AURORA', retrato: 'aurora', cor: '#6fe4ff', fundoRetrato: '#1f4f6e', zoomRetrato: 1.05, ajusteRetrato: { x: 0, y: 0.05 } },
  // VÓRTEX: IA do mal trapalhona, controla os robôs de visor vermelho
  vortex: { nome: 'VÓRTEX', retrato: 'vortex', cor: '#ff7a66', fundoRetrato: '#3a2230', zoomRetrato: 1.75, ajusteRetrato: { x: 0.02, y: 0.55 } }
};
