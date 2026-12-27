// ============================================================================
// TORRE genérica: inimigo ESTÁTICO preso no chão (posições vêm da ficha da
// fase). Não tem corpo físico: os veículos passam por ela; os projéteis a
// acertam (contem) e as explosões a danificam (receberDano), como um veículo.
// Fica parada até o alvo entrar no alcance; aí gira o cano e atira em rajadas.
// Tudo (vida, alcance, mira, rajada, arma, tamanho, cores) vem da ficha em
// data/torres/. O motor não conhece nenhuma torre específica.
//
// "acoes" (entregue pelo jogo): gravidade, disparar(arma, x, y, vx, vy, mult),
//   efeitoDisparo(x, y, ang, arma), som(id, x)
// ============================================================================
import { grausParaRad, aleatorioEntre, anguloBalistico, girarPara, limitar } from './matematica.js';
import { multiplicador, atualizarModificadores } from './modificadores.js';
import { torreEmUso } from './arte-torre-pintada.js';
import { configVisual } from './arte-veiculo.js';

export class Torre {
  // yChao = altura do chão na posição x (o pé da torre fica "enterrado" um pouco).
  constructor(ficha, arma, x, yChao, equipe) {
    const c = ficha.corpo;
    this.torre = true;
    this.ficha = ficha;
    this.arma = arma;
    this.equipe = equipe;
    this.x = x;
    this.base = yChao - c.enterrar;          // pé da torre
    this.topo = this.base + c.altura;         // topo do corpo (centro da cabeça)
    this.hw = c.largura / 2;
    this.hh = c.altura / 2;
    this.y = this.base + this.hh;             // centro (para distância, explosões e alvos)
    this.baseAlvo = this.base; this.vy = 0;   // chão cavado embaixo: desce até baseAlvo
    this.direcao = 1;
    this.vidaMax = ficha.vida;
    this.vida = ficha.vida;
    this.vivo = true;
    this.chassi = true;       // "presente no mundo" (some em destruir()), como nos veículos
    this.mods = [];
    this.dados = {};
    this.multDano = 1;
    this.piscar = 0;
    this.recuo = 0; this.clarao = 0;   // só visual (cano volta e clarão ao atirar)
    this.tomouDano = false;
    this.ativa = false;       // alvo dentro do alcance
    this.tempoAtiva = 0;
    this.recarga = 0;
    this.tirosRajada = 0;
    this.anguloCano = Math.PI / 2;            // ângulo do cano no mundo (começa apontado para cima)
    this.anguloMin = grausParaRad(ficha.mira.anguloMin);
    this.anguloMax = grausParaRad(ficha.mira.anguloMax);
  }

  pontaCano(saida) {
    const c = this.ficha.corpo;
    saida.x = this.x + Math.cos(this.anguloCano) * c.comprimentoCano;
    saida.y = this.topo + Math.sin(this.anguloCano) * c.comprimentoCano;
    return saida;
  }

  contem(px, py, m) {
    const c = this.ficha.corpo;
    if (px > this.x - this.hw - m && px < this.x + this.hw + m && py > this.base - m && py < this.topo + m) return true;
    const dx = px - this.x, dy = py - this.topo, r = c.raioCabeca + m;
    return dx * dx + dy * dy < r * r;
  }

  receberDano(d) {
    if (!this.vivo) return 0;
    const real = d * multiplicador(this, 'danoRecebidoMult');
    this.vida -= real;
    this.tomouDano = true;
    this.piscar = 0.15;
    if (this.vida <= 0) { this.vida = 0; this.vivo = false; }
    return real;
  }

  aplicarImpulso() { /* presa no chão */ }
  empurrar() { /* presa no chão */ }
  destruir() { this.chassi = null; this.vivo = false; }

  // O chão embaixo mudou (cratera): yChao = nova altura dele.
  assentar(yChao) { this.baseAlvo = Math.min(this.baseAlvo, yChao - this.ficha.corpo.enterrar); }

  atualizar(dt, alvo, acoes) {
    if (this.base > this.baseAlvo) {
      this.vy += acoes.gravidade * dt;
      const d = Math.min(this.vy * dt, this.base - this.baseAlvo);
      this.base -= d; this.topo -= d; this.y -= d;
      if (this.base <= this.baseAlvo + 1e-4) this.vy = 0;
    }
    this.piscar -= dt;
    const an = configVisual() && configVisual().animacao;
    if (an) { this.recuo = Math.max(0, this.recuo - dt / an.tempoRecuo); this.clarao = Math.max(0, this.clarao - dt); }
    this.recarga -= this.mods.length ? dt * multiplicador(this, 'ritmoMult') : dt;
    if (this.mods.length) atualizarModificadores(this, dt);   // tinta/chiclete dos ativos (v0.11.2)
    if (!this.vivo) return;
    if (this.desligado > 0) { this.ativa = false; this.tirosRajada = 0; return; }   // Apagão (v0.37.0): apaga; religada, dá o alerta de novo
    const f = this.ficha, mira = f.mira;
    const dentro = !!(alvo && alvo.vivo && Math.hypot(alvo.x - this.x, alvo.y - this.topo) <= f.alcance);
    if (dentro && !this.ativa) {
      this.tempoAtiva = 0;
      if (f.sons) acoes.som(f.sons.ativar, this.x);
    }
    this.ativa = dentro;
    if (!dentro) return;
    this.tempoAtiva += dt;

    // Mira: ângulo balístico até o alvo, dentro dos limites da ficha.
    const p = this.pontaCano(tmp);
    const g = acoes.gravidade * this.arma.gravidadeMult;
    let ang = anguloBalistico(alvo.x - p.x, alvo.y - p.y, this.arma.velocidade, g);
    ang = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (ang < -Math.PI / 2) ang += Math.PI * 2;   // alvo à esquerda e abaixo: continua do lado esquerdo
    ang = limitar(ang, this.anguloMin, this.anguloMax);
    this.anguloCano = girarPara(this.anguloCano, ang, grausParaRad(mira.velocidadeGiro), dt);

    // Atira em rajadas: "tiros" seguidos (intervaloTiro da arma), depois "pausa".
    const alinhado = Math.abs(this.anguloCano - ang) < grausParaRad(mira.toleranciaTiro || 8);
    if (this.tempoAtiva >= mira.tempoAtivar && this.recarga <= 0 && alinhado) {
      const a = this.anguloCano + grausParaRad(aleatorioEntre(-mira.imprecisao, mira.imprecisao));
      const v = this.arma.velocidade;
      this.pontaCano(tmp);
      acoes.disparar(this.arma, tmp.x, tmp.y, Math.cos(a) * v, Math.sin(a) * v, this.multDano);
      acoes.efeitoDisparo(tmp.x, tmp.y, a, this.arma);
      this.recuo = 1; this.clarao = an ? an.tempoClarao : 0.09;
      if (this.arma.sons) acoes.som(this.arma.sons.tiro, this.x);
      this.tirosRajada++;
      this.recarga = this.arma.intervaloTiro;
      if (this.tirosRajada >= f.rajada.tiros) { this.tirosRajada = 0; this.recarga = f.rajada.pausa; }
    }
  }

  get arte() { return torreEmUso(this.ficha); }
  // Desenho pintado (src/engine/arte-torre-pintada.js) ou por código (arte-torre.js), peças em cache por ficha.
  desenhar(ctx, tempo, corDano) {
    this.arte.desenhar(ctx, this, tempo, corDano);
  }
}

const tmp = { x: 0, y: 0 };
