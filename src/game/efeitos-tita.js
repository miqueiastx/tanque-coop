// ============================================================================
// EFEITOS DO ROBÔ TITÃ (v0.13.0): Soco-Foguete (punho que voa e volta) e Chuva
// de Mísseis (especial). O Pulo a Jato fica no motor (src/engine/habilidades.js).
// v0.28.0: PUNHO-FOGUETE com mira, o tiro básico do Titã (data/armas/punho-tita.js).
// Números, cores e sons: data/equipamentos/tanque-ativos.js (soco, pulo) e
// data/veiculos/tita.js (especial). Servem em qualquer veículo do jogador: num
// tanque, o punho sai da boca do cano (o desenho do tanque não tem punho).
//
// Desempenho (Xbox limitado pela placa de vídeo): o punho é uma peça pré-desenhada
// do Titã (ou um círculo simples); a chama e a poeira saem do estoque comum de
// partículas; nada de tela cheia. A chave "Titã" do laboratório desliga a chama.
// ============================================================================
import { multPoderes } from '../engine/melhorias.js';
import { multiplicador } from '../engine/modificadores.js';
import { FOGO, BRASA } from '../engine/particulas.js';

const tmp = { x: 0, y: 0 };

export class EfeitosTita {
  constructor() {
    this.socos = [];    // punhos no ar: { v, d, x, y, dir, ida, dist }
    this.chuvas = [];   // chuvas em andamento: { v, d, t, i, x0, dir }
    this.punhos = [];   // v0.28.0, tiro básico do Titã: { v, a, n, x, y, dir, ang, vel, mult, dist, t, ida }
  }

  // Cena trocada, partida nova: nada no ar e as mãos de volta.
  limpar() {
    for (const s of this.punhos) s.v.dados.punhos = null;
    for (const s of this.socos) s.v.dados.punhoFora = 0;
    this.socos.length = 0; this.chuvas.length = 0; this.punhos.length = 0;
  }
  get ativo() { return this.socos.length > 0 || this.chuvas.length > 0 || this.punhos.length > 0; }

  // ---------------------------------------------------------------- PUNHO-FOGUETE com mira (v0.28.0)
  // Arma com o bloco "punho" (data/armas/punho-tita.js). As mãos se revezam (v.dados.mao = a próxima;
  // 0 = frente, 1 = trás); v.dados.punhos[n] = o punho n está fora (o desenho mostra o bocal aceso).
  maoPronta(v) { const d = v.dados; return !(d.punhos && d.punhos[d.mao || 0]); }

  // Dispara o punho da vez. k = multiplicador do tiro; turbo = o Turbo do drone está ligado.
  punho(p, v, mult, turbo) {
    const a = v.arma, d = v.dados, n = d.mao || 0, ang = v.anguloMundoCano(), P = a.punho;
    v.arte.maoNoMundo(v, n, tmp);
    this.punhos.push({ v, a, n, x: tmp.x, y: tmp.y, dir: v.direcao, ang, vel: a.velocidade * (turbo ? P.turbo.velocidade : 1), mult, dist: 0, t: 0, ida: true });
    (d.punhos || (d.punhos = [false, false]))[n] = true;
    d.mao = 1 - n;
    if (v.anim.golpe) v.anim.golpe[n] = 1;
    return tmp;
  }

  atualizarPunho(p, s, dt, mostrar) {
    const v = s.v, P = s.a.punho;
    s.t += dt;
    if (!v.vivo || !v.chassi) return false;
    if (s.ida) {
      const passo = Math.min(s.vel * dt, P.alcance - s.dist), c = Math.cos(s.ang), n = Math.sin(s.ang);
      s.x += c * passo; s.y += n * passo; s.dist += passo;
      for (let i = 0; i < p.alvos.length && s.ida; i++) {
        const e = p.alvos[i];
        if (e.vivo && e.contem && e.contem(s.x, s.y, P.raio)) { this.bater(p, s, e); s.ida = false; }
      }
      if (s.ida) {
        const ds = p.cenario.destrutiveis, o = ds.tocar(s.x, s.y, 0.15);
        if (o) { ds.bater(o, P.danoObjetos * s.mult, s.x, s.y, p.acoesObjetos); this.batida(p, s, 0.5); s.ida = false; }
        else if (p.terreno.alturaEm(s.x) > s.y - 0.25) { this.batida(p, s, 0.3); s.ida = false; }
        else if (s.dist >= P.alcance - 0.001) s.ida = false;
      }
      if (mostrar && Math.random() < 0.6) {
        const co = P.cores;
        p.particulas.emitir(s.x - c * 0.5, s.y - n * 0.5, -c * 4 + (Math.random() - 0.5), -n * 4 + (Math.random() - 0.5),
          0.1 + Math.random() * 0.08, 0.16 + Math.random() * 0.1, co[(Math.random() * co.length) | 0], 0, FOGO);
      }
      return true;
    }
    // volta para a mão (que anda e mira); na volta não machuca
    v.arte.maoNoMundo(v, s.n, tmp);
    const dx = tmp.x - s.x, dy = tmp.y - s.y, dist = Math.hypot(dx, dy), passo = Math.max(P.volta, s.vel) * dt;
    if (dist <= passo + 0.05 || s.t > 4) { if (v.anim.golpe) v.anim.golpe[s.n] = Math.max(v.anim.golpe[s.n], 0.35); return false; }
    s.x += dx / dist * passo; s.y += dy / dist * passo;
    // de lado a lado da mira aos poucos, para encaixar na mão
    const quer = v.anguloMundoCano(), g = Math.atan2(Math.sin(quer - s.ang), Math.cos(quer - s.ang));
    s.ang += g * Math.min(1, dt * 10); s.dir = v.direcao;
    return true;
  }

