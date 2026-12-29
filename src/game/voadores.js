// ============================================================================
// INIMIGOS VOADORES (v0.29.0; ia.tipo 'voador'): decidem para onde voar, o ciclo pairar -> aviso -> dardo,
// os dardos no ar e a queda de quem foi derrotado. Todos os números estão na ficha (bloco "voador").
// O alvo é sempre o DRONE: o dardo atravessa o tanque e o que mais houver no caminho.
// ============================================================================
import { Voador } from '../engine/voador.js';
import { pintar } from './apagao.js';
import { multiplicador } from '../engine/modificadores.js';
import { grausParaRad, limitar } from '../engine/matematica.js';
import { FAISCA, ESCURA } from '../engine/particulas.js';
import { preRenderizar } from '../engine/desenho.js';
import { nascer, controlarNadador } from './nadadores.js';

const tmp = { x: 0, y: 0 };

// v0.35.0: mancha clara e macia atrás do bicho, para o corpo escuro aparecer no céu da noite. Só nos mapas que
// têm "voadores.halo". Uma imagem pequena, pintada uma vez por cor.
let mancha = null, corDaMancha = '';
function manchaClara(cor) {
  if (corDaMancha !== cor) {
    corDaMancha = cor;
    mancha = preRenderizar(128, 128, (g) => {
      const d = g.createRadialGradient(64, 64, 6, 64, 64, 64);
      d.addColorStop(0, cor); d.addColorStop(0.45, cor + 'b0'); d.addColorStop(1, cor + '00');
      g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    });
  }
  return mancha;
}

export class Voadores {
  constructor() {
    this.dardos = []; this.quedas = [];
    // quantos dardos nesta partida (para os testes de equilíbrio)
    this.conta = { avisos: 0, soltos: 0, cancelados: 0, acertos: 0, erros: 0, bloqueados: 0, cansados: 0 };
  }
  limpar() { this.dardos.length = 0; this.quedas.length = 0; for (const k in this.conta) this.conta[k] = 0; }
  limparDardos() { this.dardos.length = 0; }

  // Entra voando pela borda da frente (a direita) da tela.
  criar(p, ficha, equipe) {
    const c = p.camera, e = new Voador(ficha, 0, 0, equipe), d = p.drone;
    e.x = Math.min(c.x + c.meiaLargura + e.arte.extensao.hw * e.k + 0.5, this.fimDoMapa(p, e));
    e.y = Math.max(d.y + ficha.voador.altura[1], this.pisoEm(p, e, e.x));
    e.dados.estado = 'paira'; e.dados.t = 0; e.dados.idade = 0; e.dados.entrou = false;
    if (ficha.ia.tipo === 'nadador') nascer(p, e);   // v0.55.0
    return e;
  }
  vivos(p) { let n = 0; for (const e of p.inimigos) if (e.voador && e.vivo) n++; return n; }

  // Limites do mapa: depois da parede da borda os tiros não chegam.
  fimDoMapa(p, e) { return p.terreno.comprimento - p.mapa.terreno.paredeBorda - e.hw - 1; }
  pisoEm(p, e, x) { return p.alturaMaxima(x, e.hw) + e.ficha.voador.alturaSolo; }

  controlar(p, e, dt, jogando) {
    if (e.ficha.ia.tipo === 'nadador') { controlarNadador(p, e, dt, jogando); return; }
    const F = e.ficha.voador, q = e.dados, d = p.drone, t = p.tanque, som = e.ficha.sons || {};
    if (e.desligado > 0) { p.apagao.segurarVoador(p, e, dt, this.pisoEm(p, e, e.x), F.desligado); return; }   // v0.37.0
    const vm = t.voa ? t.ficha.voo.mosquito : null;   // v0.54.0: o Pelicano chama mais a atenção deles
    const ritmo = dt * (e.mods.length ? multiplicador(e, 'ritmoMult') : 1) * (vm ? vm.ritmo : 1);
    if (jogando && q.entrou) q.idade += dt;
    if (!q.cansado && q.idade >= F.cansaco.depois) { q.cansado = true; this.conta.cansados++; }

    // --- o ciclo ---
    if (!jogando) { if (q.estado === 'aviso') q.estado = 'paira'; q.t = 0; }   // acabou a partida: só paira
    else if (q.entrou) {
      if (q.estado === 'aviso' && e.feriu) {
        q.estado = 'tranco'; q.t = 0; this.conta.cancelados++;
        e.vx = -e.direcao * F.tranco.forca; e.vy = F.tranco.forca * 0.35;
        this.efeitoCancelado(p, e);
      }
      q.t += ritmo;
      if (q.estado === 'tranco') { if (q.t >= F.tranco.tempo) { q.estado = 'paira'; q.t = 0; } }
      else if (q.estado === 'aviso') {
        if (q.t >= F.aviso) { this.soltarDardo(p, e, F.dardo); q.estado = 'paira'; q.t = 0; }
      } else if (q.t >= (q.cansado ? F.cansaco.pairar : F.pairar)) {
        q.estado = 'aviso'; q.t = 0; this.conta.avisos++;
        p.sons.tocar(som.aviso, e.x);
      }
    }
    e.feriu = false;
    e.brilho = q.estado === 'aviso' ? 0.25 + 0.75 * Math.min(1, q.t / F.aviso) : 0;

    // --- o voo ---
    let vez = 0;                       // o segundo mosquito fica um "espaco" mais perto
    for (const o of p.inimigos) { if (o === e) break; if (o.voador && o.vivo) vez++; }
    const s = q.idade + e.fase;
    let tx = d.x + F.adiante - vez * F.espaco + F.vaivem * Math.sin(s * 0.9);
    const meio = (F.altura[0] + F.altura[1]) / 2, onda = (F.altura[1] - F.altura[0]) / 2 * Math.sin(s * 0.7);
    let ty = q.cansado ? t.y + F.cansaco.altura + 0.3 * Math.sin(s * 0.7) : d.y + meio + onda;
    tx = limitar(tx, p.mapa.terreno.paredeBorda + e.hw + 1, this.fimDoMapa(p, e));
    ty = Math.max(ty, this.pisoEm(p, e, tx));
    e.voarPara(tx, ty, dt, q.estado !== 'paira');
    // dois mosquitos: o mais perto do drone abre espaço, sem pulo
    for (const o of p.inimigos) {
      if (o === e || !o.voador || !o.vivo) continue;
      const dx = e.x - o.x, falta = F.espaco - Math.hypot(dx, e.y - o.y);
      if (falta > 0 && (dx < 0 || (dx === 0 && vez))) e.x -= Math.min(falta, 5 * dt);
    }
    e.y = Math.max(e.y, this.pisoEm(p, e, e.x) - 0.6);
    e.apontar(d.x, d.y, dt);
  }

