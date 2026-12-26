// ============================================================================
// POSTURA (motor, v0.28.0): o "corpo" de um veículo com pernas não gira igual ao casco da física.
// Ficha: chassi.postura = { fracao, atraso, maximo }. Sem o bloco, o corpo É o casco (os outros veículos).
//
//   fracao: quanto da inclinação do casco passa para o corpo (0 = sempre reto; 1 = igual ao casco)
//   maximo: graus; o corpo não passa disso enquanto está de pé
//   atraso: segundos para o corpo acompanhar (tira o tremor do terreno)
//
// O corpo gira em volta do ponto médio entre as rodas (a base dos pés), que não sai do lugar, e desce
// ("baixo") o que o desenho pedir para os dois pés alcançarem o chão. A física não sabe de nada disso.
// Capotando ou caindo de lado, o corpo volta aos poucos para o ângulo físico: caído parece caído.
// ============================================================================
import { limitar, normalizarAngulo, grausParaRad } from './matematica.js';

const G = Math.PI / 180;
export const degrau = (x, a, b) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function novaPostura() { return { ang: 0, baixo: 0, caido: 0, pose: { x: 0, y: 0, angulo: 0 } }; }

// Um passo do jogo. alvoBaixar = quanto o corpo deveria descer (metros), dito pelo desenho.
export function atualizarPostura(v, dt) {
  const P = v.ficha.chassi.postura, s = v.postura, fi = normalizarAngulo(v.angulo), at = P.atraso || 0.001;
  const a = v.rodas[0].getPosition(), b = v.rodas[v.rodas.length - 1].getPosition(), t = v.terreno;
  let chao = fi;
  if (t && Math.abs(b.x - a.x) > 0.3) chao = Math.atan((t.alturaEm(b.x) - t.alturaEm(a.x)) / (b.x - a.x));
  s.caido = Math.max(degrau(Math.abs(fi), 40 * G, 60 * G), degrau(Math.abs(normalizarAngulo(fi - chao)), 35 * G, 60 * G));
  const lim = grausParaRad(P.maximo), dePe = limitar(fi * P.fracao, -lim, lim);
  const alvo = dePe + normalizarAngulo(fi - dePe) * s.caido, tau = at * (1 - s.caido) + 0.04 * s.caido;
  s.ang = normalizarAngulo(s.ang + normalizarAngulo(alvo - s.ang) * (1 - Math.exp(-dt / tau)));
  const ar = v.arte, quer = ar.alvoBaixar ? ar.alvoBaixar(v) * (1 - s.caido) : 0;
  s.baixo += (quer - s.baixo) * (1 - Math.exp(-dt / (quer > s.baixo ? at * 0.4 : at)));
}

// Onde o corpo está agora ({ x, y, angulo }, sempre o mesmo objeto): vale no meio do passo da física também.
export function poseDoCorpo(v) {
  const s = v.postura, q = s.pose;
  if (!v.chassi) return q;           // destruído: a última pose
  const a = v.rodas[0].getPosition(), b = v.rodas[v.rodas.length - 1].getPosition();
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = s.ang - v.angulo, c = Math.cos(d), n = Math.sin(d);
  const rx = v.x - mx, ry = v.y - my;
  q.x = mx + rx * c - ry * n + Math.sin(s.ang) * s.baixo;
  q.y = my + rx * n + ry * c - Math.cos(s.ang) * s.baixo;
  q.angulo = s.ang;
  return q;
}