  bater(p, s, e) {
    const P = s.a.punho, real = p.estado === 'vitoria' ? 0 : e.receberDano(s.a.dano * s.mult * (e.chefe && s.a.fracaoChefe !== undefined ? s.a.fracaoChefe : 1));
    if (real > 0) p.carregarEspecial(s.a, real, e);
    if (e.empurrar) e.empurrar(Math.cos(s.ang) * P.empurrao, (Math.sin(s.ang) + 0.3) * P.empurrao);
    this.batida(p, s, 1);
    p.camera.tremer(P.tremor);
    if (s.v === p.tanque) p.entrada.vibrar(0, P.vibracao, 110);
  }

  // Anel, faíscas e poeira de um punho batendo (k = força) + o som.
  batida(p, s, k) {
    p.particulas.anel(s.x, s.y, 0.5 + 0.5 * k, s.a.punho.cores[0]);
    this.poeira(p, s.x, s.y, 2 + 3 * k);
    p.sons.tocar(s.a.sons.explosao, s.x);
  }

  // Mão (ou boca do cano) do veículo, no mundo.
  maoDe(v, saida) {
    let a = v.arte;
    const o = a && a.outra ? a.outra() : null; if (o) a = o;   // v0.15.1: o punho do desenho em uso (pintado)
    if (a && a.punho) return a.pontoNoMundo(v, a.punho, saida);
    return v.pontaCano(saida);
  }

  soco(p, v, d) {
    if (!v.chassi) return;
    this.maoDe(v, tmp);
    this.socos.push({ v, d, x: tmp.x, y: tmp.y, dir: v.direcao, ida: true, dist: 0 });
    v.dados.punhoFora = (v.dados.punhoFora || 0) + 1;
    p.entrada.vibrar(0, 0.5, 120);
  }

  chuvaMisseis(p, v, d) {
    this.chuvas.push({ v, d, t: 0, i: 0, x0: v.x, dir: v.direcao });
    p.camera.tremer(0.25);
  }

  atualizar(p, dt, equipeJogador, mostrar) {
    for (let i = this.socos.length - 1; i >= 0; i--) if (!this.atualizarSoco(p, this.socos[i], dt, mostrar)) {
      const s = this.socos[i];
      if (s.v.dados.punhoFora > 0) s.v.dados.punhoFora--;
      this.socos.splice(i, 1);
    }
    if (!p.apres) for (let i = this.punhos.length - 1; i >= 0; i--) {   // na apresentação do chefe, parados como os outros tiros
      const s = this.punhos[i];
      if (this.atualizarPunho(p, s, dt, mostrar)) continue;
      if (s.v.dados.punhos) s.v.dados.punhos[s.n] = false;
      this.punhos.splice(i, 1);
    }
    for (let i = this.chuvas.length - 1; i >= 0; i--) if (!this.atualizarChuva(p, this.chuvas[i], dt, equipeJogador)) this.chuvas.splice(i, 1);
  }

  // Devolve false quando o punho voltou (ou o dono não existe mais).
  atualizarSoco(p, s, dt, mostrar) {
    const d = s.d, v = s.v;
    if (!v.vivo || !v.chassi) return false;
    if (s.ida) {
      const passo = d.velocidade * dt;
      s.x += s.dir * passo; s.dist += passo;
      // primeiro inimigo no caminho
      for (let i = 0; i < p.alvos.length; i++) {
        const e = p.alvos[i];
        if (!e.vivo || !e.contem || !e.contem(s.x, s.y, d.raio)) continue;
        this.acertar(p, s, e);
        s.ida = false;
        break;
      }
      if (s.ida && p.terreno.alturaEm(s.x) > s.y - 0.2) { s.ida = false; this.poeira(p, s.x, s.y, 4); }
      if (s.dist >= d.alcance) s.ida = false;
      if (mostrar && d.visual && Math.random() < 0.8) {
        const c = d.visual.coresChama;
        p.particulas.emitir(s.x - s.dir * 0.45, s.y + (Math.random() - 0.5) * 0.15, -s.dir * (4 + Math.random() * 3), (Math.random() - 0.5),
          0.12 + Math.random() * 0.08, d.visual.tamanhoChama * (0.7 + Math.random() * 0.5), c[(Math.random() * c.length) | 0], 0, FOGO);
      }
      return true;
    }
    // volta para a mão
    this.maoDe(v, tmp);
    const dx = tmp.x - s.x, dy = tmp.y - s.y, dist = Math.hypot(dx, dy), passo = (d.velocidadeVolta || d.velocidade) * dt;
    if (dist <= passo + 0.05) return false;
    s.x += dx / dist * passo; s.y += dy / dist * passo;
    return true;
  }

