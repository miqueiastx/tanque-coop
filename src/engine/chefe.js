// ============================================================================
// CHEFÃO genérico: um Veiculo (mesmos campos de ficha) + comportamento de chefe
// lido da ficha (data/chefes/). O motor não conhece nenhum chefe específico.
//
// Ataques reutilizáveis (ficha: lista "ataques", cada um com tipo, peso, recarga):
//   rajada        -> N tiros seguidos com intervalo e imprecisão
//   bomba_gigante -> projétil em arco alto; aviso no chão antes do impacto
//   invocar       -> chama inimigos de uma ficha (veículo ou torre), com limite de vivos
// Movimento (ficha: "movimento"): anda até a distância preferida; com fixo: true
// fica parado onde caiu (ex.: bunker); com tempoVirar, vira para o tanque se ele
// ficar pelas costas esse tanto de segundos.
// OLHO (v0.32.0, ficha: "olho"; Polvo): fechado = blindado (só a fração "blindagem" do dano entra) e atacando;
// aberto = dano cheio e nenhum ataque. Quem abre e fecha é o jogo (src/game/tentaculos.js, com abrirOlho).
// movimento.preso: ao tocar o chão, a base fica presa nele, na inclinação do lugar (assentar).
// Estágios por vida (ficha: "estagios"): multiplicadores e/ou outra lista de ataques.
//
// O jogo entrega um objeto "acoes" com o que o chefe pode fazer no mundo:
//   gravidade, alturaEm(x), agora(), disparar(arma, x, y, vx, vy, mult),
//   efeitoDisparo(x, y, ang, arma), aviso(x, y, raio, inicio, fim, cor, som),
//   invocar(tipo, x, chefe) -> veículo ou null, som(id, x), mudouEstagio(def)
// ============================================================================
import { Veiculo } from './veiculo.js';
import { grausParaRad, aleatorioEntre, anguloBalistico } from './matematica.js';
import { multiplicador } from './modificadores.js';

export const TIPOS_ATAQUE = ['rajada', 'bomba_gigante', 'invocar'];

const tmp = { x: 0, y: 0 };
const PASSO_PREVISAO = 1 / 60;
const TEMPO_TUBO = 0.42;   // s antes do lançamento em que o morteiro para de trocar de lado (virar inteiro leva 0,35 s)

export class Chefe extends Veiculo {
  constructor(mundo, ficha, armas, x, yChao, direcao, equipe) {
    super(mundo, ficha, armas[ficha.canhao.arma], x, yChao, direcao, equipe);
    this.chefe = true;
    this.armas = armas;
    this.estagio = 0;             // 0 = normal; 1 = primeiro estágio da lista...
    this.ataque = null;           // ataque em andamento
    this.pausa = ficha.comportamento.primeiroAtaque;
    this.recargas = Object.create(null);
    this.invocados = [];
    this.variantes = Object.create(null);
    this.travado = 0;             // segundos tentando andar sem sair do lugar
    this.destravando = 0;
    this.destravadas = 0;         // quantas vezes precisou destravar (diagnóstico)
    this.olho = 0; this.olhoAlvo = ficha.olho ? 0 : -1;   // -1 = este chefe não tem olho
    this.contagemAtaques = { rajada: 0, bomba_gigante: 0, invocar: 0 };
  }

  get fechado() { return this.olhoAlvo === 0; }
  abrirOlho(sim) { this.olhoAlvo = sim ? 1 : 0; }

  receberDano(d) {
    if (!this.fechado || !this.vivo) return super.receberDano(d);
    const real = super.receberDano(d * this.ficha.olho.blindagem);
    this.piscar = 0;                 // blindado não pisca de vermelho: solta faísca e som de metal (o jogo cuida)
    this.bateuNaBlindagem = true;
    return real;
  }

  atualizar(dt, janela) {
    super.atualizar(dt, janela);
    const o = this.ficha.olho;
    if (o) { const p = dt / o.transicao; this.olho = this.olho < this.olhoAlvo ? Math.min(1, this.olho + p) : Math.max(this.olhoAlvo, this.olho - p); }
  }

