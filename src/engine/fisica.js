// Ponte com o Planck.js (port do Box2D). Unidades: metros, quilos, segundos. Y para cima.
import * as planck from '../../vendor/planck/planck.mjs';

export { planck };

export function criarMundo(gravidade) {
  return new planck.World({ gravity: new planck.Vec2(0, -gravidade) });
}

// Chão estático em cadeia (chain shape) a partir das amostras do terreno,
// com paredes invisíveis nas duas pontas.
export function criarChao(mundo, terreno, atrito) {
  const corpo = mundo.createBody({ type: 'static' });
  const pts = [];
  const a = terreno.amostras;
  for (let i = 0; i < a.length; i++) pts.push(new planck.Vec2(i * terreno.passo, a[i]));
  corpo.createFixture(new planck.ChainShape(pts, false), { friction: atrito });
  const fim = (a.length - 1) * terreno.passo;
  const topo = 500;
  corpo.createFixture(new planck.EdgeShape(new planck.Vec2(0, a[0]), new planck.Vec2(0, topo)), { friction: atrito });
  corpo.createFixture(new planck.EdgeShape(new planck.Vec2(fim, a[a.length - 1]), new planck.Vec2(fim, topo)), { friction: atrito });
  return corpo;
}
