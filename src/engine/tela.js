// Canvas com tamanho lógico fixo, esticado para caber na janela mantendo proporção.
export function criarTela(canvas, ajustes) {
  const W = ajustes.resolucao.largura;
  const H = ajustes.resolucao.altura;
  let escala = 1;
  const ctx = canvas.getContext('2d', { alpha: false });   // opaco: o navegador não mistura o canvas com a página

  // Resolução interna (fração de 1920x1080). Trocar limpa o canvas.
  function definirEscala(e) {
    escala = e;
    canvas.width = Math.round(W * escala);
    canvas.height = Math.round(H * escala);
  }
  definirEscala(ajustes.escalaRender);

  // Usa a área VISÍVEL da janela (visualViewport): no Edge do Xbox, antes da tela cheia,
  // a janela pode ser maior que o que aparece; o canvas fica centrado, faixas iguais.
  function ajustar() {
    const vv = window.visualViewport;
    const lw = vv ? vv.width : window.innerWidth, lh = vv ? vv.height : window.innerHeight;
    const s = Math.min(lw / W, lh / H);
    canvas.style.width = Math.floor(W * s) + 'px';
    canvas.style.height = Math.floor(H * s) + 'px';
    document.body.style.height = Math.floor(lh) + 'px';
  }
  window.addEventListener('resize', ajustar);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', ajustar);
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
    ctx, W, H, alternarTelaCheia, definirEscala,
    get escala() { return escala; },
    // Coordenadas de tela lógicas (0..1920 x 0..1080).
    modoTela() { ctx.setTransform(escala, 0, 0, escala, 0, 0); }
  };
}
