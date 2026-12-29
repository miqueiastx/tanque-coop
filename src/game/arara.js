// ============================================================================
// LUTA DA ARARA-ROBÔ (v0.36.0) — para chefes com o bloco "voo" na ficha (corpo e vida: src/engine/chefe-voador.js).
//   VOANDO: blindada; vai e vem por cima do tanque e faz UM ataque por vez: bombas, canhão do bico ou rasante.
//   A TURBINA é o ponto fraco. Quebrou -> ela cai longe do tanque e fica no chão um tempo, levando dano cheio.
//   Ninguém quebrou a turbina em "cansaco.depois" segundos -> ela pousa sozinha. A luta nunca trava.
// Todo lugar perigoso trava no COMEÇO do aviso (sombra ou faixa no chão) e o aviso nunca encurta nos estágios.
// Estados: chega, voo, cai, pousa, chao, levanta, sobe, morre. Todos os números estão na ficha (data/chefes/arara.js).
// ============================================================================
import { LutaChefe } from './luta-chefe.js';
import { Turbina, VIRADA } from '../engine/chefe-voador.js';
import { poseVoo, desenharPena, desenharBomba } from '../engine/arte-arara.js';
import { grausParaRad, limitar, aleatorioEntre, anguloBalistico, suavizar } from '../engine/matematica.js';
import { FUMACA, ESCURA } from '../engine/particulas.js';
import { multiplicador } from '../engine/modificadores.js';

const suave = (k) => { k = limitar(k, 0, 1); return k * k * (3 - 2 * k); };
const mist = (a, b, k) => a + (b - a) * k;
const tmp = { x: 0, y: 0 };

export class LutaArara extends LutaChefe {
  limpar() {
    super.limpar();
    this.ataque = null; this.bombas = []; this.faixa = null; this.penas = [];
    this.pausa = 0; this.noArHa = 0; this.fase = 0; this.batida = 0; this.tremor = 0; this.fogo = 0;
    this.conta = { bombas: 0, acertosBomba: 0, menorAvisoBomba: 99, maxBombas: 0, rasantes: 0, acertosRasante: 0, menorAvisoRasante: 99, rajadas: 0,   // para os testes
      quedas: 0, cansacos: 0, maiorNoAr: 0, juntos: 0, menorDistanciaQueda: 99 };
  }
  get visivel() { return !!this.c || this.penas.length > 0; }

  iniciar(p, c) {
    this.limpar();
    this.c = c;
    const F = c.ficha;
    this.pausa = F.comportamento.primeiroAtaque;
    const t = this.turbina = new Turbina(F.turbina, c, F.turbina.vida * (c.vidaMax / F.vida));
    this.lista.push(t);
    p.veiculos.splice(p.veiculos.indexOf(c), 0, t);   // antes do corpo: um tiro na turbina é da turbina
    c.y = this.solo(p, c.x) + F.voo.altura + 1.5;
    const voz = this.voz(p, F.queda.fala);
    if (voz) p.sons.carregarFala(voz.arquivos);
  }
  voz(p, id) { return id && p.f.historia.arquivos.falas[id]; }
  solo(p, x) { return p.terreno.alturaEm(limitar(x, 0, p.terreno.comprimento)); }
  // até onde ela voa e cai, sem sair do mapa
  dentro(p, x) { const m = this.c.ficha.voo.margem; return limitar(x, p.mapa.terreno.paredeBorda + m, p.terreno.comprimento - m); }

  atualizar(p, dt, jogando) {
    this.relogio += dt;
    if (this.penas.length) this.passoPenas(p, dt);
    const c = this.c;
    if (!c) return;
    if (!c.chassi) { this.encerrar(p); return; }      // a explosão final já tirou o corpo
    c.te += dt; c.t += dt;
    if (!c.vivo) c.atualizar(dt);                     // derrotada, ela sai da lista de inimigos e continua caindo aqui
    if (c.bateuNaBlindagem) this.blindado(p, c);
    const t = this.turbina;
    if (jogando && c.vivo && !t.vivo && !t.contada) this.quebrarTurbina(p);
    if (!jogando && c.vivo && c.estado !== 'chega') this.parar();
    this[c.estado](p, dt, jogando && p.tanque.vivo);
    this.atualizarBombas(p, dt, jogando);
    t.estado = c.estado === 'chega' ? 'chega' : 'voo';
    t.atualizar(dt);
    this.posar(p, dt);
    const alvoCam = c.estado === 'chega' ? c.x : this.faixa ? p.focoX : limitar(c.x, p.focoX - c.ficha.voo.camera, p.focoX + c.ficha.voo.camera);
    c.xCamera = c.estado === 'chega' ? c.x : suavizar(c.xCamera, alvoCam, 2.5, dt);
  }
  // Acabou a partida (ou ela caiu): ninguém ataca. As bombas que já saíram da garra somem com um "puf" no chão.
  parar() { this.ataque = null; this.faixa = null; this.bombas = this.bombas.filter((b) => b.solta); }
  encerrar(p) {
    const i = p.veiculos.indexOf(this.turbina);
    if (i >= 0) p.veiculos.splice(i, 1);
    this.turbina.destruir(); this.lista.length = 0; this.bombas.length = 0; this.c = null;
  }

