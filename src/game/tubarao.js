// ============================================================================
// LUTA DO TUBARÃO-ROBÔ (v0.55.0) — chefe da fase 6. Corpo e boca: src/engine/chefe-tubarao.js. Números: data/chefes/tubarao.js.
//   RONDA: passa pequeno e azulado lá no fundo, de um lado ao outro; nada o acerta. Depois faz UM ataque:
//     bote       cresce de frente, com a boca abrindo, num lugar travado no começo do aviso, e morde. A boca aberta é o ponto fraco;
//                um torpedo do jogador dentro dela no fim do aviso cancela a mordida e o deixa TONTO, levando dano cheio
//     investida  uma faixa pisca na água e ele atravessa: escapa subindo ou descendo
//     torpedos   para na frente, abre a boca (dá para acertar) e solta três, lentos, que podem ser destruídos
//   Ninguém acertou a boca em "cansaco.depois" segundos -> ele para e abre a boca sozinho. A luta nunca trava.
// O lugar perigoso trava no COMEÇO do aviso e o aviso nunca encurta nos estágios.
// Estados: chega, ronda, ataque, tonto, cansado, morre.
// ============================================================================
import { LutaChefe } from './luta-chefe.js';
import { Boca, TorpedoMau } from '../engine/chefe-tubarao.js';
import { limitar, suavizar, girarPara, grausParaRad, aleatorioEntre } from '../engine/matematica.js';
import { BOLHA } from '../engine/particulas.js';

const suave = (k) => { k = limitar(k, 0, 1); return k * k * (3 - 2 * k); };
const mist = (a, b, k) => a + (b - a) * k;
const tmp = { x: 0, y: 0 };

export class LutaTubarao extends LutaChefe {
  limpar() {
    super.limpar();
    this.ataque = null; this.marca = null; this.faixa = null; this.fechadaHa = 0; this.dir = -1; this.boca = null;
    this.conta = { rondas: 0, botes: 0, mordidas: 0, cancelados: 0, menorAviso: 99, investidas: 0, acertosInvestida: 0, torpedos: 0, acertosTorpedo: 0, cansacos: 0, maiorFechada: 0, juntos: 0 };   // para os testes
  }
  get visivel() { return !!this.c; }

  iniciar(p, c) {
    this.limpar();
    this.c = c;
    const b = this.boca = new Boca(c.ficha.boca, c);
    this.lista.push(b);
    p.veiculos.splice(p.veiculos.indexOf(c), 0, b);   // antes do corpo: um tiro na boca é da boca
    c.y = this.solo(p, c.x) + c.ficha.voo.altura;
    this.falou = false;
    const v = this.voz(p); if (v) p.sons.carregarFala(v.arquivos);
  }
  voz(p) { const id = this.c.ficha.tonto.fala; return id && p.f.historia.arquivos.falas[id]; }   // a Aurora, na primeira vez que ele fica tonto
  solo(p, x) { return p.terreno.alturaEm(limitar(x, 0, p.terreno.comprimento)); }
  // alturas onde ele cabe, sem encostar na areia nem sair da tela
  alturaCerta(p, x, y, folga) { const s = this.solo(p, x); return limitar(y, s + folga, s + this.c.ficha.voo.teto); }
  dentro(p, x) { const m = this.c.ficha.voo.margem; return limitar(x, p.mapa.terreno.paredeBorda + m, p.terreno.comprimento - m); }

