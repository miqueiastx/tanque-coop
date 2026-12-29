// ============================================================================
// VIGIA DO DESENHO (motor, v0.18.1) — percebe quando o navegador perde o desenho
// (a placa de vídeo reiniciou ou faltou memória) e quando ele volta.
//   canvas, ctx     a tela do jogo
//   outros()        alguns canvases guardados: podem se perder mesmo com a tela viva
//   cfg             { conferir, desistir, descanso, semPausa } em segundos (data/ajustes.js, "abertura.perda")
//   aoPerder(oque, quieto), aoVoltar(), aoDesistir()   quieto = perda repetida: refaz sem pausar a luta
// Usa um relógio próprio, e não o laço do jogo: com a imagem parada, o laço pode parar junto.
// ============================================================================
// v0.46.1: TODO canvas 2D do jogo avisa quando é perdido, e não só a tela e a amostra de "outros": no Xbox os desenhos guardados
// se perdiam com a tela viva, e as telas ficavam sem tanques, textos e diamantes. Chamar antes de criar o primeiro canvas.
let avisar = null, visto = false;
export function vigiarTodos() {
  if (visto || typeof HTMLCanvasElement === 'undefined') return;
  visto = true;
  const antes = HTMLCanvasElement.prototype.getContext, ja = new WeakSet();
  HTMLCanvasElement.prototype.getContext = function (tipo, ...r) {
    if (tipo === '2d' && !ja.has(this)) { ja.add(this); this.addEventListener('contextlost', perdeuUm); }
    return antes.call(this, tipo, ...r);
  };
}
function perdeuUm(e) { const c = e.currentTarget; if (avisar && c.width > 1) avisar(c.width + 'x' + c.height); }
export const perdas = { vezes: 0, ultimo: '' };   // desta abertura, para o medidor de desempenho

export function criarVigiaDesenho({ canvas, ctx, cfg, outros, aoPerder, aoVoltar, aoDesistir }) {
  let perdido = false, desde = 0, desistiu = false, ultima = -1e9, adiada = false;
  const caiu = (c) => !!(c && c.isContextLost && c.isContextLost());
  const guardadoCaiu = () => { for (const c of outros()) if (c && caiu(c.getContext('2d'))) return true; return false; };

  // Só os guardados se perderam, e de novo logo depois de refeitos (falta memória): espera "descanso" e refaz uma vez só, sem pausar.
  function perdeu(oque, qual) {
    if (perdido) return;
    const ag = performance.now(), guardados = oque === 'guardados', faz = (ag - ultima) / 1000;
    if (guardados && faz < cfg.descanso) { adiada = true; return; }
    perdido = true; desistiu = false; desde = ag; adiada = false;
    perdas.vezes++; perdas.ultimo = qual ? oque + ' ' + qual : oque;
    if (guardados) ultima = ag;
    aoPerder(oque, guardados && faz < cfg.semPausa);
  }
  function voltou() {
    if (!perdido || caiu(ctx)) return;
    perdido = false;
    aoVoltar();
  }
  function conferir() {
    if (!perdido) {
      if (caiu(ctx)) perdeu('tela');
      else if (adiada || guardadoCaiu()) perdeu('guardados');
      return;
    }
    // sem o aviso "contextrestored" (ou perda só dos guardados): basta a tela estar viva
    if (!caiu(ctx) && performance.now() - desde > cfg.conferir * 1000) { voltou(); return; }
    if (!desistiu && performance.now() - desde > cfg.desistir * 1000) { desistiu = true; aoDesistir(); }
  }
  // Não chamar preventDefault em "contextlost": no canvas 2D isso IMPEDE a volta.
  canvas.addEventListener('contextlost', () => perdeu('tela'));
  canvas.addEventListener('contextrestored', () => { if (!perdido) perdeu('tela'); voltou(); });
  avisar = (qual) => perdeu('guardados', qual);
  setInterval(conferir, cfg.conferir * 1000);
  return { get perdido() { return perdido; }, perdeu, voltou };
}