  // ---------------------------------------------------------------- voo
  voarAte(tx, ty, dt, vmax, forca = 2.4) {
    const c = this.c;
    c.vx = suavizar(c.vx, limitar((tx - c.x) * forca, -vmax, vmax), 5, dt);
    c.vy = suavizar(c.vy, limitar((ty - c.y) * forca, -vmax, vmax), 5, dt);
    c.x += c.vx * dt; c.y += c.vy * dt;
    c.angulo = suavizar(c.angulo, limitar(-Math.abs(c.vx) * 0.012, -0.2, 0), 4, dt);
  }
  olhar(dir) { if (dir) this.c.direcao = dir < 0 ? -1 : 1; }

  chega(p, dt) {
    const c = this.c, V = c.ficha.voo, x = this.dentro(p, p.focoX + V.chegada);
    this.olhar(-1);
    this.voarAte(x, this.solo(p, c.x) + V.altura, dt, V.velocidadeChegada, 1.3);
    if (p.estado !== 'apresentacao' && Math.abs(c.x - x) < 3) c.mudar('voo');
  }

  voo(p, dt, luta) {
    const c = this.c, F = c.ficha, V = F.voo, t = p.tanque, ritmo = this.valor('velocidade', 1) * this.lentidao();
    if (luta) {
      this.noArHa += dt;
      this.conta.maiorNoAr = Math.max(this.conta.maiorNoAr, this.noArHa);
      this.pausa -= dt * ritmo;
      if (!this.ataque && !this.bombas.length) {
        if (this.noArHa >= F.cansaco.depois) { this.cansar(p); return; }
        if (this.pausa <= 0 && Math.abs(c.x - t.x) < V.alcance + V.adiante + 2) this.atacar(p);
      }
    }
    if (this.ataque) { this['fazer_' + this.ataque.def.tipo](p, dt, this.ataque); if (this.ataque) this.ataque.t += dt; return; }
    // vai e vem por cima do tanque
    this.fase += dt * V.ritmo * ritmo;
    this.voarAte(this.dentro(p, p.focoX + V.adiante * p.tanque.direcao + V.alcance * Math.sin(this.fase)), this.altura(p), dt, V.velocidade * ritmo);
    if (Math.abs(c.vx) > 2.5) this.olhar(c.vx);
  }
  altura(p) { const V = this.c.ficha.voo; return this.solo(p, this.c.x) + V.altura + V.ondula * Math.sin(this.c.t * 0.9); }
  lentidao() { return Math.max(0.5, multiplicador(this.c, 'velocidadeMult')); }   // chiclete, tinta

  // ---------------------------------------------------------------- ataques
  atacar(p) {
    const c = this.c, def = c.escolherAtaque(p.tanque);
    if (!def) return;
    if (this.ataque || this.bombas.length || this.faixa) this.conta.juntos++;   // nunca pode acontecer (conferido nos testes)
    this.ataque = { def, t: 0, feitos: 0 };
    this['comecar_' + def.tipo](p, this.ataque);
  }
  terminar() {
    this.ataque = null; this.faixa = null;
    this.pausa = this.c.ficha.comportamento.pausaEntreAtaques / this.c.mult('cadencia');
  }

