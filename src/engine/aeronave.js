// ============================================================================
// AERONAVE (v0.54.0): veículo do jogador que VOA (ficha com o bloco "voo"; o Pelicano). É um Veiculo com corpo físico, sem rodas e
// sem peso: bate no que for alto, leva tiro como um tanque e nunca capota. acelerar() e subir() dizem para onde ir; o voo tem inércia
// e fica entre voo.altura[0] e voo.altura[1] metros do chão. guia = quem manda no voo por um instante (arrancada e mergulho).
// ============================================================================
import { planck } from './fisica.js';
import { Veiculo } from './veiculo.js';
import { Suporte } from './suporte.js';
import { grausParaRad, limitar } from './matematica.js';
import { multiplicador } from './modificadores.js';

export class Aeronave extends Veiculo {
  constructor(mundo, ficha, arma, x, yChao, direcao, equipe) {
    super(mundo, ficha, arma, x, yChao, direcao, equipe);
    this.voa = true;
    this.mandoX = this.mandoY = 0;
    this.guia = null;              // { vx, vy, livre }: livre = sem o limite de altura
    this.inclina = 0;
    this.guarda = null;            // altura guardada quando ninguém sobe nem desce
    this.pose = { x, y: 0, angulo: 0 };
    this.anguloVentre = 0;         // para onde o canhão de baixo aponta (o copiloto escreve)
    const c = this.chassi;
    c.setGravityScale(0); c.setFixedRotation(true);
    c.setTransform(new planck.Vec2(x, yChao + ficha.voo.comeco), 0);
  }
  get capotado() { return false; }
  get precisaDesvirar() { return false; }
  get vy() { return this.chassi ? this.chassi.getLinearVelocity().y : 0; }
  corpo() { const q = this.pose; q.x = this.x; q.y = this.y; q.angulo = this.inclina; return q; }
  acelerar(m) { this.mandoX = limitar(m, -1, 1); if (m && this.chassi) this.chassi.setAwake(true); }
  subir(m) { this.mandoY = limitar(m, -1, 1); }

  // Chão embaixo dele (o ponto mais alto de ponta a ponta).
  chao() {
    if (!this.terreno) return this.y - this.ficha.voo.comeco;
    let h = -Infinity;
    for (let k = -1; k <= 1.01; k += 0.25) h = Math.max(h, this.terreno.alturaEm(this.x + k * this.hw));
    return h;
  }
  get alturaDoChao() { return this.y - this.chao(); }

  atualizar(dt, janelaDano) {
    super.atualizar(dt, janelaDano);
    if (this.chassi) this.voar(dt);
  }
  voar(dt) {
    const V = this.ficha.voo, g = this.guia, v = this.chassi.getLinearVelocity(), h = this.alturaDoChao;
    const lento = this.mods.length ? multiplicador(this, 'velocidadeMult') : 1;
    let tx = g ? g.vx : this.mandoX * this.ficha.motor.velocidade * lento, ty = g ? g.vy : this.mandoY * V.subida * lento;
    // sem ninguém subir nem descer, ele guarda a altura e acompanha o morro
    if (g || this.mandoY) this.guarda = null; else { if (this.guarda === null && Math.abs(v.y) < 1.5) this.guarda = h; if (this.guarda !== null) ty = limitar((this.guarda - h) * 1.6, -V.subida * 0.6, V.subida * 0.6); }
    // chegando perto do limite de altura ele freia; fora dele, volta sozinho (morro que sobe, empurrão)
    const quer = ty;
    if (!g || !g.livre) ty = limitar(ty, (V.altura[0] - h) * 5, (V.altura[1] - h) * 5);
    const k = 1 - Math.exp(-(g ? 14 : V.resposta) * dt);
    this.chassi.setLinearVelocity(new planck.Vec2(v.x + (tx - v.x) * k, v.y + (ty - v.y) * (ty !== quer ? Math.max(k, 1 - Math.exp(-14 * dt)) : k)));
    const max = grausParaRad(V.inclinar), alvo = g && g.angulo !== undefined ? g.angulo
      : limitar(-v.x / this.ficha.motor.velocidade * max + v.y / V.subida * max * 0.7, -max * 1.5, max * 1.5);
    this.inclina += (alvo - this.inclina) * (1 - Math.exp(-(g ? 12 : 5) * dt));
  }
  // Com o Jogador 2 no banco do copiloto ele aguenta mais: quem cuida do escudo e do conserto pode ser uma criança.
  receberDano(d, ...resto) { return super.receberDano(this.emDupla ? d * this.ficha.voo.danoEmDupla : d, ...resto); }
  desvirar() { /* nunca capota */ }
}

// O COPILOTO: ocupa o lugar do drone (mesmas habilidades, energia e mira), mas mora dentro da aeronave. Quem o desenha é ela.
export class Copiloto extends Suporte {
  constructor(ficha, arma, nave) {
    super(ficha, arma);
    this.nave = nave; this.tripulante = true;
    const eu = this, a = nave.arte.ventre;
    this.arteC = {
      inclina: 0, lado: 1, arma: a, portinha: null, extensao: { hw: 0, cima: 0, baixo: 0 },
      atualizar() { this.inclina = nave.inclina; this.lado = nave.direcao; }, continuar() {}, preaquecer() { return []; },
      marcarTiro(arma) { nave.anim.recuoVentre = 1; nave.anim.claraoVentre = arma.disparo.clarao ? arma.disparo.clarao.tempo : 0; nave.anim.defClarao = arma.disparo.clarao; }, desenhar() {}
    };
    this.artes = { get uso() { return eu.arteC; }, esperando: () => false, pintado: null };
    this.seguir();
  }
  criarArtes() { return null; }
  seguir() { const n = this.nave; this.x = n.x; this.y = n.y; }
  manterNaTela() { /* a câmera cuida da aeronave */ }
  contem(px, py, m) { return this.nave.contem(px, py, m); }
  get pulso() { return 1; }
  atualizar(dt) { this.seguir(); super.atualizar(dt); this.nave.anguloVentre = this.angulo; }
  desenhar() { /* desenhado pela aeronave */ }
}

// O veículo certo para a ficha.
export function criarVeiculo(mundo, ficha, ...resto) { return ficha.voo && !ficha.chefe && ficha.tripulante ? new Aeronave(mundo, ficha, ...resto) : new Veiculo(mundo, ficha, ...resto); }
export function criarSuporte(ficha, arma, veiculo) { return ficha.dentroDe ? new Copiloto(ficha, arma, veiculo) : new Suporte(ficha, arma); }
