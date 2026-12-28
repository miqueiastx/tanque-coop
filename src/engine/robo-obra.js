// ============================================================================
// QUEM MANDA FAZER AS FIGURAS DO ROBÔ (v0.42.0): um pedido por vez, num worker que nasce e morre com ele.
// Onde worker ou canvas fora da página não existem, faz aqui mesmo, um quadro de cada vez.
// Resposta: as figuras, ou null (sem WebGL, tempo esgotado ou pedido parado).
// Durante a luta nada é gerado: pausarObras(true) para o que estiver em andamento.
// ============================================================================
let vez = Promise.resolve(), pausado = false;
const vivas = new Set();
export const obras = { feitas: 0, ms: {}, erro: null };   // para testes e para o relatório de desempenho

export function pausarObras(sim) { pausado = sim; if (sim) for (const o of [...vivas]) o.parar(); }
export const obrasPausadas = () => pausado;

export function fazerFiguras(pedido, espera) {
  let acabou, w = null, prazo = 0, t0 = 0;
  const pronto = new Promise((ok) => { acabou = ok; });
  const o = {
    pronto, parado: false,
    parar() { if (vivas.delete(o)) { o.parado = true; fim(null); } }
  };
  const fim = (r) => {
    clearTimeout(prazo); if (w) { w.terminate(); w = null; } vivas.delete(o);
    if (r) { obras.feitas++; for (const k in r) obras.ms[k] = Math.round(performance.now() - t0); }
    acabou(r);
  };
  const falhou = (e) => { if (!vivas.has(o)) return; obras.erro = String(e); console.warn('Robô sem 3D: ' + e); fim(null); };
  const aqui = async () => {
    if (w) { w.terminate(); w = null; }
    try {
      const [m, { gerarFiguras }] = await Promise.all([import('../../vendor/robo-3d/robo-3d.min.js'), import('./robo-gerar.js')]);
      if (!vivas.has(o)) return;
      const r = await gerarFiguras(m, pedido, () => new Promise((ok, nao) => setTimeout(() => (vivas.has(o) ? ok() : nao(new Error('parado'))), 40)));
      if (vivas.has(o)) fim(r);
    } catch (e) { falhou(e); }
  };
  vivas.add(o);
  if (pausado) { o.parar(); return o; }
  vez = vez.then(() => {
    if (!vivas.has(o)) return null;
    t0 = performance.now(); prazo = setTimeout(() => falhou('demorou demais'), espera * 1000);
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') aqui();
    else {
      try {
        w = new Worker(new URL('./robo-worker.js', import.meta.url), { type: 'module' });
        w.onmessage = (e) => { if (vivas.has(o)) { if (e.data.erro) aqui(); else fim(e.data); } };
        w.onerror = () => { if (vivas.has(o)) aqui(); };
        w.postMessage(pedido);
      } catch (e) { aqui(); }
    }
    return pronto;
  });
  return o;
}
export const soltarFigura = (f) => { if (f && f.canvas) { if (f.canvas.close) f.canvas.close(); else if (f.canvas.getContext) f.canvas.width = f.canvas.height = 0; } };
