// Câmera 2D: segue um alvo com antecipação, tremor ("trauma") e zoom suave.
// Tudo ajustável na ficha (data/ajustes.js, bloco "camera"):
//   pixelsPorMetro = zoom normal; posicaoVertical = onde o alvo fica na altura
//   da tela (0 = topo, 1 = base); o zoom pode mudar devagar (luta de chefe).
import { limitar, suavizar } from './matematica.js';

export class Camera {
  constructor(cfg, largura, altura) {
    this.cfg = cfg;
    this.W = largura;
    this.H = altura;
    this.ppmBase = cfg.pixelsPorMetro;
    this.zoom = 1;          // multiplicador atual do zoom (1 = normal)
    this.zoomAlvo = 1;
    this.x = 0; this.y = 0;
    this.antecipacao = 0;
    this.trauma = 0;
    this.dx = 0; this.dy = 0;
    this.pulso = 0;         // zoom rápido que volta sozinho (ex.: arrancada do nitro)
  }

  get ppm() { return this.ppmBase * this.zoom * (1 + this.pulso); }

  // Metros entre o alvo e o centro da tela (o alvo fica abaixo do centro).
  get acimaDoAlvo() { return (this.cfg.posicaoVertical - 0.5) * this.H / this.ppm; }

  posicionar(x, y) {
    this.zoom = this.zoomAlvo = 1; this.pulso = 0;
    this.x = x; this.y = y + this.acimaDoAlvo; this.antecipacao = 0; this.trauma = 0;
  }

  // Zoom desejado (multiplicador); a câmera chega nele devagar.
  definirZoom(z) { this.zoomAlvo = z; }

  // Segue (x, y) olhando à frente na direção da velocidade vx.
  seguir(x, y, vx, dt) {
    const c = this.cfg;
    this.zoom = suavizar(this.zoom, this.zoomAlvo, c.suavidadeZoom, dt);
    if (Math.abs(this.zoom - this.zoomAlvo) < 0.001) this.zoom = this.zoomAlvo;
    const alvoAnt = limitar(vx * c.antecipacao, -c.antecipacaoMaxima, c.antecipacaoMaxima);
    this.antecipacao = suavizar(this.antecipacao, alvoAnt, c.suavidadeAntecipacao, dt);
    this.x = suavizar(this.x, x + this.antecipacao, c.suavidade, dt);
    this.y = suavizar(this.y, y + this.acimaDoAlvo, c.suavidade, dt);
    this.trauma = Math.max(0, this.trauma - c.tremorDecaimento * dt);
    this.pulso = suavizar(this.pulso, 0, c.suavidadePulso || 4, dt);
    const s = this.trauma * this.trauma * c.tremorMaximoPx;
    this.dx = (Math.random() * 2 - 1) * s;
    this.dy = (Math.random() * 2 - 1) * s;
  }

  tremer(q) { this.trauma = Math.min(1, this.trauma + q); }

  // Zoom rápido: q < 0 afasta (sensação de velocidade), q > 0 aproxima. Volta sozinho.
  pulsar(q) { this.pulso = q; }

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