  // Depois que a câmera andou: ninguém fica fora da tela nem atrás das barras do topo.
  manterNaTela(p) {
    const c = p.camera, mw = c.meiaLargura, mh = c.meiaAltura;
    for (const e of p.inimigos) {
      if (!e.voador || !e.vivo) continue;
      const T = e.ficha.voador.tela, x = e.x, ext = e.arte.extensao.hw * e.k + T.folga;
      if (!e.dados.entrou) {
        if (x > c.x + mw - ext) continue;                 // ainda chegando pela borda
        e.dados.entrou = true;
        p.sons.tocar(e.ficha.sons && e.ficha.sons.chegar, e.x);
      }
      e.manterNaTela(c.x - mw + T.folga, c.x + mw - T.folga, c.y - mh + T.folga, c.y + mh - T.folga - T.topo * 2 * mh);
    }
  }

  // ------------------------------------------------------------ dardo
  soltarDardo(p, e, D) {
    e.ponta(tmp);
    const d = p.drone, a = Math.atan2(d.y + d.balanco - tmp.y, d.x - tmp.x);
    this.dardos.push({ D, som: e.ficha.sons || {}, x: tmp.x, y: tmp.y, vx: Math.cos(a) * D.velocidade, vy: Math.sin(a) * D.velocidade, t: 0, mult: e.multDano });
    this.conta.soltos++;
    p.sons.tocar(e.ficha.sons && e.ficha.sons.dardo, tmp.x);
    p.particulas.anel(tmp.x, tmp.y, 0.7, D.corRastro, true);
    e.vx -= Math.cos(a) * 3; e.vy -= Math.sin(a) * 3;     // coice
  }

  atualizar(p, dt, jogando) {
    const d = p.drone;
    for (let i = this.dardos.length - 1; i >= 0; i--) {
      const q = this.dardos[i], D = q.D, n = Math.max(1, Math.ceil(D.velocidade * dt / 0.3)), h = dt / n;
      q.t += dt;
      let fim = q.t >= D.duracao, acertou = false;
      for (let k = 0; k < n && !fim && !acertou; k++) {
        q.x += q.vx * h; q.y += q.vy * h;
        fim = q.y <= p.terreno.alturaEm(q.x);
        acertou = jogando && d.contem(q.x, q.y, D.raio, D.miolo);
      }
      if (!fim && !acertou) continue;
      this.dardos.splice(i, 1);
      if (acertou) this.acertarDrone(p, q); else { this.conta.erros++; this.faiscas(p, q.x, q.y, 5, D.corRastro, 3); }
    }
    for (let i = this.quedas.length - 1; i >= 0; i--) if (this.cair(p, this.quedas[i], dt)) this.quedas.splice(i, 1);
  }

  acertarDrone(p, q) {
    const d = p.drone, D = q.D;
    if (p.escudoDoDrone()) {
      this.conta.bloqueados++;
      p.particulas.anel(d.x, d.y, 1.6, '#5fd3ff');
      this.faiscas(p, q.x, q.y, 8, '#5fd3ff', 5);
      return;
    }
    this.conta.acertos++;
    d.levarChoque(D.energia, D.pausa, D.piscar);
    if (p.tanque.voa) { p.tanque.receberDano(p.tanque.ficha.voo.mosquito.dano * (q.mult || 1)); p.sons.tocar('impacto_tanque', d.x); }
    this.faiscas(p, d.x, d.y, 16, D.cor, 6);
    p.particulas.anel(d.x, d.y, 1.4, D.corRastro);
    p.sons.tocar(q.som.acerto, d.x);
    p.entrada.vibrar(1, 0.4, 150);
  }

