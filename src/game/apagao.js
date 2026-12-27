// ============================================================================
// APAGÃO (v0.37.0) — poder do X do Vaga-lume (data/equipamentos/drone-ativos.js, acao.tipo 'apagao').
// Uma onda sai do drone até "alcance" m; quem ela alcança DESLIGA pela "duracao" da habilidade:
//   chão: freia macio, sem atirar (a física continua: ninguém congela na ladeira nem no ar); a contagem da
//     Formiga-bomba para e continua depois; voador: desce um pouco e fica pairando (o ataque anunciado recomeça
//     do zero ao religar); torre: apaga e, religada, dá o alerta de novo antes de atirar;
//   chefe e as partes dele não desligam: por esse tempo só andam e recarregam mais devagar ("chefe" = fração).
//     Ataque já anunciado, tempo de aviso, queda da Arara e abertura do Polvo não mudam.
// "desligado" = segundos que faltam, em cada inimigo. Desenho: um anel só, sem clarão; "z z z" em quem dormiu.
// ============================================================================
import { limitar, suavizar } from '../engine/matematica.js';
import { aplicarModificador } from '../engine/modificadores.js';
import { preRenderizar } from '../engine/desenho.js';
import { guardar } from '../engine/atlas.js';
import { aoLimparGraficos } from '../engine/graficos.js';

export const APAGADO = { cor: '#131b30', alfa: 0.55 };   // tinta de quem está desligado
const FREIO = 0.45, VOLTA = Math.PI * 2;                  // s até parar, vindo da velocidade cheia
let letra = null;
aoLimparGraficos(() => { letra = null; });
function pecaZ() {
  return letra || (letra = guardar(preRenderizar(48, 48, (g) => {
    g.translate(0, 48); g.scale(1, -1); g.lineJoin = g.lineCap = 'round';
    for (const [l, c] of [[15, '#16324a'], [7, '#d6f1ff']]) { g.lineWidth = l; g.strokeStyle = c; g.beginPath(); g.moveTo(13, 12); g.lineTo(35, 12); g.lineTo(13, 36); g.lineTo(35, 36); g.stroke(); }
  })));
}

export const usaApagao = (ficha) => Object.values(ficha.habilidades || {}).some((h) => h && h.acao && h.acao.tipo === 'apagao');

// Desenha um inimigo; desligado, escurecido (as luzes de cada arte também olham para "desligado").
export function pintar(ctx, e, tempo, corDano) {
  if (!(e.desligado > 0) || e.piscar > 0) { e.desenhar(ctx, tempo, corDano); return; }
  const antes = e.piscar;
  e.piscar = 1e-3;
  e.desenhar(ctx, tempo, APAGADO);
  e.piscar = antes;
}

export class Apagao {
  constructor() { this.ondas = []; this.lentos = new WeakMap(); }
  limpar() { this.ondas.length = 0; }

  soltar(p, def) {
    const d = p.drone;
    this.ondas.push({ x: d.x, y: d.y, t: 0, def, foi: new Set() });
    d.lampejo = 0.9;                       // a lanterna da cauda brilha mais
    p.sons.tocar(def.acao.som, d.x);
  }

  // Efeito no chefe: uma ficha por habilidade (usar de novo só renova o tempo).
  lento(def) {
    let m = this.lentos.get(def);
    if (!m) { const k = def.acao.chefe; m = { duracao: def.duracao, efeito: { velocidadeMult: k, recargaMult: k } }; this.lentos.set(def, m); }
    return m;
  }

