// ============================================================================
// CORPO DO TUBARÃO-ROBÔ (v0.55.0) — um chefe sem corpo físico (chefe-voador.js) que também muda de DISTÂNCIA: vem do fundo da tela.
//   vista  'lado' ou 'frente';  vira 0 a 1: do perfil até de frente;  abre 0 a 1: a boca
//   tam    metros por unidade do desenho;  azul 0 a 1: cor da água (longe);  intocavel: longe demais, nada o acerta
// A BOCA é um alvo separado: só existe aberta e perto, e dá dano multiplicado (ficha.boca.dano). Quem decide tudo: src/game/tubarao.js.
// ============================================================================
import { ChefeVoador } from './chefe-voador.js';
import { atualizarModificadores } from './modificadores.js';
import './arte-chefe-tubarao.js';   // registra o desenho 'tubarao'

const lugar = { x: 0, y: 0 };

export class ChefeTubarao extends ChefeVoador {
  constructor(ficha, x, y, equipe) {
    super(ficha, x, y, equipe);
    this.vista = 'lado'; this.vira = 0; this.abre = 0; this.nado = 0; this.alfa = 1; this.azul = 0; this.zonzo = false; this.intocavel = false;
    this.tam = ficha.visual.escala;
  }
  // Voador usa k como tamanho do corpo
  get k() { return this.tam || 1; }
  set k(v) { /* o tamanho é o "tam" */ }
  contem(px, py, m) {
    if (this.intocavel) return false;
    return this.vista === 'lado' ? super.contem(px, py, m) : Math.hypot(px - this.x, py - this.y) < this.ficha.acertoFrente * this.tam + m;
  }
  distanciaAte(px, py) {
    if (this.intocavel) return Infinity;
    return this.vista === 'lado' ? super.distanciaAte(px, py) : Math.max(0, Math.hypot(px - this.x, py - this.y) - this.ficha.acertoFrente * this.tam);
  }
  receberDano(d) { return this.intocavel ? 0 : super.receberDano(d); }
  receberNaBoca(d) {
    const b = this.blindado; this.blindado = false;
    const real = super.receberDano(d * this.ficha.boca.dano); this.blindado = b;
    return real;
  }
}

export class Boca {
  constructor(ficha, dono) {
    this.ficha = ficha; this.dono = dono; this.equipe = dono.equipe; this.desenhoProprio = this.pontoFraco = this.semBarra = true;
    this.vidaMax = this.vida = 1; this.vivo = false; this.chassi = true; this.mods = dono.mods; this.dados = {}; this.multDano = 1; this.piscar = 0; this.tomouDano = false;
    this.vx = 0; this.estado = 'voo'; this.levou = 0; this.arma = null; this.seguir();
  }
  get aberta() { const c = this.dono; return c.vivo && !!c.chassi && !c.intocavel && c.abre > 0.3; }
  seguir() { const c = this.dono; c.arte.boca(c, lugar); this.x = lugar.x; this.y = lugar.y; this.hw = this.hh = this.ficha.raio * c.tam * (c.vista === 'lado' ? this.ficha.lado : 1); }
  contem(px, py, m) { return this.vivo && Math.hypot(px - this.x, py - this.y) < this.hw + m; }
  distanciaAte(px, py) { return Math.max(0, Math.hypot(px - this.x, py - this.y) - this.hw); }
  receberDano(d) {
    if (!this.vivo) return 0;
    const real = this.dono.receberNaBoca(d);
    this.levou += real; this.ultima = this.arma; this.piscar = 0.12; this.tomouDano = true;
    return real;
  }
  empurrar() {}
  aplicarImpulso() {}
  destruir() { this.chassi = null; this.vivo = false; }
  atualizar(dt) { this.piscar -= dt; this.seguir(); this.vivo = this.aberta && !!this.chassi; }
}

// Torpedo dele: lento, vai atrás do jogador e pode ser destruído.
export class TorpedoMau {
  constructor(ficha, dono, x, y, ang, vida) {
    this.ficha = ficha; this.dono = dono; this.equipe = dono.equipe; this.desenhoProprio = this.semBarra = true;
    this.vidaMax = this.vida = vida; this.vivo = true; this.chassi = true; this.mods = []; this.dados = {}; this.multDano = 1; this.piscar = 0; this.tomouDano = false;
    this.x = x; this.y = y; this.ang = ang; this.t = 0; this.vx = this.vy = 0; this.hw = this.hh = ficha.raio; this.estado = 'voo'; this.torpedo = true;
  }
  contem(px, py, m) { return this.vivo && Math.hypot(px - this.x, py - this.y) < this.hw + m; }
  distanciaAte(px, py) { return Math.max(0, Math.hypot(px - this.x, py - this.y) - this.hw); }
  receberDano(d) { if (!this.vivo) return 0; this.vida -= d; this.piscar = 0.12; this.tomouDano = true; if (this.vida <= 0) { this.vida = 0; this.vivo = false; } return d; }
  empurrar() {}
  aplicarImpulso() {}
  destruir() { this.chassi = null; this.vivo = false; }
  atualizar(dt) { this.t += dt; this.piscar -= dt; if (this.mods.length) atualizarModificadores(this, dt); }
}
