// ============================================================================
// ARTE DA ARARA-ROBÔ (chefão da fase 5) — boneco de 9 peças pintadas, de lado, virado para a ESQUERDA.
// Unidade: pixel da folha original; (0,0) = ombro. O corpo do pescoço à cauda tem uns 440.
// ============================================================================
import { imagem } from './imagens.js';
import { preRenderizar } from './desenho.js';
const A = 'assets/chefes/arara/';
// peça: [largura, altura, pivô x, pivô y] dentro da imagem
export const PECAS = {
  corpo: [439, 275, 211, 98], cabeca: [274, 314, 232, 208], bico: [185, 110, 158, 38], cauda: [456, 224, 14, 62],
  asa: [625, 371, 46, 250], turbina: [230, 219, 88, 14], 'pata-fechada': [238, 443, 177, 69], 'pata-aberta': [294, 488, 223, 69], bomba: [262, 317, 131, 186]
};
export const imagensDaArara = Object.keys(PECAS).map((n) => A + n + '.webp');

// v0.36.0: as peças do lado de lá (asa e patas) são mais escuras. O filtro é caro demais para rodar a cada quadro:
// cada uma é escurecida uma vez, na primeira vez que aparece, e fica guardada (soltarArara devolve a memória).
const LONGE = 'brightness(0.62) saturate(0.85)', escuras = new Map();
function pecaEscura(n, img) {
  let e = escuras.get(n);
  if (!e || e.img !== img) {
    const q = PECAS[n];
    escuras.set(n, e = { img, c: preRenderizar(q[0], q[1], (g) => { g.filter = LONGE; g.drawImage(img, 0, 0, q[0], q[1]); }) });
  }
  return e.c;
}
export function prepararArara() { for (const n of ['asa', 'pata-fechada', 'pata-aberta']) { const im = imagem(A + n + '.webp'); if (im.pronta) pecaEscura(n, im.img); } }
export const telasDaArara = () => [...escuras.values()].map((e) => e.c);
export function soltarArara() { for (const e of escuras.values()) e.c.width = e.c.height = 0; escuras.clear(); }