  // Chamado antes de os inimigos agirem.
  atualizar(p, dt) {
    for (let i = this.ondas.length - 1; i >= 0; i--) {
      const o = this.ondas[i], ac = o.def.acao;
      o.t += dt;
      const r = Math.min(ac.alcance, o.t * ac.velocidade);
      const pega = (e) => {
        if (!e.vivo || o.foi.has(e)) return;
        const y = e.topo !== undefined ? (e.topo + e.base) / 2 : e.y;
        if (Math.hypot(e.x - o.x, y - o.y) - (e.chefe ? e.hw : 0) > r) return;
        o.foi.add(e);
        if (e.chefe || e.dono) aplicarModificador(e, this.lento(o.def));
        else { e.desligado = Math.max(e.desligado || 0, o.def.duracao); e.dormeHa = e.dormeHa || 0; e.somAcorda = ac.somAcorda; }
      };
      for (const e of p.inimigos) pega(e);
      for (const e of p.torres) pega(e);
      if (p.luta.ativo) for (const e of p.luta.lista) if (e.mods) pega(e);
      if (o.t * ac.velocidade > ac.alcance + 4) this.ondas.splice(i, 1);
    }
    for (const l of [p.inimigos, p.torres]) for (const e of l) {
      if (!(e.desligado > 0)) continue;
      e.desligado -= dt; e.dormeHa += dt;
      if (e.desligado > 0) continue;
      e.desligado = 0; e.dormeHa = 0; e.dados.freio = undefined; e.dados.descida = undefined;
      if (e.vivo) p.sons.tocar(e.somAcorda, e.x);
    }
  }

  // No lugar da IA de quem anda no chão: o motor vai a zero aos poucos.
  segurar(e, dt) {
    const d = e.dados;
    if (d.freio === undefined) d.freio = limitar(e.vx / e.ficha.motor.velocidade / e.ficha.rodas.raio, -1, 1);
    d.freio = Math.sign(d.freio) * Math.max(0, Math.abs(d.freio) - dt / FREIO);
    e.acelerar(d.freio);
  }
  // No lugar do voo: desce "desce" m macio, sem chegar ao chão, e fica ali.
  segurarVoador(p, e, dt, piso, desce) {
    const q = e.dados;
    if (q.descida === undefined) { q.descida = Math.max(piso, e.y - desce); if (q.estado === 'aviso') { q.estado = 'paira'; q.t = 1e3; } }
    e.vx = suavizar(e.vx, 0, 3, dt); e.vy = suavizar(e.vy, (q.descida - e.y) * 2.2, 5, dt);
    e.x += e.vx * dt; e.y += e.vy * dt;
    e.angulo = suavizar(e.angulo, -0.25, 4, dt);
    e.brilho = 0; e.feriu = false;
  }

  // ---------------------------------------------------------------- desenho
  desenhar(ctx, p) {
    for (const o of this.ondas) {
      const ac = o.def.acao, r = o.t * ac.velocidade, k = 1 - r / (ac.alcance + 4), cor = o.def.visual.cor;
      if (k <= 0) continue;
      const R = Math.min(r, ac.alcance);
      ctx.strokeStyle = cor;
      ctx.globalAlpha = 0.3 * k; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(0.1, R - 0.4), 0, VOLTA); ctx.stroke();
      ctx.globalAlpha = 0.8 * k; ctx.lineWidth = 0.16; ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(0.1, R), 0, VOLTA); ctx.stroke();
    }
    const lim = p.camera.meiaLargura + 2;
    for (const l of [p.inimigos, p.torres]) for (const e of l) {
      if (!(e.desligado > 0) || !e.vivo || Math.abs(e.x - p.camera.x) > lim) continue;
      const z = pecaZ(), y = (e.topo !== undefined ? e.topo : e.y + e.hh) + 0.5, some = Math.min(1, e.desligado / 0.25);
      for (let i = 0; i < 3; i++) {
        const u = (e.dormeHa / 1.5 + i / 3) % 1;
        const s = 0.45 + 0.4 * u;
        ctx.globalAlpha = some * Math.min(1, u * 6, (1 - u) * 3);
        ctx.drawImage(z.canvas, z.x, z.y, z.w, z.h, e.x + 0.3 + u * 0.9 + 0.15 * Math.sin(u * 7 + i) - s / 2, y + u * 1.7, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }
  preaquecer(ctx) { const z = pecaZ(); ctx.drawImage(z.canvas, z.x, z.y, z.w, z.h, 0, 0, 1, 1); }
}
