// ============================================================================
// TENTÁCULO (motor, v0.32.0) — braço comprido que sai de trás da pista, no molde da torre e do voador:
// sem corpo físico; os tiros o acertam (contem) e as explosões o danificam (receberDano).
// A base fica embaixo, escondida atrás do tabuleiro, e pode deslizar por lá. O corpo é uma corrente de
// fatias: cada POSE diz o ângulo de cada fatia, e o movimento é a passagem de uma pose para outra, com a
// ponta atrasada em relação à base (peso).
//   alto      balança devagar no alto
//   recuo     joga o corpo para trás, preparando a pancada
//   caido     em arco por cima da mureta, com a ponta deitada no asfalto
//   mole      derrubado: sem força
// Estados: 'chega' -> 'alto' -> 'aviso' -> 'desce' -> 'caido' -> 'sobe' -> 'alto' ... 'morto' (escorrega e some)
// Quem decide quando e onde é o jogo (src/game/tentaculos.js). Números: bloco "tentaculos" da ficha do chefe.
// ============================================================================
import { grausParaRad, limitar } from './matematica.js';
import { multiplicador, atualizarModificadores } from './modificadores.js';
import { arteDe } from './arte-veiculo.js';
import { desenharTentaculo } from './arte-imagem.js';

const suave = (k) => { k = limitar(k, 0, 1); return k * k * (3 - 2 * k); };
const mistura = (a, b, k) => a + (b - a) * k;

// Ângulo (graus) da fatia na fração s do comprimento; 90 = para cima, 0 = para o lado da ponta.
const POSES = {
  alto: (s, t, f) => 97 - 78 * Math.pow(s, 2.1) + (4 + 26 * s) * Math.sin(t * 1.25 + f - 2.4 * s) * (0.25 + s),
  recuo: (s) => 104 + 34 * Math.sin(Math.PI * Math.min(1, s * 1.15)) - 88 * Math.pow(s, 3),
  caido: (s) => (s < 0.5 ? 92 - 124 * suave(s / 0.5) : -32 + 32 * suave((s - 0.5) / 0.2)),
  mole: (s, t, f) => 90 - 190 * Math.pow(s, 1.5) + 10 * s * Math.sin(t * 7 + f)
};

export class Tentaculo {
  constructor(ficha, chefe, x, equipe, vez) {
    this.tentaculo = true;
    this.ficha = ficha;                 // bloco "tentaculos" (vida, danoDrone, tempos...)
    this.dono = chefe;
    this.equipe = equipe;
    this.vez = vez;                     // 0, 1, 2: onde ele fica e com quem se alterna
    this.bx = x;                        // base (escondida atrás da pista)
    this.lado = -1;                     // para onde a ponta vai (-1 = esquerda)
    this.vidaMax = this.vida = ficha.vida;
    this.vivo = true;
    this.chassi = true;                 // "presente no mundo", como na torre
    this.mods = []; this.dados = {}; this.multDano = 1;
    this.piscar = 0; this.tomouDano = false;
    this.estado = 'chega'; this.t = 0;
    this.fase = vez * 2.1; this.tempo = 0;
    this.espera = 0;                    // quanto balança antes de poder avisar
    this.alvoX = x;                     // onde a pancada cai (travado no aviso)
    this.funda = ficha.fundo;           // quanto está afundado (0 = no lugar)
    this.hw = this.hh = 1.2; this.vx = 0;
    const d = arteDe(chefe.ficha).d.tentaculo, e = arteDe(chefe.ficha).e;
    this.n = d.cortes.length - 1;
    this.comp = Array.from({ length: this.n }, (_, i) => (d.cortes[i + 1] - d.cortes[i]) * e);
    this.meia = d.meias.map((m) => m * e);
    const total = this.comp.reduce((a, b) => a + b, 0);
    let s = 0;
    this.s = this.comp.map((c) => { const m = (s + c / 2) / total; s += c; return m; });
    this.angulos = this.s.map((q) => POSES.alto(q, 0, this.fase));
    this.de = this.angulos.slice();     // de onde a passagem de pose começou
    this.fatias = Array.from({ length: this.n + 1 }, () => ({ x: 0, y: 0, a: 0 }));   // a última é a ponta
    this.corte = 0;                     // primeira fatia desenhada na frente da mureta
    this.x = x; this.y = 0;
    this.alcance = this.medirAlcance();
  }