  // BOMBAS: a sombra trava o lugar e começa a crescer; "soltar" segundos depois a bomba sai da garra, reta para baixo,
  // e bate no fim exato do aviso.
  comecar_bombas(p, a) {
    const c = this.c, B = c.ficha.bombas, t = p.tanque, min = p.mapa.terreno.paredeBorda + 1, max = p.terreno.comprimento - 1;
    const x = limitar(limitar(t.x + limitar(t.vx * B.previsao, -B.previsaoMaxima, B.previsaoMaxima), c.x - B.alcance, c.x + B.alcance), min, max);
    // a segunda cai do lado para onde o tanque vai; o outro lado fica livre (perto da parede, ela muda de lado)
    let lado = Math.abs(t.vx) > 1 ? Math.sign(t.vx) : Math.random() < 0.5 ? -1 : 1;
    if (lado > 0 ? x - min < B.livre : max - x < B.livre) lado = -lado;
    for (let k = 0; k < (a.def.quantidade || 1); k++) this.bombas.push({ x: limitar(x + lado * k * B.espaco, min, max), t: -k * B.entre, solta: false, px: 0, py: 0, y0: 0, x0: 0, som: false });
    this.conta.maxBombas = Math.max(this.conta.maxBombas, this.bombas.length);
  }
  fazer_bombas(p, dt) {
    const c = this.c, V = c.ficha.voo, b = this.bombas.find((q) => !q.solta);
    if (b) {
      this.voarAte(b.x, this.altura(p), dt, V.velocidadeAtaque, 5);
      if (Math.abs(b.x - c.x) > 1.5) this.olhar(b.x - c.x);
    } else {
      this.voarAte(this.dentro(p, c.x + c.direcao * 4), this.altura(p), dt, V.velocidade);
      if (!this.bombas.length) this.terminar();
    }
  }
  atualizarBombas(p, dt, jogando) {
    const c = this.c, B = c.ficha.bombas;
    for (let i = this.bombas.length - 1; i >= 0; i--) {
      const b = this.bombas[i];
      b.t += dt;
      if (b.t >= 0 && !b.som) { b.som = true; p.sons.tocar(B.somAviso, b.x); }
      if (!b.solta && b.t >= B.soltar) {
        c.arte.garra(c, tmp);
        b.solta = true; b.ang = tmp.ang; b.lado = -tmp.lado; b.x0 = tmp.x; b.y0 = tmp.y; this.semBomba = 0.5;
        p.sons.tocar(B.som, b.x);
      }
      if (!b.solta) continue;
      const u = (b.t - B.soltar) / (B.aviso - B.soltar), y = this.solo(p, b.x);
      b.px = mist(b.x0, b.x, suave(u * 3)); b.py = mist(b.y0, y + 0.6, u * u);
      if (u < 1) continue;
      this.bombas.splice(i, 1);
      if (!jogando) { p.particulas.anel(b.x, y, 1.5, '#ffffff'); continue; }
      const antes = p.tanque.vida;
      this.conta.bombas++; this.conta.menorAvisoBomba = Math.min(this.conta.menorAvisoBomba, b.t);
      p.explodir(p.f.armas[B.arma], b.x, y + 0.2, c.equipe, c.multDano * c.mult('dano'));
      if (p.tanque.vida < antes) this.conta.acertosBomba++;
    }
  }

  // CANHÃO DO BICO: o bico abre "preparo" segundos antes; depois, os tiros, um a um.
  comecar_bico(p) { this.olhar(p.tanque.x - this.c.x); this.conta.rajadas++; }
  fazer_bico(p, dt, a) {
    const c = this.c, d = a.def, t = p.tanque, K = c.ficha.bico, arma = p.f.armas[K.arma];
    this.voarAte(this.dentro(p, t.x - c.direcao * K.distancia), this.altura(p), dt, c.ficha.voo.velocidade);
    // v0.37.0: a virada leva 2 / VIRADA s. Ela só vira enquanto dá tempo de terminar antes do 1º tiro; depois, a rajada
    // inteira sai para o mesmo lado (virando em cima da hora, o tiro nascia com o corpo no meio da virada).
    if (a.t < d.preparo - 2 / VIRADA - 0.05) this.olhar(t.x - c.x);
    // o cano mira de verdade: a cabeça vira e o tiro sai da ponta, na direção em que o cano aponta (o erro entra na mira)
    c.arte.boca(c, tmp);
    if (a.errou !== a.feitos) { a.errou = a.feitos; a.erro = grausParaRad(aleatorioEntre(-d.imprecisao, d.imprecisao)); }
    a.cano = c.arte.cabecaPara(c, anguloBalistico(t.x - tmp.x, t.y - tmp.y, arma.velocidade, p.mapa.gravidade * arma.gravidadeMult) + a.erro);
    // corpo ainda virando ou cabeça ainda girando: o relógio da rajada para (no máximo 0,5 s) e o tiro espera
    if (a.feitos < d.tiros && (a.espera || 0) < 0.5 && (c.lado !== c.direcao || Math.abs(a.cano - c.pose.cabeca) > 0.05)) { a.espera = (a.espera || 0) + dt; a.t -= dt; }
    else if (a.feitos < d.tiros && a.t >= d.preparo + a.feitos * d.intervalo) {
      a.feitos++;
      const ang = tmp.angulo;
      p.projeteis.disparar(arma, tmp.x, tmp.y, Math.cos(ang) * arma.velocidade, Math.sin(ang) * arma.velocidade, c.equipe, c.multDano * c.mult('dano'));
      p.efeitoDisparo(tmp.x, tmp.y, ang, arma);
      p.sons.tocar(arma.sons.tiro, c.x);
      this.coice = 1;
    }
    if (a.t > d.preparo + d.tiros * d.intervalo + 0.35) this.terminar();
  }

