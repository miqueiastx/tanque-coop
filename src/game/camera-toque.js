// ============================================================================
// CÂMERA DO CELULAR (v0.41.0) — com os botões na tela, o tanque e o alvo (chefe ou inimigo mais perto) ficam na parte
// livre: depois da alavanca (margemEsquerda) e antes dos botões da direita (margemDireita). As margens são em alturas de
// tela, como os botões (data/toque.js, "camera"). Na TV e no PC este arquivo não é usado.
// ============================================================================

// Devolve { zoom, x }: o zoom em que os dois cabem na parte livre (entre zMin e zMax) e o centro da câmera.
// Não coube nem no zMin: o lado do alvo encosta nos botões, e a câmera (manterNaTela) segura o tanque na tela.
export function enquadrarNoToque(cam, cfg, xTanque, hwTanque, xAlvo, hwAlvo, folga, zMin, zMax) {
  const e = cfg.margemEsquerda * cam.H, d = cam.W - cfg.margemDireita * cam.H, livre = d - e;
  const a = Math.min(xTanque - hwTanque, xAlvo - hwAlvo) - folga, b = Math.max(xTanque + hwTanque, xAlvo + hwAlvo) + folga;
  const zoom = Math.max(zMin, Math.min(zMax, livre / ((b - a) * cam.ppmBase))), k = cam.ppm;
  const x = (b - a) * k <= livre || xAlvo < xTanque ? (a + b) / 2 - ((e + d) / 2 - cam.W / 2) / k : b - (d - cam.W / 2) / k;
  return { zoom, x };
}
// Altura do foco: quem está mais baixo (tanque ou alvo, no fundo de um vale) fica acima dos botões pequenos de baixo
// (cfg.piso, fração da tela). A tela desce no máximo "descer" alturas, para o de cima também continuar visível.
export function alturaNoToque(cam, cfg, y, chaoTanque, chaoAlvo) {
  const baixo = Math.min(chaoTanque, chaoAlvo) + (cfg.piso - cfg.posicaoVertical) * cam.H / cam.ppm;
  return Math.max(Math.min(y, baixo), y - cfg.descer * cam.H / cam.ppm);
}
