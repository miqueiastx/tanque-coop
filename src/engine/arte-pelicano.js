// ============================================================================
// ARTE DO PELICANO (motor, v0.54.0) — visual.desenho = 'pelicano': drone grande de dois pilotos, em quadros prontos
// (pelicano-quadros.js, feitos do modelo 3D). Não usa 3D (WebGL): roda igual no Xbox.
// Ordem: copiloto e piloto (sem as pernas), corpo, canhão de baixo, bico; de submarino, uma bolha de vidro em cada um.
// Unidade do desenho: centésimos de unidade do modelo, (0,0) no meio do corpo, y para baixo, virado para a direita.
// ============================================================================
import { ArteVeiculo, registrarDesenho, resolucao, soltaDe } from './arte-veiculo.js';
import { imagem, soltarImagens } from './imagens.js';
import { figura, quebrar, ROBO } from './destrocos.js';
import { pintarRobo, roboPronto, caixaRobo, BASE_ROBO } from './robo.js';
import { preRenderizar } from './desenho.js';
import { FOLHA, FOLHA_SUB, FOLHA_MAR, PPU, VOANDO, SUBMARINO, MUDANDO, BICO, CANHAO, PONTOS as P, COPILOTO } from './pelicano-quadros.js';

const K = 100 / PPU, BUSTO = 0.257, CABECA_X = 302, SENTA = 14;   // BUSTO: centésimos por px do desenho do robô; SENTA: quanto ele afunda no banco
export const imagensDoPelicano = [FOLHA, COPILOTO.arquivo];
export const pedirSubmarino = () => imagem(FOLHA_SUB), soltarSubmarino = () => soltarImagens([FOLHA_SUB]);   // só na garagem
let noMar = false;   // fase debaixo d'água: a folha pequena
export const usarFolhaDoMar = (sim) => { noMar = sim; if (!sim) soltarImagens([FOLHA_MAR]); };
export const pedirFolhaDoMar = () => imagem(FOLHA_MAR);
export const pelicanoPronto = () => imagensDoPelicano.every((u) => imagem(u).pronta);
// O copiloto sozinho (cartão do Jogador 2), cabendo em "larg" px, com o meio embaixo em (0, 0).
export function pintarCopiloto(g, larg, i = 0) { const im = imagem(COPILOTO.arquivo), C = COPILOTO, h = larg * C.alt / C.larg; if (im.pronta) g.drawImage(im.img, i * C.larg, 0, C.larg, C.alt, -larg / 2, -h, larg, h); }

function quadro(g, im, q, dx = 0, dy = 0) { g.drawImage(im, q[0], q[1], q[2], q[3], dx - q[4] * K, dy - q[5] * K, q[2] * K, q[3] * K); }
function noBanco(g, p, fn) { g.save(); g.translate(p[0], p[1] + SENTA); g.scale(BUSTO, BUSTO); g.translate(-CABECA_X, -BASE_ROBO); fn(); g.restore(); }
function copiloto(g, i) {
  const im = imagem(COPILOTO.arquivo), C = COPILOTO; if (!im.pronta) return;
  g.drawImage(im.img, i * C.larg, 0, C.larg, C.alt, C.x, C.y, C.larg / C.escala, C.alt / C.escala);
}
function bolha(g, p, s) {
  const r = 76, h = 195 * s;
  g.save(); g.translate(p[0], p[1] + 16); g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, r, h, 0, Math.PI, Math.PI * 2); g.ellipse(0, 0, r, r * 0.2, 0, 0, Math.PI);
  g.fillStyle = 'rgba(170,232,244,.24)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a1c14'; g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(225,250,255,.9)'; g.beginPath(); g.ellipse(0, 0, r - 5, Math.max(1, h - 5), 0, Math.PI * 1.12, Math.PI * 1.42); g.stroke();
  g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(0, 0, r * 0.72, h * 0.76, 0, Math.PI * 1.16, Math.PI * 1.36); g.stroke();
  g.restore();
}