  // RASANTE: grita, sobe e marca no chão a faixa por onde vai passar baixo; só machuca ali, uma vez.
  comecar_rasante(p, a) {
    const c = this.c, R = c.ficha.rasante;
    a.dir = c.x > p.tanque.x ? -1 : 1;
    this.faixa = { x: p.tanque.x, t: 0, dir: a.dir };
    p.sons.tocar(R.somAviso, c.x);
  }
  fazer_rasante(p, dt, a) {
    const c = this.c, R = c.ficha.rasante, f = this.faixa, dir = a.dir, t = p.tanque;
    f.t += dt;
    if (a.t >= R.aviso - R.antecipaSom && !a.som) { a.som = true; p.sons.tocar(R.som, f.x); }
    if (!a.passando) {
      const x0 = f.x - dir * R.longe;
      this.voarAte(x0, this.solo(p, f.x) + R.sobe, dt, R.velocidade, 4);
      this.olhar(a.t > R.aviso * 0.7 ? dir : c.vx);
      if (a.t < R.aviso || Math.abs(c.x - x0) > 3) return;
      a.passando = true; a.h0 = c.y - this.solo(p, c.x); c.vy = 0;
      this.olhar(dir);
    }
    const d = Math.abs(c.x - f.x), y0 = c.y, baixo = 1 - suave((d - R.largura / 2) / (R.longe - R.largura / 2 - 1));
    c.vx = dir * R.velocidade; c.x += c.vx * dt;
    c.y = this.solo(p, c.x) + mist(a.h0, R.baixo, baixo);
    c.vy = (c.y - y0) / Math.max(dt, 1e-3);
    c.angulo = suavizar(c.angulo, limitar(Math.atan2(c.vy, R.velocidade) * 0.8, -0.6, 0.6), 12, dt);
    if (Math.abs(c.x - f.x) < R.largura / 2 + 2 && Math.random() < dt * 40) p.particulas.emitir(c.x, this.solo(p, c.x) + 0.2, -dir * 3, aleatorioEntre(1, 3), 0.8, 0.8, p.mapa.chao.poeira, 0.4, FUMACA);
    if (!a.contado && (c.x - f.x) * dir > -R.largura / 2 - 1) { a.contado = true; this.conta.rasantes++; this.conta.menorAvisoRasante = Math.min(this.conta.menorAvisoRasante, f.t); }
    // só quem está dentro da faixa e perto do chão; o drone não leva nada
    if (!a.acertou && t.vivo && Math.abs(c.x - t.x) < R.corpo + t.hw * 0.5 && Math.abs(t.x - f.x) < R.largura / 2 + t.hw * R.miolo && t.y - this.solo(p, t.x) < (t.voa ? t.ficha.voo.escapa.rasante : R.alturaAtinge)) {
      a.acertou = true;
      if (t.receberDano(R.dano * c.multDano * c.mult('dano')) > 0) {
        this.conta.acertosRasante++;
        p.sons.tocar(t.ficha.sons && t.ficha.sons.dano, t.x);
        p.entrada.vibrar(0, 0.8, 250); p.camera.tremer(R.tremor);
        this.faiscas(p, t.x, t.y + 1, 14, '#ffd23f', 8);
      }
    }
    if ((c.x - f.x) * dir > R.longe - 2) this.terminar();
  }

  // MOSQUITO: um ajudante só.
  comecar_invocar(p, a) {
    const v = p.invocarInimigo(a.def.inimigo, this.c.x);
    if (v) this.c.invocados.push(v);
    p.sons.tocar(a.def.som, this.c.x);
  }
  fazer_invocar(p, dt, a) { this.voarAte(this.dentro(p, p.focoX), this.altura(p), dt, this.c.ficha.voo.velocidade); if (a.t > 0.6) this.terminar(); }