  get arte() { return arteDe(this.dono.ficha); }
  get pronta() { return this.vivo && this.estado === 'alto' && this.t >= this.espera; }
  get noChao() { return this.estado === 'caido'; }

  // Distância da base até o meio da garra, na pose caída.
  medirAlcance() { let x = 0; for (let i = 0; i < this.n; i++) x += Math.cos(grausParaRad(POSES.caido(this.s[i]))) * this.comp[i] * (i === this.n - 1 ? 0.35 : 1); return x; }

  mudar(estado) { this.estado = estado; this.t = 0; for (let i = 0; i < this.n; i++) this.de[i] = this.angulos[i]; }

  // Passagem da pose guardada para a nova; k de 0 a 1; atraso = quanto a ponta demora mais que a base.
  passar(pose, k, atraso, forma) {
    for (let i = 0; i < this.n; i++) {
      const u = limitar(k * (1 + atraso) - atraso * this.s[i], 0, 1);
      this.angulos[i] = mistura(this.de[i], POSES[pose](this.s[i], this.tempo, this.fase), forma ? forma(u) : suave(u));
    }
  }

  // Começa o aviso: daqui em diante a pancada cai em alvoX.
  avisar(x) { this.alvoX = x; this.bxDe = this.bx; this.mudar('aviso'); }

  // ritmo > 1 = mais rápido (estágios). O aviso nunca encurta. Devolve 'bateu' no quadro da pancada.
  atualizar(dt, ritmo, alturaEm) {
    const F = this.ficha;
    this.piscar -= dt;
    if (this.mods.length) atualizarModificadores(this, dt);
    if (this.mods.length) ritmo *= multiplicador(this, 'ritmoMult');
    this.tempo += dt * (this.vivo ? 1 : 1.6);
    this.t += this.estado === 'alto' && this.mods.length ? dt * multiplicador(this, 'recargaMult') : dt;   // Apagão (v0.37.0): só a espera fica mais lenta
    let evento = null, tremida = 0;
    switch (this.estado) {
      case 'chega':
        this.funda = F.fundo * (1 - suave(this.t / F.subirDaAgua));
        this.passar('alto', 1, 0);
        if (this.t >= F.subirDaAgua) { this.funda = 0; this.mudar('alto'); }
        break;
      case 'alto': this.passar('alto', Math.min(1, this.t * 2), 0.2); break;
      case 'aviso': {
        this.bx = mistura(this.bxDe, this.alvoX - this.lado * this.alcance, suave(this.t / (F.aviso * 0.8)));
        this.passar('recuo', this.t / F.aviso, 0.25);
        if (this.t >= F.aviso) { this.bx = this.alvoX - this.lado * this.alcance; this.mudar('desce'); }
        break;
      }
      case 'desce':       // cai acelerando, a ponta por último
        this.passar('caido', this.t / F.descida, 0.35, (u) => Math.pow(u, 2.4));
        if (this.t >= F.descida) { this.mudar('caido'); evento = 'bateu'; }
        break;
      case 'caido':
        this.passar('caido', 1, 0);
        tremida = 9 * Math.exp(-this.t * 7) * Math.sin(this.t * 60);
        if (this.t >= F.caido / Math.max(1, ritmo * 0.9)) this.mudar('sobe');
        break;
      case 'sobe':
        this.passar('alto', this.t * ritmo / F.subida, 0.4);
        if (this.t * ritmo >= F.subida) { this.mudar('alto'); this.espera = (F.balancar[0] + Math.random() * (F.balancar[1] - F.balancar[0])) / ritmo; }
        break;
      case 'morto': {     // amolece e escorrega para trás da ponte
        this.passar('mole', this.t / 0.9, 0.3);
        const u = Math.max(0, this.t - 0.45);
        this.funda = Math.min(F.fundo, 0.5 * 26 * u * u);
        if (!this.caiu && this.funda > F.fundo * 0.55) { this.caiu = true; evento = 'agua'; }
        if (this.funda >= F.fundo) { this.chassi = null; evento = evento || 'sumiu'; }
        break;
      }
    }
    this.montar(alturaEm, tremida);
    return evento;
  }