  acertar(p, s, e) {
    const d = s.d, v = s.v;
    const mult = multPoderes(v) * v.multDano * multiplicador(v, 'danoCausadoMult') * (d.multDano || 1);
    const k = e.chefe && d.chefe !== undefined ? d.chefe : 1;
    const real = p.estado === 'vitoria' ? 0 : e.receberDano(d.dano * mult * k);
    if (real > 0) p.carregarEspecial(d, real, e);
    if (e.aplicarImpulso) e.aplicarImpulso(s.dir * (d.empurrao || 0) * k, (d.empurraoVertical || 0) * k);
    p.particulas.anel(s.x, s.y, 1.2, d.visual ? d.visual.coresChama[0] : '#ffd23f');
    this.poeira(p, s.x, s.y, 6);
    p.camera.tremer(d.tremor ?? 0.4);
    p.sons.tocar(d.somImpacto, s.x);
    p.entrada.vibrar(0, 0.8, 160);
  }

  poeira(p, x, y, n) {
    const pt = p.particulas, cores = p.mapa.chao.cratera.respingo, q = Math.ceil(n * pt.densidade), P = p.f.efeitos.poeira.impacto;
    pt.poeira(x, y - 0.3, P.quantidade, P, p.mapa.chao.poeira, 0.6);
    for (let i = 0; i < q; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5;
      pt.emitir(x, y, Math.cos(a) * s, Math.sin(a) * s + 2, 0.4 + Math.random() * 0.3, 0.1 + Math.random() * 0.1, cores[i % cores.length], -12, BRASA);
    }
  }

  // Um míssil a cada "intervalo": os primeiros "guiados" vão nos inimigos da área (um de
  // cada vez, em rodízio), o resto cai espalhado. Saem de cima da tela, caindo.
  atualizarChuva(p, c, dt, equipeJogador) {
    const d = c.d, v = c.v;
    c.t -= dt;
    while (c.t <= 0 && c.i < d.quantidade) {
      c.t += d.intervalo;
      const arma = p.f.armas[d.arma], a0 = c.x0 + c.dir * d.inicio, a1 = c.x0 + c.dir * (d.inicio + d.area);
      const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
      let alvo = null;
      if (c.i < (d.guiados || 0)) {
        const na = [];
        for (let i = 0; i < p.alvos.length; i++) { const e = p.alvos[i]; if (e.vivo && e.x > lo - 2 && e.x < hi + 2) na.push(e); }
        if (na.length) alvo = na[c.i % na.length];
      }
      const x = alvo ? alvo.x + (Math.random() - 0.5) * 2 : lo + Math.random() * (hi - lo);
      const cam = p.camera, chao = p.terreno.alturaEm(x);
      const y = Math.max(chao + d.altura, cam.y + cam.meiaAltura + 1);
      const mult = v.chassi ? multPoderes(v) * v.multDano * multiplicador(v, 'danoCausadoMult') * (d.multDano || 1) : 1;
      const vx = -c.dir * arma.velocidade * 0.15, vy = -arma.velocidade;
      p.projeteis.disparar(arma, x, y, vx, vy, equipeJogador, mult, alvo, alvo ? (d.curvaMaxima || 120) * Math.PI / 180 : 0);
      if (c.i % 3 === 0) p.sons.tocar(arma.sons && arma.sons.tiro, x);
      c.i++;
    }
    return c.i < d.quantidade;
  }

  desenhar(ctx, p) {
    for (let i = 0; i < this.punhos.length; i++) {
      const s = this.punhos[i], a = s.v.arte;
      if (a.desenharPunhoSolto) a.desenharPunhoSolto(ctx, s.v, s.x, s.y, s.dir, s.ang, s.n, s.ida ? s.a.punho.chama : 0.3, p.tempo);
    }
    for (let i = 0; i < this.socos.length; i++) {
      const s = this.socos[i], a = s.v.arte;
      if (a && a.desenharPunhoSolto) a.desenharPunhoSolto(ctx, s.v, s.x, s.y, s.dir);
      else {
        ctx.fillStyle = '#7d848a';
        ctx.beginPath(); ctx.arc(s.x, s.y, 0.35, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}
