// ============================================================================
// APOIO AÉREO genérico (habilidade 'apoio_aereo'): uma aeronave entra por uma
// borda da tela, sobrevoa a área à frente do tanque, dispara mísseis guiados
// contra os inimigos na tela (repartidos entre eles) e sai pela outra borda.
// Não é corpo físico: não colide, não leva dano. Tudo vem da ficha (def).
//
// acoes: arma(id), disparar(...), alvosNaTela(lista), som(id, x)
// ============================================================================
import { grausParaRad } from './matematica.js';

export class ApoioAereo {
  // xEntrada/xSaida: pontos fora da tela; yBase: altura de referência (do tanque).
  constructor(def, xEntrada, xSaida, yBase) {
    this.def = def;
    this.x0 = xEntrada; this.x1 = xSaida;
    this.x = xEntrada;
    this.yBase = yBase;
    this.y = yBase + def.altura;
    this.t = 0;
    this.disparados = 0;
    this.direcao = xSaida > xEntrada ? 1 : -1;
    this.ativo = true;
    this.alvos = [];
    this.tempoRotor = 0;
  }

  atualizar(dt, alturaChao, acoes) {
    const d = this.def;
    this.t += dt;
    const k = Math.min(1, this.t / d.duracao);
    // Entra rápido, passa mais devagar pelo meio (onde atira) e sai rápido.
    const suave = k < 0.5 ? 0.5 * Math.pow(k * 2, 0.75) : 1 - 0.5 * Math.pow((1 - k) * 2, 0.75);
    this.x = this.x0 + (this.x1 - this.x0) * suave;
    const alvoY = Math.max(this.yBase, alturaChao(this.x)) + d.altura;
    this.y += (alvoY - this.y) * Math.min(1, dt * 2);
    // Rotor: um som curto repetido enquanto voa.
    this.tempoRotor -= dt;
    if (d.somRotor && this.tempoRotor <= 0) { this.tempoRotor = d.intervaloRotor || 0.4; acoes.som(d.somRotor, this.x); }
    // Disparos entre inicioDisparo e fimDisparo (frações do voo).
    const ini = d.inicioDisparo, fim = d.fimDisparo;
    const devidos = k < ini ? 0 : Math.min(d.misseis, Math.floor((k - ini) / (fim - ini) * d.misseis) + 1);
    while (this.disparados < devidos) this.disparar(acoes);
    if (k >= 1) { this.ativo = false; acoes.som(d.somSaida, this.x); }
  }

  disparar(acoes) {
    const d = this.def;
    const arma = acoes.arma(d.arma);
    acoes.alvosNaTela(this.alvos);
    const alvo = this.alvos.length ? this.alvos[this.disparados % this.alvos.length] : null;
    // Sai para baixo e para a frente; o guiamento faz a curva até o alvo.
    const ang = this.direcao === 1 ? -grausParaRad(d.anguloSaida) : Math.PI + grausParaRad(d.anguloSaida);
    const x = this.x, y = this.y - 0.8;
    acoes.disparar(arma, x, y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, 1,
      alvo, grausParaRad(d.curvaMaxima));
    acoes.som(arma.sons && arma.sons.tiro, x);
    this.disparados++;
  }

  // Desenho vetorial: cabine arredondada, cauda, rotor girando, esquis.
  desenhar(ctx, tempo) {
    const a = this.def.aparencia, s = a.tamanho, dir = this.direcao;
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(this.x, this.y);
    ctx.scale(dir * s, s);
    ctx.rotate(-0.08); // nariz levemente para baixo: voando para a frente
    ctx.lineWidth = 0.08;
    ctx.strokeStyle = a.corBorda;
    // cauda
    ctx.fillStyle = a.corCorpo;
    ctx.beginPath();
    ctx.moveTo(-0.8, 0.15); ctx.lineTo(-3.2, 0.35); ctx.lineTo(-3.2, 0.05); ctx.lineTo(-0.8, -0.25);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // estabilizador e rotor de cauda
    ctx.beginPath();
    ctx.moveTo(-2.9, 0.3); ctx.lineTo(-3.4, 0.9); ctx.lineTo(-3.1, 0.9); ctx.lineTo(-2.7, 0.3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const gc = Math.abs(Math.sin(tempo * 50)) * 0.5 + 0.1;
    ctx.fillStyle = a.corRotor;
    ctx.fillRect(-3.3 - 0.05, 0.25 - gc, 0.1, gc * 2);
    // corpo
    ctx.fillStyle = a.corCorpo;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.3, 0.65, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // vidro
    ctx.fillStyle = a.corVidro;
    ctx.beginPath();
    ctx.ellipse(0.65, 0.12, 0.55, 0.38, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // faixa
    ctx.fillStyle = a.corFaixa;
    ctx.fillRect(-1.0, -0.2, 1.2, 0.16);
    // esquis
    ctx.beginPath();
    ctx.moveTo(-0.7, -0.6); ctx.lineTo(-0.8, -0.95); ctx.moveTo(0.6, -0.6); ctx.lineTo(0.7, -0.95);
    ctx.moveTo(-1.2, -0.95); ctx.lineTo(1.2, -0.95); ctx.lineTo(1.45, -0.8);
    ctx.stroke();
    // mastro e rotor principal (pá girando = largura variando)
    ctx.fillStyle = a.corBorda;
    ctx.fillRect(-0.08, 0.6, 0.16, 0.3);
    const g = Math.abs(Math.cos(tempo * 30)) * 2.6 + 0.3;
    ctx.fillStyle = a.corRotor;
    ctx.fillRect(-g, 0.88, g * 2, 0.1);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
