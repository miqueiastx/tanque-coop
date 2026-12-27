// ============================================================================
// RAIO SALTADOR (v0.37.0) — armas de drone com o bloco "raio" (Vaga-lume). Não é projétil: na hora do tiro, acerta o
// primeiro inimigo perto da mira e salta para os vizinhos. Números: data/armas/raio-vaga-lume.js.
//   - não atravessa morro nem prédio (a base da fase bônus) e não acerta quem está fora da tela;
//   - um chefe e as partes dele (tentáculos, turbina) contam como UM alvo; de preferência, a parte que leva dano cheio;
//   - o dano segue as regras de cada um (Partida.ferir), como o tiro dos outros drones.
// Desenho: linha quebrada fina que muda de forma e some, com uma luz pequena em cada alvo. Nada de tela cheia.
// ============================================================================
import { brilho } from '../engine/arte-imagem.js';
import { grausParaRad, normalizarAngulo } from '../engine/matematica.js';
import { FAISCA } from '../engine/particulas.js';

const PASSO = 0.4, ponta = { x: 0, y: 0 };
const meioY = (e) => (e.topo !== undefined ? (e.topo + e.base) / 2 : e.y);

export class Raios {
  constructor() { this.lista = []; }
  limpar() { this.lista.length = 0; }

  // O caminho reto de (x0, y0) até (x1, y1) está livre de morro e de prédio? (os últimos 30 cm não contam: é o alvo)
  livre(p, x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / PASSO), b = p.base && p.base.vivo ? p.base : null;
    for (let i = 1; i < n; i++) {
      const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (d * (1 - u) < 0.3) break;
      if (y <= p.terreno.alturaEm(x) || (b && b.contem(x, y, 0))) return false;
    }
    return true;
  }
  naTela(p, x, y) { const c = p.camera; return Math.abs(x - c.x) < c.meiaLargura && Math.abs(y - c.y) < c.meiaAltura; }

  // Quem pode ser atingido agora: os mesmos que um projétil do jogador acertaria.
  candidatos(p, equipe) { return p.veiculos.filter((e) => e.vivo && e.equipe !== equipe && e.contem && e.estado !== 'chega'); }
  // Chefe e partes = um grupo só (o próprio chefe); os outros são cada um o seu.
  grupo(p, e) { return e.dono || (p.luta.ativo && p.luta.lista.includes(e) ? p.chefe : e); }

  // Primeiro alvo: na linha da mira (o corpo conta inteiro) ou, sem encostar nela, com o centro dentro do cone.
  primeiro(p, l, x, y, ang, R) {
    const c = Math.cos(ang), s = Math.sin(ang), cone = grausParaRad(R.cone), achados = [];
    const falta = new Set(l), b = p.base && p.base.vivo ? p.base : null;
    for (let d = 0; d <= R.alcance && falta.size; d += PASSO) {
      const px = x + c * d, py = y + s * d;
      if (py <= p.terreno.alturaEm(px) || (b && b.contem(px, py, 0))) break;
      for (const e of falta) if (e.contem(px, py, 0.1)) { falta.delete(e); if (this.naTela(p, px, py)) achados.push({ e, x: px, y: py, d }); }
    }
    for (const e of falta) {
      const ex = e.x, ey = meioY(e), d = Math.hypot(ex - x, ey - y);
      if (d > R.alcance || Math.abs(normalizarAngulo(Math.atan2(ey - y, ex - x) - ang)) > cone) continue;
      if (this.naTela(p, ex, ey) && this.livre(p, x, y, ex, ey)) achados.push({ e, x: ex, y: ey, d: Math.max(0, d - Math.min(e.hw, e.hh)) });
    }
    if (!achados.length) return null;
    achados.sort((a, q) => a.d - q.d);
    const g = this.grupo(p, achados[0].e);
    return achados.find((a) => this.grupo(p, a.e) === g && !a.e.fechado) || achados[0];   // chefe blindado: a parte frágil, se estiver na mira
  }
  // Próximo salto: o mais perto de (x, y) que ainda não levou.
  proximo(p, l, x, y, usados, R) {
    let melhor = null, md = R.salto;
    for (const e of l) {
      if (usados.includes(this.grupo(p, e))) continue;
      const ex = e.x, ey = meioY(e), d = Math.hypot(ex - x, ey - y) + (e.fechado ? 0.01 : 0);
      if (d > md || !this.naTela(p, ex, ey) || !this.livre(p, x, y, ex, ey)) continue;
      md = d; melhor = { e, x: ex, y: ey };
    }
    return melhor;
  }

  // Um disparo. Devolve quantos alvos acertou.
  disparar(p, arma, equipe, mult) {
    const R = arma.raio, d = p.drone, pontos = [], usados = [];
    d.pontaArma(ponta);
    const l = this.candidatos(p, equipe);
    let q = this.primeiro(p, l, ponta.x, ponta.y, d.angulo, R);
    while (q && pontos.length < R.fracoes.length) {
      usados.push(this.grupo(p, q.e));
      pontos.push({ e: q.e, dx: q.x - q.e.x, dy: q.y - q.e.y, x: q.x, y: q.y });
      q = pontos.length < R.fracoes.length ? this.proximo(p, l, q.x, q.y, usados, R) : null;
    }
    pontos.forEach((a, i) => {
      const ui = p.ultimoImpacto || (p.ultimoImpacto = { x: 0, y: 0 });
      ui.x = a.x; ui.y = a.y;
      p.ferir(arma, a.e, arma.dano * mult * R.fracoes[i], equipe);
      for (let k = Math.ceil(3 * p.particulas.densidade); k > 0; k--) {
        const g = Math.random() * 6.28, v = 3 + Math.random() * 4;
        p.particulas.emitir(a.x, a.y, Math.cos(g) * v, Math.sin(g) * v, 0.18 + Math.random() * 0.15, 0.08, k % 2 ? R.cor : R.miolo, -8, FAISCA);
      }
    });
    this.lista.push({ R, t: 0, pontos, ang: d.angulo, semente: Math.random() * 1000 });
    if (this.lista.length > 4) this.lista.shift();
    return pontos.length;
  }

  atualizar(dt) { for (let i = this.lista.length - 1; i >= 0; i--) if ((this.lista[i].t += dt) >= this.lista[i].R.duracao) this.lista.splice(i, 1); }

  // Linha quebrada de A até B: a forma vem de "semente" (igual enquanto ela não muda).
  linha(ctx, x0, y0, x1, y1, R, semente) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, n = Math.max(3, Math.min(16, Math.round(L / 0.9)));
    ctx.moveTo(x0, y0);
    for (let i = 1; i < n; i++) {
      const s = Math.sin(semente * 12.9898 + i * 78.233) * 43758.5453, r = ((s - Math.floor(s)) * 2 - 1) * Math.min(R.quebra, L * 0.12), u = i / n;
      ctx.lineTo(x0 + dx * u - dy / L * r, y0 + dy * u + dx / L * r);
    }
    ctx.lineTo(x1, y1);
  }
  desenhar(ctx, p) {
    if (!this.lista.length) return;
    p.drone.pontaArma(ponta);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const q of this.lista) {
      const R = q.R, k = 1 - q.t / R.duracao, s = q.semente + Math.floor(q.t / R.forma);
      ctx.beginPath();
      if (!q.pontos.length) {
        const L = R.faisca * (0.6 + 0.4 * k);
        this.linha(ctx, ponta.x, ponta.y, ponta.x + Math.cos(q.ang) * L, ponta.y + Math.sin(q.ang) * L, R, s);
      }
      let x = ponta.x, y = ponta.y;
      for (let i = 0; i < q.pontos.length; i++) {
        const a = q.pontos[i];
        if (a.e.vivo) { a.x = a.e.x + a.dx; a.y = a.e.y + a.dy; }   // acompanha quem anda
        this.linha(ctx, x, y, a.x, a.y, R, s + i * 7.7);
        x = a.x; y = a.y;
      }
      ctx.globalAlpha = 0.45 * k; ctx.strokeStyle = R.cor; ctx.lineWidth = R.largura * 3; ctx.stroke();
      ctx.globalAlpha = k; ctx.strokeStyle = R.miolo; ctx.lineWidth = R.largura; ctx.stroke();
      const luz = brilho(R.cor), r = R.clarao;
      ctx.globalAlpha = 0.85 * k;
      for (const a of q.pontos) ctx.drawImage(luz.canvas, luz.x, luz.y, luz.w, luz.h, a.x - r, a.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
}