// pose: { asa (radianos: negativo = para cima), asaLonge, bico 0..1, cabeca, cauda, perna, garraAberta, bomba (bool), giro, raio 0..1 (brilho do olho), apagada (bool: nocaute), turbina 0..1, luz (contorno da lua), clarao 0..1 (levou dano: corpo e cabeça mais claros), t }
export function desenharArara(g, p) {
  const peca = (n, x, y, ang, esc = 1, escY = esc, longe) => {
    const im = imagem(A + n + '.webp'), q = PECAS[n]; if (!im.pronta) return;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(esc, escY); g.drawImage(longe ? pecaEscura(n, im.img) : im.img, -q[2], -q[3]); g.restore();
  };
  // v0.36.0: piscada de dano: a mesma peça somada por cima, sem cópias tingidas na memória
  const clara = (...a) => { peca(...a); if (p.clarao > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = p.clarao; peca(...a); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  // a asa encurta no meio da batida (vista de lado, ela vem na direção da câmera)
  const asa = (x, y, a, esc, f) => peca('asa', x, y, a, esc, esc * (0.62 + 0.38 * Math.min(1, Math.abs(a + 0.1) * 1.6)), f);
  g.save(); g.rotate(p.giro || 0);
  const perna = p.perna || 0, pata = p.garraAberta ? 'pata-aberta' : 'pata-fechada';
  asa(-34, -34, p.asaLonge - 0.32, 1.0, true);
  peca(pata, 62, 104, perna - 0.10, 0.42, 0.42, true);
  peca('cauda', 168, 92, p.cauda || 0);
  if (p.bomba) peca('bomba', 58 - Math.sin(perna) * 170, 104 + 200 * Math.cos(perna), perna * 0.6, 0.62);
  clara('corpo', 0, 0, 0);
  peca(pata, 96, 117, perna + 0.05, 0.45);
  // cabeça: o bico de baixo gira na dobradiça e fica atrás do de cima
  g.save(); g.translate(-150, -4); g.rotate(p.cabeca || 0);
  peca('bico', -34, 46, -0.42 * (p.bico || 0));
  clara('cabeca', 0, 0, 0);
  if (p.apagada) {   // nocaute: olho apagado, com um X
    g.fillStyle = '#17141f'; g.beginPath(); g.arc(-81, -40, 24, 0, 7); g.fill(); g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = '#8f8aa0';
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(-91, -40 - 10 * s); g.lineTo(-71, -40 + 10 * s); g.stroke(); }
  }
  const r = p.raio || 0; g.globalCompositeOperation = 'lighter'; if (!p.apagada) { const c = g.createRadialGradient(-81, -40, 4, -81, -40, 40 + 60 * r); c.addColorStop(0, `rgba(255,170,60,${0.35 + 0.6 * r})`); c.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = c; g.fillRect(-190, -150, 220, 220); }
  g.restore();
  // turbina presa na asa de perto, e a asa por cima
  const a = p.asa; g.save(); g.translate(40, 6 + 46 * Math.max(0, -a)); peca('turbina', 0, 0, a * 0.25, 0.74);
  const j = p.turbina === undefined ? 0.6 : p.turbina; if (j > 0) { g.globalCompositeOperation = 'lighter'; const L = 120 + 90 * j + 18 * Math.sin((p.t || 0) * 47); const d = g.createLinearGradient(100, 0, 100 + L, 0); d.addColorStop(0, 'rgba(150,200,255,0.85)'); d.addColorStop(0.35, 'rgba(255,170,80,0.6)'); d.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = d; g.rotate(a * 0.25); g.beginPath(); g.moveTo(98, 72); g.quadraticCurveTo(100 + L * 0.5, 66, 100 + L, 96); g.quadraticCurveTo(100 + L * 0.5, 126, 98, 122); g.fill(); }
  g.restore();
  asa(0, 0, a, 1.1);
  g.restore();
}
// Pena de aço solta no mundo (metros, y para cima): q = { x, y, a, w, cor }.
export function desenharPena(ctx, q) {
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-q.w / 2, 0); ctx.quadraticCurveTo(-q.w * 0.1, 0.24, q.w / 2, 0.05); ctx.quadraticCurveTo(0, -0.18, -q.w / 2, 0);
  ctx.fillStyle = q.cor; ctx.fill(); ctx.strokeStyle = '#1d1a26'; ctx.lineWidth = 0.05; ctx.stroke();
  ctx.restore();
}
// Onde a bomba está na garra (mesmas contas do desenho): { x, y, ang } em pixels da folha, arara virada para a esquerda.
export function bombaNaGarra(p, saida = {}) {
  const a = p.perna || 0, g = p.giro || 0, c = Math.cos(g), s = Math.sin(g), x = 58 - Math.sin(a) * 170, y = 104 + 200 * Math.cos(a);
  saida.x = x * c - y * s; saida.y = x * s + y * c; saida.ang = a * 0.6 + g; return saida;
}
// A bomba da garra, solta no mundo: (x, y) = meio dela, esc = metros por pixel, lado = -1 quando ela saiu espelhada.
export function desenharBomba(ctx, x, y, esc, ang, lado = 1) {
  const im = imagem(A + 'bomba.webp'), q = PECAS.bomba; if (!im.pronta) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(esc * lado, -esc); ctx.rotate(ang); ctx.drawImage(im.img, -q[2], -q[3]); ctx.restore();
}

// BOCA DO CANHÃO DO BICO: de onde o tiro TEM de sair e para onde o cano aponta. Mesmas contas do desenho.
// Devolve { x, y, ang } em pixels da folha (origem no ombro, y para BAIXO, arara virada para a esquerda).
// No mundo: X = arara.x + dir * x * esc; Y = arara.y - y * esc; direção = (dir * cos(ang), -sin(ang)).
const BOCA = [-145.3, 32.7], EIXO = Math.atan2(22.7, -50.3);   // no bico: ponto e direção do cano
export function bocaDoBico(p, saida = {}) {
  let x = BOCA[0], y = BOCA[1], ang = EIXO;
  const gira = (a, dx, dy) => { const c = Math.cos(a), s = Math.sin(a), q = x * c - y * s; y = x * s + y * c + dy; x = q + dx; ang += a; };
  gira(-0.42 * (p.bico || 0), -34, 46); gira(p.cabeca || 0, -150, -4); gira(p.giro || 0, 0, 0);
  saida.x = x; saida.y = y; saida.ang = ang; return saida;
}
// Vira a cabeça (até o limite) para o cano apontar para "ang" (mesmo sistema de cima). Devolve o erro que sobrou.
export function mirarBico(p, ang, limite = 0.6) {
  p.cabeca = 0; const d = ang - bocaDoBico(p).ang, n = Math.atan2(Math.sin(d), Math.cos(d));
  p.cabeca = Math.max(-limite, Math.min(limite, n)); return n - p.cabeca;
}
// voo batendo asas: quase tudo sai de uma fase só
export function poseVoo(t, ritmo = 5.2) {
  const f = t * ritmo, s = Math.sin(f);
  return { t, asa: -0.22 - 0.62 * s, asaLonge: -0.22 - 0.62 * Math.sin(f - 0.25), cauda: 0.05 * Math.sin(f - 1.2), cabeca: 0.03 * Math.sin(f - 0.6), perna: 0.05 * Math.sin(f - 0.9), sobe: -20 * Math.cos(f), bomba: true, bico: 0.1 };
}
