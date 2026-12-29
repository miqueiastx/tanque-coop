// ============================================================================
// ARTE DA ARARA-ROBÔ (chefão da fase 5; em 3D desde a v0.50.0).
// O modelo 3D (asa com ombro, cotovelo e punho, penas que abrem e fecham, turbina presa num suporte) foi fotografado
// pose por pose; aqui só se escolhe o quadro. Não usa 3D (WebGL): roda igual no Xbox. Quadros: arara-quadros.js.
// Unidade: (0,0) = ombro, y para baixo, virada para a ESQUERDA; o corpo do pescoço à cauda tem uns 440.
// ============================================================================
import { imagem } from './imagens.js';
import { FOLHAS, PPU, VOO, PLANA, CHAO, VIRA, CABECA } from './arara-quadros.js';
const A = 'assets/chefes/arara/', VOLTA = Math.PI * 2, BOMBA = [262, 317, 131, 186, 0.62], folha = FOLHAS.map((n) => A + n + '.webp');
export const imagensDaArara = [...folha, A + 'bomba.webp'];
// Desenha um pontinho transparente de cada folha, no tamanho de verdade (menor, o navegador guardaria uma cópia pequena e abriria a folha
// de novo na luta): a primeira virada ou o primeiro mergulho não trava. Antes da fase (preaquecer.js) e a cada quadro da luta.
export function prepararArara(g) { if (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); acordar(g, 1); g.restore(); } }
function acordar(g, k) { for (const u of imagensDaArara) { const im = imagem(u); if (im.pronta) g.drawImage(im.img, 0, 0, 1, 1, 0, 0, k, k); } }

