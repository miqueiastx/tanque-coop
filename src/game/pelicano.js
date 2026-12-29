// ============================================================================
// O PELICANO NA PARTIDA (v0.54.0): voo do piloto, mira do bico e os poderes dele: bomba do papo (LB), arrancada (RB),
// Mergulho do Pelicano (Y) e o ímã do copiloto (X). Números: data/veiculos/pelicano.js e data/equipamentos/drone-ativos.js.
// O corpo que voa é src/engine/aeronave.js. Com outro veículo, nada daqui roda.
// ============================================================================
import { multPoderes } from '../engine/melhorias.js';
import { aplicarModificador } from '../engine/modificadores.js';
import { grausParaRad, girarPara, limitar } from '../engine/matematica.js';
import { FAISCA, FUMACA } from '../engine/particulas.js';

const boca = { x: 0, y: 0 }, papo = { x: 0, y: 0 };

export class Pelicano {
  constructor() { this.limpar(); }
  limpar() { this.dash = null; this.queda = null; this.ima = null; this.espera = 0; this.batida = 0; this.xChao = null; }
  get mergulhando() { return !!this.queda; }

  // Todo passo, com o tanque vivo. manda = o jogador está no comando agora.
  voar(p, t, subir, girou, dt, manda) {
    t.subir(manda ? subir : 0); t.emDupla = p.droneManual && !p.ajudaJ2.ligada(p);   // com a ajuda ao Jogador 2 ligada (v0.56.0), quem alivia é ela
    if (girou) this.espera = t.ficha.canhao.ajuda.espera; else if (this.espera > 0) this.espera -= dt;
    if (manda && this.espera <= 0) this.mirarBico(p, t, dt);
    if (this.dash) this.arrancar(p, t, dt);
    if (this.queda) this.mergulhar(p, t, dt);
    this.torres(p, t, dt);
  }
  // O foco da câmera é o chão embaixo dele, não ele: subir e descer não balança a tela e o chão continua à vista.
  focoY(t, dt) {
    const c = t.chao();
    this.xChao = this.xChao === null ? c : this.xChao + (c - this.xChao) * Math.min(1, 5 * dt);
    const alto = Math.max(0, t.alturaDoChao - 5.5) * 0.65;   // bem no alto, a câmera sobe um pouco: ele não some atrás do painel
    this.alto = (this.alto || 0) + (alto - (this.alto || 0)) * Math.min(1, 3 * dt);
    return this.xChao + 1.2 + this.alto;
  }

