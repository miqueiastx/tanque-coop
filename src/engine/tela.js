import { toque, configurarTela } from './toque.js';
// Canvas com tamanho lógico fixo, esticado para caber na janela mantendo proporção.
// No modo toque (v0.40.0) a PARTIDA fica mais larga que 16:9 e ocupa a tela toda (usarLarga); menus e cenas
// continuam 16:9. Com o celular em pé, a página inteira é desenhada deitada. cfgToque: data/toque.js, bloco tela.
export function criarTela(canvas, ajustes, cfgToque = {}) {
  const W0 = ajustes.resolucao.largura;
  let W = W0, larga = W0, emLarga = false, lados = null, ladosEm = 0;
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
    let lw = vv ? vv.width : window.innerWidth, lh = vv ? vv.height : window.innerHeight;
    const virar = toque.ligado && toque.principal && lh > lw, b = document.body.style;
    if (virar) { const q = lw; lw = lh; lh = q; }
    if (virar !== toque.virado) {
      toque.virado = virar;
      b.position = virar ? 'fixed' : ''; b.left = b.top = virar ? '50%' : ''; b.transform = virar ? 'translate(-50%,-50%) rotate(90deg)' : '';
      if (!virar) b.width = '';
    }
    if (virar) b.width = Math.floor(lw) + 'px';
    larga = toque.ligado ? Math.max(W0, Math.min(cfgToque.larguraMaxima || W0, Math.round(H * lw / lh / 2) * 2)) : W0;
    const n = emLarga ? larga : W0;
    if (n !== W) { W = n; definirEscala(escala); }
    const s = Math.min(lw / W, lh / H);
    canvas.style.width = Math.floor(W * s) + 'px';
    canvas.style.height = Math.floor(H * s) + 'px';
    document.body.style.height = Math.floor(lh) + 'px';
    if (lados) { lados.style.display = W < larga ? '' : 'none'; ladosEm = 0; }
  }
  window.addEventListener('resize', ajustar);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', ajustar);
  document.addEventListener('fullscreenchange', ajustar);
  configurarTela(canvas, () => W);
  toque.aoMudar(ajustar);
  ajustar();

  // Laterais dos menus e das cenas: o próprio jogo encolhido, esticado e escurecido, num canvas pequeno atrás.
  function pintarLados(agora) {
    if (W >= larga || agora - ladosEm < cfgToque.lados.cada) return;
    if (!lados) { lados = document.createElement('canvas'); lados.id = 'lados'; lados.width = 256; lados.height = 144; canvas.before(lados); }
    ladosEm = agora;
    const g = lados.getContext('2d', { alpha: false }), h = canvas.height * W / larga;
    g.imageSmoothingQuality = 'medium';
    g.drawImage(canvas, 0, (canvas.height - h) / 2, canvas.width, h, 0, 0, 32, 18);   // encolhe: é isto que borra
    g.drawImage(lados, 0.5, 0.5, 31, 17, 0, 0, 256, 144);
    g.fillStyle = 'rgba(0,0,0,' + cfgToque.lados.escuro + ')'; g.fillRect(0, 0, 256, 144);
  }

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

  // Celular (v0.40.0): tela cheia e deitada. Chamar ao SOLTAR o dedo (ao encostar, o Chrome recusa). Recusou ou o
  // aparelho não tem? Segue o jogo; o próximo toque tenta de novo.
  let pedindo = 0;   // hora do último pedido: enquanto ele não responde, espera até 1,5 s antes de pedir outro
  const deitar = () => { try { const o = screen.orientation, r = o && o.lock && o.lock('landscape'); if (r && r.catch) r.catch(() => {}); } catch (_) { /* sem suporte */ } };
  function pedirCheia() {
    const d = document, el = d.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if ((pedindo && performance.now() - pedindo < 1500) || !f || d.fullscreenElement || d.webkitFullscreenElement || (window.matchMedia && matchMedia('(display-mode: fullscreen)').matches)) return;
    pedindo = performance.now();
    const fim = () => { pedindo = 0; };
    try { const r = f.call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(() => { fim(); deitar(); }, fim); else { fim(); deitar(); } } catch (_) { fim(); }
  }

  return {
    pedirCheia, ctx, H, alternarTelaCheia, pintarLados, definirEscala,
    get W() { return W; },
    get larga() { return larga; },   // largura da partida (sem toque: igual a W)
    usarLarga(sim) { if (sim !== emLarga) { emLarga = sim; if (larga !== W0) ajustar(); } },
    get escala() { return escala; },
    // Coordenadas de tela lógicas (0..W x 0..1080).
    modoTela() { ctx.setTransform(escala, 0, 0, escala, 0, 0); }
  };
}