  // Posições das fatias a partir dos ângulos. Na pancada, o corpo acompanha a pista (ladeira) e nunca entra nela.
  montar(alturaEm, tremida) {
    const F = this.ficha, L = this.fatias, chao = this.estado === 'desce' || this.estado === 'caido' || this.estado === 'sobe', by = alturaEm(this.bx) - F.profundidade - this.funda;
    const rampa = Math.atan2(alturaEm(this.bx + 3) - alturaEm(this.bx - 3), 6);
    let x = this.bx, y = by;
    this.corte = this.n;
    const topo = alturaEm(this.bx) + F.mureta;
    for (let i = 0; i < this.n; i++) {
      const p = L[i], a = grausParaRad(this.angulos[i] + tremida * this.s[i]) ;
      p.x = x; p.y = y;
      if (this.corte === this.n && y >= topo) this.corte = i;
      x += Math.cos(a) * this.lado * this.comp[i];
      y += Math.sin(a) * this.comp[i] + (chao ? Math.cos(a) * this.lado * this.comp[i] * Math.tan(rampa) : 0);
      if (chao && i > 5) y = Math.max(y, alturaEm(x) + this.meia[i] * 0.62 + F.pousar);
    }
    L[this.n].x = x; L[this.n].y = y;
    for (let i = 0; i < this.n; i++) L[i].a = Math.atan2(L[i + 1].y - L[i].y, L[i + 1].x - L[i].x);
    // ponto que a mira procura: mais perto da garra quando está caído
    const m = L[Math.round(this.n * (this.noChao ? 0.72 : 0.6))];
    this.x = m.x; this.y = m.y;
  }

  // Distância do ponto até o corpo (a parte que aparece): 0 = encostado no meio dele.
  distanciaAte(px, py, descontar) {
    const L = this.fatias;
    let melhor = Infinity;
    for (let i = Math.min(this.corte, this.n); i < this.n; i++) {
      const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = b.y - a.y, k = limitar(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(px - a.x - dx * k, py - a.y - dy * k) - (descontar ? this.meia[i] * 0.9 : 0);
      if (d < melhor) melhor = d;
    }
    return melhor;
  }
  contem(px, py, m) { return this.vivo && this.estado !== 'morto' && this.distanciaAte(px, py, true) < m; }

  receberDano(d) {
    if (!this.vivo) return 0;
    const real = d * multiplicador(this, 'danoRecebidoMult');
    this.vida -= real;
    this.tomouDano = true;
    this.piscar = 0.08;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return real;
  }
  aplicarImpulso() { /* preso embaixo da ponte */ }
  empurrar() { /* preso embaixo da ponte */ }
  destruir() { this.chassi = null; this.vivo = false; }

  // atras = a parte escondida pela mureta e pelo tabuleiro (desenhada antes deles).
  desenhar(ctx, atras, corDano) {
    const F = this.ficha, pisca = this.piscar > 0 && corDano ? { cor: corDano, alfa: this.dono.ficha.piscarDano.intensidade } : null;
    if (atras) desenharTentaculo(ctx, this.arte, this.fatias, 0, this.corte, this.lado, pisca, F.sobra);
    else desenharTentaculo(ctx, this.arte, this.fatias, this.corte, this.n, this.lado, pisca, F.sobra);
  }
}
