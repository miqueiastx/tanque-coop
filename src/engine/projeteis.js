// ============================================================================
// PROJÉTEIS balísticos com memória pré-alocada. Cada projétil leva a ficha da
// arma que o disparou. Ao tocar o chão ou um veículo de outra equipe, chama
// aoImpactar(arma, x, y, equipe, mult, alvoDireto).
// Projétil GUIADO (míssil): recebe um alvo (qualquer objeto com x, y e vivo) e
// uma curva máxima (rad/s); a cada passo vira em direção ao alvo sem mudar a
// velocidade. Alvo destruído = segue reto. Projétil com projetil.forma
// 'missil' é desenhado como um míssil apontando para onde vai.
// ============================================================================
export class Projeteis {
  constructor(limite) {
    this.n = limite;
    this.ativo = new Uint8Array(limite);
    this.x = new Float32Array(limite); this.y = new Float32Array(limite);
    this.vx = new Float32Array(limite); this.vy = new Float32Array(limite);
    this.px = new Float32Array(limite); this.py = new Float32Array(limite); // posição anterior (rastro)
    this.vida = new Float32Array(limite);
    this.mult = new Float32Array(limite);
    this.equipe = new Int8Array(limite);
    this.arma = new Array(limite).fill(null);
    this.alvo = new Array(limite).fill(null);
    this.curva = new Float32Array(limite);
    this.cursor = 0;
  }

  disparar(arma, x, y, vx, vy, equipe, mult, alvo, curva) {
    for (let k = 0; k < this.n; k++) {
      const i = (this.cursor + k) % this.n;
      if (this.ativo[i]) continue;
      this.cursor = (i + 1) % this.n;
      this.ativo[i] = 1;
      this.x[i] = x; this.y[i] = y; this.px[i] = x; this.py[i] = y;
      this.vx[i] = vx; this.vy[i] = vy;
      this.vida[i] = arma.tempoVida;
      this.mult[i] = mult;
      this.equipe[i] = equipe;
      this.arma[i] = arma;
      this.alvo[i] = alvo || null;
      this.curva[i] = curva || 0;
      return true;
    }
    return false; // sem espaço: tiro ignorado
  }

  atualizar(dt, gravidade, terreno, alvos, aoImpactar) {
    for (let i = 0; i < this.n; i++) {
      if (!this.ativo[i]) continue;
      const arma = this.arma[i];
      this.vida[i] -= dt;
      if (this.vida[i] <= 0) { this.ativo[i] = 0; continue; }
      this.px[i] = this.x[i]; this.py[i] = this.y[i];
      this.vy[i] -= gravidade * arma.gravidadeMult * dt;
      const alvo = this.alvo[i];
      if (alvo !== null) {
        if (!alvo.vivo) this.alvo[i] = null;
        else {
          const vel = Math.hypot(this.vx[i], this.vy[i]);
          const atual = Math.atan2(this.vy[i], this.vx[i]);
          let d = Math.atan2(alvo.y - this.y[i], alvo.x - this.x[i]) - atual;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          const max = this.curva[i] * dt;
          const novo = atual + (d > max ? max : (d < -max ? -max : d));
          this.vx[i] = Math.cos(novo) * vel; this.vy[i] = Math.sin(novo) * vel;
        }
      }
      // Subpassos para não atravessar veículos finos em alta velocidade.
      const dist = Math.hypot(this.vx[i], this.vy[i]) * dt;
      const sub = Math.max(1, Math.ceil(dist / 0.4));
      const h = dt / sub;
      const raio = arma.projetil.raio;
      for (let s = 0; s < sub && this.ativo[i]; s++) {
        this.x[i] += this.vx[i] * h;
        this.y[i] += this.vy[i] * h;
        const x = this.x[i], y = this.y[i];
        if (x < 0 || x > terreno.comprimento) { this.ativo[i] = 0; break; }
        if (y <= terreno.alturaEm(x)) {
          this.ativo[i] = 0;
          aoImpactar(arma, x, terreno.alturaEm(x), this.equipe[i], this.mult[i], null);
          break;
        }
        for (let a = 0; a < alvos.length; a++) {
          const v = alvos[a];
          if (!v.vivo || v.equipe === this.equipe[i]) continue;
          if (v.contem(x, y, raio)) {
            this.ativo[i] = 0;
            aoImpactar(arma, x, y, this.equipe[i], this.mult[i], v);
            break;
          }
        }
      }
    }
  }

  desenhar(ctx) {
    ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      if (!this.ativo[i]) continue;
      const p = this.arma[i].projetil;
      if (p.forma === 'missil') { this.desenharMissil(ctx, i, p); continue; }
      // rastro curto
      ctx.strokeStyle = p.corRastro;
      ctx.lineWidth = p.raio * 1.2;
      ctx.beginPath();
      ctx.moveTo(this.x[i] - this.vx[i] * 0.03, this.y[i] - this.vy[i] * 0.03);
      ctx.lineTo(this.x[i], this.y[i]);
      ctx.stroke();
      ctx.fillStyle = p.cor;
      ctx.beginPath();
      ctx.arc(this.x[i], this.y[i], p.raio, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Míssil: rastro comprido, corpo alongado, ponta e chama.
  desenharMissil(ctx, i, p) {
    const vel = Math.hypot(this.vx[i], this.vy[i]) || 1;
    const c = this.vx[i] / vel, s = this.vy[i] / vel;
    const L = p.comprimento || p.raio * 5, x = this.x[i], y = this.y[i];
    const rastro = p.rastro || 0.12;
    ctx.strokeStyle = p.corRastro;
    ctx.lineWidth = p.raio * 1.4;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(x - this.vx[i] * rastro, y - this.vy[i] * rastro);
    ctx.lineTo(x - c * L * 0.5, y - s * L * 0.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = p.corChama || '#ffb347';
    ctx.lineWidth = p.raio * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - c * L * 0.5, y - s * L * 0.5);
    ctx.lineTo(x - c * L * (0.75 + Math.random() * 0.25), y - s * L * (0.75 + Math.random() * 0.25));
    ctx.stroke();
    ctx.strokeStyle = p.cor;
    ctx.lineWidth = p.raio * 2;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(x - c * L * 0.5, y - s * L * 0.5);
    ctx.lineTo(x + c * L * 0.3, y + s * L * 0.3);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.fillStyle = p.corPonta || p.cor;
    ctx.beginPath();
    ctx.moveTo(x + c * L * 0.5, y + s * L * 0.5);
    ctx.lineTo(x + c * L * 0.3 - s * p.raio, y + s * L * 0.3 + c * p.raio);
    ctx.lineTo(x + c * L * 0.3 + s * p.raio, y + s * L * 0.3 - c * p.raio);
    ctx.fill();
  }

  limpar() { this.ativo.fill(0); this.alvo.fill(null); }

  // Apaga só os projéteis de uma equipe (ex.: tiros inimigos no ar quando o chefe cai).
  limparEquipe(equipe) {
    for (let i = 0; i < this.ativo.length; i++) if (this.equipe[i] === equipe) this.ativo[i] = 0;
  }
}
