// ============================================================================
// ARMAS DO TIRO BÁSICO (v0.38.0): o gatilho do tanque do jogador e o canhão de raio.
//   gatilho()   chamado todo passo com o botão apertado ou não:
//     arma.giro  (metralhadora giratória): os canos embalam e a cadência sobe;
//     arma.feixe (canhão de raio): segurar carrega, soltar antes cancela sem gastar a recarga;
//     as outras: como sempre foi (um tiro quando a recarga deixa).
//   feixe      não é projétil: na hora do tiro, acerta todos os inimigos da linha, até o morro, o prédio (a base da
//              fase bônus) ou a borda da tela. Chefe e partes = UM alvo (a regra de raio.js).
// Números: data/armas/metralhadora-giratoria.js e canhao-raio.js. Desenho: linha reta que afina e some, sem luz de tela.
// ============================================================================
import { brilho } from '../engine/arte-imagem.js';
import { FAISCA } from '../engine/particulas.js';
import { temEfeito, multiplicador } from '../engine/modificadores.js';

const PASSO = 0.2, p0 = { x: 0, y: 0 };

export class ArmasTanque {
  constructor() { this.lista = []; this.carga = 0; this.falta = 0; this.cancelados = 0; }
  limpar() { this.lista.length = 0; this.carga = 0; this.falta = 0; }

  // v = o tanque do jogador; aperta = o gatilho está seguro agora (false também sem controle ou capotado)
  gatilho(p, v, aperta, dt) {
    const a = v.arma, d = v.dados;
    if (a.giro) {
      const g = a.giro, antes = d.giro || 0;
      d.giro = aperta ? Math.min(1, antes + dt / g.subir) : Math.max(0, antes - dt / g.descer);
      if (!aperta || !v.pronto()) return;
      const sobra = Math.max(-dt, v.recarga);   // o que passou do ponto conta para o próximo: a cadência não depende do passo
      p.atirarVeiculo(v);
      v.recarga = a.intervaloTiro / (g.minimo + (1 - g.minimo) * d.giro) + sobra;
      return;
    }
    if (a.feixe) { this.carregar(p, v, a, aperta, dt); return; }
    if (aperta) p.atirarVeiculo(v);
  }

  carregar(p, v, a, aperta, dt) {
    const F = a.feixe, turbo = F.turbo && temEfeito(v, 'armasTurbo'), carga = turbo ? F.turbo.carga : F.carga;
    if (!aperta || !v.pronto()) {
      if (this.carga > 0) { this.carga = 0; this.cancelados++; }
      return;
    }
    if (this.carga === 0) p.sons.tocar(a.sons && a.sons.carga, v.x);
    this.carga = Math.min(1, this.carga + dt / carga);
    this.falta -= dt;
    if (this.falta <= 0) {   // faíscas indo para a boca
      this.falta = 0.05 / Math.max(0.3, p.particulas.densidade ?? 1);
      v.pontaCano(p0);
      const g = Math.random() * 6.28, r = 0.55 + 0.3 * Math.random();
      p.particulas.emitir(p0.x + Math.cos(g) * r, p0.y + Math.sin(g) * r, v.vx - Math.cos(g) * r * 7, -Math.sin(g) * r * 7, 0.13, 0.07, F.cor, 0, FAISCA);
    }
    if (this.carga < 1 - 1e-6) return;
    this.carga = 0;
    v.recarga = (turbo ? F.turbo.intervalo : a.intervaloTiro) - carga;
    this.disparar(p, v, a);
  }

