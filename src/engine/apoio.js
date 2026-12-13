// ============================================================================
// APOIO AÉREO genérico (habilidade 'apoio_aereo'): uma aeronave entra por uma
// borda da tela, sobrevoa a área à frente do tanque, dispara mísseis guiados
// contra os inimigos na tela (repartidos entre eles) e sai pela outra borda.
// Não é corpo físico: não colide, não leva dano. Tudo vem da ficha (def).
//
// acoes: arma(id), disparar(...), alvosNaTela(lista), som(id, x)
// ============================================================================
import { grausParaRad } from './matematica.js';
import { ArteHelicoptero } from './arte-aereos.js';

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
    // Rotor antigo (som curto repetido a cada intervaloRotor). O rotor contínuo
    // (somRotorContinuo) é tocado pela partida, que sabe a distância até a câmera.
    this.tempoRotor -= dt;
    if (d.somRotor && d.intervaloRotor && this.tempoRotor <= 0) { this.tempoRotor = d.intervaloRotor || 0.4; acoes.som(d.somRotor, this.x); }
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
    // Desenho em partes (src/engine/arte-aereos.js), peças em cache por ficha.
    if (!this.arte) this.arte = new ArteHelicoptero(this.def, this.def.nome);
    this.arte.desenhar(ctx, this, tempo);
  }
}