  faiscas(p, x, y, n, cor, vel) {
    n = Math.ceil(n * p.particulas.densidade);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = vel * (0.5 + Math.random());
      p.particulas.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.25 + Math.random() * 0.25, 0.09, k % 2 ? cor : '#ffffff', -6, FAISCA);
    }
  }
  // Deu certo: estrela, anel e faíscas saindo do olho.
  efeitoCancelado(p, e) {
    e.noMundo(e.arte.P.juntas.olho, tmp);
    p.particulas.estrela(tmp.x, tmp.y, 1.3);
    p.particulas.anel(tmp.x, tmp.y, 1.8, '#7dff8a');
    this.faiscas(p, tmp.x, tmp.y, 14, '#7dff8a', 7);
  }

  // ------------------------------------------------------------ queda
  // Derrotado (pontos e contagem da onda já foram dados): sai dos alvos, solta as asas e cai girando.
  derrubar(p, e) {
    if (!e.ficha.voador.queda) { p.soltarPecas(e); e.mods.length = 0; e.destruir(); return; }   // do mar: já explodiu
    if (e.dados.estado === 'aviso') this.conta.cancelados++;    // caiu durante o aviso: o dardo também não saiu
    p.soltarPecas(e);
    e.semAsas = true; e.brilho = 0; e.mods.length = 0; e.destruir();
    e.vy = Math.max(e.vy, 1.5); e.vx = limitar(e.vx, -3, 3) - e.direcao * 1.5;
    p.particulas.anel(e.x, e.y, 1.6, '#ffffff');
    this.faiscas(p, e.x, e.y, 14, '#ffb347', 7);
    this.quedas.push({ e, t: 0, fumaca: 0 });
  }
  cair(p, q, dt) {
    const e = q.e, Q = e.ficha.voador.queda;
    q.t += dt;
    e.vy -= p.mapa.gravidade * Q.gravidade * dt;
    e.x += e.vx * dt; e.y += e.vy * dt;
    e.angulo += grausParaRad(Q.giro) * dt;
    if (e.piscar > 0) e.piscar -= dt;
    q.fumaca -= dt;
    if (q.fumaca <= 0) {
      q.fumaca = 0.06 / Math.max(0.3, p.particulas.densidade);
      p.particulas.emitir(e.x, e.y, (Math.random() - 0.5) * 0.6, 0.8, 0.7, 0.3, '#3b3b3b', 0.6, ESCURA);
    }
    const chao = p.terreno.alturaEm(e.x);
    if (e.y > chao + 0.6 && q.t < Q.tempoMaximo) return false;
    e.y = Math.max(e.y, chao + 0.3);
    p.explodir(p.f.armas[Q.arma], e.x, e.y, p.tanque.equipe, 1, null);
    p.soltarPecas(e);
    return true;
  }

  // ------------------------------------------------------------ desenho
  desenhar(ctx, p, corDano, marcas) {
    const c = p.camera, lim = c.meiaLargura + 3, h = p.mapa.voadores && p.mapa.voadores.halo;
    for (const q of this.quedas) if (Math.abs(q.e.x - c.x) < lim) q.e.desenhar(ctx, p.tempo, corDano);
    for (const e of p.inimigos) {
      if (!e.voador || !e.vivo || Math.abs(e.x - c.x) > lim) continue;
      if (h) { ctx.globalAlpha = h.forca; ctx.drawImage(manchaClara(h.cor), e.x - h.largura / 2, e.y - h.altura / 2, h.largura, h.altura); ctx.globalAlpha = 1; }
      pintar(ctx, e, p.tempo, corDano);
      if (marcas && e.mods.length) marcas(ctx, e, p.tempo);
    }
  }
  desenharDardos(ctx) {
    if (!this.dardos.length) return;
    ctx.lineCap = 'round';
    for (const q of this.dardos) {
      const D = q.D, v = Math.hypot(q.vx, q.vy), ux = q.vx / v, uy = q.vy / v, r = Math.min(D.rastro, q.t) * v, L = D.comprimento;
      const linha = (de, larg, cor, alfa) => { ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath(); ctx.moveTo(q.x - ux * de, q.y - uy * de); ctx.lineTo(q.x, q.y); ctx.stroke(); };
      if (r > 0.05) { linha(r, 0.2, D.corRastro, 0.45); linha(r * 0.6, 0.3, D.corRastro, 0.7); }
      linha(Math.min(L, q.t * v + 0.1), 0.3, '#2a1a16', 1);     // contorno: aparece em céu claro
      linha(Math.min(L, q.t * v + 0.1), 0.17, D.cor, 1);
    }
    ctx.globalAlpha = 1;
  }
}