  // Um raio. Devolve quantos alvos acertou.
  disparar(p, v, a) {
    const F = a.feixe, ang = v.anguloMundoCano(), c = Math.cos(ang), s = Math.sin(ang), b = p.base && p.base.vivo ? p.base : null;
    v.pontaCano(p0); p.desimpedir(v, p0);
    const x0 = p0.x, y0 = p0.y, naBase = b && b.contem(x0, y0, 0);   // tanque passando na frente da base: ela não segura
    const falta = new Set(p.raios.candidatos(p, v.equipe)), alvos = new Map();
    let x = x0, y = y0, dist = 0, bateu = false;
    for (let d = 0; d <= F.alcance; d += PASSO) {
      x = x0 + c * d; y = y0 + s * d; dist = d;
      if (y <= p.terreno.alturaEm(x) || (b && !naBase && b.contem(x, y, 0))) { bateu = true; break; }
      if (d > 4 && !p.raios.naTela(p, x, y)) break;
      for (const e of falta) if (e.contem(x, y, F.largura)) {
        falta.delete(e);
        const g = p.raios.grupo(p, e), q = alvos.get(g);
        if (!q || (q.e.fechado && !e.fechado)) alvos.set(g, { e, x, y });   // chefe blindado: vale a parte frágil da linha
      }
    }
    const mult = (v.ficha.canhao.multiplicadorDano || 1) * v.multDano * multiplicador(v, 'danoCausadoMult');
    const ui = p.ultimoImpacto || (p.ultimoImpacto = { x: 0, y: 0 });
    for (const q of alvos.values()) {
      ui.x = q.x; ui.y = q.y;
      if (a.impulso && q.e.empurrar) q.e.empurrar(c * a.impulso, (s + 0.4) * a.impulso);
      p.ferir(a, q.e, a.dano * mult, v.equipe);
      this.faiscas(p, q.x, q.y, F, 4);
    }
    if (F.danoObjetos) for (let d = 0; d <= dist; d += F.danoObjetos * 1.5) p.cenario.destrutiveis.explosao(x0 + c * d, y0 + s * d, F.danoObjetos, a.dano, p.acoesObjetos);
    if (bateu) this.faiscas(p, x, y, F, 6);
    this.lista.push({ F, t: 0, x0, y0, x1: x, y1: y, bateu, alvos: [...alvos.values()] });
    if (this.lista.length > 3) this.lista.shift();
    p.sons.tocar(a.sons && a.sons.tiro, v.x);
    if (a.recuo) v.aplicarImpulso(-c * a.recuo, -s * a.recuo);
    p.efeitoDisparo(x0, y0, ang, a);
    v.marcarTiro();
    if (p.sinaisModulos.tiro) p.sinalizar('tiro', x0, y0, ang);
    p.entrada.vibrar(0, a.disparo.vibracao, 120);
    return alvos.size;
  }
  faiscas(p, x, y, F, n) {
    for (let k = Math.ceil(n * (p.particulas.densidade ?? 1)); k > 0; k--) {
      const g = Math.random() * 6.28, v = 3 + Math.random() * 4;
      p.particulas.emitir(x, y, Math.cos(g) * v, Math.sin(g) * v, 0.18 + Math.random() * 0.15, 0.09, k % 2 ? F.cor : F.miolo, -8, FAISCA);
    }
  }

  atualizar(dt) { for (let i = this.lista.length - 1; i >= 0; i--) if ((this.lista[i].t += dt) >= this.lista[i].F.duracao) this.lista.splice(i, 1); }

  desenhar(ctx, p) {
    const v = p.tanque, F = v && v.arma && v.arma.feixe;
    if (this.carga > 0 && F && v.vivo) {   // a bola de energia crescendo na boca + a linha por onde o raio vai sair
      v.pontaCano(p0);
      const k = this.carga, luz = brilho(F.cor), r = 0.2 + 0.55 * k, a = v.anguloMundoCano();
      ctx.globalAlpha = 0.25 + 0.3 * k; ctx.strokeStyle = F.cor; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p0.x + Math.cos(a) * (2 + 5 * k), p0.y + Math.sin(a) * (2 + 5 * k)); ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.drawImage(luz.canvas, luz.x, luz.y, luz.w, luz.h, p0.x - r, p0.y - r, r * 2, r * 2);
      ctx.globalAlpha = 1; ctx.fillStyle = F.miolo;
      ctx.beginPath(); ctx.arc(p0.x, p0.y, 0.06 + 0.13 * k, 0, 7); ctx.fill();
    }
    if (!this.lista.length) return;
    ctx.lineCap = 'round';
    const leve = (p.particulas.densidade ?? 1) < 1;
    for (const q of this.lista) {
      const R = q.F, k = 1 - q.t / R.duracao, w = R.largura * (0.35 + 0.65 * k);
      ctx.beginPath(); ctx.moveTo(q.x0, q.y0); ctx.lineTo(q.x1, q.y1);
      if (!leve) { ctx.globalAlpha = 0.22 * k; ctx.strokeStyle = R.cor; ctx.lineWidth = w * 5; ctx.stroke(); }
      ctx.globalAlpha = 0.6 * k; ctx.strokeStyle = R.cor; ctx.lineWidth = w * 2.4; ctx.stroke();
      ctx.globalAlpha = k; ctx.strokeStyle = R.miolo; ctx.lineWidth = w; ctx.stroke();
      const luz = brilho(R.cor), r = 0.8;
      ctx.globalAlpha = 0.8 * k;
      for (const a of q.alvos) ctx.drawImage(luz.canvas, luz.x, luz.y, luz.w, luz.h, a.x - r, a.y - r, r * 2, r * 2);
      if (q.bateu) ctx.drawImage(luz.canvas, luz.x, luz.y, luz.w, luz.h, q.x1 - r, q.y1 - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
}
