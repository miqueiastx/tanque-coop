// ============================================================================
// ARTE DO NETUNO (motor, v0.57.0) — visual.desenho = 'netuno': drone de guerra de dois pilotos, montado por camadas prontas
// (desenho-netuno.js e netuno-quadros.js). Não usa 3D (WebGL): roda igual no Xbox.
// As peças vêm de visual.montagem (o que o jogador comprou; src/game/equipar.js) e as duas armas giram para onde atiram.
// Unidade do desenho: centésimos de unidade do modelo, (0,0) no meio do corpo, y para baixo, virado para a direita.
// ============================================================================
import { ArteVeiculo, registrarDesenho, resolucao, soltaDe } from './arte-veiculo.js';
import { imagem, soltarImagens } from './imagens.js';
import { figura, quebrar, ROBO } from './destrocos.js';
import { pintarRobo, roboPronto, caixaRobo } from './robo.js';
import { preRenderizar } from './desenho.js';
import { FOLHA, FOLHA_MERGULHO, PPU, PECAS, PECAS_MERGULHO, PONTOS as P, COPILOTO } from './netuno-quadros.js';
import { FOLHA_AR, PECAS_AR } from './netuno-quadros-ar.js';
import { pintarNetuno } from './desenho-netuno.js';

const K = 100 / PPU, BUSTO = 0.2365;   // BUSTO: centésimos por px do desenho do robô (o mesmo de desenho-netuno.js)
export { pintarNetuno };
// Tudo o que o desenho pode ocupar, com qualquer peça (as armas apontadas para a frente).
export const CAIXA_NETUNO = { x0: -430, x1: 410, y0: -320, y1: 160 };
export const imagensDoNetuno = [FOLHA, COPILOTO.arquivo];
// A folha inteira do Kit de mergulho só é pedida na garagem e nas fases da água; no resto, quem tem o Kit usa a pequena (FOLHA_AR).
export const pedirMergulho = () => imagem(FOLHA_MERGULHO), soltarMergulho = () => soltarImagens([FOLHA_MERGULHO]);
export const pedirMergulhoAr = () => imagem(FOLHA_AR), soltarMergulhoAr = () => soltarImagens([FOLHA_AR]);
export const imagensDaMontagem = (m, naAgua) => (m && m.mergulho ? [...imagensDoNetuno, naAgua ? FOLHA_MERGULHO : FOLHA_AR] : imagensDoNetuno);
export const netunoPronto = () => imagensDoNetuno.map((u) => imagem(u)).every((r) => r.pronta);

function copiloto(g, i) {
  const im = imagem(COPILOTO.arquivo), C = COPILOTO; if (!im.pronta) return;
  g.drawImage(im.img, i * C.larg, 0, C.larg, C.alt, C.x, C.y, C.larg / C.escala, C.alt / C.escala);
}
// O copiloto sozinho (cartão do Jogador 2), cabendo em "larg" px, com o meio embaixo em (0, 0).
export function pintarCopiloto(g, larg, i = 0) { const im = imagem(COPILOTO.arquivo), C = COPILOTO, h = larg * C.alt / C.larg; if (im.pronta) g.drawImage(im.img, i * C.larg, 0, C.larg, C.alt, -larg / 2, -h, larg, h); }

// Uma peça sozinha, no lugar dela: a garagem usa enquanto ela chega voando. Devolve o meio da peça (para a faísca).
const SOLTAS = { placas: ['placas'], proa: ['proa'], rotores: ['r2a', 'r0a', 'r3a', 'r1a'], metralhadora: ['cano1'], ventre: ['ventre1'], foguetes: ['fogueteF', 'fogueteN'], leme: ['leme'], vidro: ['vidro'] };
const SOLTAS_MERGULHO = ['cauda', 'tanqueF', 'torpedoF', 'peri', 'tanqueN', 'torpedoN'];
export function pintarPecaNetuno(g, nome) {
  const mar = nome === 'mergulho', im = imagem(mar ? FOLHA_MERGULHO : FOLHA); if (!im.pronta) return;
  for (const n of mar ? SOLTAS_MERGULHO : SOLTAS[nome]) { const q = (mar ? PECAS_MERGULHO : PECAS)[n][0]; g.drawImage(im.img, q[0], q[1], q[2], q[3], -q[4] * K, -q[5] * K, q[2] * K, q[3] * K); }
}
export function meioDaPeca(nome) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const n of nome === 'mergulho' ? SOLTAS_MERGULHO : SOLTAS[nome]) { const q = (nome === 'mergulho' ? PECAS_MERGULHO : PECAS)[n][0]; x0 = Math.min(x0, -q[4]); y0 = Math.min(y0, -q[5]); x1 = Math.max(x1, q[2] - q[4]); y1 = Math.max(y1, q[3] - q[5]); }
  return { x: (x0 + x1) / 2 * K, y: (y0 + y1) / 2 * K, larg: (x1 - x0) * K, alt: (y1 - y0) * K };
}