const deLado = (p) => p.lado === undefined || Math.abs(p.lado) > 0.84;
const volta = (p, n) => Math.floor(((p.fase || 0) / VOLTA % 1 + 1) % 1 * n + 0.5) % n;
// O quadro do corpo nesta pose (de lado: sem a cabeça, que é outra peça e mira).
function quadro(p) {
  if (p.chao) { const s = p.asa - 0.6; return CHAO[s < -0.05 ? 0 : s < 0.05 ? 1 : s < 0.11 ? 2 : 3]; }
  if (!deLado(p)) return VIRA[Math.min(2, Math.max(0, 2 - Math.round(Math.abs(p.lado) * 3)))][volta(p, 8)];
  return p.plana > 0.25 ? PLANA[Math.min(3, Math.floor((p.plana - 0.25) * 2))] : VOO[volta(p, VOO.length)];
}
function pintar(g, q, ppu, dx = 0, dy = 0) {
  const im = imagem(folha[q[0]]), k = 100 / ppu; if (!im.pronta) return;
  g.drawImage(im.img, q[1], q[2], q[3], q[4], dx - q[5] * k, dy - q[6] * k, q[3] * k, q[4] * k);
}
function chama(g, x, y, j, t, esc) {
  const L = (70 + 110 * j + 14 * Math.sin(t * 47)) * esc, r = 27 * esc, d = g.createLinearGradient(x, 0, x + L, 0);
  d.addColorStop(0, 'rgba(255,244,190,0.95)'); d.addColorStop(0.3, 'rgba(255,170,70,0.8)'); d.addColorStop(1, 'rgba(255,80,20,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + L * 0.5, y - r * 0.9, x + L, y - 2); g.quadraticCurveTo(x + L * 0.5, y + r * 0.9, x, y + r); g.fill();
  g.globalCompositeOperation = 'source-over';
}

// pose: { fase (radianos da batida: 0 = asas no alto, começando a descer), plana 0..2 (0 = batendo asas, 1 = planando, 2 = mergulho), chao (bool: caída;
//   aí "asa" 0.6 = parada, e em volta disso ela se debate), lado -1..1 (virando: perto de 0 está de frente), bico 0..1, cabeca (radianos), bomba (bool),
//   giro, raio 0..1 (brilho do olho), apagada (nocaute), turbina 0..1 (fogo), clarao 0..1 (levou dano: mais clara), t }
export function desenharArara(g, p) {
  const q = quadro(p), lado = p.chao || deLado(p), ppu = lado ? PPU.lado : PPU.vira;
  acordar(g, 100 / ppu);
  const clara = (f) => { f(); if (p.clarao > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= p.clarao; f(); g.globalAlpha /= p.clarao; g.globalCompositeOperation = 'source-over'; } };
  g.save(); g.rotate(p.giro || 0);
  const j = Math.min(1.4, p.turbina === undefined ? 0.6 : p.turbina), fogo = lado && j > 0.02;
  if (fogo) { chama(g, q[13] - 14, q[14], j, (p.t || 0) + 1, 0.85); chama(g, q[11] - 14, q[12], j, p.t || 0, 1); }   // por trás: sai de dentro do bocal
  if (p.bomba && !p.chao && !(p.plana > 0.25)) {   // no mergulho as patas vão para trás
    const im = imagem(A + 'bomba.webp'), G = bombaNoQuadro(q, lado), e = BOMBA[4]; if (im.pronta) g.drawImage(im.img, G[0] - BOMBA[2] * e, G[1] - BOMBA[3] * e, BOMBA[0] * e, BOMBA[1] * e); }
  clara(() => pintar(g, q, ppu));
  if (lado) {
    const b = p.bico || 0, c = p.apagada ? CABECA[3] : CABECA[b < 0.3 ? 0 : b < 0.78 ? 1 : 2];
    g.translate(q[7], q[8]); g.rotate(p.cabeca || 0);
    clara(() => pintar(g, c, PPU.cabeca, -c[7], -c[8]));
    if (!p.apagada) {
      const r = p.raio || 0, x = c[9] - c[7], y = c[10] - c[8], R = 34 + 60 * r, d = g.createRadialGradient(x, y, 4, x, y, R);
      d.addColorStop(0, `rgba(255,170,60,${0.3 + 0.6 * r})`); d.addColorStop(1, 'rgba(255,90,20,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over';
    }
  }
  g.restore();
}
// Pena de aço solta no mundo (metros, y para cima): q = { x, y, a, w, cor }.
export function desenharPena(ctx, q) {
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-q.w / 2, 0); ctx.quadraticCurveTo(-q.w * 0.1, 0.24, q.w / 2, 0.05); ctx.quadraticCurveTo(0, -0.18, -q.w / 2, 0);
  ctx.fillStyle = q.cor; ctx.fill(); ctx.strokeStyle = '#1d1a26'; ctx.lineWidth = 0.05; ctx.stroke();
  ctx.restore();
}
// Onde a bomba está na garra (mesmas contas do desenho): { x, y, ang } nas unidades do desenho, virada para a esquerda.
const bombaNoQuadro = (q, lado) => (lado ? [q[15] - 6, q[16] + 14] : [q[7], q[8] + 14]);
export function bombaNaGarra(p, saida = {}) {
  const g = p.giro || 0, c = Math.cos(g), s = Math.sin(g), [x, y] = bombaNoQuadro(quadro(p), deLado(p));
  saida.x = x * c - y * s; saida.y = x * s + y * c; saida.ang = g; return saida;
}
// A bomba da garra, solta no mundo: (x, y) = meio dela, esc = metros por unidade, lado = -1 quando ela saiu espelhada.
export function desenharBomba(ctx, x, y, esc, ang, lado = 1) {
  const im = imagem(A + 'bomba.webp'); if (!im.pronta) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(esc * lado, -esc); ctx.rotate(ang); ctx.drawImage(im.img, -BOMBA[2], -BOMBA[3], BOMBA[0], BOMBA[1]); ctx.restore();
}

// BOCA DO CANHÃO DO BICO: de onde o tiro TEM de sair e para onde o cano aponta. Mesmas contas do desenho.
// Devolve { x, y, ang } nas unidades do desenho (origem no ombro, y para BAIXO, virada para a esquerda).
// No mundo: X = arara.x + dir * x * esc; Y = arara.y - y * esc; direção = (dir * cos(ang), -sin(ang)).
const CANO = CABECA.slice(0, 3).map((c) => ({ x: c[13] - c[7], y: c[14] - c[8], ang: Math.atan2(c[14] - c[12], c[13] - c[11]) }));
export function bocaDoBico(p, saida = {}) {
  const b = Math.max(0, Math.min(1, p.bico || 0)) * 2, i = Math.min(1, Math.floor(b)), k = b - i, a = CANO[i], z = CANO[i + 1], q = quadro(p), lado = p.chao || deLado(p);
  let x = a.x + (z.x - a.x) * k, y = a.y + (z.y - a.y) * k, ang = a.ang + (z.ang - a.ang) * k;
  const gira = (r, dx, dy) => { const c = Math.cos(r), s = Math.sin(r), n = x * c - y * s; y = x * s + y * c + dy; x = n + dx; ang += r; };
  gira(p.cabeca || 0, lado ? q[7] : VOO[0][7], lado ? q[8] : VOO[0][8]); gira(p.giro || 0, 0, 0);
  saida.x = x; saida.y = y; saida.ang = ang; return saida;
}
// Vira a cabeça (até o limite) para o cano apontar para "ang" (mesmo sistema de cima). Devolve o erro que sobrou.
export function mirarBico(p, ang, limite = 0.6) {
  p.cabeca = 0; const d = ang - bocaDoBico(p).ang, n = Math.atan2(Math.sin(d), Math.cos(d));
  p.cabeca = Math.max(-limite, Math.min(limite, n)); return n - p.cabeca;
}
// voo batendo asas: tudo sai de uma fase só (o sobe e desce do corpo já está nos quadros)
export function poseVoo(t, ritmo = 5.2) {
  const f = t * ritmo;
  return { t, fase: f, plana: 0, cabeca: 0.04 * Math.sin(f - 0.6), sobe: 0, bomba: true, bico: 0.1 };
}