// o: { sub 0..1 (0 = voando, 1 = submarino), helice (número do quadro), bico 0..1, ventre (radianos na tela, 0 = para a frente),
//   recuo 0..1 do canhão de baixo, clarao 0..1 (levou dano), piloto [olhar, olhos], copiloto 0..3, vazio (sem os robôs) }
export function pintarPelicano(g, o) {
  const im = imagem(FOLHA); if (!im.pronta) return;
  const im2 = o.sub > 0 ? imagem(noMar && o.sub >= 1 ? FOLHA_MAR : FOLHA_SUB) : null, s = im2 && im2.pronta ? o.sub : 0, h = ((Math.floor(o.helice || 0) % 4) + 4) % 4;
  const corpo = s <= 0 ? VOANDO[h] : s >= 1 ? SUBMARINO[h] : MUDANDO[Math.min(6, Math.floor(s * 7))];
  const canhao = () => { const a = o.ventre || 0, r = (o.recuo || 0) * 9; g.save(); g.translate(P.canhao[0], P.canhao[1]); g.rotate(a); quadro(g, im.img, CANHAO, -r - P.canhao[0], -P.canhao[1]); g.restore(); };   // a origem do quadro é o meio do corpo
  const porTras = Math.sin(o.ventre || 0) < -0.25;   // apontado para cima, o cano passa por trás do corpo
  const bico = BICO[Math.max(0, Math.min(3, Math.round((o.bico || 0) * 3)))];
  const tudo = (robos) => {
    if (robos && !o.vazio) {
      noBanco(g, P.lug2, () => copiloto(g, o.copiloto || 0));
      if (roboPronto()) noBanco(g, P.lug1, () => pintarRobo(g, ...(o.piloto || [0, 'aberto'])));
    }
    if (porTras) canhao();
    quadro(g, s > 0 ? im2.img : im.img, corpo);
    if (!porTras) canhao();
    quadro(g, im.img, bico);
  };
  tudo(true);
  if (o.clarao > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= o.clarao; tudo(false); g.restore(); }
  if (s > 0.05 && !o.vazio) for (const p of [P.lug2, P.lug1]) bolha(g, p, Math.min(1, s));
}
// Caixa do desenho inteiro (centésimos, y para baixo), com os robôs.
export const CAIXA_PELICANO = { x0: -409, x1: 445, y0: -252, y1: 150 };