export class ArteNetuno extends ArteVeiculo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    this.vis.modo = 'pintado';          // o pré-aquecimento espera a imagem baixar
    const e = this.e = this.vis.escala / 100, m = this.pecas = this.vis.montagem || {};
    this.urls = imagensDaMontagem(m); for (const u of this.urls) imagem(u);
    const pt = (p) => ({ x: p[0] * e, y: -p[1] * e });
    this.escape = pt(P.escape); this.cauda = pt(P.helice); this.bomba = pt(P.bomba);
    this.motor = { x: -1.2, y: 0.2 };
    this.pontaC = m.metralhadora ? P.cano1Ponta : P.cano0Ponta;
    this.pontaV = m.ventre ? P.ventre1Ponta : P.ventre0Ponta;
    this.ventre = { ...pt(P.ventre), cano: (this.pontaV[0] - P.ventre[0]) * e };   // arma de baixo, em metros (src/engine/aeronave.js)
    this.tb = { x: 0, y: 0 };
  }
  outra() { return this.pronta() ? this : null; }
  pronta() { return this.urls.map((u) => imagem(u)).every((r) => r.pronta); }

  // Ponta de uma arma que gira "a" radianos (na tela, 0 = para a frente) em volta do eixo. Coordenadas do casco, em metros.
  ponta(eixo, ponta, a) {
    const dx = ponta[0] - eixo[0], dy = ponta[1] - eixo[1], c = Math.cos(a), s = Math.sin(a);
    this.tb.x = (eixo[0] + dx * c - dy * s) * this.e; this.tb.y = -(eixo[1] + dx * s + dy * c) * this.e;
    return this.tb;
  }
  noMundo(v, p, saida) { const r = this.pontoNoMundo(v, p, saida); r.y += this.balanco(v); return r; }
  balanco(v) { return 0.06 * Math.sin((v.anim.voo || 0) * 2.4); }
  anguloDoVentre(v) { const a = v.anguloVentre || 0, q = v.corpo().angulo; return -(v.direcao > 0 ? a - q : Math.PI - a + q); }
  bocaArte(v, saida) { return this.noMundo(v, this.ponta(P.cano, this.pontaC, -v.anguloCano), saida); }
  bocaVentre(v, saida) { return this.noMundo(v, this.ponta(P.ventre, this.pontaV, this.anguloDoVentre(v)), saida); }
  bocaBomba(v, saida) { return this.noMundo(v, this.bomba, saida); }
  bocaMissil() { return null; }
  pivoCano(v, saida) { this.tb.x = P.cano[0] * this.e; this.tb.y = -P.cano[1] * this.e; return this.noMundo(v, this.tb, saida); }
  escapeAtual() { return this.escape; }
  escapeFumaca() { return this.escape; }

  // As rotativas giram enquanto atiram e mais "giraDepois" segundos.
  marcarTiro(v) { v.anim.recuoCano = 1; v.anim.claraoCano = 0.07; v.anim.giraCano = v.arma.intervaloTiro + this.vis.giraDepois; }
  marcarTiroVentre(v, arma) { const s = v.anim; s.recuoVentre = 1; s.claraoVentre = arma.disparo.clarao ? arma.disparo.clarao.tempo : 0; s.defClarao = arma.disparo.clarao; s.giraVentre = arma.intervaloTiro + this.vis.giraDepois; }

  atualizar(v, dt) {
    super.atualizar(v, dt);
    const s = v.anim;
    s.voo = (s.voo || 0) + dt;
    s.helice = (s.helice || 0) + dt * this.vis.helice;
    if (s.recuoCano > 0) s.recuoCano = Math.max(0, s.recuoCano - dt * 6);
    if (s.recuoVentre > 0) s.recuoVentre = Math.max(0, s.recuoVentre - dt * 9);
    if (s.claraoCano > 0) s.claraoCano -= dt;
    if (s.claraoVentre > 0) s.claraoVentre -= dt;
    if (s.giraCano > 0) { s.giraCano -= dt; s.tiroCano = (s.tiroCano || 0) + dt * this.vis.giro; }
    if (s.giraVentre > 0) { s.giraVentre -= dt; s.tiroVentre = (s.tiroVentre || 0) + dt * this.vis.giro; }
  }
  desenhar(ctx, v) {
    if (!this.pronta()) return;
    const s = v.anim, q = v.corpo(), e = this.e, d = v.direcao, ol = v.olharRobo, pisca = s.piscar < 0, av = this.anguloDoVentre(v), ac = -v.anguloCano;
    ctx.save();
    ctx.translate(q.x, q.y + this.balanco(v)); ctx.rotate(q.angulo); ctx.scale(e * d, -e);
    pintarNetuno(ctx, {
      pecas: this.pecas, sub: v.dados.sub || 0, helice: s.helice, cano: ac, ventre: av, recuoCano: s.recuoCano, recuoVentre: s.recuoVentre,
      tiroCano: s.tiroCano, tiroVentre: s.tiroVentre, clarao: v.piscar > 0 ? 0.55 : 0, vazio: v.semPiloto,
      piloto: [ol ? ol.vira : 0, ol && ol.sorri ? 'feliz' : pisca ? 'fechado' : 'aberto'], copiloto: ol && ol.sorri ? 3 : ol && ol.vira > 3 ? 2 : pisca ? 1 : 0
    });
    if (s.claraoCano > 0) this.clarao(ctx, P.cano, this.pontaC, ac, this.vis.clarao);
    if (s.claraoVentre > 0 && s.defClarao) this.clarao(ctx, P.ventre, this.pontaV, av, s.defClarao);
    ctx.restore();
  }
  clarao(ctx, eixo, ponta, a, c) {
    const r = c.raio / this.e;
    ctx.save(); ctx.translate(eixo[0], eixo[1]); ctx.rotate(a); ctx.translate(ponta[0] - eixo[0], ponta[1] - eixo[1]);
    ctx.fillStyle = c.cor; ctx.beginPath(); ctx.ellipse(r * 0.7, 0, r * 1.3, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.miolo; ctx.beginPath(); ctx.ellipse(r * 0.5, 0, r * 0.7, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // O topo é o da peça mais alta que ele tem: periscópio, antena do leme ou o arco da cabine.
  caixa() { const c = CAIXA_NETUNO, e = this.e, m = this.pecas, alto = m.mergulho ? -c.y0 : m.leme ? 298 : 240; return this.cx || (this.cx = { x0: c.x0 * e, x1: c.x1 * e, y0: -c.y1 * e, y1: alto * e }); }
  preaquecer() { return []; }

  // Destruição: o corpo em pedaços, as peças compradas e os rotores soltos, e os dois robôs saltando.
  pecasDoVeiculo(v, cfg) {
    const l = [], RES = resolucao(), q = v.corpo(), a = q.angulo, d = v.direcao, m = this.vis.escala / PPU, e = this.pecas;
    if (!this.pronta()) return l;
    const f = (n, mar) => this['_f' + n] || (this['_f' + n] = ((k) => figura(imagem(mar ? FOLHA_AR : FOLHA).img, k[0], k[1], k[2], k[3], m, k[4], k[5]))((mar ? PECAS_AR : PECAS)[n][0]));
    for (const c of quebrar(f(e.placas ? 'casco1' : 'casco0'), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'corpo', c, q.x, q.y, a, d);
    const rot = e.rotores || e.mergulho ? 'a' : 'f', soltas = ['r1' + rot, 'r3' + rot, e.metralhadora ? 'cano1' : 'cano0', e.ventre ? 'ventre1' : 'ventre0'];
    if (e.proa) soltas.push('proa');
    if (e.vidro) soltas.push('vidro');
    if (e.leme || e.mergulho) soltas.push('leme');
    if (e.foguetes && !e.mergulho) soltas.push('fogueteN');
    for (const n of soltas) soltaDe(l, 'corpo', f(n), q.x, q.y, a, d);
    if (e.mergulho) for (const n of ['tanqueN', 'torpedoN']) soltaDe(l, 'corpo', f(n, true), q.x, q.y, a, d);
    if (cfg.piloto) for (const [n, p] of [[0, P.cab1], [1, P.cab2]]) { const r = this.robo(n), o = this.pontoNoMundo(v, { x: p[0] * this.e, y: -p[1] * this.e }, { x: 0, y: 0 }); if (r) soltaDe(l, 'piloto', r, o.x, o.y, a, d, ROBO); }
    return l;
  }
  robo(n) {
    if (!n && !roboPronto()) return null;
    const c = n ? { x: COPILOTO.x, y: COPILOTO.y, w: COPILOTO.larg / COPILOTO.escala, h: COPILOTO.alt / COPILOTO.escala } : caixaRobo(), k = 0.3;
    const tela = preRenderizar(c.w * k, c.h * k, (g) => { g.scale(k, k); g.translate(-c.x, -c.y); if (n) copiloto(g, 2); else pintarRobo(g, 4); });
    return figura(tela, 0, 0, tela.width, tela.height, BUSTO / k * this.e);
  }
}
registrarDesenho('netuno', (ficha, estilo) => new ArteNetuno(ficha, estilo));
