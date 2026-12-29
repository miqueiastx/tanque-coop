// ============================================================================
// CHÃO DE ORLA (v0.35.0) — "chao.ponte" com estilo: 'orla' na ficha do mapa.
// Usa as mesmas regras do chão de ponte (não cava, só marca), mas desenha um calçadão à
// beira-mar: mureta baixa, piso de pedrinhas claras onde o tanque anda, ondas grandes na
// frente (fora da linha das rodas, para não escondê-las), a luz dos postes, meio-fio e a rua.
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

  // Calçadão (v0.50.1): um piso só, de pedrinhas, visto em perspectiva: no fundo, a parte clara onde o tanque anda;
  // na frente, as ondas grandes, que crescem para perto de quem olha. Tudo desce até o meio-fio.
  const z = c.mosaico, y0 = -b, y1 = -b - z.altura, alto = a0 - y1, em = (d) => a0 - alto * Math.pow(d, 1.5);   // d: 0 = junto da mureta, 1 = meio-fio
  faixa(a0, y1, z.clara);
  // ondas: três fitas escuras com a mesma curva; mais perto = mais grossa e mais alta. [lugar, grossura, balanço] em fração da altura
  const borda = 0.08, w0 = y0 - borda, w1 = y1 + borda * 1.5, Hw = w0 - w1;
  const curva = (x) => { const v = x / z.onda * Math.PI * 2; return Math.sin(v) + 0.2 * Math.sin(2 * v + 0.6); };
  g.save(); contornoDe(w0, w1); g.clip(); g.fillStyle = z.escura;
  for (const [meio, gr, bal] of [[0.2, 0.115, 0.095], [0.475, 0.145, 0.12], [0.8, 0.18, 0.15]]) {
    const p2 = passo / 2, y = (x, l) => py(h(x) + w0 - Hw * (meio + l * gr / 2 * (1 + 0.22 * Math.cos(x / z.onda * Math.PI * 4)) - bal * curva(x)));
    g.beginPath(); g.moveTo(px(xi), y(xi, -1));
    for (let x = xi; x <= xf + 0.01; x += p2) g.lineTo(px(x), y(x, -1));
    for (let x = xf; x >= xi - 0.01; x -= p2) g.lineTo(px(x), y(x, 1));
    g.closePath(); g.fill();
  }
  g.restore();
  faixa(y0, y0 - borda, z.escura); faixa(y1 + borda * 1.5, y1, z.escura);   // a moldura escura das ondas
  // pedrinhas: rejuntes curtos e irregulares, menores no fundo (tracinhos retos: um caminho só com todos custava o dobro do piso inteiro)
  const R = 10, lr0 = Math.max(0.8, ppm * 0.016); g.strokeStyle = g.fillStyle = K; g.lineWidth = lr0; g.globalAlpha = 0.17;
  for (let r = 0; r < R; r++) {
    const ya = em(r / R), yb = em((r + 1) / R), larg = 0.1 + 0.26 * (r + 1) / R, alt = (ya - yb) * ppm;
    if (r < R - 1) { g.beginPath(); for (let x = xi; x <= xf + 0.01; x += passo) g[x === xi ? 'moveTo' : 'lineTo'](px(x), py(h(x) + yb)); g.stroke(); }
    for (let i = Math.floor(xi / larg) - 1; i * larg <= xf; i++) { const x = (i + 0.7 * sorteioFixo(i, semente + 31 + r)) * larg; g.fillRect(px(x) - lr0 / 2, py(h(x) + ya), lr0, alt); }
  }
  // algumas pedras gastas
  for (let r = 3; r < R; r++) { const ya = em(r / R), yb = em((r + 1) / R), larg = 0.1 + 0.26 * (r + 1) / R; for (let i = Math.floor(xi / larg) + 1; (i + 1) * larg < xf; i++) { const q = sorteioFixo(i, semente + 77 + r * 3); if (q > 0.1) continue; g.globalAlpha = 0.07; g.fillStyle = q > 0.05 ? '#fff6e0' : '#141226'; g.fillRect(px(i * larg), py(h(i * larg) + ya), larg * ppm, (ya - yb) * ppm); } }
  // noite: sombra da mureta, e o piso escurece e esfria longe dos postes
  g.globalAlpha = 1; for (let i = 0; i < 2; i++) faixa(a0, a0 - 0.09 * (i + 1), 'rgba(18,14,36,0.22)');
  faixa(a0, y1, z.noite); for (let i = 1; i < 4; i++) faixa(em(0.55 + i * 0.12), y1, 'rgba(20,20,58,0.09)');

  // meio-fio de granito, sarjeta e rua
  const f = z.meioFio, y2 = y1 - f;
  faixa(y1, y1 - f * 0.4, c.concreto.corClara); faixa(y1 - f * 0.4, y2, c.concreto.corEscura);
  acada(1.6, (x) => risco(x, y1, y2, est.paleta.contornoSuave, fino));
  linha(y1, K, fino); linha(y1 - f * 0.4, est.paleta.contornoSuave, fino * 0.8); linha(y2, K, fino * 1.2);
  // a rua vai até o fim do bloco (H); dali para baixo o cenário completa com "abaixo", da mesma cor
  g.beginPath(); g.moveTo(px(xi), H + 2); for (let x = xi; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(h(x) + y2)); g.lineTo(px(xf), H + 2); g.closePath(); g.fillStyle = c.rua.cor; g.fill();
  for (let i = 0; i < 2; i++) faixa(y2, y2 - 0.22 * (i + 1), 'rgba(12,12,30,0.27)');

  // a luz dos postes no chão: manchas quentes e achatadas, por cima de tudo
  const L = c.luz; if (!L) { linha(a0, K, fino); return; }
  const [lr, lg, lb] = [1, 3, 5].map((i) => parseInt(L.cor.slice(i, i + 2), 16));
  g.save(); contornoDe(a0, y2 - 1.2); g.clip(); g.globalCompositeOperation = 'lighter';
  for (let i = Math.max(0, Math.ceil((xi - L.largura - L.inicio) / L.cada)); L.inicio + i * L.cada <= Math.min(L.fim, xf + L.largura); i++) {   // também os postes dos blocos vizinhos: sem emenda
    const x = L.inicio + i * L.cada;
    g.save(); g.translate(px(x), py(h(x) - 0.55)); g.scale(1, L.altura / L.largura);
    const r = L.largura * ppm, d = g.createRadialGradient(0, 0, 0, 0, 0, r), cor = (v) => `rgba(${lr},${lg},${lb},${v})`;
    d.addColorStop(0, cor(L.forca)); d.addColorStop(0.45, cor(L.forca * 0.45)); d.addColorStop(1, cor(0)); g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  g.restore(); linha(a0, K, fino);
}
