// ============================================================================
// SUPORTE genérico (drone): segue um alvo flutuando, mira livre em 360°,
// tem energia e habilidades com custo/recarga. Não é corpo físico (não colide).
// Tudo vem da ficha (data/suportes/).
// ============================================================================
import { grausParaRad, girarPara, suavizar } from './matematica.js';

export class Suporte {
  constructor(ficha, arma) {
    this.ficha = ficha;
    this.arma = arma;
    this.x = 0; this.y = 0;
    this.angulo = 0;
    this.anguloAlvo = 0;
    this.energia = ficha.energia.maxima;
    this.recarga = 0;
    this.nomesHabilidades = Object.keys(ficha.habilidades);
    this.recargas = {};
    for (const n of this.nomesHabilidades) this.recargas[n] = 0;
    this.usouAgora = 0; // animação ao usar habilidade
  }

  posicionar(x, y) { this.x = x; this.y = y; }

  // Vai suavemente para cima e atrás do alvo, sem entrar no chão.
  seguir(alvoX, alvoY, direcaoAlvo, terreno, dt) {
    const s = this.ficha.seguir;
    const tx = alvoX - direcaoAlvo * s.distanciaAtras;
    let ty = alvoY + s.altura;
    const minimo = terreno.alturaEm(tx) + s.alturaMinimaSolo;
    if (ty < minimo) ty = minimo;
    this.x = suavizar(this.x, tx, s.suavidade, dt);
    this.y = suavizar(this.y, ty, s.suavidade, dt);
    const chao = terreno.alturaEm(this.x) + s.alturaMinimaSolo * 0.5;
    if (this.y < chao) this.y = chao;
  }

  mirarAngulo(a) { this.anguloAlvo = a; }
  mirarPara(vx, vy) {
    if (vx * vx + vy * vy < 0.09) return;
    this.anguloAlvo = Math.atan2(vy, vx);
  }

  atualizar(dt) {
    const f = this.ficha;
    this.angulo = girarPara(this.angulo, this.anguloAlvo, grausParaRad(f.velocidadeMira), dt);
    this.energia = Math.min(f.energia.maxima, this.energia + f.energia.regeneracao * dt);
    this.recarga -= dt;
    for (const n of this.nomesHabilidades) if (this.recargas[n] > 0) this.recargas[n] -= dt;
    if (this.usouAgora > 0) this.usouAgora -= dt;
  }

  podeUsar(nome) {
    const h = this.ficha.habilidades[nome];
    return !!h && this.recargas[nome] <= 0 && this.energia >= h.custo;
  }

  // Tenta usar a habilidade. Retorna a definição (para aplicar o efeito) ou null.
  usar(nome) {
    if (!this.podeUsar(nome)) return null;
    const h = this.ficha.habilidades[nome];
    this.energia -= h.custo;
    this.recargas[nome] = h.recarga;
    this.usouAgora = 0.3;
    return h;
  }

  pronto() { return this.recarga <= 0; }
  registrarTiro() { this.recarga = this.arma.intervaloTiro; }

  pontaArma(saida) {
    const t = this.ficha.aparencia.tamanho;
    saida.x = this.x + Math.cos(this.angulo) * t * 1.4;
    saida.y = this.y + Math.sin(this.angulo) * t * 1.4;
    return saida;
  }

  desenhar(ctx, tempo) {
    const ap = this.ficha.aparencia;
    const t = ap.tamanho;
    const y = this.y + Math.sin(tempo * 2.2) * this.ficha.seguir.oscilacao;
    const x = this.x;

    // Arma
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.angulo);
    ctx.fillStyle = ap.corArma;
    ctx.fillRect(0, -t * 0.12, t * 1.4, t * 0.24);
    ctx.restore();

    // Braços e hélices
    ctx.strokeStyle = ap.corBorda;
    ctx.lineWidth = t * 0.14;
    ctx.beginPath();
    ctx.moveTo(x - t * 1.5, y + t * 0.5); ctx.lineTo(x + t * 1.5, y + t * 0.5);
    ctx.stroke();
    const giro = Math.abs(Math.sin(tempo * 40)) * t * 0.9 + t * 0.15;
    ctx.fillStyle = ap.corHelice;
    ctx.fillRect(x - t * 1.5 - giro, y + t * 0.62, giro * 2, t * 0.1);
    ctx.fillRect(x + t * 1.5 - giro, y + t * 0.62, giro * 2, t * 0.1);

    // Corpo
    const pulso = this.usouAgora > 0 ? 1 + this.usouAgora : 1;
    ctx.fillStyle = ap.corCorpo;
    ctx.strokeStyle = ap.corBorda;
    ctx.lineWidth = t * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, t * pulso, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Olho na direção da mira
    ctx.fillStyle = ap.corOlho;
    ctx.beginPath();
    ctx.arc(x + Math.cos(this.angulo) * t * 0.45, y + Math.sin(this.angulo) * t * 0.45, t * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
