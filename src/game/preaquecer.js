// ============================================================================
// PRÉ-AQUECIMENTO da partida: antes de a ação começar, desenha uma vez (fora da
// vista, numa escala minúscula) tudo o que a partida pode mostrar — tanque e
// drone do jogador, apoio aéreo do especial, todos os inimigos das ondas, os
// chefes, os ajudantes que eles invocam, as torres, as formas dos projéteis e as
// bolinhas das partículas —, inclusive a versão "piscando" de dano.
//
// Por quê: as peças são pré-renderizadas em canvas na primeira vez que aparecem.
// Antes disso, a primeira aparição do Colosso (peças de até 750×270 px), do
// helicóptero ou de uma explosão nova criava vários canvas e os mandava para a
// GPU no meio da luta, e no Xbox isso virava uma travada. Aqui esse custo vai
// para o começo da partida (que já tem a contagem/entrada), uma vez só: as
// peças ficam no cache para as partidas seguintes.
//
// Não há números nem conteúdo aqui: a lista sai das fichas (modo/fase, chefes,
// armas, habilidades).
// ============================================================================
import { criarMundo } from '../engine/fisica.js';
import { Veiculo } from '../engine/veiculo.js';
import { Chefe } from '../engine/chefe.js';
import { Torre } from '../engine/torre.js';
import { ApoioAereo } from '../engine/apoio.js';

// Ids de veículos, chefes e torres que podem aparecer nesta partida.
function idsDaPartida(p) {
  const f = p.f, veiculos = new Set(), chefes = new Set(), torres = new Set();
  const qualquer = (id) => {
    if (f.torres && f.torres[id]) torres.add(id);
    else if (f.chefes && f.chefes[id]) chefes.add(id);
    else if (f.veiculos[id]) veiculos.add(id);
  };
  for (const o of (p.modo && p.modo.ondas) || []) {
    for (const g of o.inimigos || []) qualquer(g.tipo);
    if (o.chefe) chefes.add(o.chefe);
  }
  for (const t of (p.fase && p.fase.torres) || []) torres.add(t.tipo);
  for (const id of chefes) for (const a of f.chefes[id].ataques || []) if (a.inimigo) qualquer(a.inimigo);
  return { veiculos, chefes, torres };
}

// Cores (campos cor*, cores, rastro*) dentro de um objeto de ficha: explosões, rastros, faíscas...
function coletarCores(obj, saida, visto = new Set()) {
  if (!obj || typeof obj !== 'object' || visto.has(obj)) return;
  visto.add(obj);
  for (const k in obj) {
    const v = obj[k];
    const deCor = /^cor|^rastro|^respingo/i.test(k);
    if (deCor && typeof v === 'string' && v[0] === '#') saida.add(v);
    else if (deCor && Array.isArray(v)) { for (const c of v) if (typeof c === 'string' && c[0] === '#') saida.add(c); }
    else if (typeof v === 'object') coletarCores(v, saida, visto);
  }
}

// Desenha o objeto duas vezes: normal e piscando (dano), com o clarão do tiro.
function desenharDuasVezes(ctx, e, tempo, corDano) {
  if (e.destrocos) for (const d of e.destrocos) if (d) ctx.drawImage(d.fig.canvas, d.fig.x, d.fig.y, d.fig.w, d.fig.h, 0, 0, 1, 1);
  e.desenhar(ctx, tempo, corDano);
  e.piscar = 1;
  if (e.anim) e.anim.clarao = 0.05;
  if ('clarao' in e) e.clarao = 0.05;
  e.desenhar(ctx, tempo, corDano);
  e.piscar = 0;
  if (e.anim) e.anim.clarao = 0;
  if ('clarao' in e) e.clarao = 0;
  // chefe: também o visual da fúria (estágio > 0: aura e tinta vermelha pré-renderizadas)
  if (e.estagio === 0) { e.estagio = 1; e.desenhar(ctx, tempo, corDano); e.estagio = 0; }
}

// equipeInimiga: número da equipe dos inimigos (da partida).
export function preaquecer(p, equipeInimiga) {
  const ini = performance.now();
  const f = p.f, ctx = p.tela.ctx, corDano = p.hud.cores.dano;
  const { veiculos, chefes, torres } = idsDaPartida(p);
  const mundo = criarMundo(p.mapa.gravidade);   // mundo descartável (sem chão: nada chega a cair)
  const temp = [];
  ctx.save();
  // Escala minúscula no canto: as peças são criadas e enviadas à GPU, mas não
  // aparecem (o próximo quadro pinta a tela toda por cima).
  ctx.setTransform(0.0005, 0, 0, -0.0005, 1, 1);
  ctx.globalAlpha = 0.01;
  // peças da destruição: quebradas agora, para a primeira explosão não engasgar
  const quebrar = (e) => { e.destrocos = p.pecasDe(e); return e; };
  try {
    p.cenario.destrutiveis.prepararTudo(ctx);   // cacos das casas, cercas, bonecos de neve...
    desenharDuasVezes(ctx, quebrar(p.tanque), 0, corDano);
    if (p.drone) p.drone.desenhar(ctx, 0);
    for (const id of veiculos) {
      const fi = f.veiculos[id];
      const v = new Veiculo(mundo, fi, f.armas[fi.canhao.arma], 0, 0, -1, equipeInimiga);
      temp.push(v);
      desenharDuasVezes(ctx, quebrar(v), 0, corDano);
    }
    for (const id of chefes) {
      const c = new Chefe(mundo, f.chefes[id], f.armas, 0, 0, -1, equipeInimiga);
      temp.push(c);
      desenharDuasVezes(ctx, quebrar(c), 0, corDano);
    }
    for (const id of torres) {
      const fi = f.torres[id];
      desenharDuasVezes(ctx, quebrar(new Torre(fi, f.armas[fi.arma], 0, 0, equipeInimiga)), 0, corDano);
    }
    // Apoio aéreo das habilidades do tanque (helicóptero, bombardeiro, caças).
    for (const k in p.fichaTanque.habilidades || {}) {
      const d = p.fichaTanque.habilidades[k];
      if (d && d.tipo === 'apoio_aereo') new ApoioAereo(d, 0, 1, 0).desenhar(ctx, 0);
    }
    // Formas de todos os projéteis.
    for (const id in f.armas) {
      const a = f.armas[id];
      if (!a || !a.projetil) continue;
      const pc = p.projeteis.forma(a);
      if (pc && pc.canvas) ctx.drawImage(pc.canvas, 0, 0, 1, 1);
    }
    // Bolinhas das partículas de todas as cores das fichas em jogo.
    const cores = new Set();
    coletarCores(f.armas, cores);
    coletarCores(f.destruicao, cores);   // fumaça das peças que voam
    coletarCores(p.mapa.chao, cores);    // terra que espirra das crateras
    cores.add(p.f.visuais.fumacaVidaBaixa.cor);
    coletarCores(p.fichaTanque, cores);
    coletarCores(p.fichaDrone, cores);
    for (const id of veiculos) coletarCores(f.veiculos[id], cores);
    for (const id of chefes) coletarCores(f.chefes[id], cores);
    for (const id of torres) coletarCores(f.torres[id], cores);
    p.particulas.preparar(ctx, cores);
  } finally {
    ctx.restore();
    for (const v of temp) v.destruir();
    delete p.tanque.destrocos;
  }
  return { ms: +(performance.now() - ini).toFixed(1), veiculos: veiculos.size, chefes: chefes.size, torres: torres.size };
}
