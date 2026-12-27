// ============================================================================
// CHÃO DE ORLA (v0.35.0) — "chao.ponte" com estilo: 'orla' na ficha do mapa.
// Usa as mesmas regras do chão de ponte (não cava, só marca), mas desenha um calçadão à
// beira-mar: mureta baixa, piso de pedra LISO onde o tanque anda, uma faixa de mosaico em
// ondas na frente, meio-fio e a rua. O mosaico fica fora do piso para não esconder as rodas.
// Medidas em metros a partir da linha das rodas (positivo = lado de lá, sobe na tela).
// ============================================================================
import { sorteioFixo } from './chao-ponte.js';

export function pintarOrla(g, o) {
  const { t, c, est, px, py, ppm, passo, xi, xf, semente, H } = o, K = est.paleta.contorno, h = (x) => t.alturaEm(x);
  const fino = Math.max(1.5, ppm * 0.045), grosso = est.contornoMundo * ppm;
  const contornoDe = (a, b) => {
    g.beginPath(); g.moveTo(px(xi), py(h(xi) + a));
    for (let x = xi + passo; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(h(x) + a));
    for (let x = xf; x >= xi - 0.01; x -= passo) g.lineTo(px(x), py(h(x) + b));
    g.closePath();
  };
  const faixa = (a, b, cor) => { contornoDe(a, b); g.fillStyle = cor; g.fill(); };
  const linha = (a, cor, larg) => {
    g.beginPath(); g.moveTo(px(xi), py(h(xi) + a));
    for (let x = xi + passo; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(h(x) + a));
    g.strokeStyle = cor; g.lineWidth = larg; g.stroke();
  };
  const acada = (cada, f) => { for (let i = Math.floor(xi / cada) - 1; i <= Math.ceil(xf / cada) + 1; i++) f(i * cada, i); };
  const risco = (x, a, b, cor, larg) => { g.beginPath(); g.moveTo(px(x), py(h(x) + a)); g.lineTo(px(x), py(h(x) + b)); g.strokeStyle = cor; g.lineWidth = larg; g.stroke(); };
  g.lineJoin = 'round'; g.lineCap = 'butt';
  const a0 = c.asfalto.atras, b = c.asfalto.frente, m = c.mureta, topo = a0 + m.altura, tampa = m.altura * 0.3;

  // mureta de pedra
  faixa(topo, a0, m.cor); faixa(a0 + m.altura * 0.28, a0, m.corEscura);
  acada(m.placa, (x) => risco(x, topo - tampa, a0, m.corEscura, fino));
  faixa(topo, topo - tampa, m.corClara); linha(topo - tampa, est.paleta.contornoSuave, fino); linha(topo, K, grosso * 0.7);

  // piso liso: lajotas grandes, cada uma com um tom um pouco diferente
  faixa(a0, -b, c.asfalto.cor);
  acada(2, (x, i) => {
    const de = Math.max(xi, x), ate = Math.min(xf, x + 2), s = sorteioFixo(i, semente + 11); if (ate <= de || s < 0.45) return;
    g.beginPath(); g.moveTo(px(de), py(h(de) + a0)); g.lineTo(px(ate), py(h(ate) + a0)); g.lineTo(px(ate - 0.12), py(h(ate) - b)); g.lineTo(px(de - 0.12), py(h(de) - b)); g.closePath();
    g.globalAlpha = 0.5; g.fillStyle = s > 0.75 ? c.asfalto.corClara : m.corEscura; g.fill(); g.globalAlpha = 1;
  });
  faixa(a0, a0 - 0.12, c.asfalto.corClara);
  acada(2, (x) => { g.beginPath(); g.moveTo(px(x), py(h(x) + a0)); g.lineTo(px(x - 0.12), py(h(x) - b)); g.strokeStyle = est.paleta.contornoSuave; g.globalAlpha = 0.5; g.lineWidth = fino * 0.8; g.stroke(); g.globalAlpha = 1; });
  linha(a0, K, fino); linha(-b, est.paleta.contornoSuave, fino);

  // mosaico em ondas (desenho genérico de pedras claras e escuras)
  const z = c.mosaico, y0 = -b, y1 = -b - z.altura;
  faixa(y0, y1, z.clara);
  g.save(); contornoDe(y0, y1); g.clip();
  const n = 3, w = (x) => Math.sin(x / z.onda * Math.PI * 2) * z.altura * 0.17;
  g.fillStyle = z.escura;
  for (let k = 0; k < n; k++) {
    const meio = y0 - z.altura * (k + 0.5) / n, e = z.altura / n * 0.27;
    g.beginPath(); g.moveTo(px(xi), py(h(xi) + meio + w(xi) + e));
    for (let x = xi; x <= xf + 0.01; x += passo / 2) g.lineTo(px(x), py(h(x) + meio + w(x) + e * (1 + 0.45 * Math.sin(x / z.onda * Math.PI * 4))));
    for (let x = xf; x >= xi - 0.01; x -= passo / 2) g.lineTo(px(x), py(h(x) + meio + w(x) - e));
    g.closePath(); g.fill();
  }
  g.globalAlpha = 0.16; acada(0.22, (x, i) => risco(x + 0.1 * sorteioFixo(i, semente + 5), y0, y1, K, Math.max(1, ppm * 0.018)));
  for (let k = 1; k < 6; k++) linha(y0 - z.altura * k / 6, K, Math.max(1, ppm * 0.018));
  g.globalAlpha = 1; g.restore();

  // meio-fio, sarjeta e rua
  const f = z.meioFio, y2 = y1 - f;
  faixa(y1, y2, c.concreto.cor); faixa(y1, y1 - f * 0.35, c.concreto.corClara); faixa(y2 + f * 0.2, y2, c.concreto.corEscura);
  acada(3, (x) => risco(x, y1, y2, est.paleta.contornoSuave, fino));
  linha(y1, K, fino); linha(y2, K, fino * 1.2);
  // a rua vai até o fim do bloco (H); dali para baixo o cenário completa com "abaixo", da mesma cor
  g.beginPath(); g.moveTo(px(xi), H + 2); for (let x = xi; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(h(x) + y2)); g.lineTo(px(xf), H + 2); g.closePath(); g.fillStyle = c.rua.cor; g.fill();
  faixa(y2, y2 - 0.3, c.rua.corEscura);
  acada(6, (x) => { const de = Math.max(xi, x), ate = Math.min(xf, x + 3); if (ate <= de) return; g.beginPath(); g.moveTo(px(de), py(h(de) + y2 - 1.5)); g.lineTo(px(ate), py(h(ate) + y2 - 1.5)); g.strokeStyle = c.rua.faixa; g.lineWidth = 0.11 * ppm; g.globalAlpha = 0.75; g.stroke(); g.globalAlpha = 1; });
}
