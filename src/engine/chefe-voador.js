// ============================================================================
// CHEFE QUE VOA (v0.36.0; Arara-robô) — corpo, vida e desenho. SEM corpo físico: não encosta em nada, então nunca
// prende nem esmaga o tanque. Herda o corpo do Voador (áreas de acerto em círculos, efeitos, piscar) e usa dos
// chefes os estágios e a escolha de ataques, para a partida tratá-lo como qualquer outro chefe.
// Quem decide o voo e os ataques: src/game/arara.js. Números: data/chefes/ (blocos voo, turbina, bombas...).
//   blindado (no ar): só a fração "blindagem" do dano entra. No chão: dano cheio.
//   TURBINA: alvo próprio, com vida própria; quebrou, ele cai.
// ============================================================================
import { Voador } from './voador.js';
import { Chefe } from './chefe.js';
import { limitar } from './matematica.js';
import { atualizarModificadores, multiplicador } from './modificadores.js';
import './arte-chefe-arara.js';   // registra o desenho 'arara'

export const VIRADA = 7;   // velocidade da virada do corpo (lado por segundo): de um lado ao outro leva 2 / 7 = 0,29 s

export class ChefeVoador extends Voador {
  constructor(ficha, x, y, equipe) {
    super(ficha, x, y, equipe);
    this.voador = false;          // para a partida ele é um chefe, não um inimigo comum que voa
    this.chefe = this.semCorpo = this.desenhoProprio = true;
    this.estagio = 0; this.invocados = []; this.recargas = Object.create(null);
    this.blindado = true;
    this.anguloAlvo = 0;          // só para a apresentação (quem tem canhão ergue o canhão)
    this.estado = 'chega'; this.te = 0; this.t = 0;
    this.lado = this.direcao;     // direcao com a virada suave (-1 a 1), só para o desenho
    this.hw = ficha.chassi.largura / 2; this.hh = ficha.chassi.altura / 2;
    this.xCamera = x;             // o que a câmera olha (ela não corre atrás do vai e vem inteiro)
    this.pose = { ...REPOUSO };
  }
  get fechado() { return this.blindado && this.vivo; }
  get noAr() { return this.estado !== 'chao' && this.estado !== 'levanta' && !this.caiu; }
  get ataques() { return Object.getOwnPropertyDescriptor(Chefe.prototype, 'ataques').get.call(this); }
  mudar(estado) { this.estado = estado; this.te = 0; this.de = { x: this.x, y: this.y, angulo: this.angulo }; }

  receberDano(d) {
    if (!this.fechado) return super.receberDano(d);
    const real = super.receberDano(d * this.ficha.blindagem);
    this.piscar = 0;              // blindado não pisca: solta faísca e som de metal (o jogo cuida)
    this.bateuNaBlindagem = true;
    return real;
  }
  empurrar() { /* grande demais para um empurrão */ }
  aplicarImpulso() {}

  atualizar(dt) {
    super.atualizar(dt);
    this.lado = limitar(this.lado + Math.sign(this.direcao - this.lado) * dt * VIRADA, -1, 1);
  }
  atualizarIA(dt, alvo, acoes) {
    if (!this.vivo) return;
    const dr = this.mods.length ? dt * multiplicador(this, 'recargaMult') : dt;   // Apagão (v0.37.0)
    for (const k in this.recargas) this.recargas[k] -= dr;
    this.verificarEstagio(acoes);
  }

  // Distância de um ponto até o corpo (explosões).
  distanciaAte(px, py) {
    const k = this.k, c = Math.cos(this.angulo), s = Math.sin(this.angulo);
    const dx = (px - this.x) * this.direcao, dy = py - this.y, lx = dx * c + dy * s, ly = -dx * s + dy * c;
    let m = Infinity;
    for (const a of this.ficha.acerto) m = Math.min(m, Math.hypot(lx - a.x * k, ly - a.y * k) - a.raio * k);
    return Math.max(0, m);
  }
}
// dos chefes, sem repetir código
for (const k of ['defEstagio', 'invocadosVivos', 'mult', 'verificarEstagio', 'escolherAtaque']) Object.defineProperty(ChefeVoador.prototype, k, Object.getOwnPropertyDescriptor(Chefe.prototype, k));

// Pose do boneco em repouso (campos de desenharArara, arte-arara.js).
const REPOUSO = { t: 0, asa: -0.2, asaLonge: -0.2, bico: 0.1, cabeca: 0, cauda: 0, perna: 0, turbina: 0.6, raio: 0.2, bomba: true, garraAberta: false, apagada: false, sobe: 0, clarao: 0 };

export class Turbina {
  constructor(ficha, dono, vida) {
    this.ficha = ficha; this.dono = dono; this.equipe = dono.equipe;
    this.desenhoProprio = true;
    this.vidaMax = this.vida = vida; this.vivo = true; this.chassi = true;
    this.mods = []; this.dados = {}; this.multDano = 1; this.piscar = 0; this.tomouDano = false;
    this.hw = this.hh = ficha.raio; this.vx = 0; this.estado = 'chega';
    this.seguir();
  }
  seguir() { this.dono.noMundo(this.ficha.lugar, this); }
  contem(px, py, m) { return this.vivo && Math.hypot(px - this.x, py - this.y) < this.ficha.raio + m; }
  distanciaAte(px, py) { return Math.max(0, Math.hypot(px - this.x, py - this.y) - this.ficha.raio); }
  receberDano(d) {
    if (!this.vivo) return 0;
    this.vida -= d; this.tomouDano = true; this.piscar = 0.15;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return d;
  }
  empurrar() {}
  aplicarImpulso() {}
  destruir() { this.chassi = null; this.vivo = false; }
  atualizar(dt) { this.piscar -= dt; if (this.mods.length) atualizarModificadores(this, dt); this.seguir(); }
}