  // ---------------------------------------------------------------- queda
  // Onde cair: À FRENTE do tanque (o tanque do jogador nunca vira: atrás dele, ninguém acertaria), a pelo menos
  // "longe" metros. Só sem espaço ali (fim do mapa) ela cai do outro lado.
  lugarDeQueda(p) {
    const c = this.c, t = p.tanque, m = c.ficha.queda.longe + t.hw;
    if (!this.ladoQueda) this.ladoQueda = t.direcao;
    const cabe = (l) => Math.abs(this.dentro(p, t.x + l * m) - (t.x + l * m)) < 0.5;
    if (!cabe(this.ladoQueda) && cabe(-this.ladoQueda)) this.ladoQueda *= -1;
    return this.dentro(p, t.x + this.ladoQueda * limitar((c.x - t.x) * this.ladoQueda, m, m + 3));
  }
  descer(p, dt, estado) {
    const c = this.c; this.parar(); this.ladoQueda = 0; c.mudar(estado);
    this.xQueda = this.lugarDeQueda(p); c.vx = c.vy = 0;
  }
  quebrarTurbina(p) {
    const c = this.c, T = c.ficha.turbina, t = this.turbina;
    t.contada = true;
    if (c.estado === 'chao' || c.estado === 'levanta') return;
    this.conta.quedas++; this.tempoNoChao = c.ficha.queda.tempo; this.cansada = false;
    p.sons.tocar(T.som, t.x); p.camera.tremer(0.6);
    p.particulas.explosao(t.x, t.y, T.explosao, 2.4);
    this.faiscas(p, t.x, t.y, 24, '#ffd23f', 10); this.soltarPenas(p, t.x, t.y, 5);
    this.descer(p, 0, 'cai');
  }
  cansar(p) { this.conta.cansacos++; this.tempoNoChao = this.c.ficha.cansaco.tempo; this.cansada = true; this.descer(p, 0, 'pousa'); }

  // Caindo ou pousando, ela mira num lugar longe do tanque; se ele vem atrás, o lugar anda junto.
  baixar(p, dt, dur, curva) {
    const c = this.c, u = limitar(c.te / dur, 0, 1), alvo = this.lugarDeQueda(p);
    this.xQueda += limitar(alvo - this.xQueda, -26 * dt, 26 * dt);
    c.x = mist(c.de.x, this.xQueda, suave(u));
    c.y = mist(c.de.y, this.solo(p, c.x) + c.ficha.queda.deitada, curva(u));
    return u;
  }
  cai(p, dt) {
    const c = this.c, Q = c.ficha.queda, u = this.baixar(p, dt, Q.cair, (k) => k * k);
    c.angulo = c.de.angulo - (Math.PI * 2 + c.de.angulo) * suave(u);   // uma volta inteira
    if (Math.random() < dt * 45) p.particulas.emitir(this.turbina.x, this.turbina.y, aleatorioEntre(-1, 1), aleatorioEntre(0.5, 2), 1.3, 0.8, p.f.destruicao.corFumaca, 0.5, ESCURA);
    if (Math.random() < dt * 5) this.soltarPenas(p, c.x, c.y, 1);
    if (u >= 1) this.bater(p, 1);
  }
  pousa(p, dt) { const c = this.c; if (this.baixar(p, dt, c.ficha.cansaco.pousar, suave) >= 1) this.bater(p, 0.35); else c.angulo = suavizar(c.angulo, -0.1, 5, dt); }
  bater(p, forca) {
    const c = this.c, Q = c.ficha.queda, t = p.tanque, y = this.solo(p, c.x);
    c.mudar('chao'); c.angulo = 0; c.blindado = false; this.turbina.vivo = false; this.turbina.contada = true; this.tremor = forca;
    p.camera.tremer(forca * 0.8);
    p.particulas.poeira(c.x, y, Math.round(14 * forca) + 4, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, c.hw, 3);
    if (forca >= 1) { p.sons.tocar(Q.som, c.x); this.soltarPenas(p, c.x, y + 2, 10); }
    // se o tanque correu para baixo dela, sai de leve para o lado livre
    const d = t.x - c.x; this.conta.menorDistanciaQueda = Math.min(this.conta.menorDistanciaQueda, Math.abs(d) - t.hw);
    if (t.vivo && Math.abs(d) < c.hw + t.hw) t.empurrar((Math.sign(d) || -this.ladoQueda) * Q.empurrao, Q.empurrao * 0.3);
    p.hud.mensagem(this.cansada ? c.ficha.cansaco.mensagem : Q.mensagem, Q.tempoMensagem);
    if (!this.cansada && !this.falou) { this.falou = true; const v = this.voz(p, Q.fala); if (v) p.sons.falar(v.arquivos); }
  }
  chao(p, dt) {
    const c = this.c;
    if (Math.random() < dt * (this.cansada ? 5 : 12)) p.particulas.emitir(this.turbina.x, this.turbina.y + 0.5, 0.3, 1.6, 1.8, 0.6, p.f.destruicao.corFumaca, 0.6, ESCURA);
    if (!this.cansada && Math.random() < dt * 3) this.faiscas(p, this.turbina.x, this.turbina.y, 5, '#ffd23f', 5);
    if (c.te >= this.tempoNoChao) c.mudar('levanta');
  }
  levanta(p, dt) {          // sacode no chão: o aviso de que o tempo acabou. Ainda leva dano cheio
    const c = this.c, L = c.ficha.levantar;
    c.x = c.de.x + 0.12 * Math.sin(c.te * 45);
    if (Math.random() < dt * 20) p.particulas.poeira(c.x + aleatorioEntre(-c.hw, c.hw), this.solo(p, c.x), 1, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, 1, 1.5);
    if (c.te < L.aviso) return;
    const t = this.turbina;
    c.mudar('sobe'); c.blindado = true;
    t.vida = t.vidaMax; t.vivo = true; t.contada = t.tomouDano = false;
    this.noArHa = 0; this.pausa = L.pausa; this.fase = Math.asin(limitar((c.x - p.focoX - c.ficha.voo.adiante * p.tanque.direcao) / c.ficha.voo.alcance, -1, 1));
    p.sons.tocar(L.som, c.x);
  }
  sobe(p, dt) {
    const c = this.c;
    this.voarAte(c.de.x, this.altura(p), dt, c.ficha.voo.velocidadeAtaque, 3);
    if (c.te >= c.ficha.levantar.subir) c.mudar('voo');
  }

