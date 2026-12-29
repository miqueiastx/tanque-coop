// ============================================================================
// CHÃO DE AREIA DO FUNDO DO MAR (v0.55.0) — "chao.ponte" com estilo: 'areia' na ficha do mapa.
// Usa as regras do chão de ponte (não cava, só marca). Areia clara em cima, que vai ficando da cor da água
// embaixo, com ondinhas que crescem para perto de quem olha, conchinhas e pedrinhas.
// Medidas em metros a partir da linha do chão (positivo = lado de lá, sobe na tela).
// ============================================================================
import { sorteioFixo } from './chao-ponte.js';

export function pintarAreia(g, o) {
  const { t, c, est, px, py, ppm, passo, xi, xf, semente, H } = o, A = c.areia, K = est.paleta.contorno, h = (x) => t.alturaEm(x), topo = c.asfalto.atras;
  // a borda de cima ondula um pouco: areia não é reta
  const borda = (x) => h(x) + topo + 0.07 * Math.sin(x * 1.7) + 0.05 * Math.sin(x * 0.63 + 1);
  const cheio = (f, cor) => {
    g.beginPath(); g.moveTo(px(xi), H + 2);
    for (let x = xi; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(f(x)));
    g.lineTo(px(xf), H + 2); g.closePath(); g.fillStyle = cor; g.fill();
  };
  const mistura = (a, b, k) => 'rgb(' + [1, 3, 5].map((i) => { const u = parseInt(a.slice(i, i + 2), 16), v = parseInt(b.slice(i, i + 2), 16); return Math.round(u + (v - u) * k); }).join(',') + ')';
  g.lineJoin = 'round'; g.lineCap = 'round';
  cheio(borda, A.clara);
  // faixas que escurecem até a cor "abaixo", sem degrau no fim do bloco
  const N = 12, fundo = c.espessura - 0.8;
  for (let i = 0; i <= N; i++) {
    const k = i / N, d = 0.16 + (fundo - 0.16) * Math.pow(k, 1.25), cor = k < 0.4 ? mistura(A.cor, A.funda, k / 0.4) : mistura(A.funda, c.abaixo, (k - 0.4) / 0.6);
    cheio((x) => borda(x) - d - 0.05 * Math.sin(x * 0.8 + i * 1.9), cor);
  }
  // ondinhas: arcos curtos em fileiras; mais perto = maiores e mais grossas
  for (let r = 0; r < A.fileiras; r++) {
    const k = r / A.fileiras, d = 0.42 + A.altura * Math.pow(k, 1.35), larg = A.onda * (0.55 + 0.75 * k), alt = 0.09 + 0.12 * k;
    for (let i = Math.floor(xi / larg) - 2; i * larg <= xf + larg; i++) {
      const s = sorteioFixo(i, semente + 11 + r * 7); if (s < 0.22) continue;
      const x0 = (i + 0.5 * s + (r % 2) * 0.5) * larg, w = larg * (0.5 + 0.4 * sorteioFixo(i, semente + 53 + r)), y = (u) => borda(x0 + u * w) - d - 0.12 * s + alt * Math.sin(Math.PI * u);
      for (const [cor, dy, alfa] of [[A.clara, 0.05, 0.5], [A.sulco, 0, 0.75]]) {
        g.globalAlpha = alfa * (1 - 0.65 * k); g.strokeStyle = cor; g.lineWidth = Math.max(1, ppm * (0.04 + 0.03 * k));
        g.beginPath(); for (let u = 0; u <= 1.001; u += 0.2) g[u ? 'lineTo' : 'moveTo'](px(x0 + u * w), py(y(u) + dy)); g.stroke();
      }
    }
  }
  // pedrinhas e conchinhas
  for (let i = Math.floor(xi / 1.3) - 1; i * 1.3 <= xf + 1; i++) {
    const s = sorteioFixo(i, semente + 91); if (s > 0.42) continue;
    const x = (i + sorteioFixo(i, semente + 5)) * 1.3, y = borda(x) - 0.3 - 2.2 * sorteioFixo(i, semente + 17), q = (0.05 + 0.07 * s / 0.42) * ppm, X = px(x), Y = py(y);
    g.globalAlpha = 0.8; g.lineWidth = Math.max(1, ppm * 0.025); g.strokeStyle = K; g.beginPath();
    if (s < 0.1) { g.fillStyle = '#f4b79a'; g.arc(X, Y, q * 1.5, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); for (const u of [-0.7, 0, 0.7]) { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + u * q, Y - q * 1.1); g.stroke(); } }
    else { g.fillStyle = s < 0.26 ? '#8fa39b' : '#b7ae8b'; g.ellipse(X, Y, q * 1.3, q * 0.8, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }
  g.globalAlpha = 1;
  g.beginPath(); for (let x = xi; x <= xf + 0.01; x += passo) g[x === xi ? 'moveTo' : 'lineTo'](px(x), py(borda(x)));
  g.strokeStyle = K; g.lineWidth = Math.max(1.5, est.contornoMundo * ppm * 0.7); g.stroke();
}
