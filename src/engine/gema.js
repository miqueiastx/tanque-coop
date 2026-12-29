// Diamante lapidado, o dinheiro do jogo (v0.38.1): vista de frente, com facetas.
// Cada tamanho é pintado UMA vez num canvas e depois só colado. Até 50 px na tela vai a versão
// "mini" (contorno mais grosso, sem as linhas finas); acima disso, a pedra completa.
// Os dois brilhos em cruz ficam separados: só piscam onde quem chama pede (saldo e prêmios grandes).
import { aoLimparGraficos } from './graficos.js';

// Medidas da pedra (unidades do desenho original): contorno, facetas [cor, x, y, x, y...].
const CONTORNO = [-52, -62, 52, -62, 100, -18, 0, 96, -100, -18];
const FACETAS = [
  ['#8fe9ff', -52, -62, -100, -18, -62, -18],
  ['#e9fdff', -52, -62, -62, -18, -20, -62],
  ['#58cdf7', -20, -62, -62, -18, -24, -18],
  ['#bdf4ff', -20, -62, -24, -18, 24, -18, 20, -62],
  ['#2f9fe6', 20, -62, 24, -18, 62, -18],
  ['#7fdcfb', 20, -62, 62, -18, 52, -62],
  ['#1c6fc4', 52, -62, 62, -18, 100, -18],
  ['#4fc6f5', -100, -18, -62, -18, -38, 28],
  ['#2489dc', -100, -18, -38, 28, 0, 96],
  ['#c9f7ff', -62, -18, -24, -18, -38, 28],
  ['#6fd6fa', -38, 28, -24, -18, -9, 46],
  ['#1668bf', -38, 28, -9, 46, 0, 96],
  ['#3aaeee', -24, -18, 24, -18, 0, 34],
  ['#9deaff', -24, -18, 0, 34, -9, 46],
  ['#1f7fd6', 24, -18, 9, 46, 0, 34],
  ['#e4fcff', 0, 34, 9, 46, 0, 96, -9, 46],
  ['#1b74cc', 24, -18, 62, -18, 38, 28],
  ['#0f4fa3', 24, -18, 38, 28, 9, 46],
  ['#58c9f6', 9, 46, 38, 28, 0, 96],
  ['#1259ae', 62, -18, 100, -18, 38, 28],
  ['#0c3f8c', 100, -18, 38, 28, 0, 96]
];
const ALTURA = 184, MEIO = 17;        // altura com o contorno grosso e o meio da pedra (o centro fica no ponto pedido)
const MINI = 50;                      // px na tela: até aqui vai a versão mini
const BRILHOS = [{ x: -58, y: -46, r: 34, halo: 1 }, { x: 62, y: 8, r: 17 }];   // as duas cruzes

const prontas = new Map();
const caminho = (g, l, a = 0) => { g.beginPath(); for (let i = a; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.closePath(); };
const risco = (g, larg, alfa, cor, ...l) => { g.globalAlpha = alfa; g.strokeStyle = cor; g.lineWidth = larg; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); };

function pintar(g, mini, cor) {
  g.lineJoin = 'round';
  caminho(g, CONTORNO); g.fillStyle = g.strokeStyle = cor; g.lineWidth = mini ? 26 : 17; g.fill(); g.stroke();
  g.save(); caminho(g, CONTORNO); g.clip();
  g.lineWidth = 1;
  for (const f of FACETAS) { caminho(g, f, 1); g.fillStyle = g.strokeStyle = f[0]; g.fill(); g.stroke(); }
  if (!mini) { g.globalAlpha = 0.55; g.lineWidth = 1.4; g.strokeStyle = '#dffaff'; for (const f of FACETAS) { caminho(g, f, 1); g.stroke(); } g.globalAlpha = 1; }
  // luz de cima à esquerda, sombra roxa embaixo à direita
  g.save(); g.transform(200, 0, 0, 158, -100, -62);
  const v = g.createLinearGradient(0, 0, 1, 1);
  v.addColorStop(0, 'rgba(255,255,255,0.55)'); v.addColorStop(0.45, 'rgba(255,255,255,0)'); v.addColorStop(0.4501, 'rgba(27,31,122,0)'); v.addColorStop(1, 'rgba(27,31,122,0.45)');
  g.fillStyle = v; g.fillRect(0, 0, 1, 1); g.restore();
  g.lineCap = 'butt'; risco(g, mini ? 5 : 3, 0.85, '#f4feff', -100, -18, 100, -18);
  g.lineCap = 'round'; risco(g, mini ? 8 : 5, 1, '#fff', -46, -55, 18, -55); risco(g, mini ? 9 : 6, 0.8, '#fff', -84, -12, -20, 62);
  g.restore();
}

