// ============================================================================
// EFEITOS DO ROBÔ TITÃ (v0.13.0): Soco-Foguete (punho que voa e volta) e Chuva
// de Mísseis (especial). O Pulo a Jato fica no motor (src/engine/habilidades.js).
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
  }

  // Cena trocada, partida nova: nada no ar e as mãos de volta.
  limpar() {
    for (const s of this.socos) s.v.dados.punhoFora = 0;
    this.socos.length = 0; this.chuvas.length = 0;
  }
  get ativo() { return this.socos.length > 0 || this.chuvas.length > 0; }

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