  atualizar(p, dt, jogando) {
    this.relogio += dt;
    const c = this.c;
    if (!c) return;
    if (!c.chassi) { this.encerrar(p); return; }      // a explosão final já tirou o corpo
    c.te += dt; c.t += dt;
    if (!c.vivo) c.atualizar(dt);
    if (c.bateuNaBlindagem) this.blindado(p, c);
    const luta = jogando && p.tanque.vivo;
    if (!luta && c.vivo && c.estado === 'ataque') this.rondar();
    const x0 = c.x;
    this[c.estado === 'ataque' ? 'atacando' : c.estado](p, dt, luta);
    this.moverTorpedos(p, dt, luta);
    c.nado += dt * c.ficha.voo.nado * (c.zonzo ? 0.35 : limitar(0.7 + Math.abs(c.x - x0) / Math.max(dt, 1e-3) * 0.05, 0.7, 2));
    this.boca.atualizar(dt);
    if (luta) this.contarBoca(p, dt);
    const V = c.ficha.voo, alvo = c.estado === 'chega' ? c.x : c.intocavel || this.faixa ? p.focoX + V.olhar : limitar(c.x, p.focoX - V.camera, p.focoX + V.camera);
    c.xCamera = c.estado === 'chega' ? c.x : suavizar(c.xCamera, alvo, 2.2, dt);
    if (c.vivo && Math.random() < dt * (c.zonzo ? 9 : 3) * (1 - c.azul)) { c.arte.cauda(c, tmp); this.bolhas(p, tmp.x, tmp.y, 1, 0.5); }
  }
  // Boca fechada (ou sem ninguém acertar) por muito tempo: ele cansa.
  contarBoca(p, dt) {
    const b = this.boca, c = this.c;
    if (b.levou > c.vidaMax * c.ficha.cansaco.conta || c.estado === 'tonto' || c.estado === 'cansado') { this.fechadaHa = 0; b.levou = 0; } else this.fechadaHa += dt;
    this.conta.maiorFechada = Math.max(this.conta.maiorFechada, this.fechadaHa);
  }
  bolhas(p, x, y, n, abre) {
    for (let k = Math.ceil(n * p.particulas.densidade); k > 0; k--) p.particulas.emitir(x + aleatorioEntre(-abre, abre), y + aleatorioEntre(-abre, abre), aleatorioEntre(-1, 1) * abre, aleatorioEntre(0.5, 2), 0.9 + Math.random(), 0.08 + Math.random() * 0.2, '#ffffff', 1.8, BOLHA);
  }
  tirarTorpedos(p, bum) {
    for (let i = this.lista.length - 1; i >= 0; i--) { const q = this.lista[i]; if (q.torpedo) { if (bum) this.bolhas(p, q.x, q.y, 6, 0.6); this.tirar(p, q); } }
  }
  tirar(p, q) { q.destruir(); for (const l of [this.lista, p.veiculos]) { const i = l.indexOf(q); if (i >= 0) l.splice(i, 1); } }
  encerrar(p) { this.tirarTorpedos(p); this.tirar(p, this.boca); this.c = null; }

  // ---------------------------------------------------------------- nado
  nadarAte(tx, ty, dt, vmax, forca = 2.2) {
    const c = this.c;
    c.vx = suavizar(c.vx, limitar((tx - c.x) * forca, -vmax, vmax), 4, dt);
    c.vy = suavizar(c.vy, limitar((ty - c.y) * forca, -vmax, vmax), 4, dt);
    c.x += c.vx * dt; c.y += c.vy * dt;
    c.angulo = suavizar(c.angulo, limitar(c.vy * 0.05, -0.35, 0.35), 4, dt);
  }
  olhar(dir) { if (dir) this.c.direcao = dir < 0 ? -1 : 1; }
  // 0 = perto (tamanho cheio), 1 = lá no fundo (pequeno e azulado)
  longe(k) {
    const c = this.c, L = c.ficha.longe;
    c.fundo = k; c.tam = c.ficha.visual.escala * mist(1, L.tamanho, k); c.azul = L.azul * k; c.intocavel = k > 0.4; c.alfa = 1;
  }

  chega(p, dt) {
    const c = this.c, V = c.ficha.voo, x = this.dentro(p, p.focoX + V.chegada);
    this.olhar(-1); this.longe(0);
    this.nadarAte(x, this.alturaCerta(p, c.x, this.solo(p, c.x) + V.altura, 3), dt, V.velocidadeChegada, 1.3);
    c.abre = p.estado === 'apresentacao' && p.apres ? p.apres.pose : 0;
    if (p.estado !== 'apresentacao' && Math.abs(c.x - x) < 3) this.rondar(c.ficha.comportamento.primeiroAtaque);
  }

