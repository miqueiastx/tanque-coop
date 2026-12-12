// Câmera 2D: segue um alvo com antecipação e tremor ("trauma").
import { limitar, suavizar } from './matematica.js';

export class Camera {
  constructor(cfg, largura, altura) {
    this.cfg = cfg;
    this.W = largura;
    this.H = altura;
    this.ppm = cfg.pixelsPorMetro;
    this.x = 0; this.y = 0;
    this.antecipacao = 0;
    this.trauma = 0;
    this.dx = 0; this.dy = 0;
  }

  posicionar(x, y) {
    this.x = x; this.y = y + this.cfg.alturaAcima; this.antecipacao = 0; this.trauma = 0;
  }

  // Segue (x, y) olhando à frente na direção da velocidade vx.
  seguir(x, y, vx, dt) {
    const c = this.cfg;
    const alvoAnt = limitar(vx * c.antecipacao, -c.antecipacaoMaxima, c.antecipacaoMaxima);
    this.antecipacao = suavizar(this.antecipacao, alvoAnt, c.suavidadeAntecipacao, dt);
    this.x = suavizar(this.x, x + this.antecipacao, c.suavidade, dt);
    this.y = suavizar(this.y, y + c.alturaAcima, c.suavidade, dt);
    this.trauma = Math.max(0, this.trauma - c.tremorDecaimento * dt);
    const s = this.trauma * this.trauma * c.tremorMaximoPx;
    this.dx = (Math.random() * 2 - 1) * s;
    this.dy = (Math.random() * 2 - 1) * s;
  }

  tremer(q) { this.trauma = Math.min(1, this.trauma + q); }

  get meiaLargura() { return this.W / 2 / this.ppm; }
  get meiaAltura() { return this.H / 2 / this.ppm; }

  // Coloca o contexto em coordenadas de mundo (metros, Y para cima).
  aplicar(ctx, escala) {
    const k = escala * this.ppm;
    ctx.setTransform(k, 0, 0, -k,
      escala * (this.W / 2 - this.x * this.ppm + this.dx),
      escala * (this.H / 2 + this.y * this.ppm + this.dy));
  }

  // Converte ponto do mundo para a tela lógica (para HUD).
  telaX(x) { return this.W / 2 + (x - this.x) * this.ppm + this.dx; }
  telaY(y) { return this.H / 2 - (y - this.y) * this.ppm + this.dy; }
}
