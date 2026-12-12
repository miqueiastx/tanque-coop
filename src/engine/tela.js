// Canvas com tamanho lógico fixo, esticado para caber na janela mantendo proporção.
export function criarTela(canvas, ajustes) {
  const W = ajustes.resolucao.largura;
  const H = ajustes.resolucao.altura;
  const escala = ajustes.escalaRender;
  canvas.width = Math.round(W * escala);
  canvas.height = Math.round(H * escala);
  const ctx = canvas.getContext('2d', { alpha: false });

  function ajustar() {
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = Math.floor(W * s) + 'px';
    canvas.style.height = Math.floor(H * s) + 'px';
  }
  window.addEventListener('resize', ajustar);
  document.addEventListener('fullscreenchange', ajustar);
  ajustar();

  function alternarTelaCheia() {
    try {
      const doc = document;
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      } else {
        const el = doc.documentElement;
        const f = el.requestFullscreen || el.webkitRequestFullscreen;
        if (f) {
          const r = f.call(el);
          if (r && r.catch) r.catch(() => {});
        }
      }
    } catch (e) { /* navegador recusou: segue sem tela cheia */ }
  }

  return {
    ctx, W, H, escala, alternarTelaCheia,
    // Coordenadas de tela lógicas (0..1920 x 0..1080).
    modoTela() { ctx.setTransform(escala, 0, 0, escala, 0, 0); }
  };
}