  // ---------------------------------------------------------------- derrota
  derrubarTodos(p) {
    const c = this.c;
    if (!c) return;
    const noChao = c.estado === 'chao' || c.estado === 'levanta';
    this.descer(p, 0, 'morre');
    this.bombas.length = 0; this.turbina.vivo = false; c.blindado = false;
    if (noChao) { this.xQueda = c.x; c.te = 9; c.caiu = true; }
    this.soltarPenas(p, c.x, c.y + 1, 14);
  }
  morre(p, dt) {
    const c = this.c, Q = c.ficha.queda;
    if (!c.caiu) {
      const u = limitar(c.te / Q.cair, 0, 1);
      c.x = mist(c.de.x, this.xQueda, suave(u)); c.y = mist(c.de.y, this.solo(p, c.x) + Q.deitada, u * u);
      c.angulo = c.de.angulo - (Math.PI * 2 + c.de.angulo) * suave(u);
      if (u >= 1) { c.caiu = true; c.angulo = 0; this.tremor = 1; p.camera.tremer(0.9); p.sons.tocar(Q.som, c.x); p.particulas.poeira(c.x, this.solo(p, c.x), 16, p.f.efeitos.poeira.cratera, p.mapa.chao.poeira, c.hw, 3); }
    }
    if (Math.random() < dt * 9) this.soltarPenas(p, c.x + aleatorioEntre(-2, 2), c.y + 1, 1);
  }

