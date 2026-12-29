// ============================================================================
// ROTEIROS DA FASE 6: abertura e vitória em Fernando de Noronha. Formato e regras: filmes.js e filmes-fases.js.
// Tudo é desenhado em coordenadas da tela (1920 x 1080), com as pinturas do cenário da fase; não usa o chão da partida.
// ============================================================================
import { suave, mist } from '../../src/game/filme.js';
import { imagem, temImagem } from '../../src/engine/imagens.js';
import { FOLHA as TUBARAO, QUADROS as TUB } from '../../src/engine/tubarao-quadros.js';
import { FOLHAS as FOLHAS_PACOTE, QUADROS as QUADROS_PACOTE } from './quadros-noronha.js';
import { FOLHAS_MAR, NMAR } from './quadros-noronha-mar.js';
const FOLHAS = { ...FOLHAS_PACOTE, 'netuno-mar': FOLHAS_MAR }, QUADROS = { ...QUADROS_PACOTE, nmarSo: NMAR };

const P = 'assets/cenarios/noronha/', O = P + 'objetos/';
const NADA = Array.from({ length: 16 }, (_, i) => TUB['tn' + i]), CABECA = Array.from({ length: 5 }, (_, i) => TUB['tc' + i]), TONTO = TUB.tx;
const FUNDO = P + 'fundo.webp', MEIO = P + 'meio.webp', ILHA = P + 'ilha.webp';
const OBJ = ['coral-ramo', 'coral-ramo-roxo', 'coral-cerebro', 'coral-tubos', 'coral-mesa', 'anemona', 'algas', 'algas-altas', 'pedras', 'pedras-2', 'naufragio', 'ancora', 'tartaruga'].map((n) => O + n + '.webp');
const AURORA = ['feliz', 'preocupada'].map((n) => 'assets/historia/retratos/aurora-' + n + '.webp');   // dos atores, só ela: o resto pesava 14 MB sem aparecer
const BASE_IMG = [...AURORA, FUNDO, MEIO, ...OBJ], folhas = (...n) => n.flatMap((k) => FOLHAS[k]);
const IMG_ABERTURA = [...BASE_IMG, ILHA, TUBARAO, ...folhas('sub-ri')], IMG_VITORIA = [...BASE_IMG, ...folhas('netuno-mar', 'tubarao', 'sub-bravo')];   // cada filme só com o que usa
const aquecer = (l) => l.map((u) => (f, ctx) => f.aquecerFigura(ctx, u));
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const acaso = (i, k = 0.6180339) => (i * k) % 1;

// ---------------------------------------------------------------- bolhas e peixes
function bolha(f, c, x, y, r, a = 1) {
  if (r < 0.5 || a <= 0) return;
  const b = f.tela('bolha6', 64, 64, (z) => { z.fillStyle = 'rgba(205,246,250,0.20)'; z.strokeStyle = 'rgba(232,254,255,0.85)'; z.lineWidth = 3.4; z.beginPath(); z.arc(32, 32, 28, 0, 7); z.fill(); z.stroke(); z.strokeStyle = 'rgba(255,255,255,0.95)'; z.lineWidth = 5; z.lineCap = 'round'; z.beginPath(); z.arc(32, 32, 19, 3.5, 4.4); z.stroke(); });
  const g = c.globalAlpha; c.globalAlpha = g * lim(a, 0, 1); c.drawImage(b, x - r, y - r, 2 * r, 2 * r); c.globalAlpha = g;
}
// jato de bolhas saindo de um ponto: n por ciclo, subindo
function jato(f, c, t, x, y, n, larg, alto, dir = 0, raio = 13) {
  n = Math.ceil(n * f.fator); for (let i = 0; i < n; i++) { const u = (t * (0.45 + 0.3 * acaso(i, 0.7548776)) + acaso(i)) % 1; bolha(f, c, x + dir * larg * u + Math.sin(t * 3 + i * 2.4) * 10 * u + (acaso(i, 0.5698403) - 0.5) * larg * 0.6 * u, y - alto * u * u - 10 * u, raio * (0.35 + 0.65 * acaso(i, 0.4142)) * (0.6 + 0.6 * u), 1.2 * (1 - u)); }
}
const CORES = [['#ffd34a', '#e88a2a'], ['#ff8a5c', '#d1493a'], ['#7fd6ff', '#3a7fd0'], ['#ffe9a8', '#e0a43a'], ['#c79bf2', '#7d4fc0']];
function peixe(c, x, y, s, dir, t, i) {
  const [a, b] = CORES[i % CORES.length], r = Math.sin(t * 11 + i * 1.7); c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(0.05 * r); c.lineWidth = 2.6; c.strokeStyle = '#1d2a3a'; c.lineJoin = 'round';
  c.fillStyle = b; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-33 + 3 * r, -13); c.quadraticCurveTo(-27, 0, -33 + 3 * r, 13); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-8, -10); c.quadraticCurveTo(2, -23, 12, -9); c.fill(); c.stroke();
  c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 22, 12.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = b; c.beginPath(); c.ellipse(-2, 0, 3.6, 11, 0, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(12, -3, 4.6, 0, 7); c.fill(); c.fillStyle = '#14202c'; c.beginPath(); c.arc(13, -3, 2.4, 0, 7); c.fill(); c.restore();
}
function cardume(f, c, t, n, x, y, lx, ly, dir, v = 60, s = 1) {
  n = Math.ceil(n * (f.leve ? 0.6 : 1)); for (let i = 0; i < n; i++) { const a = acaso(i) - 0.5, b = acaso(i, 0.7548776) - 0.5; peixe(c, x + a * lx + dir * v * t * (0.85 + 0.3 * acaso(i, 0.5698403)) + 14 * Math.sin(t * 1.3 + i), y + b * ly + 12 * Math.sin(t * 1.9 + i * 1.3), s * (0.75 + 0.5 * acaso(i, 0.4142)), dir, t, i); }
}
function tartaruga(c, x, y, s, t, dir = -1, f = 0) {   // a arte olha para a direita
  const im = imagem(O + 'tartaruga.webp'); if (!im.pronta) return; const w = 286 * s, h = 106 * s; c.save(); c.translate(x, y + 9 * Math.sin(t * 1.5 + f)); c.scale(dir, 1); c.rotate(0.07 * Math.sin(t * 1.5 + f + 1)); c.scale(1, 1 + 0.05 * Math.sin(t * 3 + f)); c.drawImage(im.img, -w / 2, -h * 0.42, w, h); c.restore();
}