  rondar(tempo) {
    const c = this.c;
    this.ataque = null; this.marca = null; this.faixa = null; c.blindado = true; c.zonzo = false;
    this.tempoRonda = tempo || this.valor('ronda', c.ficha.ronda.tempo); this.deFundo = c.fundo || 0; this.relX = null;
    c.mudar('ronda'); this.conta.rondas++;
  }
  ronda(p, dt, luta) {
    const c = this.c, R = c.ficha.ronda, L = c.ficha.longe;
    if (this.relX === null) { this.relX = c.x - p.focoX; this.dir = this.relX > 0 ? -1 : 1; this.vel = (Math.abs(this.relX) + R.passa) / this.tempoRonda; }
    if (c.vista === 'frente') { c.vira = Math.max(0, c.vira - dt * 4); if (c.vira <= 0) c.vista = 'lado'; }
    c.abre = Math.max(0, c.abre - dt * 5);
    this.olhar(this.dir);
    this.longe(mist(this.deFundo, 1, suave(c.te / L.tempo)));
    // no fundo, a posição é da tela: a câmera anda e ele continua atravessando no mesmo tempo
    this.relX += this.dir * this.vel * dt;
    c.vx = this.dir * this.vel; c.x = p.focoX + this.relX;
    const y = this.solo(p, c.x) + R.altura + R.ondula * Math.sin(c.t * 1.1), y0 = c.y;
    c.y = suavizar(c.y, y, 1.6, dt); c.angulo = suavizar(c.angulo, limitar((c.y - y0) / Math.max(dt, 1e-3) * 0.04, -0.3, 0.3), 4, dt);
    if (!luta || c.te < this.tempoRonda || this.lista.length > 1) return;   // espera os torpedos dele acabarem: um perigo por vez
    if (this.fechadaHa >= c.ficha.cansaco.depois) this.parar(p, 'cansado'); else this.atacar(p);
  }

  // ---------------------------------------------------------------- ataques
  atacar(p) {
    const c = this.c, def = c.escolherAtaque(p.tanque);
    if (!def) return;
    if (this.ataque || this.marca || this.faixa || this.lista.length > 1) this.conta.juntos++;   // nunca pode acontecer (conferido nos testes)
    this.ataque = { def, t: 0, feitos: 0 }; c.mudar('ataque');
    this['comecar_' + def.tipo](p, this.ataque);
  }
  atacando(p, dt) { const a = this.ataque; a.t += dt; this['fazer_' + a.def.tipo](p, dt, a); }

  // BOTE: o lugar trava aqui. Ele vira para a tela, cresce e morde no fim do aviso.
  comecar_bote(p, a) {
    const c = this.c, B = c.ficha.bote, t = p.tanque, lado = a.feitos % 2 ? -1 : 1;
    const x = this.dentro(p, t.x + lado * B.adiante), y = this.alturaCerta(p, x, t.y, B.piso);
    this.marca = { x, y, t: 0 }; a.t = 0; a.mordeu = false; a.x0 = c.x; a.y0 = c.y; a.fundo0 = c.fundo;
    c.vista = 'frente'; c.vira = 0; c.abre = 0; c.vx = c.vy = 0; this.boca.ultima = null;
    p.sons.tocar(B.somAviso, x); this.conta.botes++;
  }
  fazer_bote(p, dt, a) {
    const c = this.c, B = c.ficha.bote, m = this.marca, t = p.tanque, u = limitar(a.t / B.aviso, 0, 1);
    if (!a.mordeu) {
      m.t = a.t;
      c.vira = limitar(u / 0.28, 0, 1); c.abre = suave((u - 0.3) / 0.45);
      this.longe(a.fundo0 * (1 - suave(u / 0.7))); c.intocavel = u < 0.42;
      c.tam = c.ficha.visual.escala * mist(c.ficha.longe.tamanho, B.cresce, u * u);
      // a boca (e não o meio do corpo) chega no lugar marcado
      const k = suave(u / 0.55), alto = B.boca * c.tam;
      c.x = mist(a.x0, m.x, k); c.y = mist(a.y0, m.y + alto, k); c.angulo = suavizar(c.angulo, 0, 8, dt);
      const b = this.boca, arma = b.ultima; b.ultima = null;
      if (arma && arma.id === B.cancela && u >= B.fim) { this.cancelar(p); return; }
      if (u < 1) return;
      a.mordeu = true; a.volta = 0; this.conta.menorAviso = Math.min(this.conta.menorAviso, a.t);
      p.sons.tocar(B.som, m.x); p.camera.tremer(B.tremor); this.bolhas(p, m.x, m.y, 16, B.raio * 0.6);
      const dx = Math.max(0, Math.abs(t.x - m.x) - t.hw * B.miolo), dy = Math.max(0, Math.abs(t.y - m.y) - t.hh * B.miolo);
      if (t.vivo && Math.hypot(dx, dy) < B.raio && this.machucar(p, B.dano)) this.conta.mordidas++;
      this.marca = null;
      return;
    }
    // mordeu o vazio (ou alguém): fecha a boca, fica um instante e vai embora ou dá outro bote
    a.volta += dt; c.abre = Math.max(0, c.abre - dt * 9);
    if (a.volta < B.depois) return;
    if (++a.feitos < (a.def.quantidade || 1)) { this.comecar_bote(p, a); return; }
    this.rondar();
  }
  cancelar(p) {
    const c = this.c, T = c.ficha.tonto;
    this.conta.cancelados++; p.particulas.explosao(this.boca.x, this.boca.y, T.explosao, 3); p.camera.tremer(0.6); this.bolhas(p, c.x, c.y, 20, 2);
    this.parar(p, 'tonto');
  }
  machucar(p, dano) {
    const c = this.c, t = p.tanque, real = t.receberDano(dano * c.multDano * c.mult('dano'));
    if (!(real > 0)) return false;
    p.sons.tocar(t.ficha.sons && t.ficha.sons.dano, t.x); p.entrada.vibrar(0, 0.8, 250); this.faiscas(p, t.x, t.y, 14, '#ffd23f', 8);
    return true;
  }