  // Preso no chão (movimento.preso): assim que a base encosta, vira parte do lugar, deitada na inclinação dele.
  assentar(alturaEm) {
    if (!this.ficha.movimento.preso || this.assentado || !this.chassi) return false;
    const r = this.ficha.rodas, m = this.ficha.chassi.largura / 2, x = this.x, a = alturaEm(x - m), b = alturaEm(x + m), ang = Math.atan2(b - a, 2 * m);
    const y = (a + b) / 2 + (r.raio - r.alturaY) / Math.cos(ang);
    if (this.y > y + 0.03) return false;
    const V = this.chassi.getPosition().constructor, zero = new V(0, 0), ca = Math.cos(ang), sa = Math.sin(ang);
    const por = (c, lx, ly) => { c.setLinearVelocity(zero); c.setAngularVelocity(0); c.setTransform(new V(x + lx * ca - ly * sa, y + lx * sa + ly * ca), ang); c.setType('static'); };
    por(this.chassi, 0, 0);
    this.rodas.forEach((c, i) => por(c, r.posicoesX[i], r.alturaY));
    return this.assentado = true;
  }

  get temMorteiro() {
    const v = this.ficha.visual;
    return !!(v && (v.imagem ? v.imagem.morteiro : v.morteiro));
  }

  // Chefe desenhado por imagem (visual.imagem): os tiros saem da boca do canhão da vez
  // (eles se alternam entre os canhões que atiram), no lugar certo do desenho.
  pontaCano(saida) {
    const a = this.arte;
    if (!a.bocaCanhao) return super.pontaCano(saida);
    return a.pontoNoMundo(this, a.bocaCanhao(this, this._loc || (this._loc = { x: 0, y: 0 })), saida);
  }

  // Boca do morteiro (visual.morteiro) no mundo; qual = número da bomba (morteiro com dois tubos).
  bocaMorteiro(saida, qual = 0) {
    const loc = this.arte.bocaMorteiro(this._boca || (this._boca = { x: 0, y: 0 }), qual, this);
    const lx = loc.x * this.direcao, ca = Math.cos(this.angulo), sa = Math.sin(this.angulo);
    saida.x = this.x + lx * ca - loc.y * sa;
    saida.y = this.y + lx * sa + loc.y * ca;
    return saida;
  }

  get defEstagio() { return this.estagio > 0 ? this.ficha.estagios[this.estagio - 1] : null; }
  mult(nome) { const e = this.defEstagio; return e && e[nome] !== undefined ? e[nome] : 1; }

  // Lista de ataques valendo agora: a do estágio mais recente que tiver uma.
  get ataques() {
    for (let i = this.estagio; i > 0; i--) {
      const e = this.ficha.estagios[i - 1];
      if (e.ataques) return e.ataques;
    }
    return this.ficha.ataques;
  }

  get invocadosVivos() {
    let n = 0;
    for (let i = this.invocados.length - 1; i >= 0; i--) {
      if (this.invocados[i].vivo) n++; else this.invocados.splice(i, 1);
    }
    return n;
  }

  // Uma cópia da arma com o raio de explosão multiplicado (estágio 2 etc.).
  armaDe(id, escalaRaio) {
    const base = this.armas[id];
    const k = escalaRaio || 1;
    if (k === 1) return base;
    const chave = id + '@' + k;
    if (!this.variantes[chave]) this.variantes[chave] = { ...base, raioExplosao: base.raioExplosao * k };
    return this.variantes[chave];
  }

  // ------------------------------------------------------------------ IA
  atualizarIA(dt, alvo, acoes) {
    if (!this.vivo) return;
    this.verificarEstagio(acoes);
    this.mover(dt, alvo);
    const dr = this.mods.length ? dt * multiplicador(this, 'recargaMult') : dt;   // Apagão (v0.37.0): só o descanso entre ataques fica mais lento
    for (const k in this.recargas) this.recargas[k] -= dr;
    if (this.olhoAlvo === 1) { this.ataque = null; this.pausa = Math.max(this.pausa, 1); return; }   // olho aberto: não ataca
    if (this.ataque) { this.continuarAtaque(dt, alvo, acoes); return; }
    this.pausa -= dr;
    if (this.pausa > 0 || !alvo.vivo) return;
    const def = this.escolherAtaque(alvo);
    if (def) {
      this.ataque = { def, t: 0, feitos: 0, proximo: 0, bombas: null };
      // Vai atirar de canhão com o alvo atrás: vira antes (v0.36.1), senão o tiro sairia da boca para trás.
      if (def.tipo === 'rajada' && this.ficha.movimento.tempoVirar !== undefined && (alvo.x - this.x) * this.direcao < 0) { this.virar(); this.costas = 0; }
      this.contagemAtaques[def.tipo]++;
    }
  }