export class ArtePelicano extends ArteVeiculo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    this.vis.modo = 'pintado';          // o pré-aquecimento espera a imagem baixar
    const e = this.e = this.vis.escala / 100;
    this.img = imagem(FOLHA); imagem(COPILOTO.arquivo);
    this.escape = { x: P.helice[0] * e, y: -P.helice[1] * e };
    this.motor = { x: -1.2, y: 0.2 };
    this.ventre = { x: P.canhao[0] * e, y: -P.canhao[1] * e, cano: (P.ponta[0] - P.canhao[0]) * e };   // canhão de baixo, em metros (src/engine/aeronave.js)
    this.boca = { x: P.bico[0] * e, y: -P.bico[1] * e };
  }
  outra() { return this.pronta() ? this : null; }
  pronta() { return this.img.pronta && imagem(COPILOTO.arquivo).pronta; }
  bocaArte(v, saida) { return this.pontoNoMundo(v, this.boca, saida); }
  bocaMissil() { return null; }
  pivoCano(v, saida) { return this.bocaArte(v, saida); }
  escapeAtual() { return this.escape; }
  escapeFumaca() { return this.escape; }
  marcarTiro(v) { v.anim.bico = this.vis.bicoAberto; }

  atualizar(v, dt) {
    super.atualizar(v, dt);
    const s = v.anim;
    if (s.bico > 0) s.bico -= dt;
    if (s.recuoVentre > 0) s.recuoVentre = Math.max(0, s.recuoVentre - dt * 9);
    if (s.claraoVentre > 0) s.claraoVentre -= dt;
    s.helice = (s.helice || 0) + dt * this.vis.helice;
  }
  desenhar(ctx, v, tempo) {
    if (!this.pronta()) return;
    const s = v.anim, q = v.corpo(), e = this.e, d = v.direcao, ol = v.olharRobo, pisca = s.piscar < 0;
    ctx.save();
    ctx.translate(q.x, q.y + 0.06 * Math.sin(tempo * 2.4)); ctx.rotate(q.angulo); ctx.scale(e * d, -e);
    const a = v.anguloVentre === undefined ? 0 : v.anguloVentre, local = d > 0 ? a - q.angulo : Math.PI - a + q.angulo;
    pintarPelicano(ctx, {
      sub: v.dados.sub || 0, helice: s.helice, bico: s.bico > 0 ? Math.sin(Math.min(1, s.bico / this.vis.bicoAberto) * Math.PI) * 0.9 + 0.1 : v.dados.papo ? 1 : 0,
      ventre: -local, recuo: s.recuoVentre, clarao: v.piscar > 0 ? 0.55 : 0, vazio: v.semPiloto,
      piloto: [ol ? ol.vira : 0, ol && ol.sorri ? 'feliz' : pisca ? 'fechado' : 'aberto'], copiloto: ol && ol.sorri ? 3 : ol && ol.vira > 3 ? 2 : pisca ? 1 : 0
    });
    if (s.claraoVentre > 0 && s.defClarao) {   // clarão na boca do canhão de baixo
      ctx.translate(P.canhao[0], P.canhao[1]); ctx.rotate(-local); ctx.translate(P.ponta[0] - P.canhao[0], 0);
      const r = s.defClarao.raio / e;
      ctx.fillStyle = s.defClarao.cor; ctx.beginPath(); ctx.ellipse(r * 0.7, 0, r * 1.3, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = s.defClarao.miolo; ctx.beginPath(); ctx.ellipse(r * 0.5, 0, r * 0.7, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  caixa() { const c = CAIXA_PELICANO, e = this.e; return this.cx || (this.cx = { x0: c.x0 * e, x1: c.x1 * e, y0: -c.y1 * e, y1: -c.y0 * e }); }
  preaquecer() { return []; }

  // Destruição: o corpo em pedaços e os dois robôs saltando.
  pecasDoVeiculo(v, cfg) {
    const l = [], RES = resolucao(), q = v.corpo(), a = q.angulo, d = v.direcao, m = this.vis.escala / PPU, im = this.img;
    if (!this.pronta()) return l;
    const f = (k) => this['_f' + k[0] + k[1]] || (this['_f' + k[0] + k[1]] = figura(im.img, k[0], k[1], k[2], k[3], m, k[4], k[5]));
    for (const c of quebrar(f(VOANDO[0]), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'corpo', c, q.x, q.y, a, d);
    soltaDe(l, 'corpo', f(BICO[1]), q.x, q.y, a, d);
    if (cfg.piloto) for (const [n, p] of [[0, P.lug1], [1, P.lug2]]) { const r = this.robo(n), o = this.pontoNoMundo(v, { x: p[0] * this.e, y: -p[1] * this.e + 0.5 }, { x: 0, y: 0 }); if (r) soltaDe(l, 'piloto', r, o.x, o.y, a, d, ROBO); }
    return l;
  }
  robo(n) {
    if (!n && !roboPronto()) return null;
    const c = n ? { x: COPILOTO.x, y: COPILOTO.y, w: COPILOTO.larg / COPILOTO.escala, h: COPILOTO.alt / COPILOTO.escala } : caixaRobo(), k = 0.3;
    const tela = preRenderizar(c.w * k, c.h * k, (g) => { g.scale(k, k); g.translate(-c.x, -c.y); if (n) copiloto(g, 2); else pintarRobo(g, 4); });
    return figura(tela, 0, 0, tela.width, tela.height, BUSTO / k * this.e);
  }
}
registrarDesenho('pelicano', (ficha, estilo) => new ArtePelicano(ficha, estilo));