function pintarBrilho(g, b) {
  if (b.halo) { const h = g.createRadialGradient(0, 0, 0, 0, 0, b.r); h.addColorStop(0, 'rgba(123,227,255,0.75)'); h.addColorStop(1, 'rgba(123,227,255,0)'); g.fillStyle = h; g.fillRect(-b.r, -b.r, b.r * 2, b.r * 2); }
  const r = b.r, q = r * 0.12;
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(q, -q, r, 0); g.quadraticCurveTo(q, q, 0, r); g.quadraticCurveTo(-q, q, -r, 0); g.quadraticCurveTo(-q, -q, 0, -r); g.fill();
}

aoLimparGraficos(() => prontas.clear());   // v0.46.1: a placa de vídeo perdeu os desenhos (o diamante ficava invisível)
// Desenho pronto de um tipo ('g' = pedra, 0 e 1 = brilhos) para uma pedra de px pixels de altura.
function pronta(tipo, px, cor) {
  const k = tipo + '|' + px + '|' + cor;
  let c = prontas.get(k);
  if (c) return c;
  if (prontas.size > 90) prontas.clear();
  const b = tipo === 'g' ? null : BRILHOS[tipo], e = px / ALTURA, mw = b ? b.r + 2 : 116, mh = b ? b.r + 2 : 95;
  c = document.createElement('canvas'); c.width = Math.ceil(mw * 2 * e); c.height = Math.ceil(mh * 2 * e);
  const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.scale(e, e);
  if (b) pintarBrilho(g, b); else { g.translate(0, -MEIO); pintar(g, px <= MINI, cor); }
  prontas.set(k, c);
  return c;
}

const forca = (u) => { u -= Math.floor(u); const k = u < 0.2 ? u / 0.2 : u < 0.32 ? 1 : u < 0.55 ? 1 - (u - 0.32) / 0.23 : 0; return 0.15 + 0.85 * k * k * (3 - 2 * k); };

// Pedra centrada em (cx, cy), com "tam" de altura. A largura é 1,23 x a altura.
export const LARGURA_GEMA = 1.23;
export function gema(ctx, estilo, cx, cy, tam) {
  const m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, real = tam * k, px = Math.max(4, real < 64 ? Math.ceil(real / 2) * 2 : Math.ceil(real / 8) * 8);
  const c = pronta('g', px, estilo.paleta.contorno), f = tam / px;
  ctx.drawImage(c, cx - c.width * f / 2, cy - c.height * f / 2, c.width * f, c.height * f);
}

// Os dois brilhos por cima da pedra, piscando devagar e desencontrados (t em segundos).
export function brilhosGema(ctx, estilo, cx, cy, tam, t = performance.now() / 1000) {
  const m = ctx.getTransform(), k = Math.hypot(m.a, m.b) || 1, px = Math.max(8, Math.ceil(tam * k / 8) * 8), f = tam / px, d = estilo.ui.diamante, a = ctx.globalAlpha;
  BRILHOS.forEach((b, i) => {
    const c = pronta(i, px, ''), e = tam / ALTURA;
    ctx.globalAlpha = a * forca((t - i * d.atraso) / d.ciclo);
    ctx.drawImage(c, cx + b.x * e - c.width * f / 2, cy + (b.y - MEIO) * e - c.height * f / 2, c.width * f, c.height * f);
  });
  ctx.globalAlpha = a;
}