  verificarEstagio(acoes) {
    const lista = this.ficha.estagios || [];
    const prox = lista[this.estagio];
    if (prox && this.vida / this.vidaMax <= prox.vidaAbaixo) {
      this.estagio++;
      if (acoes.mudouEstagio) acoes.mudouEstagio(prox, this);
    }
  }

  // Aproxima até a distância preferida e mantém. Se travar, dá ré um pouco.
  mover(dt, alvo) {
    const m = this.ficha.movimento;
    const dx = alvo.x - this.x;
    const dist = Math.abs(dx);
    // Tanque pelas costas por mais de "tempoVirar" segundos: o chefe vira para ele.
    if (m.tempoVirar !== undefined && dx * this.direcao < 0) {
      this.costas = (this.costas || 0) + dt;
      if (this.costas >= m.tempoVirar) { this.virar(); this.costas = 0; }
    } else this.costas = 0;
    if (m.fixo) { this.acelerar(0); return; }
    let dir = 0;
    if (dist > m.distanciaPreferida + m.tolerancia) dir = Math.sign(dx);
    else if (dist < m.distanciaPreferida - m.tolerancia && m.recuar) dir = -Math.sign(dx);
    if (this.destravando > 0) {
      this.destravando -= dt;
      dir = -Math.sign(dx || 1);
    } else if (dir !== 0 && Math.abs(this.vx) < m.velocidadeTravado) {
      this.travado += dt;
      if (this.travado > m.tempoTravado) { this.travado = 0; this.destravando = m.tempoDestravar; this.destravadas++; }
    } else {
      this.travado = 0;
    }
    this.acelerar(dir * this.mult('velocidade'));
  }

  escolherAtaque(alvo) {
    const lista = this.ataques;
    const dist = Math.abs(alvo.x - this.x);
    let total = 0;
    const ok = [];
    for (let i = 0; i < lista.length; i++) {
      const a = lista[i];
      if ((this.recargas[i] || 0) > 0) continue;
      if (a.alcance && dist > a.alcance) continue;
      if (a.tipo === 'invocar' && this.invocadosVivos >= a.limiteVivos) continue;
      ok.push(i);
      total += a.peso;
    }
    if (!ok.length) return null;
    let r = Math.random() * total;
    for (const i of ok) {
      r -= lista[i].peso;
      if (r <= 0) { this.recargas[i] = lista[i].recarga / this.mult('cadencia'); return lista[i]; }
    }
    const i = ok[ok.length - 1];
    this.recargas[i] = lista[i].recarga / this.mult('cadencia');
    return lista[i];
  }

  terminarAtaque() {
    this.ataque = null;
    this.pausa = this.ficha.comportamento.pausaEntreAtaques / this.mult('cadencia');
  }

  continuarAtaque(dt, alvo, acoes) {
    const at = this.ataque, def = at.def, cad = this.mult('cadencia');
    at.t += dt;
    if (def.tipo === 'rajada') {
      const arma = this.armas[def.arma || this.ficha.canhao.arma];
      this.pontaCano(tmp);
      const g = acoes.gravidade * arma.gravidadeMult;
      const mira = anguloBalistico(alvo.x - tmp.x, alvo.y - tmp.y, arma.velocidade, g);
      this.mirarAngulo(mira);
      if (at.t >= (def.preparo || 0) + at.proximo) {
        const ang = mira + grausParaRad(aleatorioEntre(-def.imprecisao, def.imprecisao));
        const mult = this.multDano * this.mult('dano');
        acoes.disparar(arma, tmp.x, tmp.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, mult);
        acoes.efeitoDisparo(tmp.x, tmp.y, ang, arma);
        this.marcarTiro();
        acoes.som(def.som || (arma.sons && arma.sons.tiro), this.x);
        at.feitos++;
        at.proximo += def.intervalo / cad;
        if (at.feitos >= def.tiros) this.terminarAtaque();
      }
    } else if (def.tipo === 'bomba_gigante') {
      // Levanta o cano; depois de "preparo", lança as bombas uma a uma.
      const prep = (def.preparo || 0) / cad;
      // O lado trava pouco antes do lançamento: o tubo sempre termina de virar e a bomba sai para onde ele aponta.
      if (!at.lado || at.t < prep - TEMPO_TUBO) at.lado = Math.sign(alvo.x - this.x) || -1;
      const lado = at.lado, th = grausParaRad(def.anguloLancamento);
      this.anim.ladoMorteiro = lado * this.direcao;
      // Com morteiro desenhado (visual.morteiro), as bombas saem dele e o canhão segue mirando.
      if (!this.temMorteiro) this.mirarAngulo(lado > 0 ? th : Math.PI - th);
      const quantas = def.quantidade || 1;
      while (at.feitos < quantas && at.t >= prep + at.feitos * (def.intervalo || 0.3)) {
        this.lancarBomba(def, alvo, acoes, at.feitos, quantas);
        at.feitos++;
      }
      if (at.feitos >= quantas) this.terminarAtaque();
    } else if (def.tipo === 'invocar') {
      const quantas = def.quantidade || 1;
      if (at.t >= at.proximo) {
        if (this.invocadosVivos < def.limiteVivos && at.feitos < quantas) {
          // espacamento: distância extra entre um invocado e o próximo do mesmo ataque
          const x = this.x + Math.sign(alvo.x - this.x || -1) * (this.hw + (def.distancia || 3) + at.feitos * (def.espacamento || 0));
          const v = acoes.invocar(def.inimigo, x, this);
          if (v) this.invocados.push(v);
          if (this.arte.marcarInvocar) this.arte.marcarInvocar(this);   // torrinhas saem dos nichos
          acoes.som(def.som, x);
        }
        at.feitos++;
        at.proximo += (def.intervalo || 0.8) / cad;
        if (at.feitos >= quantas) this.terminarAtaque();
      }
    } else {
      this.terminarAtaque();
    }
  }

