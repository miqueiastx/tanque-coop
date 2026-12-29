// ============================================================================
// QUEM MANDA FAZER AS FIGURAS DO ROBÔ (v0.42.0): um pedido por vez, num worker que nasce e morre com ele.
// Onde worker ou canvas fora da página não existem, faz aqui mesmo, um quadro de cada vez.
// Resposta: as figuras, ou null (sem WebGL, tempo esgotado ou pedido parado).
// Durante a luta nada é gerado: pausarObras(true) para o que estiver em andamento.
// ============================================================================
import { tem3d, tem3dVivo } from './tem-3d.js';
import { lerGuardadas, guardarFiguras } from './robo-guarda.js';

let vez = Promise.resolve(), pausado = false, naGaragem = false;
const vivas = new Set();
export const obras = { feitas: 0, ms: {}, erro: null };   // para testes e para o relatório de desempenho

export function pausarObras(sim) { pausado = sim; if (sim) for (const o of [...vivas]) o.parar(); }
export const obrasPausadas = () => pausado;
// Com o 3D desligado (Xbox), figura nova só é feita dentro da garagem: ao sair dela, a que está no meio para e fica para a próxima visita.
export const visitas = { n: 0 };   // muda a cada saída: quem desistiu de uma figura tenta de novo
export function garagemAberta(sim) {
  if (sim === naGaragem) return;
  naGaragem = sim; if (sim) return;
  visitas.n++; if (!tem3d) for (const o of [...vivas]) if (o.aMao) o.parar();
}

// aMao = pode fazer na própria página mesmo com o 3D desligado (Xbox: só na garagem).
export function fazerFiguras(pedido, espera, aMao = false) {
  const guarda = !pedido.quais.viagem && !(tem3d && pedido.quais.tita);   // a viagem do Titã é grande e muda a cada estrada; as peças dele, só onde o 3D é desligado
  let acabou, w = null, prazo = 0, t0 = 0;
  const pronto = new Promise((ok) => { acabou = ok; });
  const o = {
    pronto, parado: false, aMao,
    parar() { if (vivas.delete(o)) { o.parado = true; fim(null); } }
  };
  const fim = (r) => {
    clearTimeout(prazo); if (w) { w.terminate(); w = null; } vivas.delete(o);
    if (r) { obras.feitas++; for (const k in r) obras.ms[k] = Math.round(performance.now() - t0); }
    acabou(r);
  };
  const falhou = (e) => { if (!vivas.has(o)) return; obras.erro = String(e); console.warn('Robô sem 3D: ' + e); fim(null); };
  const entregar = (r) => { if (!guarda) fim(r); else guardarFiguras(pedido, r).then((q) => { for (const k in r) soltarFigura(r[k]); if (vivas.has(o)) fim(q); }, falhou); };
  const aqui = async () => {
    if (w) { w.terminate(); w = null; }
    try {
      const [m, { gerarFiguras }] = await Promise.all([import('../../vendor/robo-3d/robo-3d.min.js'), import('./robo-gerar.js')]);
      if (!vivas.has(o)) return;
      const r = await gerarFiguras(m, pedido, () => new Promise((ok, nao) => setTimeout(() => (vivas.has(o) ? ok() : nao(new Error('parado'))), 40)));
      if (vivas.has(o)) entregar(r);
    } catch (e) { falhou(e); }
  };
  if (!tem3d && !guarda) { acabou(null); return o; }   // sem 3D: quem pediu usa a reserva dele, na hora
  vivas.add(o);
  if (pausado) { o.parar(); return o; }
  vez = vez.then(async () => {
    if (!vivas.has(o)) return null;
    const ja = guarda && await lerGuardadas(pedido);
    if (!vivas.has(o)) return null;
    if (ja) { fim(ja); return pronto; }
    if (!tem3d && !(aMao && tem3dVivo && naGaragem)) { fim(null); return pronto; }
    t0 = performance.now(); prazo = setTimeout(() => falhou('demorou demais'), espera * (tem3d ? 1000 : 4000));
    if (!tem3d || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') aqui();
    else {
      try {
        w = new Worker(new URL('./robo-worker.js', import.meta.url), { type: 'module' });
        w.onmessage = (e) => { if (vivas.has(o)) { if (e.data.erro) aqui(); else pixels(e.data).then(entregar, aqui); } };
        w.onerror = () => { if (vivas.has(o)) aqui(); };
        w.postMessage(pedido);
      } catch (e) { aqui(); }
    }
    return pronto;
  });
  return o;
}
// O worker manda os pontos da imagem, e não a imagem da placa de vídeo: ela podia morrer junto com ele e chegar em branco.
async function pixels(r) {
  for (const k in r) {
    const { largura, altura, dados } = r[k].canvas, c = document.createElement('canvas'); c.width = largura; c.height = altura;
    if (!dados) throw new Error('figura sem dados');
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(dados), largura, altura), 0, 0); r[k].canvas = c;
  }
  return r;
}
export const soltarFigura = (f) => { if (f && f.canvas) { if (f.canvas.close) f.canvas.close(); else if (f.canvas.getContext) f.canvas.width = f.canvas.height = 0; } };
