// ============================================================================
// VOADOR genérico (v0.29.0): inimigo que voa, SEM corpo físico (como a torre e o drone). Não encosta em
// nada; os projéteis o acertam (contem) e as explosões o machucam (receberDano), como um veículo.
// Aqui ficam só o corpo e o movimento. Quem decide para onde ir e quando atirar: src/game/voadores.js.
// Tudo (vida, áreas de acerto, voo, desenho) vem da ficha: data/veiculos/, bloco "voador".
// ============================================================================
import { grausParaRad, limitar, suavizar, normalizarAngulo } from './matematica.js';
import { multiplicador, atualizarModificadores } from './modificadores.js';
import { arteDe } from './arte-veiculo.js';

export class Voador {
  constructor(ficha, x, y, equipe) {
    this.voador = true;
    this.ficha = ficha;
    this.equipe = equipe;
    this.x = x; this.y = y; this.vx = 0; this.vy = 0;
    this.direcao = -1;
    this.angulo = 0;                 // inclinação do corpo (olhando para a direita; virado, espelha junto)
    const k = this.k = (ficha.visual && ficha.visual.tamanho) || 1, A = ficha.acerto;
    this.hw = Math.max(...A.map((a) => Math.abs(a.x) + a.raio)) * k;
    this.hh = Math.max(...A.map((a) => Math.abs(a.y) + a.raio)) * k;
    this.vidaMax = this.vida = ficha.vida;
    this.vivo = true;
    this.chassi = true;              // "presente no mundo" (some em destruir()), como nos veículos
    this.mods = []; this.dados = {};
    this.multDano = 1;
    this.piscar = 0; this.tomouDano = false;
    this.fase = Math.random() * 6;   // cada um balança no seu tempo
    this.brilho = 0;                 // 0 a 1: olho no aviso
    this.semAsas = false;            // derrotado: as asas já se soltaram
    this.feriu = false;              // levou dano desde a última olhada (quem controla apaga)
  }

  contem(px, py, m) {
    const k = this.k, c = Math.cos(this.angulo), s = Math.sin(this.angulo);
    const dx = (px - this.x) * this.direcao, dy = py - this.y, lx = dx * c + dy * s, ly = -dx * s + dy * c;
    for (const a of this.ficha.acerto) {
      const ax = lx - a.x * k, ay = ly - a.y * k, r = a.raio * k + m;
      if (ax * ax + ay * ay < r * r) return true;
    }
    return false;
  }

  receberDano(d) {
    if (!this.vivo) return 0;
    const real = d * multiplicador(this, 'danoRecebidoMult');
    this.vida -= real;
    this.tomouDano = true; this.piscar = 0.15;
    if (real > 0) this.feriu = true;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return real;
  }

  // Empurrões (explosão, soco, mola): só um balanço curto; o voo traz de volta.
  aplicarImpulso(ix, iy) { this.empurrar(ix, iy); }
  empurrar(ix, iy) { this.vx = limitar(this.vx + ix * 0.4, -9, 9); this.vy = limitar(this.vy + iy * 0.4, -6, 6); }
  acelerar() { /* não tem rodas: quem o move é voarPara() */ }
  destruir() { this.chassi = null; this.vivo = false; }

  atualizar(dt) {
    if (this.piscar > 0) this.piscar -= dt;
    if (this.mods.length) atualizarModificadores(this, dt);
  }

  // Voa até (tx, ty) com aceleração macia. parar = fica onde está.
  voarPara(tx, ty, dt, parar) {
    const F = this.ficha.voador, max = F.velocidade * (this.mods.length ? multiplicador(this, 'velocidadeMult') : 1);
    let dx = parar ? 0 : (tx - this.x) * F.suavidade, dy = parar ? 0 : (ty - this.y) * F.suavidade;
    const v = Math.hypot(dx, dy);
    if (v > max) { dx *= max / v; dy *= max / v; }
    this.vx = suavizar(this.vx, dx, 6, dt); this.vy = suavizar(this.vy, dy, 6, dt);
    this.x += this.vx * dt; this.y += this.vy * dt;
  }

  // Vira para (ax, ay) e inclina o corpo até o ferrão apontar para lá (até giroMaximo).
  apontar(ax, ay, dt) {
    const dx = ax - this.x;
    if (dx * this.direcao < -0.6) this.direcao = dx < 0 ? -1 : 1;
    const g = grausParaRad(this.ficha.voador.giroMaximo);
    const alvo = limitar(normalizarAngulo(Math.atan2(ay - this.y, dx * this.direcao) - this.arte.anguloFerrao), -g, g);
    this.angulo = suavizar(this.angulo, alvo, 7, dt);
  }

  // Ponta do ferrão no mundo.
  ponta(saida) { return this.noMundo(this.arte.ferrao, saida); }
  noMundo(p, saida) {
    const c = Math.cos(this.angulo), s = Math.sin(this.angulo), px = p[0] * this.k, py = p[1] * this.k;
    saida.x = this.x + (px * c - py * s) * this.direcao; saida.y = this.y + px * s + py * c;
    return saida;
  }

  // Inteiro dentro da tela (x0..x1, y0..y1 em metros); o tamanho vem do desenho.
  manterNaTela(x0, x1, y0, y1) {
    const e = this.arte.extensao, k = this.k, a = x0 + e.hw * k, b = x1 - e.hw * k, c = y0 + e.baixo * k, d = y1 - e.cima * k;
    if (a < b) this.x = limitar(this.x, a, b);
    if (c < d) this.y = limitar(this.y, c, d);
  }

  get arte() { return this._arte || (this._arte = arteDe(this.ficha, this.equipe)); }
  desenhar(ctx, tempo, corDano) { this.arte.desenhar(ctx, this, tempo, corDano); }
}