// ---------------------------------------------------------------- fundo do mar: x = quanto a câmera andou, em px
const FRENTE_ = [['algas', 60], ['coral-ramo', 330], ['pedras', 660], ['coral-tubos', 960], ['anemona', 1180], ['algas-altas', 1370], ['coral-mesa', 1620], ['coral-ramo-roxo', 1930], ['pedras-2', 2250], ['coral-cerebro', 2560], ['algas', 2790], ['ancora', 3050], ['anemona', 3330]], VOLTA = 3560;
function mar(f, c, t, x, o = {}) {
  const { W, H } = f.r, a = imagem(FUNDO), m = imagem(MEIO); if (!a.pronta || !m.pronta) return;
  const s = 1.78, w = a.img.width * s, h = a.img.height * s, px = lim(-(w - W) / 2 - x * 0.03, W - w, 0); c.drawImage(a.img, px, H - h, w, h);
  // raios de sol
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const q = 180 + i * 330 + 50 * Math.sin(t * 0.3 + i), l = 60 + 26 * Math.sin(i * 2 + t * 0.5), g = f.tela('raio6', 8, 256, (z) => { const r = z.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, 'rgba(200,255,245,1)'); r.addColorStop(1, 'rgba(160,240,240,0)'); z.fillStyle = r; z.fillRect(0, 0, 8, 256); }); c.save(); c.globalAlpha = 0.10 + 0.05 * Math.sin(t * 0.8 + i * 2); c.transform(1, 0, -0.28, 1, q, 0); c.drawImage(g, -l, 0, 2 * l, H * 0.86); c.restore(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  if (o.longe) o.longe(c);
  const k = 1.5, mw = m.img.width * k, mh = m.img.height * k, my = H - 60 - mh; for (let q = -(((x * 0.4) % mw) + mw) % mw; q < W; q += mw - 1) c.drawImage(m.img, q, my, mw, mh);
  if (o.meio) o.meio(c);
  // areia da frente
  const topo = H - 150; c.drawImage(f.tela('areia6', W, 170, (z) => { const g = z.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#a9c3a6'); g.addColorStop(0.25, '#c4cba0'); g.addColorStop(1, '#7f9a86'); z.fillStyle = g; z.beginPath(); z.moveTo(0, 170); for (let i = 0; i <= W; i += 16) z.lineTo(i, 16 + 7 * Math.sin(i / W * TAU * 2) + 4 * Math.sin(i / W * TAU * 5 + 1)); z.lineTo(W, 170); z.fill(); }), 0, topo - 16, W, 170);
  c.strokeStyle = 'rgba(92,112,92,0.42)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const l = 60 + 90 * acaso(i, 0.7548776), q = (((i * 173 - x) % (W + 260)) + W + 260) % (W + 260) - 130, y = topo + 26 + 100 * acaso(i, 0.5698403); c.beginPath(); c.moveTo(q - l / 2, y); c.quadraticCurveTo(q, y - 9, q + l / 2, y); c.stroke(); }
  for (const [n, d] of FRENTE_) { const im = imagem(O + n + '.webp'); if (!im.pronta) continue; const q = (((d - x) % VOLTA) + VOLTA) % VOLTA - 300, z = n.startsWith('algas') ? 1.25 : 1.15, iw = im.img.width * z, ih = im.img.height * z; if (q > W + 300) continue; c.save(); c.translate(q, H - 62); if (n.startsWith('algas')) c.transform(1, 0, 0.09 * Math.sin(t * 1.3 + d), 1, 0, 0); c.drawImage(im.img, -iw / 2, -ih * 0.93, iw, ih); c.restore(); }
  if (o.frente) o.frente(c);
  for (let i = 0; i < (f.leve ? 9 : 18); i++) { const v = 40 + 70 * acaso(i, 0.7548776), y = H - ((t * v + 1200 * acaso(i)) % (H + 60)); bolha(f, c, acaso(i, 0.5698403) * W + 12 * Math.sin(t * 1.7 + i), y, 4 + 9 * acaso(i, 0.4142), 0.8); }
}
function agua(f, c, chave, cor) { c.fillStyle = cor; c.fillRect(0, 0, f.r.W, f.r.H); }

// ---------------------------------------------------------------- personagens
// Tubarão de lado, olhando para a esquerda; esc = px por unidade do modelo; dir 1 = olha para a direita
function tubarao(f, c, x, y, esc, t, o = {}) {
  const im = imagem(TUBARAO); if (!im.pronta) return; const q = NADA[((Math.floor(t * (o.ritmo || 11)) % 16) + 16) % 16], h = o.tonto ? TONTO : CABECA[Math.round(lim(o.boca || 0, 0, 1) * 4)];
  c.save(); c.translate(x, y); c.rotate(o.ang || 0); c.scale(o.dir === 1 ? -1 : 1, o.vira ? -1 : 1); c.globalAlpha *= o.alfa ?? 1;
  const por = (z, dx, dy) => { const k = esc / z[6]; c.drawImage(im.img, z[0], z[1], z[2], z[3], dx - z[4] * k, dy - z[5] * k, z[2] * k, z[3] * k); }; por(q, 0, 0); por(h, (q[7] - h[7]) / 100 * esc, (q[8] - h[8]) / 100 * esc); c.restore();
}
// o mesmo, da cor da água (ao longe)
function vulto(f, c, x, y, esc, t, o, cor, forca) {
  const T = f.tela('vulto', 1160, 600, () => {}), z = T.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-over'; z.globalAlpha = 1; z.clearRect(0, 0, 1160, 600); tubarao(f, z, 580, 310, 82, t, o); z.globalCompositeOperation = 'source-atop'; z.globalAlpha = forca; z.fillStyle = cor; z.fillRect(0, 0, 1160, 600); z.globalAlpha = 1;
  const k = esc / 82; c.drawImage(T, x - 580 * k, y - 310 * k, 1160 * k, 600 * k);
}
// Um quadro das fotos dos modelos: i = número (dá a volta), esc = px por unidade do modelo
function quadro(c, nome, i, x, y, esc, o = {}) {
  const Q = QUADROS[nome], n = Q.q.length, q = Q.q[o.para ? lim(Math.floor(i), 0, n - 1) : ((Math.floor(i) % n) + n) % n], url = FOLHAS[Q.folha][q[0]]; if (!temImagem(url)) return null;   // folha que entra no meio do filme: não pede antes da hora
  const im = imagem(url); if (!im.pronta) return null;
  const k = esc / q[7]; c.save(); c.translate(x, y); c.rotate(o.ang || 0); c.scale(o.espelho ? -k : k, k); c.drawImage(im.img, q[1], q[2], q[3], q[4], -q[5], -q[6], q[3], q[4]); if (o.dentro) o.dentro(q); c.restore(); return q;
}
// O Netuno, sempre o mesmo do início ao fim: voando, virando submarino (vira 0..1) e na água
const netunoVoa = (c, x, y, esc, t, o = {}) => quadro(c, 'nvoo', t * 20, x, y, esc, o);
const netunoVira = (c, x, y, esc, vira, o = {}) => quadro(c, 'nvira', vira * 6.99, x, y, esc, { ...o, para: true });
const netunoNada = (c, x, y, esc, t, o = {}) => quadro(c, temImagem(FOLHAS_MAR[0]) ? 'nmarSo' : 'nmar', t * 12, x, y, esc, o);
// A cúpula de vidro do submarino: X = -1..1 de lado a lado, Y = altura a partir do aro (a TV vai de 0,95 a 2,1; o topo é 2,62)
const VIDRO = Array.from({ length: 25 }, (_, i) => { const b = i / 24 * Math.PI / 2; return [Math.cos(b) ** 0.62 * (1.02 + 0.42 * Math.sin(2 * b) ** 1.3), 2.62 * Math.sin(b) ** 0.95]; });
const FUROS = [[1.10, 1.62, 0], [-1.16, 1.18, 1.0]];   // lugar das rachaduras e quando cada uma abre (s)
function naCupula(c, q) { const [bx, by, sx, sy, ux, uy] = q[11]; c.transform(sx, sy, ux, uy, bx, by); }
// o vidro racha, a água entra em jatos e enche a cúpula de baixo para cima. trinca = segundos desde a primeira rachadura
function cupulaRachada(f, c, q, t, nivel, trinca) {
  c.save(); naCupula(c, q); c.save(); c.beginPath(); VIDRO.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * 0.985, y * 0.99)); for (let i = 24; i >= 0; i--) c.lineTo(-VIDRO[i][0] * 0.985, VIDRO[i][1] * 0.99); c.closePath(); c.clip();
  const onda = (x) => nivel + 0.035 * Math.sin(x * 5 + t * 8) + 0.02 * Math.sin(x * 11 - t * 11);
  for (const [fx, fy, quando] of FUROS) {
    const s = trinca - quando; if (s <= 0.05) continue; const k = lim((s - 0.05) / 0.18, 0, 1), d = -Math.sign(fx);
    if (nivel < fy - 0.05) for (const [l, cor] of [[0.17, 'rgba(60,150,205,0.95)'], [0.12, '#bff0fb'], [0.045, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = l * (1 + 0.12 * Math.sin(t * 40)); c.lineCap = 'round'; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + d * 0.62 * k, fy + 0.10, fx + d * 0.86 * k, mist(fy, nivel - 0.05, k)); c.stroke(); }
  }
  if (nivel > 0) {
    c.beginPath(); c.moveTo(-1.5, -0.2); for (let x = -1.5; x <= 1.5; x += 0.1) c.lineTo(x, onda(x)); c.lineTo(1.5, -0.2); c.closePath(); c.fillStyle = 'rgba(24,120,196,0.52)'; c.fill();
    c.strokeStyle = 'rgba(240,254,255,0.95)'; c.lineWidth = 0.055; c.beginPath(); for (let x = -1.5; x <= 1.5; x += 0.1) c.lineTo(x, onda(x)); c.stroke();
    for (let i = 0; i < 9; i++) { const u = (t * (0.7 + 0.5 * acaso(i)) + acaso(i, 0.7548776)) % 1, y = nivel * u, x = (acaso(i, 0.5698403) - 0.5) * 1.8 + 0.05 * Math.sin(t * 5 + i); c.fillStyle = 'rgba(225,250,255,0.35)'; c.strokeStyle = 'rgba(240,254,255,0.9)'; c.lineWidth = 0.018; c.beginPath(); c.arc(x, y, 0.035 + 0.05 * acaso(i, 0.4142), 0, 7); c.fill(); c.stroke(); }
    for (const [fx, fy, quando] of FUROS) if (trinca > quando + 0.2 && nivel < fy) for (let i = 0; i < 7; i++) { const u = (t * 2.2 + acaso(i)) % 1, x0 = fx - Math.sign(fx) * 0.86; c.fillStyle = 'rgba(235,252,255,' + (0.95 * (1 - u)) + ')'; c.beginPath(); c.arc(x0 + (acaso(i, 0.7548776) - 0.5) * 0.7 * u, nivel + 0.34 * Math.sin(u * 3.1) * (0.5 + acaso(i, 0.5698403)), 0.035, 0, 7); c.fill(); }
  }
  c.restore();
  // as rachaduras, por cima do vidro
  for (const [fx, fy, quando] of FUROS) {
    const k = lim((trinca - quando) / 0.12, 0, 1); if (k <= 0) continue; c.save(); c.translate(fx * 0.93, fy); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    for (const [l, cor] of [[0.075, 'rgba(25,40,60,0.85)'], [0.032, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, r = 0.22 + 0.17 * acaso(i, 0.7548776), m = a + 0.35 * (i % 2 ? 1 : -1); c.moveTo(0, 0); c.lineTo(Math.cos(m) * r * 0.5, Math.sin(m) * r * 0.5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); }
    c.restore();
  }
  c.restore();
}
// na vitória, o vidro já foi remendado
function curativo(c, q) { c.save(); naCupula(c, q); c.translate(-0.98, 1.78); for (const a of [0.75, -0.75]) { c.save(); c.rotate(a); c.beginPath(); c.roundRect(-0.36, -0.10, 0.72, 0.20, 0.09); c.fillStyle = '#f0c08a'; c.fill(); c.lineWidth = 0.04; c.strokeStyle = '#2a1c14'; c.stroke(); c.fillStyle = '#d99a62'; c.fillRect(-0.11, -0.075, 0.22, 0.15); c.restore(); } c.restore(); }
// O submarino do Vórtex. modo: 'ri', 'susto' ou 'bravo'; trinca = segundos desde que o vidro rachou; nivel = altura da água na cúpula
function subVortex(f, c, x, y, esc, t, o) {
  quadro(c, o.modo, t * (o.modo === 'susto' ? 13 : 10), x, y, esc, { ang: (o.ang || 0) + 0.025 * Math.sin(t * 2.1), espelho: o.espelho, dentro: (q) => {
    const [mx, my, ax, ay, bx, by] = q[8]; c.save(); c.transform(ax, ay, bx, by, mx, my); if (o.espelho) c.scale(-1, 1); c.scale(1 / 54, 1 / 44); f.rosto(c, f.boca('vortex'), o.humor); c.restore();
    if (o.nivel > 0 || o.trinca > 0) cupulaRachada(f, c, q, t, o.nivel || 0, o.trinca || 0);
    if (o.curativo) curativo(c, q);
  } });
}

// ---------------------------------------------------------------- em cima do mar. hor = altura do horizonte
function superficie(f, c, t, o) {
  const { W, H } = f.r, hor = o.hor, tarde = o.tarde;
  c.drawImage(f.tela('ceu6' + (tarde ? 't' : 'd'), 480, 270, (z) => {
    const g = z.createLinearGradient(0, 0, 0, 170); for (const [p, q] of tarde ? [[0, '#5b4f92'], [0.45, '#d9718a'], [0.8, '#ffb26b'], [1, '#ffe3a0']] : [[0, '#2f86cf'], [0.6, '#86cdf0'], [1, '#dff6f4']]) g.addColorStop(p, q); z.fillStyle = g; z.fillRect(0, 0, 480, 270);
  }), 0, 0, W, H);
  const sx = o.solX ?? W * 0.78, sy = tarde ? hor - 70 : 190; c.globalCompositeOperation = 'lighter'; f.clarao(c, 'sol6', [[0, 'rgba(255,244,200,1)'], [0.25, 'rgba(255,220,140,0.5)'], [1, 'rgba(255,190,110,0)']], sx, sy, tarde ? 480 : 340, 0.9); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(sx, sy, tarde ? 78 : 58, 0, 7); c.fill();
  // nuvens cheias, com sombra embaixo, no traço do jogo
  const nu = (x, y, r) => { const e = r / 80; c.drawImage(f.tela(tarde ? 'nut' : 'nud', 420, 210, (z) => {
    const bolas = [[70, 140, 44], [130, 100, 60], [205, 78, 72], [285, 104, 58], [348, 142, 42]], forma = (d) => { z.beginPath(); for (const [a, b, q] of bolas) { z.moveTo(a + q - d, b); z.arc(a, b, q - d, 0, 7); } z.roundRect(48 + d, 128, 322 - 2 * d, 58 - d, 28); };
    z.fillStyle = tarde ? '#a8607f' : '#7fb4d6'; forma(0); z.fill(); z.fillStyle = tarde ? '#e58f8d' : '#cfe9f6'; forma(5); z.fill(); z.save(); forma(5); z.clip(); z.fillStyle = tarde ? '#ffc9a2' : '#ffffff'; for (const [a, b, q] of bolas) { z.beginPath(); z.arc(a - 8, b - 16, q - 6, 0, 7); z.fill(); } z.restore();
  }), x - 210 * e, y - 110 * e, 420 * e, 210 * e); };
  for (const [x, y, r, v] of [[260, 150, 80, 7], [900, 250, 56, 5], [1560, 330, 66, 9], [560, 380, 44, 4]]) nu(x + v * t - (o.x || 0) * 0.05, Math.min(y, hor - 90), r);
  // a ilha, cortada na linha d'água
  const im = temImagem(ILHA) ? imagem(ILHA) : {}, cor = tarde ? [['#e9a06a', 0], ['#7a5f86', 0.35], ['#33406e', 1]] : [['#7fdcd8', 0], ['#2ba3c4', 0.3], ['#0f6aa0', 1]];
  c.drawImage(f.tela('marlis' + (tarde ? 't' : 'd'), 8, 256, (z) => { const g = z.createLinearGradient(0, 0, 0, 256); for (const [q, p] of cor) g.addColorStop(p, q); z.fillStyle = g; z.fillRect(0, 0, 8, 256); }), 0, hor, W, H - hor + 200);
  if (im.pronta) { const e = o.ilha, x = o.ilhaX, w = im.img.width * e, corte = 352; c.drawImage(im.img, 0, 0, im.img.width, corte, x - w / 2, hor + 6 - corte * e, w, corte * e); if (tarde) { const T = f.tela('ilha tarde', im.img.width / 2, corte / 2, (z) => { z.drawImage(im.img, 0, 0, im.img.width, corte, 0, 0, im.img.width / 2, corte / 2); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(92,52,104,0.5)'; z.fillRect(0, 0, 999, 999); }); c.drawImage(T, x - w / 2, hor + 6 - corte * e, w, corte * e); } c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 26; i++) { const q = x - w / 2 + w * (0.08 + 0.74 * i / 25); c.beginPath(); c.ellipse(q, hor + 7 + 2 * Math.sin(t * 2 + i), 26 * e * 1.3, 3.5, 0, 0, 7); c.fill(); } }
  // ondinhas desenhadas, maiores perto da câmera
  c.strokeStyle = tarde ? 'rgba(255,208,160,0.38)' : 'rgba(225,250,252,0.42)'; c.lineCap = 'round'; for (let i = 0; i < (f.leve ? 34 : 60); i++) { const b = acaso(i, 0.7548776), y = hor + 16 + b * b * (H - hor), l = 16 + 74 * b, q = ((acaso(i) * (W + 300) + t * (6 + 26 * b)) % (W + 300)) - 150; c.lineWidth = 1.6 + 3.6 * b; c.beginPath(); c.moveTo(q - l, y); c.quadraticCurveTo(q - l / 2, y - 12 * b - 3, q, y); c.quadraticCurveTo(q + l / 2, y - 12 * b - 3, q + l, y); c.stroke(); }
  // brilho do sol
  c.fillStyle = tarde ? 'rgba(255,226,160,0.85)' : 'rgba(255,255,255,0.8)'; for (let i = 0; i < (f.leve ? 30 : 60); i++) { const b = acaso(i, 0.7548776), y = hor + 12 + b * b * (H - hor), v = Math.sin(t * (1.6 + acaso(i)) + i * 2.4); if (v < 0.15) continue; c.globalAlpha = 0.8 * v; c.beginPath(); c.ellipse((tarde ? sx + (acaso(i) - 0.5) * (240 + 760 * b) : acaso(i) * W) + 6 * Math.sin(t + i), y, (8 + 46 * b) * v, 1.4 + 3.4 * b, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
}
// fileira de ondas (desenho cheio, com espuma): vai na frente dos personagens
function ondas(f, c, t, y, amp, cor, borda, v, fim) {
  const { W } = f.r, h = (x) => y + amp * Math.sin(x / 150 + t * v) + amp * 0.45 * Math.sin(x / 61 - t * v * 1.4); c.beginPath(); c.moveTo(0, fim); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, h(x)); c.lineTo(W, fim); c.fillStyle = cor; c.fill(); c.strokeStyle = borda; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, h(x)); c.stroke();
  c.save(); c.globalAlpha = 0.4; c.lineWidth = 4; for (let i = 0; i < 16; i++) { const q = ((acaso(i) * (W + 300) + t * 34 * v) % (W + 300) + W + 300) % (W + 300) - 150, l = 34 + 46 * acaso(i, 0.7548776), yy = h(q) + 34 + 130 * acaso(i, 0.5698403); c.beginPath(); c.moveTo(q - l, yy); c.quadraticCurveTo(q - l / 2, yy - 13, q, yy); c.quadraticCurveTo(q + l / 2, yy - 13, q + l, yy); c.stroke(); } c.restore();
}
function pingos(c, s, x, y, n, forca) {   // s = segundos desde a batida
  if (s < 0 || s > 1.7) return;
  const a0 = Math.sin(Math.PI * lim(s / 0.95, 0, 1)); if (a0 > 0) { c.lineJoin = 'round'; for (const [l, h, cor] of [[230, 330, '#9fdcec'], [150, 420, '#eafcff']]) { c.fillStyle = cor; c.strokeStyle = 'rgba(30,90,130,0.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - l, y + 60); for (let i = 0; i <= 8; i++) { const q = -1 + i / 4, z = (1 - Math.abs(q) ** 1.6) * h * a0 * (i % 2 ? 1 : 0.62); c.quadraticCurveTo(x + (q - 0.125) * l, y - z * 0.5, x + q * l * (1 + 0.25 * s), y - z); } c.lineTo(x + l, y + 60); c.closePath(); c.fill(); c.stroke(); } } c.lineWidth = 3; for (let i = 0; i < n; i++) { const a = (50 + 80 * acaso(i)) * Math.PI / 180, v = forca * (0.35 + 0.65 * acaso(i, 0.7548776)), px = x + Math.cos(a) * v * s * 1.1 + (acaso(i, 0.4142) - 0.5) * 120, py = y - Math.sin(a) * v * s + 900 * s * s, r = (5 + 15 * acaso(i, 0.5698403)) * (1 - s * 0.4); if (py > y + 30) continue; c.fillStyle = i % 3 ? '#e9fbff' : '#8fd8ea'; c.strokeStyle = 'rgba(30,90,130,0.5)'; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); c.stroke(); }
}
// ================================================================ ABERTURA
const NAR1 = 0.7, VOR = 16.2, AUR = 31.2, RACHA = 8.2;   // RACHA: segundos da fala do Vórtex em que o vidro racha, logo antes do "glub, glub"
export const aberturaNoronha = {
  id: 'abertura-noronha', classe: 'atores', titulo: 'Noronha: o rei do fundo do mar', duracao: 42.6, imagens: IMG_ABERTURA, polvo: false, mapa: 'noronha', palco: 400,
  // memória: o submarino sai e o Netuno entra na tela preta entre os dois planos (o filme espera a folha abrir)
  trocas: [{ t: 30.2, solta: folhas('sub-ri'), pede: folhas('netuno'), espera: 2 }],
  aquecer: [...aquecer(IMG_ABERTURA), ...[[0, 2], [1, 13], [2, 3], [3, 3]].map(([p, t]) => (f, ctx) => f.ensaiar(ctx, p, t))],
  musica: [{ t: 0, faixa: 'fase', nivel: 'baixinho' }, { t: 15.4, faixa: 'chefe', nivel: 'baixinho' }, { t: 30.2, faixa: 'fase', nivel: 'baixinho' }],
  falas: [
    { t: NAR1, dura: 14.25, fala: 'abertura-noronha-01-narrador', quem: 'narrador', legenda: 'Longe da praia, no meio do mar, fica Fernando de Noronha. A água é tão clara que dá para ver os peixinhos... e foi lá que o Vórtex se escondeu.' },
    { t: VOR, dura: 13.62, fala: 'abertura-noronha-02-vortex', quem: 'vortex', expressao: 'normal', boca: '077227986466301454327962662223955651411029974112212433111000000000582036331000099999834986520113520121121110002604543322110000000000012023461210456321210000892000000006924800000004943969872422230321310000', legenda: 'Agora eu sou o rei do fundo do mar! Aqui ninguém me acha! Glub, glub... opa, entrou água na minha TV!' },
    { t: AUR, dura: 7.72, fala: 'abertura-noronha-03-aurora', quem: 'aurora', expressao: 'preocupada', legenda: 'Pilotos, o Netuno sabe mergulhar! Respirem fundo... e vamos devolver o mar para as tartarugas!' }
  ],
  sons: [{ t: 7.6, som: 'filme_onda' }, { t: VOR + RACHA, som: 'vidro_racha' }, { t: VOR + RACHA + 0.2, som: 'agua_entra' }, { t: 30.25, som: 'netuno_voo' }, { t: 31.95, som: 'netuno_vira' }, { t: 33.68, som: 'netuno_mergulho' }, { t: 34.5, som: 'netuno_nada' }],
  planos: [
    // 1. a ilha no meio do mar; a câmera mergulha, os peixinhos... e dois olhos vermelhos atrás das pedras
    {
      de: 0, ate: 15.6,
      montar(f) { f.comTanque = false; },
      desenhar(f, c, t) {
        const { W, H } = f.r, d = suave((t - 6.9) / 1.7), D = d * H, z = mist(0.62, 1.0, suave(t / 6.6));
        if (d < 1) { c.save(); c.translate(0, -D); superficie(f, c, t, { hor: H * 0.60, ilha: z, ilhaX: mist(W * 0.60, W * 0.47, suave(t / 6.6)) }); f.gaivotas(c, t, [[300, 330, 46, 34, 0], [420, 390, 42, 26, 2], [1500, 300, -30, 28, 1]]); ondas(f, c, t, H * 0.80, 11, '#2795bd', '#c9f3f5', 1.1, H + 40); ondas(f, c, t, H * 0.92, 17, '#1b7fae', '#e4fbfb', -1.4, H + 40); c.restore(); }
        if (d > 0) {
          c.save(); c.translate(0, H - D); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 24) c.lineTo(x, (1 - d) * (14 * Math.sin(x / 140 + t * 3))); c.lineTo(W, H); c.clip();
          const s = t - 7.6; mar(f, c, t, s * 46, {
            longe: (g) => { // o esconderijo
              const u = suave((t - 11.7) / 0.9), x = 1330 - (t - 11.7) * 9, y = 560; if (u > 0) { g.save(); g.globalAlpha = 1; f.clarao(g, 'olhos', [[0, 'rgba(255,60,40,0.9)'], [1, 'rgba(255,40,30,0)']], x + 20, y - 80, 230, 0.55 * u); subVortex(f, g, x, y + 40, 52, t, { modo: 'ri', espelho: true, humor: 'rindo' }); g.globalAlpha = 0.72 - 0.42 * u; g.restore(); }
            },
            meio: (g) => { tartaruga(g, 1500 - s * 95, 330, 0.72, t, -1); cardume(f, g, s, 13, 250, 430, 900, 330, 1, 95, 1.5); },
            frente: (g) => cardume(f, g, s, 6, 1750, 650, 900, 260, -1, 150, 2.1)
          }); c.restore();
          if (t > 11.6) { const u = suave((t - 11.6) / 1.2); c.drawImage(f.tela('beira6', 320, 180, (q) => { const g = q.createRadialGradient(215, 85, 20, 170, 95, 200); g.addColorStop(0, 'rgba(6,26,54,0)'); g.addColorStop(1, 'rgba(6,20,48,0.86)'); q.fillStyle = g; q.fillRect(0, 0, 320, 180); }), 0, 0, W, H); c.globalAlpha = 1; void u; }
          c.strokeStyle = 'rgba(240,255,255,0.9)'; c.lineWidth = 9; if (d < 1) { c.beginPath(); for (let x = 0; x <= W; x += 24) c.lineTo(x, H - D + (1 - d) * (14 * Math.sin(x / 140 + t * 3))); c.stroke(); }
        }
      }
    },
    // 2. o rei do fundo do mar... até a TV encher de água
    {
      de: 15.6, ate: 30.2, corte: 'escuro',
      desenhar(f, c, t) {
        const { W, H } = f.r, v = t - (VOR - 15.6), voz = f.boca('vortex'), perto = suave((v - 7.4) / 1.3), susto = v > 9.0, trinca = v - RACHA, nivel = trinca < 0.25 ? 0 : 0.05 + 0.95 * suave((trinca - 0.25) / 1.0) + 0.95 * suave((trinca - 1.3) / 2.6);
        c.save(); const z = mist(1, 1.42, perto) + 0.02 * Math.sin(t * 0.7), cx = mist(W / 2, 960, perto), cy = mist(H / 2, 420, perto); c.translate(W / 2, H / 2); if (trinca > 0 && trinca < 0.5 || susto && v < 10.2) c.translate(7 * Math.sin(t * 60), 5 * Math.cos(t * 53)); c.scale(z, z); c.translate(-lim(cx, W / 2 / z, W - W / 2 / z), -lim(cy, H / 2 / z, H - H / 2 / z));
        mar(f, c, t, 900 + t * 14, {
          longe: (g) => { const u = (v - 1.6) / 5.4; if (u > 0 && u < 1) vulto(f, g, mist(-420, W + 420, u), 380 + 40 * Math.sin(u * 5), 62, t, { dir: 1, boca: 0.3 }, '#2b86a8', 0.62); },
          meio: (g) => {
            const x = 960 + 26 * Math.sin(t * 0.9), y = 560 + 16 * Math.sin(t * 1.5) - 10 * voz; jato(f, g, t, x - 350, y + 70, 22, 260, 200, -1, 17); if (trinca > 0) jato(f, g, t * 1.4, x + 105, y - 150, 10, 90, 330, 0.3, 14);
            subVortex(f, g, x, y + 60, 96, t, { modo: susto ? 'susto' : 'ri', ang: susto ? 0.07 * Math.sin(t * 13) * Math.exp(-(v - 9.0) * 0.5) : 0.05 * voz * Math.sin(t * 9), humor: susto ? 'zonzo' : 'rindo', trinca, nivel });
          },
          frente: (g) => cardume(f, g, t, 5, susto ? 2100 : 2300, 760, 700, 180, -1, 95, 1.6)
        }); c.restore();
      }
    },
    // 3. o Netuno chega voando, para no ar, gira os rotores e mergulha
    {
      de: 30.2, ate: 34.5, corte: 'escuro',
      desenhar(f, c, t) {
        const { W, H } = f.r, hor = H * 0.5, B = 3.5, chega = suave(t / 1.75), vira = suave((t - 1.75) / 0.95), cai = lim((t - 2.72) / 0.78, 0, 1) ** 1.8, x = mist(-520, W * 0.56, chega) + 150 * cai, y = H * 0.425 + 12 * Math.sin(t * 3) + cai * H * 0.50, ang = 0.13 * (1 - chega) * Math.min(1, t * 2) + 0.72 * suave((t - 2.55) / 0.6);
        superficie(f, c, t + 9, { hor, ilha: 0.72, ilhaX: W * 0.72, solX: W * 0.2 }); ondas(f, c, t, H * 0.72, 12, '#2a9cc2', '#c9f3f5', 1.2, H + 40);
        if (t < B + 0.12) { if (vira > 0) netunoVira(c, x, y, 78, vira, { ang }); else netunoVoa(c, x, y, 78, t, { ang }); }
        pingos(c, t - B, W * 0.64, H * 0.86, f.leve ? 34 : 60, 1050); ondas(f, c, t, H * 0.87, 18, '#1b7fae', '#e4fbfb', -1.5, H + 40);
      }
    },
    // 4. submarino! A Aurora na bolha, o vulto lá atrás e o nome da fase
    {
      de: 34.5, ate: 80, corte: 'seco',
      montar(f) { f.titulo = { t: 39.2, cima: 'FASE 6', texto: 'FERNANDO DE NORONHA', tam: 104, y: 0.25 }; },
      desenhar(f, c, t) {
        const { W, H } = f.r, k = suave(t / 1.5), x = mist(-300, W * 0.40, k), y = mist(H * 0.12, H * 0.635, k) + 14 * Math.sin(t * 1.6);
        mar(f, c, t, 1700 + 210 * t, {
          longe: (g) => { const u = (t - 3.3) / 3.6; if (u > 0 && u < 1) vulto(f, g, mist(W + 480, -480, u), 420, 74, t, { boca: 0.15 }, '#2b86a8', 0.55); },
          meio: (g) => {
            tartaruga(g, 1700 - t * 34, 300, 0.62, t, -1, 1); cardume(f, g, t, 9, 1500, 560, 1100, 360, 1, 40, 1.3);
            jato(f, g, t, x - 380, y + 20, 26, 330, 210, -1, 20); if (t < 1.6) jato(f, g, t * 2, x, y, 30, 420, 420, 0, 30);
            netunoNada(g, x, y, 94, t, { ang: 0.35 * (1 - k) + 0.03 * Math.sin(t * 1.6) });
            const ax = mist(-200, W * 0.655, suave((t - 0.5) / 1.5)), ay = H * 0.40 + 18 * Math.sin(t * 1.9); f.desenharAurora(g, { x: ax, y: 0, esc: 0, cara: 'feliz' }); const im = imagem('assets/historia/retratos/aurora-' + (t > 1.7 ? 'feliz' : 'preocupada') + '.webp'); if (im.pronta) { const w = 210, h = w * im.img.height / im.img.width, fa = f.i >= 0 && f.rot.falas[f.i].quem === 'aurora' ? 1 + 0.03 * Math.sin(t * 17) : 1; f.clarao(g, 'aurora6', [[0, 'rgba(190,245,255,0.8)'], [1, 'rgba(120,220,255,0)']], ax, ay, 230, 0.8); g.save(); g.translate(ax, ay); g.rotate(0.06 * Math.sin(t * 1.7)); g.scale(1 / fa, fa); g.drawImage(im.img, -w / 2, -h / 2, w, h); g.restore(); bolha(f, g, ax, ay, 158, 1); }
          }
        });
      }
    }
  ]
};

// ================================================================ VITORIA
export const vitoriaTubarao = {
  id: 'vitoria-tubarao', classe: 'atores', titulo: 'Vitória: Tubarão', duracao: 30.6, imagens: IMG_VITORIA,
  // memória: no plano só dos bichos, saem as folhas do Netuno, do Tubarão e do submarino, e entra a do barco
  semChefe: true,   // a folha da luta também sai: ele já perdeu
  trocas: [{ t: 15.7, solta: folhas('netuno-mar', 'tubarao', 'sub-bravo'), pede: [...folhas('barco'), ILHA] }],
  polvo: false, mapa: 'noronha', palco: 400,
  aquecer: [...aquecer(IMG_VITORIA), ...[[0, 4], [1, 2], [2, 2], [3, 3]].map(([p, t]) => (f, ctx) => f.ensaiar(ctx, p, t))],
  musica: [{ t: 0, faixa: 'vitoria', nivel: 'baixinho' }],
  falas: [
    { t: 2.3, dura: 6.79, fala: 'vitoria-tubarao-01-vortex', quem: 'vortex', expressao: 'bravo', boca: '02322111222211100100056961539676358621046432111100000000357289979200055552952379308879963230121100000', legenda: 'Ah, não! Meu tubarão virou boia! E agora, quem vai me dar carona para casa?!' },
    { t: 10.7, dura: 4.14, fala: 'vitoria-tubarao-02-aurora', quem: 'aurora', expressao: 'feliz', legenda: 'Conseguimos! Olhem só: as tartarugas já estão voltando!' },
    { t: 16.3, dura: 10.0, fala: 'vitoria-tubarao-03-narrador', quem: 'narrador', legenda: 'E Noronha voltou a ser dos bichos do mar. O Vórtex foi embora remando... bem devagar, porque esqueceu um dos remos.' }
  ],
  sons: [{ t: 0.5, som: 'investida_impacto' }, { t: 1.3, som: 'filme_onda' }, { t: 10.6, som: 'onda_azul' }, { t: 21.0, som: 'filme_onda' }, { t: 23.4, som: 'filme_onda' }, { t: 27.0, som: 'garagem_melhoria' }],
  planos: [
    // 1. o tubarão vira de barriga para cima e sobe; o Vórtex reclama
    {
      de: 0, ate: 9.8,
      montar(f) { f.comTanque = false; },
      desenhar(f, c, t) {
        const { W, H } = f.r, voz = f.boca('vortex'), sobe = suave((t - 1.6) / 6.5), n = suave((t - 1.0) / 1.4), x = 700, y = mist(560, 330, sobe) + 10 * Math.sin(t * 1.4);
        mar(f, c, t, 500 + t * 8, {
          meio: (g) => {
            netunoNada(g, mist(300, 250, n), 770 + 10 * Math.sin(t * 1.6), 52, t);
            jato(f, g, t, x + 130, y, 18, 260, 360, 0, 22); jato(f, g, t + 3, x - 330, y, 12, 160, 330, 0, 18);
            const r = (t - 0.35) * 9.5; if (r < 16) quadro(g, 'rola', r, x, y, 104, { para: true }); else quadro(g, 'boia', (r - 16) * 0.55, x, y, 104, { ang: 0.05 * Math.sin((t - 2) * 1.1) * suave((t - 2) / 1.5) });
            const nx = mist(W + 520, 1500, n) + 12 * Math.sin(t * 1.2), ny = 640 + 18 * Math.sin(t * 1.7) - 14 * voz; jato(f, g, t, nx + 290, ny + 60, 18, 200, 220, 1, 15); subVortex(f, g, nx, ny, 76, t, { modo: 'bravo', curativo: true, humor: 'bravo', ang: 0.05 * voz * Math.sin(t * 17) });
          }
        });
      }
    },
    // 2. a onda azul: os bichos voltam
    {
      de: 9.8, ate: 15.6,
      desenhar(f, c, t) {
        const { W, H } = f.r, s = t - 0.8;
        mar(f, c, t, 640 + t * 26, {
          longe: (g) => { cardume(f, g, t, 12, -200, 380, 900, 260, 1, 210, 1.0); },
          meio: (g) => {
            if (s > 0) for (const [d, l, a] of [[0, 34, 0.75], [60, 14, 0.5], [-70, 80, 0.16]]) { const r = s * 780 + d; if (r > 0 && r < 2400) { g.globalAlpha = a * Math.max(0, 1 - r / 2400); g.strokeStyle = '#8ff0ff'; g.lineWidth = l; g.beginPath(); g.arc(W * 0.5, H * 0.42, r, 0, 7); g.stroke(); } } g.globalAlpha = 1;
            for (const [x, y, z, a, v, d, q] of [[-160, 300, 1.05, 1.4, 250, 1, 0], [-420, 520, 0.8, 1.7, 235, 1, 1.4], [W + 180, 250, 0.72, 1.9, 190, -1, 2.2], [W + 380, 690, 0.95, 2.3, 230, -1, 3.1], [-560, 760, 0.55, 1.9, 260, 1, 4]]) { const u = Math.max(0, t - a); tartaruga(g, x + d * v * Math.min(u, 9) ** 0.97, y, z, t, d, q); }
            cardume(f, g, t, 12, W + 700, 560, 1200, 420, -1, 260, 1.5); netunoNada(g, W * 0.30, H * 0.70 + 26 * Math.sin(t * 3.4), 82, t * 1.4, { ang: 0.09 * Math.sin(t * 3.4 + 1) });
            const im = imagem('assets/historia/retratos/aurora-feliz.webp'), ax = W * 0.5, ay = H * 0.42 + 16 * Math.sin(t * 2.2); if (im.pronta) { const w = 250, h = w * im.img.height / im.img.width; f.clarao(g, 'aurora6', [[0, 'rgba(190,245,255,0.8)'], [1, 'rgba(120,220,255,0)']], ax, ay, 290, 0.9); g.save(); g.translate(ax, ay); g.rotate(0.07 * Math.sin(t * 1.9)); g.drawImage(im.img, -w / 2, -h / 2, w, h); g.restore(); bolha(f, g, ax, ay, 188, 1); }
          }
        });
      }
    },
    // 3. o fundo do mar em paz
    {
      de: 15.6, ate: 20.4, corte: 'escuro',
      desenhar(f, c, t) {
        const { W } = f.r; mar(f, c, t, 2300 + t * 40, {
          longe: (g) => cardume(f, g, t, 14, 400, 330, 1100, 240, 1, 60, 0.9),
          meio: (g) => { const x = mist(W * 0.80, W * 0.40, t / 4.8); tartaruga(g, x, 420, 1.55, t, -1, 0); tartaruga(g, x + 400, 520, 0.72, t * 1.15, -1, 1); tartaruga(g, x + 610, 420, 0.58, t * 1.25, -1, 2.3); cardume(f, g, t, 10, 300, 700, 1300, 260, 1, 80, 1.6); }
        });
      }
    },
    // 4. fim de tarde: um barquinho, um remo só, e ele roda sem sair do lugar
    {
      de: 20.4, ate: 80, corte: 'escuro',
      montar(f) { f.titulo = { t: 26.9, texto: 'CONTINUA...', tam: 104, y: 0.20 }; },
      desenhar(f, c, t) {
        const { W, H } = f.r, hor = H * 0.50, volta = t * 13.5 / 80, g = volta * TAU, x = W * 0.47 + 120 * Math.cos(g - 0.42), y = H * 0.815 - 26 * Math.sin(g - 0.42);
        superficie(f, c, t, { hor, tarde: true, ilha: 0.62, ilhaX: W * 0.27, solX: W * 0.76 }); f.gaivotas(c, t, [[1200, 260, -34, 30, 0], [1330, 310, -30, 24, 2]]);
        ondas(f, c, t, H * 0.68, 9, '#6a5a8c', '#ffd9a8', 0.9, H + 40);
        // rastro redondo na água
        c.strokeStyle = 'rgba(255,235,200,0.55)'; c.lineWidth = 5; for (const r of [1, 0.72]) { c.beginPath(); c.ellipse(W * 0.47, H * 0.835, 330 * r, 62 * r, 0, g - 0.4, g + 4.4); c.stroke(); }
        quadro(c, 'barco', t * 13.5, x, y + 6 * Math.sin(t * 2), 98, { ang: 0.02 * Math.sin(t * 2.2) });
        for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; c.strokeStyle = 'rgba(255,240,214,' + (0.6 * (1 - u)) + ')'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 30, 230 + 120 * u, 34 + 26 * u, 0, 0.15, 3.0); c.stroke(); }
        ondas(f, c, t, H * 0.885, 15, '#4a4a80', '#ffe3bd', -1.2, H + 40);
      }
    }
  ]
};
export default { [aberturaNoronha.id]: aberturaNoronha, [vitoriaTubarao.id]: vitoriaTubarao };