  // ---------------------------------------------------------------- pose do boneco
  posar(p, dt) {
    const c = this.c, q = c.pose, F = c.ficha, t = c.t, a = this.ataque, parada = c.estado === 'chao' || c.estado === 'levanta' || (c.estado === 'morre' && c.caiu);
    this.coice = Math.max(0, (this.coice || 0) - dt * 5); this.semBomba = Math.max(0, (this.semBomba || 0) - dt); this.tremor *= Math.exp(-2.5 * dt);
    let v;
    if (parada) {
      const s = c.estado === 'levanta' ? 0.16 * Math.sin(t * 40) * Math.min(1, c.te * 3) : this.tremor * 0.12 * Math.sin(t * 22);
      v = { asa: 0.6 + s, plana: 0, cabeca: -0.3 + 0.03 * Math.sin(t * 1.6) + s, bico: 0.55 + 0.1 * Math.sin(t * 2), turbina: c.estado === 'levanta' ? 0.3 * Math.random() : 0,
        raio: c.vivo ? 0.05 + 0.08 * Math.max(0, Math.sin(t * 9)) : 0, sobe: 0 };
      q.bomba = false;
    } else {
      const caindo = c.estado === 'cai' || c.estado === 'morre', planando = a && a.def.tipo === 'rasante' && a.passando;
      // subindo ou acelerando, bate as asas mais depressa; descendo, mais devagar
      this.ritmoAsa = suavizar(this.ritmoAsa || 1, caindo ? 2.5 : (a && a.def.tipo === 'rasante' ? 1.4 : 1) * limitar(1 + c.vy * 0.05, 0.75, 1.5), 6, dt);
      this.asas = (this.asas || 0) + dt * F.voo.batida * this.ritmoAsa;
      v = poseVoo(this.asas, 1);
      q.bomba = !caindo && c.estado !== 'pousa' && !this.semBomba && !planando && this.bombas.filter((b) => b.solta).length < Math.max(1, this.bombas.length);
      delete v.bomba;
      v.raio = 0.2 + 0.3 * c.estagio; v.turbina = caindo ? 0 : planando ? 1 : 0.5 + 0.2 * Math.sin(t * 3);
      if (caindo) v.bico = 1;
      if (planando) { v.plana = c.vy < -2 ? 2 : c.vy < 2 ? 1.6 : 0; v.bico = 0.6; }     // mergulha de asas recolhidas e sai batendo
      if (a && a.def.tipo === 'rasante' && a.t < 1) v.bico = 1;                      // o grito
      if (a && a.def.tipo === 'bico') { v.bico = Math.min(1, a.t / a.def.preparo * 1.2); v.cabeca = a.cano || 0; v.raio = 0.9; }
      const fase = Math.floor(this.asas / (Math.PI * 2));                    // uma batida de asa
      if (fase !== this.batida && !caindo) { this.batida = fase; if (p.estado !== 'fim') p.sons.tocar(F.voo.som, c.x); }
    }
    const k = 1 - Math.exp(-dt * (parada ? 14 : 30));
    const antes = q.plana || 0;
    for (const n in v) q[n] = q[n] === undefined ? v[n] : q[n] + (v[n] - q[n]) * k;
    if (parada) this.asas = 0; else { q.fase = v.fase; const u = 1 - Math.exp(-dt * 10); q.plana = antes + (v.plana - antes) * u; }
    q.chao = parada; q.t = t; q.apagada = !c.vivo;
  }

  // ---------------------------------------------------------------- penas de aço
  soltarPenas(p, x, y, n) {
    n = Math.ceil(n * Math.min(1, p.particulas.densidade));
    for (let i = 0; i < n && this.penas.length < 40; i++) {
      const a = Math.random() * 6.28, v = 2 + Math.random() * 6;
      this.penas.push({ x, y, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 1.5, a: Math.random() * 6, f: Math.random() * 6, w: 0.8 + Math.random() * 0.8, cor: i % 3 ? '#3f7fbf' : '#e0a93a', t: 0, chao: false });
    }
  }
  passoPenas(p, dt) {
    for (let i = this.penas.length - 1; i >= 0; i--) {
      const q = this.penas[i]; q.t += dt;
      if (q.t > 7) { this.penas.splice(i, 1); continue; }
      if (q.chao) continue;
      q.f += dt * 3.2; q.vx = suavizar(q.vx, Math.cos(q.f) * 1.7, 1.6, dt); q.vy = suavizar(q.vy, -1.6, 1.8, dt);
      q.x += q.vx * dt; q.y += q.vy * dt; q.a = Math.sin(q.f) * 0.8 + 0.3;
      const h = this.solo(p, q.x) + 0.05; if (q.y < h) { q.y = h; q.chao = true; q.a = 0.1 * Math.sin(q.f); }
    }
  }

  // ---------------------------------------------------------------- desenho
  desenharAtras() {}
  // no chão, ela fica atrás dos veículos (o tanque sempre aparece); voando, na frente
  desenharFrente(ctx, p, porCima) {
    const c = this.c;
    if (c && c.chassi && c.noAr === porCima) c.desenhar(ctx, p.tempo, p.hud.cores.dano);
    for (const q of this.penas) if (q.chao !== porCima) { ctx.globalAlpha = Math.min(1, (7 - q.t) * 2); desenharPena(ctx, q); }
    ctx.globalAlpha = 1;
    if (!porCima || !c || !c.chassi) return;
    for (const b of this.bombas) if (b.solta) desenharBomba(ctx, b.px, b.py, c.ficha.visual.escala * 0.62, b.ang * (1 - Math.min(1, (b.t - c.ficha.bombas.soltar) * 3)) + (b.px - b.x0) * 0.05 * b.lado, b.lado);
    this.desenharMira(ctx, p);
    this.desenharSetas(ctx, p);
  }

