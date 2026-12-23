// ============================================================================
// VIGIA DO DESENHO (motor, v0.18.1) — percebe quando o navegador perde o desenho
// (a placa de vídeo reiniciou ou faltou memória) e quando ele volta.
//   canvas, ctx     a tela do jogo
//   outros()        alguns canvases guardados: podem se perder mesmo com a tela viva
//   cfg             { conferir, desistir } em segundos (data/ajustes.js, "abertura.perda")
//   aoPerder(oque), aoVoltar(), aoDesistir()
// Usa um relógio próprio, e não o laço do jogo: com a imagem parada, o laço pode parar junto.
// ============================================================================
export function criarVigiaDesenho({ canvas, ctx, cfg, outros, aoPerder, aoVoltar, aoDesistir }) {
  let perdido = false, desde = 0, desistiu = false;
  const caiu = (c) => !!(c && c.isContextLost && c.isContextLost());
  const guardadoCaiu = () => { for (const c of outros()) if (c && caiu(c.getContext('2d'))) return true; return false; };

  function perdeu(oque) {
    if (perdido) return;
    perdido = true; desistiu = false; desde = performance.now();
    aoPerder(oque);
  }
  function voltou() {
    if (!perdido || caiu(ctx)) return;
    perdido = false;
    aoVoltar();
  }
  function conferir() {
    if (!perdido) {
      if (caiu(ctx)) perdeu('tela');
      else if (guardadoCaiu()) perdeu('guardados');
      return;
    }
    // sem o aviso "contextrestored" (ou perda só dos guardados): basta a tela estar viva
    if (!caiu(ctx) && performance.now() - desde > cfg.conferir * 1000) { voltou(); return; }
    if (!desistiu && performance.now() - desde > cfg.desistir * 1000) { desistiu = true; aoDesistir(); }
  }
  // Não chamar preventDefault em "contextlost": no canvas 2D isso IMPEDE a volta.
  canvas.addEventListener('contextlost', () => perdeu('tela'));
  canvas.addEventListener('contextrestored', () => { if (!perdido) perdeu('tela'); voltou(); });
  setInterval(conferir, cfg.conferir * 1000);
  return { get perdido() { return perdido; }, perdeu, voltou };
}