  // INVESTIDA: a faixa pisca na altura do jogador e ele atravessa a tela.
  comecar_investida(p, a) {
    const c = this.c, I = c.ficha.investida, t = p.tanque;
    a.dir = Math.random() < I.pelaFrente ? -1 : 1;
    this.faixa = { y: this.alturaCerta(p, t.x, t.y, I.meia + 0.4) - this.solo(p, t.x), t: 0, dir: a.dir };
    p.sons.tocar(I.somAviso, t.x);
  }
  fazer_investida(p, dt, a) {
    const c = this.c, I = c.ficha.investida, f = this.faixa, t = p.tanque, borda = p.camera.meiaLargura + I.fora;
    f.t += dt;
    if (!a.passando) {
      c.intocavel = true; c.alfa = Math.max(0, c.alfa - dt * 3);   // some no fundo e aparece fora da tela
      if (a.t < I.aviso) return;
      a.passando = true; this.longe(0); c.vista = 'lado'; c.vira = 0; this.olhar(a.dir); c.x = p.camera.x - a.dir * borda; c.angulo = 0;
      this.conta.investidas++; this.conta.menorAviso = Math.min(this.conta.menorAviso, a.t); p.sons.tocar(I.som, t.x);
    }
    c.vx = a.dir * I.velocidade; c.x += c.vx * dt; c.y = this.solo(p, t.x) + f.y + I.sobe; c.abre = 0.25; c.intocavel = false;
    if (Math.random() < dt * 50) this.bolhas(p, c.x - a.dir * 4, c.y, 1, 1);
    if (!a.acertou && t.vivo && Math.abs(c.x - t.x) < I.corpo + t.hw * 0.4 && Math.abs(t.y - (c.y - I.sobe)) < I.meia + t.hh * I.miolo) { a.acertou = true; if (this.machucar(p, I.dano)) { this.conta.acertosInvestida++; p.camera.tremer(I.tremor); } }
    if ((c.x - p.camera.x) * a.dir > borda) this.rondar();
  }

