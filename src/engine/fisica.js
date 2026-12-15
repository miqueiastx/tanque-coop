// Ponte com o Planck.js (port do Box2D). Unidades: metros, quilos, segundos. Y para cima.
import * as planck from '../../vendor/planck/planck.mjs';

export { planck };

export function criarMundo(gravidade) {
  return new planck.World({ gravity: new planck.Vec2(0, -gravidade) });
}

const TRECHO = 16;   // metros de chão por pedaço da cadeia

// Chão estático em cadeia (chain shape) a partir das amostras do terreno, com paredes
// invisíveis nas duas pontas. A cadeia é dividida em trechos: quando uma explosão cava o
// chão, só os trechos atingidos são refeitos (refazer). Cada trecho conhece o ponto
// vizinho dos dois lados, então as rodas não sentem a emenda.
export function criarChao(mundo, terreno, atrito) {
  const corpo = mundo.createBody({ type: 'static' });
  const a = terreno.amostras, p = terreno.passo, n = a.length, lado = Math.round(TRECHO / p);
  // os pontos do meio que estão em linha reta com os vizinhos ficam de fora (menos peças na física)
  const conta = (i) => i % terreno.partes === 0 || Math.abs(a[i] - (a[i - 1] + a[i + 1]) / 2) > 1e-4;
  const ponto = (i) => new planck.Vec2(i * p, a[i]);
  const trechos = [];
  const criar = (k) => {
    const i0 = k * lado, i1 = Math.min(n - 1, i0 + lado), pts = [];
    for (let i = i0; i <= i1; i++) if (conta(i)) pts.push(ponto(i));
    const forma = new planck.ChainShape(pts, false);
    if (i0 > 0) { let i = i0 - 1; while (!conta(i)) i--; forma.setPrevVertex(ponto(i)); }
    if (i1 < n - 1) { let i = i1 + 1; while (!conta(i)) i++; forma.setNextVertex(ponto(i)); }
    trechos[k] = corpo.createFixture(forma, { friction: atrito });
  };
  const total = Math.ceil((n - 1) / lado);
  for (let k = 0; k < total; k++) criar(k);
  const fim = (n - 1) * p;
  const topo = 500;
  corpo.createFixture(new planck.EdgeShape(new planck.Vec2(0, a[0]), new planck.Vec2(0, topo)), { friction: atrito });
  corpo.createFixture(new planck.EdgeShape(new planck.Vec2(fim, a[n - 1]), new planck.Vec2(fim, topo)), { friction: atrito });
  return {
    corpo,
    // O chão mudou entre x0 e x1 (metros). Nunca chamar no meio de mundo.step.
    refazer(x0, x1) {
      const k0 = Math.max(0, Math.floor((x0 - 1) / TRECHO)), k1 = Math.min(total - 1, Math.floor((x1 + 1) / TRECHO));
      for (let k = k0; k <= k1; k++) { corpo.destroyFixture(trechos[k]); criar(k); }
    }
  };
}