  // Sombra no chão: mostra onde ele está e o quanto voa alto.
  sombra(ctx, p) {
    const t = p.tanque, c = p.terreno.alturaEm(t.x), k = Math.max(0.4, 1 - (t.y - c) / 14), i = Math.atan2(p.terreno.alturaEm(t.x + 1.5) - p.terreno.alturaEm(t.x - 1.5), 3);
    ctx.save(); ctx.translate(t.x, c - 0.12); ctx.rotate(i); ctx.globalAlpha = 0.42 * k; ctx.fillStyle = '#14202c'; ctx.beginPath(); ctx.ellipse(0, 0, 2.3 * k, 0.24 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // Ajuda do bico: vai sozinho para o inimigo mais perto que está na frente.
  mirarBico(p, t, dt) {
    const A = t.ficha.canhao.ajuda, a = t.arma, lento = p.projeteis.ritmo(a), vel = a.velocidade * lento, g = p.mapa.gravidade * a.gravidadeMult * lento * lento, cone = grausParaRad(A.cone);
    t.pontaCano(boca);
    let melhor = A.alcance, alvo = null;
    for (const e of p.alvos) {
      const dx = e.x - boca.x, dy = (e.topo !== undefined ? (e.topo + e.base) / 2 : e.y) - boca.y, d = Math.hypot(dx, dy);
      if (dx > 0.5 && d < melhor && Math.abs(Math.atan2(dy, dx)) < cone) { melhor = d; alvo = Math.atan2(dy + 0.5 * g * (d / vel) ** 2, dx + (e.vx || 0) * d / vel); }
    }
    const local = alvo === null ? 0 : alvo - t.inclina;
    t.anguloAlvo = limitar(girarPara(t.anguloAlvo, local, grausParaRad(A.velocidade), dt), t.anguloMin, t.anguloMax);
  }

  // ------------------------------------------------------------ poderes do piloto (chamados por habilidades.js)
  usar(p, t, d) {
    if (d.tipo === 'bomba_papo') {
      const a = p.f.armas[d.arma];
      t.arte.pontoNoMundo(t, { x: 0.5, y: -0.85 }, papo);
      p.projeteis.disparar(a, papo.x, papo.y, 0, -d.queda, t.equipe, multPoderes(t));
      t.anim.bico = t.ficha.visual.bicoAberto * 1.6;
    } else if (d.tipo === 'torpedo') {   // v0.55.0: sai do bico e vai atrás do alvo mais perto da frente
      const a = p.f.armas[d.arma], cone = grausParaRad(d.cone); t.pontaCano(boca);
      let melhor = d.alcance, alvo = null;
      for (const e of p.alvos) {
        const y = e.topo !== undefined ? (e.topo + e.base) / 2 : e.y, q = Math.hypot(e.x - boca.x, y - boca.y);
        if (q < melhor && Math.abs(Math.atan2(y - boca.y, e.x - boca.x)) < cone) { melhor = q; alvo = e; }
      }
      const g = t.inclina + t.anguloCano;
      p.acoesHab.disparar(a, boca.x, boca.y, Math.cos(g) * a.velocidade, Math.sin(g) * a.velocidade, multPoderes(t), alvo, grausParaRad(d.curva));
      t.anim.bico = t.ficha.visual.bicoAberto * 1.6; p.entrada.vibrar(0, 0.3, 120);
    } else if (d.tipo === 'arrancada') {
      this.dash = { d, t: 0, dir: t.mandoX < -0.2 ? -1 : 1 };
      p.camera.pulsar(0.06); p.entrada.vibrar(0, 0.5, 160);
    } else this.comecarMergulho(p, t, d);
  }

  arrancar(p, t, dt) {
    const q = this.dash, d = q.d;
    q.t += dt;
    if (q.t >= d.duracao || !t.chassi) {
      this.dash = null; if (!this.queda) t.guia = null;
      if (t.chassi) { const v = t.chassi.getLinearVelocity(); v.x = q.dir * t.ficha.motor.velocidade; t.chassi.setLinearVelocity(v); }
      return;
    }
    if (!this.queda) t.guia = { vx: q.dir * d.velocidade, vy: t.mandoY * t.ficha.voo.subida, angulo: -q.dir * 0.16 };
    // derruba os projéteis (e os dardos) que estiverem por perto
    const P = p.projeteis;
    for (let i = 0; i < P.n; i++) if (P.ativo[i] && P.equipe[i] !== t.equipe && Math.hypot(P.x[i] - t.x, P.y[i] - t.y) < d.raio) { P.ativo[i] = 0; this.estalo(p, P.x[i], P.y[i], d.cor); }
    const l = p.voadores.dardos;
    for (let i = l.length - 1; i >= 0; i--) if (Math.hypot(l[i].x - t.x, l[i].y - t.y) < d.raio) { this.estalo(p, l[i].x, l[i].y, d.cor); l.splice(i, 1); }
    for (let k = 0; k < 2; k++) p.particulas.emitir(t.x - q.dir * 2.4, t.y + (Math.random() - 0.5) * 1.4, -q.dir * (4 + Math.random() * 6), 0, 0.3, 0.16, k ? '#ffffff' : d.cor, 0);
    if (q.t === dt) p.particulas.anel(t.x, t.y, d.raio, d.cor);
  }
  estalo(p, x, y, cor) {
    p.particulas.anel(x, y, 0.7, cor);
    for (let k = 0; k < 6; k++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 4; p.particulas.emitir(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.25, 0.09, k % 2 ? cor : '#ffffff', -6, FAISCA); }
  }

  comecarMergulho(p, t, d) {
    let alvo = null, melhor = d.alcance;
    for (const e of p.alvos) { const q = Math.abs(e.x - t.x); if ((!e.voador || p.agua.cfg) && q < melhor) { melhor = q; alvo = e; } }
    const m = p.mapa.terreno, fim = m.fimDoTanque ? m.fimDoTanque[p.chefe && p.chefe.vivo ? 'chefe' : 'onda'] : m.paredeBorda;
    let x = alvo ? alvo.x : t.x + d.adiante;
    if (alvo && alvo.chefe && !alvo.semCorpo) x = alvo.x + alvo.ladoJogador * (alvo.hw + t.hw + 0.6);   // o chefe é uma parede: bate na frente dele
    this.dash = null;
    this.queda = { d, t: 0, fase: 0, x: limitar(x, m.paredeBorda + 3, Math.max(t.x, p.terreno.comprimento - fim - 2)) };
    const g = this.guarda && this.guarda.d === d ? this.guarda : (this.guarda = { d, id: 'mergulho', duracao: 1.6, efeito: { danoRecebidoMult: d.protecao }, visual: null });
    aplicarModificador(t, g);
    p.entrada.vibrar(0, 0.4, 250); p.entrada.vibrar(1, 0.4, 250);
  }
  mergulhar(p, t, dt) {
    const q = this.queda, d = q.d;
    q.t += dt;
    if (q.fase === 0) {
      t.guia = { vx: 0, vy: d.subir / d.preparo, livre: true, angulo: 0.35 };
      if (q.t >= d.preparo) { q.fase = 1; q.t = 0; }
    } else if (q.fase === 1) {
      const dx = q.x - t.x, dy = p.terreno.alturaEm(q.x) + t.hh + 0.25 - t.y, n = Math.hypot(dx, dy) || 1, v = t.chassi.getLinearVelocity();
      t.guia = { vx: dx / n * d.velocidade, vy: dy / n * d.velocidade, livre: true, angulo: -limitar(Math.atan2(-dy, Math.max(0, dx) + 1.5), 0, 1.15) };
      p.particulas.emitir(t.x - dx / n * 2, t.y - dy / n * 2, 0, 1, 0.35, 0.4, '#ffffff', 0.4, FUMACA);
      const parou = q.t > 0.15 && Math.hypot(v.x, v.y) < d.velocidade * 0.25;   // bateu em alguém no caminho
      if (t.alturaDoChao < t.hh + 0.6 || n < 0.6 || parou || q.t > 1.2) {
        const y = p.terreno.alturaEm(t.x) + 0.2, a = p.f.armas[d.arma];
        p.explodir(a, t.x, y, t.equipe, multPoderes(t), null);
        p.particulas.anel(t.x, y, a.raioExplosao, '#ffffff'); p.particulas.anel(t.x, y, a.raioExplosao * 0.6, '#ffd166');
        for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1; p.particulas.emitir(t.x + s * k * 0.25, y, s * (6 + Math.random() * 8), 1 + Math.random() * 2, 0.6, 0.35, p.mapa.chao.poeira, 0.6, FUMACA); }
        q.fase = 2; q.t = 0;
      }
    } else {
      t.guia = { vx: t.mandoX * 3, vy: 6.5, angulo: 0.2 };
      if (q.t >= d.volta) { this.queda = null; t.guia = null; }
    }
  }

  // As torres não têm corpo na física: aqui elas viram parede para quem voa baixo.
  torres(p, t, dt) {
    if (this.batida > 0) this.batida -= dt;
    for (const e of p.torres) {
      const dx = t.x - e.x, perto = t.hw * 0.85 + e.hw;
      if (!e.vivo || Math.abs(dx) > perto || t.y - t.hh > e.topo + e.ficha.corpo.raioCabeca * 0.8) continue;
      const v = t.chassi.getLinearVelocity(), lado = Math.sign(dx) || -1;
      if (v.x * lado < 2) v.x = lado * 2;
      v.y = Math.max(v.y, 2.5);
      t.chassi.setLinearVelocity(v);
      if (this.batida <= 0) { this.batida = 0.6; p.sons.tocar('impacto_tanque', t.x); this.estalo(p, t.x - lado * t.hw, t.y - 0.4, '#ffd166'); }
    }
  }

  // ------------------------------------------------------------ ímã do copiloto
  ligarIma(p, def) { this.ima = { def, t: 0, faisca: 0 }; p.sons.tocar(def.acao.som, p.tanque.x); }
  puxar(p, dt) {
    const m = this.ima, A = m.def.acao, t = p.tanque;
    m.t += dt; m.faisca -= dt;
    if (m.t >= m.def.duracao || !t.vivo) { this.ima = null; return; }
    t.arte.pontoNoMundo(t, t.arte.ventre, boca);
    const solta = m.faisca <= 0; if (solta) m.faisca = 0.07;
    if (solta && Math.random() < 0.3) p.particulas.anel(boca.x, boca.y, 1.6, m.def.visual.cor);
    for (const e of p.inimigos) {
      if (!e.vivo || !A.leves.includes(e.ficha.id) || Math.abs(e.x - t.x) > A.alcance) continue;
      const dx = boca.x - e.x;
      if (e.voador) { e.x += limitar(dx, -A.velocidade * dt, A.velocidade * dt); e.y += limitar(t.y - 3 - e.y, -A.velocidade * 0.5 * dt, A.velocidade * 0.5 * dt); }
      else for (const b of [e.chassi, ...e.rodas]) { const v = b.getLinearVelocity(); v.x += (limitar(dx * 3, -A.velocidade, A.velocidade) - v.x) * Math.min(1, 8 * dt); b.setLinearVelocity(v); }
      if (solta) { const k = 0.2 + Math.random() * 0.5, T = 0.35; p.particulas.emitir(e.x + dx * k, e.y + (boca.y - e.y) * k, dx * (1 - k) / T, (boca.y - e.y) * (1 - k) / T, T, 0.12, Math.random() < 0.5 ? '#ffffff' : m.def.visual.cor, 0); }
    }
  }
}