  lancarBomba(def, alvo, acoes, k, quantas) {
    const arma = this.armaDe(def.arma, def.escalaRaio);
    const g = acoes.gravidade * arma.gravidadeMult;
    if (this.temMorteiro) {
      this.bocaMorteiro(tmp, k);
      this.anim.morteiro = 1;
      if (this.arte.marcarMorteiro) this.arte.marcarMorteiro(this, k);
    } else this.pontaCano(tmp);
    const x0 = tmp.x, y0 = tmp.y;
    // Alvo: onde o tanque estará (previsão) + espalhamento entre bombas.
    const esp = (k - (quantas - 1) / 2) * (def.espalhamento || 0);
    let tx = alvo.x + esp;
    const tubo = this.temMorteiro && this.arte.tuboGira ? this.ataque.lado : 0;   // tubo que gira: a bomba sai para o lado dele
    let v = 0, th = grausParaRad(def.anguloLancamento), lado = 1;
    for (let it = 0; it < 2; it++) {
      const dx = tx - x0;
      lado = tubo || (dx >= 0 ? 1 : -1);
      const adx = Math.max(1, dx * lado);
      const dy = acoes.alturaEm(tx) - y0;
      const c = Math.cos(th);
      const den = 2 * c * c * (adx * Math.tan(th) - dy);
      v = den > 0.01 ? Math.sqrt(g * adx * adx / den) : arma.velocidade;
      v = Math.min(v, arma.velocidade);
      const tVoo = adx / (v * c);
      tx = alvo.x + esp + (alvo.vx || 0) * tVoo * (def.previsao || 0);
    }
    const vx = lado * Math.cos(th) * v, vy = Math.sin(th) * v;
    const queda = prever(x0, y0, vx, vy, g, acoes.alturaEm, arma.tempoVida);
    acoes.disparar(arma, x0, y0, vx, vy, this.multDano * this.mult('dano'));
    acoes.efeitoDisparo(x0, y0, Math.atan2(vy, vx), arma);
    if (!this.temMorteiro) this.marcarTiro();   // com morteiro, quem dá o coice é ele
    acoes.som(arma.sons && arma.sons.tiro, this.x);
    if (queda) {
      const agora = acoes.agora();
      const av = def.aviso;
      acoes.aviso(queda.x, acoes.alturaEm(queda.x), arma.raioExplosao,
        agora + Math.max(0, queda.t - av.antecedencia), agora + queda.t + 0.05, av.cor, av.som);
    }
  }
}

// Onde e quando um projétil cai no chão (mesma integração de Projeteis).
function prever(x, y, vx, vy, g, alturaEm, tempoMax) {
  const dt = PASSO_PREVISAO;
  for (let t = dt; t <= tempoMax; t += dt) {
    vy -= g * dt;
    const sub = Math.max(1, Math.ceil(Math.hypot(vx, vy) * dt / 0.4));
    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      x += vx * h; y += vy * h;
      if (y <= alturaEm(x)) return { x, t };
    }
  }
  return null;
}