  // Onde mirar: um anel pulsando em volta da turbina, com um brilho por dentro.
  desenharMira(ctx, p) {
    const c = this.c, t = this.turbina, M = c.ficha.turbina.mira;
    if (!t.vivo || p.estado === 'apresentacao' || c.estado === 'chega') return;
    const u = 0.5 + 0.5 * Math.sin(p.tempo * 6), r = t.hw * (1.05 + 0.14 * u);
    ctx.save(); ctx.translate(t.x, t.y);
    ctx.globalAlpha = t.piscar > 0 ? 0.6 : 0.16 + 0.12 * u; ctx.fillStyle = t.piscar > 0 ? '#ffffff' : M.cor; ctx.beginPath(); ctx.arc(0, 0, t.hw, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.rotate(p.tempo * 0.8);
    for (const [cor, w] of [[M.contorno, 0.24], [M.cor, 0.13]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, r, i * Math.PI / 2 + 0.25, (i + 1) * Math.PI / 2 - 0.25); ctx.stroke(); } }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // Seta piscando em cima do lugar da bomba e do tanque dentro da faixa (a sombra pode ficar escondida embaixo dele).
  desenharSetas(ctx, p) {
    const F = this.c.ficha, S = F.bombas.sombra, L = S.seta;
    const seta = (x, u, t) => {
      const y = this.solo(p, x) + L.altura - 0.35 * Math.abs(Math.sin(t * (5 + 5 * u)));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L.largura / 2, y + L.largura * 0.7); ctx.lineTo(x + L.largura / 2, y + L.largura * 0.7); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 0.22; ctx.strokeStyle = S.cor; ctx.stroke(); ctx.fillStyle = S.corBorda; ctx.fill();
    };
    for (const b of this.bombas) if (b.t > 0) seta(b.x, b.t / F.bombas.aviso, b.t);
    if (this.faixa) seta(this.faixa.x, 1, this.faixa.t);
  }

  // No chão, na mesma linguagem do Polvo: a mancha escura cresce no lugar exato e a borda laranja pisca mais rápido no fim.
  desenharSombras(ctx, p) {
    const c = this.c; if (!c || !c.chassi) return;
    const F = c.ficha, h = this.solo(p, c.x), k = limitar(1 - (c.y - h) / 24, 0.1, 1);
    ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#05060f'; ctx.beginPath(); ctx.ellipse(c.x, h - 0.05, 4.6 * k, 0.32 * k, 0, 0, 7); ctx.fill();   // a sombra dela mesma: fraca, sem borda
    const S = F.bombas.sombra, raio = p.f.armas[F.bombas.arma].raioExplosao;
    for (const b of this.bombas) if (b.t > 0) {
      const u = limitar(b.t / F.bombas.aviso, 0, 1), z = S.comeco + (1 - S.comeco) * u;
      this.noChao(ctx, p, b.x, S.y, () => {
        ctx.beginPath(); ctx.ellipse(0, 0, raio * z, S.altura * (0.6 + 0.4 * z), 0, 0, 7); ctx.globalAlpha = S.alfa * (0.55 + 0.45 * u); ctx.fillStyle = S.cor; ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 0, raio, S.altura, 0, 0, 7); ctx.globalAlpha = 0.55 + 0.45 * Math.sin(b.t * (8 + 14 * u)); ctx.strokeStyle = S.corBorda; ctx.lineWidth = 0.12; ctx.stroke();
      });
    }
    const f = this.faixa, R = F.rasante;
    if (f) {
      const u = limitar(f.t / R.aviso, 0, 1), m = R.largura / 2, a = S.altura;
      this.noChao(ctx, p, f.x, S.y, () => {
        ctx.beginPath(); ctx.roundRect(-m, -a, 2 * m, 2 * a, a); ctx.globalAlpha = S.alfa * (0.4 + 0.6 * u); ctx.fillStyle = S.cor; ctx.fill();
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(f.t * (8 + 14 * u)); ctx.strokeStyle = S.corBorda; ctx.lineWidth = 0.12; ctx.stroke();
        // setas correndo para o lado em que ela vai passar
        ctx.fillStyle = S.corBorda; ctx.globalAlpha = 0.9;
        for (let i = 0; i < 4; i++) { const x = ((i / 4 + f.t * 0.9) % 1 * 2 - 1) * (m - 0.9) * f.dir; ctx.beginPath(); ctx.moveTo(x + 0.55 * f.dir, 0); ctx.lineTo(x - 0.35 * f.dir, a * 0.7); ctx.lineTo(x - 0.05 * f.dir, 0); ctx.lineTo(x - 0.35 * f.dir, -a * 0.7); ctx.closePath(); ctx.fill(); }
      });
    }
    ctx.globalAlpha = 1;
  }
  noChao(ctx, p, x, dy, f) {
    const a = this.solo(p, x - 2), b = this.solo(p, x + 2);
    ctx.save(); ctx.translate(x, this.solo(p, x) + dy); ctx.rotate(Math.atan2(b - a, 4)); f(); ctx.restore();
  }
}