  // TORPEDOS: para na frente do jogador, abre a boca (é a hora de atirar nela) e solta um a um.
  comecar_torpedos(p, a) { a.y = p.tanque.y; p.sons.tocar(this.c.ficha.torpedos.somAviso, this.c.x); }
  fazer_torpedos(p, dt, a) {
    const c = this.c, T = c.ficha.torpedos, t = p.tanque;
    this.longe(Math.max(0, 1 - suave(a.t / T.chega)));
    c.vista = 'lado'; c.vira = 0;
    this.nadarAte(this.dentro(p, t.x + T.distancia), this.alturaCerta(p, c.x, t.y + 0.6 * Math.sin(c.t * 1.3), 3), dt, T.velocidade, 2.6);
    this.olhar(t.x - c.x);
    c.abre = suave((a.t - T.chega) / 0.5) * (a.feitos < T.quantidade || a.t < T.aviso + T.quantidade * T.intervalo ? 1 : 0);
    if (a.feitos < T.quantidade && a.t >= T.aviso + a.feitos * T.intervalo) {
      if (!a.feitos) this.conta.menorAviso = Math.min(this.conta.menorAviso, a.t);
      c.arte.boca(c, tmp);
      const ang = Math.atan2(t.y - tmp.y, t.x - tmp.x) + grausParaRad(T.leque) * (a.feitos - (T.quantidade - 1) / 2), q = new TorpedoMau(T, c, tmp.x, tmp.y, ang, T.vida * (c.vidaMax / c.ficha.vida));
      a.feitos++; this.lista.push(q); p.veiculos.push(q); this.conta.torpedos++;
      p.sons.tocar(T.som, tmp.x); this.bolhas(p, tmp.x, tmp.y, 6, 0.5);
    }
    if (a.t > T.aviso + T.quantidade * T.intervalo + T.depois) this.rondar();
  }
  moverTorpedos(p, dt, luta) {
    const T = this.c.ficha.torpedos, t = p.tanque;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const q = this.lista[i]; if (!q.torpedo) continue;
      q.atualizar(dt);
      if (!q.vivo) { p.particulas.explosao(q.x, q.y, T.explosao, 1.3); p.sons.tocar(T.somQuebra, q.x); this.tirar(p, q); continue; }
      if (q.t < T.segue) q.ang = girarPara(q.ang, Math.atan2(t.y - q.y, t.x - q.x), grausParaRad(T.curva), dt);
      q.vx = Math.cos(q.ang) * T.anda; q.vy = Math.sin(q.ang) * T.anda; q.x += q.vx * dt; q.y += q.vy * dt;
      if (Math.random() < dt * 16) this.bolhas(p, q.x - Math.cos(q.ang), q.y - Math.sin(q.ang), 1, 0.1);
      const bateu = luta && Math.abs(q.x - t.x) < t.hw * 0.85 + T.raio * 0.5 && Math.abs(q.y - t.y) < t.hh * 0.85 + T.raio * 0.5;
      if (!bateu && q.t < T.dura && q.y > this.solo(p, q.x) + 0.3) continue;
      p.particulas.explosao(q.x, q.y, T.explosao, 1.8); p.sons.tocar(T.somQuebra, q.x);
      if (bateu && this.machucar(p, T.dano)) this.conta.acertosTorpedo++;
      this.tirar(p, q);
    }
  }

  // ---------------------------------------------------------------- parado na frente do jogador: tonto (dano cheio) ou cansado (boca aberta)
  parar(p, estado) {
    const c = this.c;
    this.ataque = null; this.marca = null; this.faixa = null; this.fechadaHa = 0; this.boca.levou = 0;
    c.mudar(estado); this.deFundo = c.fundo || 0; c.zonzo = estado === 'tonto'; c.blindado = estado !== 'tonto';
    c.vista = 'lado'; c.vira = 0;
    if (estado === 'cansado') this.conta.cansacos++;
    p.hud.mensagem(c.ficha[estado === 'tonto' ? 'tonto' : 'cansaco'].mensagem, 2.4);
    p.sons.tocar(c.ficha[estado === 'tonto' ? 'tonto' : 'cansaco'].som, c.x);
    if (estado === 'tonto' && !this.falou) { this.falou = true; const v = this.voz(p); if (v) p.sons.falar(v.arquivos); }
  }
  ficarParado(p, dt, F) {
    const c = this.c, t = p.tanque;
    this.longe(this.deFundo * (1 - suave(c.te / 0.9)));
    this.nadarAte(this.dentro(p, t.x + F.distancia), this.alturaCerta(p, c.x, t.y, 3), dt, F.velocidade, 3);
    this.olhar(t.x - c.x);
    if (c.te >= F.tempo + 0.6) this.rondar();
  }
  tonto(p, dt) {
    const c = this.c; this.ficarParado(p, dt, c.ficha.tonto);
    c.abre = 0.5; c.angulo = 0.28 * Math.sin(c.t * 4.5) * Math.min(1, c.te * 2);
  }
  cansado(p, dt) { const c = this.c; this.ficarParado(p, dt, c.ficha.cansaco); c.abre = suave((c.te - 0.5) / 0.4) * (0.85 + 0.15 * Math.sin(c.t * 5)); }

  // ---------------------------------------------------------------- derrota: vira de barriga para cima e sobe devagar, soltando bolhas
  derrubarTodos(p) {
    const c = this.c; if (!c) return;
    this.tirarTorpedos(p, true); this.ataque = null; this.marca = null; this.faixa = null; this.boca.vivo = false;
    c.mudar('morre'); c.blindado = false; c.zonzo = true; c.vista = 'lado'; c.vira = 0; this.deFundo = c.fundo || 0; this.tamDe = c.tam;
    this.bolhas(p, c.x, c.y, 24, 2.5);
  }
  morre(p, dt) {
    const c = this.c, u = suave(c.te / 1.6), T = c.ficha.visual.escala;
    this.longe(0); c.tam = mist(this.tamDe, T, suave(c.te / 0.6)); c.abre = 0.6;
    c.angulo = c.de.angulo + (Math.PI - c.de.angulo) * u;
    c.vy = suavizar(c.vy, c.te > 0.8 ? c.ficha.subirNaDerrota : -0.6, 1.5, dt); c.y += c.vy * dt; c.x += Math.sin(c.t * 1.4) * 0.5 * dt;
    if (Math.random() < dt * 22) this.bolhas(p, c.x + aleatorioEntre(-4, 4), c.y, 1, 0.8);
  }

  // ---------------------------------------------------------------- desenho
  desenharAtras(ctx, p) { const c = this.c; if (c && c.chassi && c.fundo > 0.5 && !this.marca) this.corpo(ctx, p); }
  // sempre atrás dos veículos: mesmo crescendo na tela, o jogador nunca some atrás dele
  desenharFrente(ctx, p, porCima) {
    const c = this.c; if (!c || !c.chassi) return;
    if (!porCima) { if (c.fundo <= 0.5 || this.marca) this.corpo(ctx, p); return; }
    for (const q of this.lista) if (q.torpedo) this.desenharTorpedo(ctx, q);
    if (this.marca) this.desenharMarca(ctx, this.marca, c.ficha.bote);
    if (this.boca.vivo && p.estado !== 'apresentacao') this.desenharMira(ctx, p);
    if (c.zonzo && c.vivo) this.desenharEstrelas(ctx, p);
  }
  corpo(ctx, p) { this.c.desenhar(ctx, p.tempo, p.hud.cores.dano); }

  // Lugar da mordida: um anel que fecha até a hora certa, com dentes virados para dentro.
  desenharMarca(ctx, m, B) {
    const u = limitar(m.t / B.aviso, 0, 1), pisca = 0.78 + 0.22 * Math.sin(m.t * (8 + 14 * u)), S = B.marca;
    ctx.save(); ctx.translate(m.x, m.y);
    ctx.globalAlpha = 0.12 + 0.12 * u; ctx.fillStyle = S.cor; ctx.beginPath(); ctx.arc(0, 0, B.raio, 0, 7); ctx.fill();
    ctx.globalAlpha = pisca;
    for (const [cor, w] of [[S.contorno, 0.5], [S.cor, 0.3]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, B.raio, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, B.raio * (1.9 - 0.9 * u), 0, 7); ctx.stroke(); }
    ctx.fillStyle = S.cor; ctx.strokeStyle = S.contorno; ctx.lineWidth = 0.1; ctx.lineJoin = 'round';
    for (let k = 0; k < 8; k++) { ctx.save(); ctx.rotate(k * Math.PI / 4 + 0.2); ctx.beginPath(); ctx.moveTo(B.raio - 0.95, 0); ctx.lineTo(B.raio - 0.1, 0.5); ctx.lineTo(B.raio - 0.1, -0.5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // Onde mirar: o mesmo anel da turbina da Arara, na boca.
  desenharMira(ctx, p) {
    const b = this.boca, M = b.ficha.mira, r = b.hw * (1.05 + 0.08 * Math.sin(p.tempo * 6));
    ctx.save(); ctx.translate(b.x, b.y); ctx.globalAlpha = 0.95; ctx.rotate(p.tempo * 0.8);
    for (const [cor, w] of [[M.contorno, 0.26], [b.piscar > 0 ? '#ffffff' : M.cor, 0.14]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, r, i * Math.PI / 2 + 0.25, (i + 1) * Math.PI / 2 - 0.25); ctx.stroke(); } }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  desenharEstrelas(ctx, p) {
    const c = this.c, s = c.tam, x = c.x + c.direcao * 2.4 * s, y = c.y + 1.9 * s;
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2a160c'; ctx.lineWidth = 0.09; ctx.lineJoin = 'round';
    for (let k = 0; k < 4; k++) {
      const a = p.tempo * 3.4 + k * Math.PI / 2, X = x + Math.cos(a) * 1.7, Y = y + Math.sin(a) * 0.45, R = 0.42 + 0.08 * Math.sin(a);
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.45 : R, b = i * Math.PI / 5 + a * 0.3; ctx.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r); } ctx.closePath(); ctx.stroke(); ctx.fill();
    }
  }
  desenharTorpedo(ctx, q) {
    const L = 1.05, h = 0.36;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang); ctx.lineJoin = 'round'; ctx.lineWidth = 0.13; ctx.strokeStyle = '#1b2530';
    ctx.fillStyle = '#24476b'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L - 0.45, 0.62); ctx.lineTo(-L * 0.4, 0.2); ctx.lineTo(-L * 0.4, -0.2); ctx.lineTo(-L - 0.45, -0.62); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.35, h); ctx.lineTo(-0.5, h + 0.5); ctx.lineTo(0.3, h); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.fillStyle = q.piscar > 0 ? '#ffffff' : '#4f86b4'; ctx.beginPath(); ctx.roundRect(-L, -h, L * 1.7, 2 * h, h * 0.7); ctx.stroke(); ctx.fill();
    ctx.fillStyle = '#e9e4d4'; ctx.fillRect(-L + 0.12, -h + 0.05, L * 1.45, h * 0.55);
    ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.moveTo(L * 0.62, h); ctx.quadraticCurveTo(L * 1.25, h * 0.7, L * 1.25, 0); ctx.quadraticCurveTo(L * 1.25, -h * 0.7, L * 0.62, -h); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore();
  }
  // Faixa da investida, de um lado ao outro da tela, com setas correndo para onde ele vai.
  desenharSombras(ctx, p) {
    const f = this.faixa; if (!f || !this.c) return;
    const I = this.c.ficha.investida, S = this.c.ficha.bote.marca, cam = p.camera, m = cam.meiaLargura + 2, y = this.solo(p, p.tanque.x) + f.y, u = limitar(f.t / I.aviso, 0, 1), h = I.meia;
    const some = this.ataque && this.ataque.passando ? 0.5 : 1;
    ctx.globalAlpha = (0.12 + 0.16 * u) * some; ctx.fillStyle = S.cor; ctx.fillRect(cam.x - m, y - h, 2 * m, 2 * h);
    ctx.globalAlpha = (0.75 + 0.25 * Math.sin(f.t * (8 + 14 * u))) * some;
    for (const [cor, w] of [[S.contorno, 0.44], [S.cor, 0.26]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; for (const l of [-h, h]) { ctx.beginPath(); ctx.moveTo(cam.x - m, y + l); ctx.lineTo(cam.x + m, y + l); ctx.stroke(); } }
    ctx.fillStyle = S.cor; ctx.strokeStyle = S.contorno; ctx.lineWidth = 0.16; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.85 * some;
    for (let i = 0; i < 6; i++) { const x = cam.x + ((i / 6 + f.t * 0.45) % 1 * 2 - 1) * m * f.dir, d = f.dir; ctx.beginPath(); ctx.moveTo(x + 1.1 * d, y); ctx.lineTo(x - 0.7 * d, y + 1); ctx.lineTo(x - 0.15 * d, y); ctx.lineTo(x - 0.7 * d, y - 1); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
