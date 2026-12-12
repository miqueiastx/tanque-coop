// Partículas e ondas de choque com memória pré-alocada (nada é criado por quadro).
export class Particulas {
  constructor(limite, limiteAneis) {
    this.n = limite;
    this.x = new Float32Array(limite); this.y = new Float32Array(limite);
    this.vx = new Float32Array(limite); this.vy = new Float32Array(limite);
    this.vida = new Float32Array(limite); this.vidaMax = new Float32Array(limite);
    this.tam = new Float32Array(limite); this.grav = new Float32Array(limite);
    this.cor = new Array(limite).fill('#fff');
    this.cursor = 0;

    this.na = limiteAneis;
    this.ax = new Float32Array(limiteAneis); this.ay = new Float32Array(limiteAneis);
    this.araio = new Float32Array(limiteAneis); this.avida = new Float32Array(limiteAneis);
    this.acor = new Array(limiteAneis).fill('#fff');
    this.acursor = 0;
  }

  // Usa sempre a próxima posição do anel circular: se lotar, substitui a mais antiga.
  emitir(x, y, vx, vy, vida, tam, cor, grav) {
    const i = this.cursor;
    this.cursor = (i + 1) % this.n;
    this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;
    this.vida[i] = vida; this.vidaMax[i] = vida; this.tam[i] = tam; this.cor[i] = cor; this.grav[i] = grav;
  }

  anel(x, y, raio, cor) {
    const i = this.acursor;
    this.acursor = (i + 1) % this.na;
    this.ax[i] = x; this.ay[i] = y; this.araio[i] = raio; this.avida[i] = 1; this.acor[i] = cor;
  }

  // Explosão genérica a partir de uma descrição (vinda de ficha).
  explosao(x, y, def, raio) {
    const cores = def.cores;
    for (let k = 0; k < def.particulas; k++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = (0.3 + Math.random()) * (3 + raio * 3);
      const cor = cores[(Math.random() * cores.length) | 0];
      this.emitir(x, y, Math.cos(ang) * vel, Math.sin(ang) * vel + 2,
        0.4 + Math.random() * 0.6, def.tamanho * (0.6 + Math.random() * 0.8), cor, -8);
    }
    if (raio > 0.8) this.anel(x, y, raio, cores[0]);
  }

  atualizar(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      this.vy[i] += this.grav[i] * dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
    }
    for (let i = 0; i < this.na; i++) if (this.avida[i] > 0) this.avida[i] -= dt * 3;
  }

  // Desenha em coordenadas de mundo.
  desenhar(ctx) {
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      const k = this.vida[i] / this.vidaMax[i];
      const s = this.tam[i] * (0.4 + 0.6 * k);
      ctx.globalAlpha = k;
      ctx.fillStyle = this.cor[i];
      ctx.fillRect(this.x[i] - s, this.y[i] - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < this.na; i++) {
      const v = this.avida[i];
      if (v <= 0) continue;
      ctx.globalAlpha = v * 0.8;
      ctx.strokeStyle = this.acor[i];
      ctx.lineWidth = 0.25 * v + 0.05;
      ctx.beginPath();
      ctx.arc(this.ax[i], this.ay[i], this.araio[i] * (1.15 - v * 0.85), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  limpar() { this.vida.fill(0); this.avida.fill(0); }
}
