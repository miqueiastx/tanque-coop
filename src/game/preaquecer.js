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
import { roboChegou } from '../engine/robo.js';
import { imagensDoFilme, pedirDoFilme } from './filme.js';
import { criarMundo } from '../engine/fisica.js';
import { Veiculo } from '../engine/veiculo.js';
import { Voador } from '../engine/voador.js';
import { Chefe } from '../engine/chefe.js';
import { ChefeVoador } from '../engine/chefe-voador.js';
import { ChefeTubarao } from '../engine/chefe-tubarao.js';
import { Torre } from '../engine/torre.js';
import { ApoioAereo } from '../engine/apoio.js';
import { torrePintada } from '../engine/arte-torre-pintada.js';
import { apoioPintado, soltarApoios } from '../engine/arte-aereo-pintado.js';
import { imagem, urlsCenario } from '../engine/imagens.js';
import { arteDe } from '../engine/arte-veiculo.js';
import { imagensDaMontagem, soltarMergulho, soltarMergulhoAr } from '../engine/arte-netuno.js';
import { corViva, pedirEfeitos, soltarExplosoes } from '../engine/figuras-efeitos.js';
import { prepararFigurasAtivos } from './efeitos-ativos.js';
import { usaApagao, pintar } from './apagao.js';

// Ids de veículos, chefes e torres que podem aparecer nesta partida.
export function idsDaPartida(p) {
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
  if (p.treino) for (const a of p.treino.alvos) if (a.ficha) qualquer(a.ficha);
  for (const t of (p.fase && p.fase.torres) || []) torres.add(t.tipo);
  // v0.20.0: fase bônus: os inimigos vêm das "etapas" (antes ficavam de fora e as peças eram feitas no meio da luta)
  for (const e of (p.bonus && p.bonus.etapas) || []) for (const id of e.inimigos || []) qualquer(id);
  for (const id of chefes) for (const e of [f.chefes[id], ...(f.chefes[id].estagios || [])]) for (const a of e.ataques || []) if (a.inimigo) qualquer(a.inimigo);
  return { veiculos, chefes, torres };
}

// Especiais do tanque escolhido que chamam aeronaves.
const apoiosDe = (p) => Object.values(p.fichaTanque.habilidades || {}).filter((d) => d && d.tipo === 'apoio_aereo');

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

// Esta partida pode ter mini-abelhas? (as do drone ou o Enxame equipado)
function temAbelhas(p) { return p.abelhas.lista.length > 0 || Object.values(p.fichaDrone.habilidades || {}).some((h) => h && h.acao && h.acao.tipo === 'enxame'); }

// equipeInimiga: número da equipe dos inimigos (da partida).
// Gerador: cada "yield" é um pedaço pequeno de trabalho, para quem chama espalhar em vários
// quadros (Partida.jogar) ou rodar tudo de uma vez (preaquecer, abaixo). O que já ficou pronto
// nesta abertura do jogo (p.aquecidos) não é refeito.
export function* passosPreaquecer(p, equipeInimiga) {
  const f = p.f, ctx = p.tela.ctx, corDano = p.hud.cores.dano, prontos = p.aquecidos;
  const { veiculos, chefes, torres } = idsDaPartida(p);
  // Faz um pedaço com a escala minúscula no canto: as peças são criadas e enviadas à GPU,
  // mas não aparecem (o próximo quadro pinta a tela toda por cima).
  const fazer = (nome, trabalho) => {
    if (prontos.has(nome)) return false;
    prontos.add(nome);
    const temp = [];
    ctx.save();
    ctx.setTransform(0.0005, 0, 0, -0.0005, 1, 1);
    ctx.globalAlpha = 0.01;
    try { trabalho(temp); } finally { ctx.restore(); for (const v of temp) v.destruir(); }
    return true;
  };
  const prepararPintado = (a, nome) => {
    if (!a.pronta()) { if (!a.img.erro) prontos.delete(nome); return; }
    ctx.save(); ctx.setTransform(0.0005, 0, 0, -0.0005, 1, 1); ctx.globalAlpha = 0.01; a.preaquecer(ctx); ctx.restore();
  };
  // peças da destruição: quebradas agora, para a primeira explosão não engasgar
  const quebrar = (e) => { e.destrocos = p.pecasDe(e); return e; };
  const mundo = criarMundo(p.mapa.gravidade);   // mundo descartável (sem chão: nada chega a cair)
  const uma = (nome, criar, guardar) => fazer(nome, (temp) => { const e = criar(); if (guardar) temp.push(e); desenharDuasVezes(ctx, quebrar(e), 0, corDano); if (e.arte && e.arte.img && !e.arte.pronto) prontos.delete(nome); });   // imagem ainda baixando: tenta de novo na próxima

  // cacos das casas, cercas, bonecos de neve: um tipo por vez
  for (const nome of p.cenario.destrutiveis.regras.keys()) { p.cenario.destrutiveis.prepararTudo(null, nome); yield; }
  ctx.save(); ctx.setTransform(0.0005, 0, 0, -0.0005, 1, 1); p.cenario.destrutiveis.prepararTudo(ctx); ctx.restore();
  yield;
  // v0.14.2: Base Esperança (fase bônus)
  if (p.base) {
    // v0.19.0: o estágio atual e o próximo (os outros são preparados durante a partida, um pedaço por quadro)
    const b = p.base;
    b.peca(); yield;
    for (let k = 0; k < 40 && !b.preparar(); k++) yield;
    if (b.arte) { ctx.save(); ctx.setTransform(0.0005, 0, 0, -0.0005, 1, 1); for (const i of b.arte.quero) for (const q of [false, true]) b.arte.desenhar(ctx, i, 0, 0, 1, q); ctx.restore(); }
    yield;
  }
  if (fazer(p.fichaTanque, () => { try { desenharDuasVezes(ctx, quebrar(p.tanque), 0, p.hud.cores.danoJogador); } finally { delete p.tanque.destrocos; }
    if (p.tanque.arte.preaquecer) p.tanque.arte.preaquecer();   // v0.13.0: peças que só aparecem às vezes (chama, punho do Titã)
  })) {
    // v0.16.1: desenho pintado ainda baixando -> tenta de novo (as versões piscando em branco também)
    const a = p.tanque.arte;
    if (a.vis && a.vis.modo === 'pintado' && a.outra && !a.outra()) prontos.delete(p.fichaTanque);
    yield;
  }
  // v0.19.0: drone pintado ainda baixando -> tenta de novo (e as versões piscando, pálpebras e brilho)
  if (fazer(p.fichaDrone, () => { const d = p.drone; if (!d) return; d.desenhar(ctx, 0); d.piscar = 1; d.desenhar(ctx, 0); d.piscar = 0; if (d.arte.preaquecer) d.arte.preaquecer(ctx); })) {
    if (p.drone && p.drone.artes.esperando()) prontos.delete(p.fichaDrone);
    yield;
  }
  // mini-abelhas (v0.12.0): as duas figurinhas (asas em cima e embaixo)
  if (temAbelhas(p) && fazer('abelhas|' + p.fichaDrone.id, () => p.abelhas.preaquecer(ctx))) {
    if (p.abelhas.esperando()) prontos.delete('abelhas|' + p.fichaDrone.id);
    yield;
  }
  for (const id of veiculos) {
    const fi = f.veiculos[id];
    // v0.20.0: inimigo pintado: também as peças que mudam andando (fases da esteira); imagem ainda baixando -> tenta de novo
    let arte = null;
    if (uma('veiculo|' + id, () => { const v = fi.voador ? new Voador(fi, 0, 0, equipeInimiga) : new Veiculo(mundo, fi, fi.canhao ? f.armas[fi.canhao.arma] : null, 0, 0, -1, equipeInimiga); arte = v.arte; return v; }, true)) {
      if (arte && arte.preaquecer) arte.preaquecer();
      if (arte && arte.vis.modo === 'pintado' && arte.outra && !arte.outra()) prontos.delete('veiculo|' + id);
      yield;
    }
  }
  for (const id of chefes) if (uma('chefe|' + id, () => { const fc = f.chefes[id], c = fc.voo ? new (fc.luta === 'tubarao' ? ChefeTubarao : ChefeVoador)(fc, 0, 0, equipeInimiga) : new Chefe(mundo, fc, f.armas, 0, 0, -1, equipeInimiga); if (c.arte.preaquecer) c.arte.preaquecer(ctx); return c; }, true)) yield;
  for (const id of torres) {
    if (!uma('torre|' + id, () => new Torre(f.torres[id], f.armas[f.torres[id].arma], 0, 0, equipeInimiga))) continue;
    // v0.23.0: torre pintada: lâmpada acesa e brilhos também; imagem ainda baixando -> tenta de novo
    const a = torrePintada(f.torres[id]);
    if (a) prepararPintado(a, 'torre|' + id);
    yield;
  }
  // Apoio aéreo das habilidades do tanque (helicóptero, bombardeiro, caças).
  for (const d of apoiosDe(p)) {
    const nome = 'apoio|' + p.fichaTanque.id;
    if (!fazer(nome, () => new ApoioAereo(d, 0, 1, 0).desenhar(ctx, 0))) continue;
    const a = apoioPintado(d);
    if (a) prepararPintado(a, nome);
    yield;
  }
  // v0.37.0: Apagão equipado: os inimigos desligados (peças escurecidas) e o "z"
  if (usaApagao(p.fichaDrone)) {
    if (fazer('apagao', () => p.apagao.preaquecer(ctx))) yield;
    const uma = (nome, criar) => fazer(nome, (temp) => { const e = criar(); if (!e.torre) temp.push(e); e.desligado = 1; pintar(ctx, e, 0, corDano); const a = e.arte; if (a && ((a.img && !a.img.pronta && !a.img.erro) || (a.vis && a.vis.modo === 'pintado' && a.outra && !a.outra()))) prontos.delete(nome); });
    for (const id of veiculos) { const fi = f.veiculos[id]; if (uma('apagado|' + id, () => (fi.voador ? new Voador(fi, 0, 0, equipeInimiga) : new Veiculo(mundo, fi, fi.canhao ? f.armas[fi.canhao.arma] : null, 0, 0, -1, equipeInimiga)))) yield; }
    for (const id of torres) if (uma('apagado|torre|' + id, () => new Torre(f.torres[id], f.armas[f.torres[id].arma], 0, 0, equipeInimiga))) yield;
  }
  // Formas de todos os projéteis.
  if (fazer('projeteis', () => {
    for (const id in f.armas) {
      const a = f.armas[id];
      if (!a || !a.projetil) continue;
      const pc = p.projeteis.forma(a);
      if (pc && pc.canvas) ctx.drawImage(pc.canvas, 0, 0, 1, 1);
    }
  })) yield;
  // Figuras dos ativos novos equipados (guarda-chuva, chiclete, tinta, mola: v0.11.2).
  const habs = [...Object.values(p.fichaTanque.habilidades || {}), ...Object.values(p.fichaDrone.habilidades || {})];
  if (fazer('ativos|' + (p.fichaTanque.equipado || []).join() + '|' + (p.fichaDrone.equipado || []).join(), () => prepararFigurasAtivos(ctx, habs))) yield;
  // Bolinhas das partículas de todas as cores das fichas em jogo.
  // v0.25.0: só as cores que viram grão ou faísca nesta partida; uma que falte é feita quando aparecer.
  const cores = new Set(), novos = !p.particulas.antigos;
  if (!novos) coletarCores(f.armas, cores);
  coletarCores(novos ? { a: f.destruicao.objetos[p.mapa.paisagem && p.mapa.paisagem.cenario], b: f.destruicao.objetos.padrao } : f.destruicao, cores);   // folhas, lascas; fumaça das peças que voam
  coletarCores(novos || p.mapa.chao.ponte ? p.mapa.chao.cratera.respingo.map((cor) => ({ cor })) : p.mapa.chao, cores);    // terra que espirra das crateras
  cores.add(p.f.visuais.fumacaVidaBaixa.cor);
  coletarCores(novos ? p.fichaTanque.habilidades : p.fichaTanque, cores);
  coletarCores(novos ? p.fichaDrone.habilidades : p.fichaDrone, cores);
  if (p.base) coletarCores(p.base.ficha, cores);   // pedacinhos e queda da base (fase bônus)
  for (const k in p.sinaisModulos || {}) for (const s of p.sinaisModulos[k]) if (s.def.cor) cores.add(s.def.cor);   // sinais dos módulos
  if (!novos) for (const [l, t] of [[veiculos, f.veiculos], [chefes, f.chefes], [torres, f.torres]]) for (const id of l) coletarCores(t[id], cores);
  // Cores que também precisam da figura grande (v0.25.0): fumaça, fogo de outra cor, poeira do chão e explosão de outra cor.
  const grandes = { fumaca: new Set(['#8a8488']), fogo: new Set(), poeira: new Set([p.mapa.chao.poeira]), explosao: new Set() };
  const juntar = (o) => coletarCores(o, grandes.fumaca);
  juntar((f.destruicao.objetos[p.mapa.paisagem && p.mapa.paisagem.cenario]) || {}); juntar(f.destruicao.objetos.padrao);
  if (p.base) juntar(p.base.ficha);
  for (const k in p.sinaisModulos || {}) for (const s of p.sinaisModulos[k]) if (s.def.fumaca) grandes.fumaca.add(s.def.cor);
  const chamas = (o) => { for (const k in o) if (k === 'coresChama') for (const c of o[k]) grandes.fogo.add(c); else if (o[k] && typeof o[k] === 'object') chamas(o[k]); };
  chamas(p.fichaTanque.habilidades || {});
  const armasDe = new Set();
  const colherArmas = (o, visto = new Set()) => { if (!o || typeof o !== 'object' || visto.has(o)) return; visto.add(o); for (const k in o) { if (typeof o[k] === 'string') { if (f.armas[o[k]]) armasDe.add(o[k]); } else colherArmas(o[k], visto); } };
  for (const o of [p.fichaTanque, p.fichaDrone, ...[...veiculos].map((id) => f.veiculos[id]), ...[...chefes].map((id) => f.chefes[id]), ...[...torres].map((id) => f.torres[id])]) colherArmas(o);
  for (const id of armasDe) {
    const a = f.armas[id], ex = a.explosao || {};
    if (a.projetil && a.projetil.corRastro) grandes.fumaca.add(a.projetil.corRastro);
    if (ex.corFigura) { grandes.explosao.add(ex.corFigura); grandes.fumaca.add(ex.corFigura); grandes.fogo.add(ex.corFigura); }
    else if (ex.cores && ex.estilo !== 'respingo') grandes.fogo.add(corViva(ex.cores));
    if (a.disparo && a.disparo.cor) { grandes.fogo.add(a.disparo.cor); coletarCores(a.disparo, cores); }
    coletarCores(a.efeitoAlvo, cores);
  }
  for (const id of chefes) { const c = (f.chefes[id].explosaoMorte || {}).corFigura; if (c) for (const k of ['explosao', 'fumaca', 'fogo']) grandes[k].add(c); }
  if (soltarExplosoes(grandes.explosao)) for (const k of prontos) if (typeof k === 'string' && k.startsWith('grandes|')) prontos.delete(k);   // a próxima vez prepara de novo
  if (fazer('grandes|' + p.mapa.id + '|' + [...chefes, ...armasDe].join(), () => p.particulas.preparar(ctx, [], grandes))) yield;
  const novas = [...cores].filter((c) => !prontos.has('cor|' + c));
  for (let i = 0; i < novas.length; i += 8) {
    const l = novas.slice(i, i + 8);
    fazer('cores|' + l[0], () => p.particulas.preparar(ctx, l));
    for (const c of l) prontos.add('cor|' + c);
    yield;
  }
}

// v0.18.1: espera (até "espera" segundos) as imagens que esta partida usa: cenário, chefões,
// veículos pintados e a base da fase bônus. No perfil leve elas só são pedidas aqui.
export function* passosImagens(p, espera) {
  const f = p.f, l = [], { veiculos, chefes, torres } = idsDaPartida(p), cen = p.mapa.paisagem && f.cenarios[p.mapa.paisagem.cenario];
  if (cen) for (const u of urlsCenario(cen)) l.push(() => imagem(u));
  for (const id of chefes) { const a = arteDe(f.chefes[id]); if (a.pedirImagem) l.push(() => a.pedirImagem()); }
  for (const fi of [p.fichaTanque, ...[...veiculos].map((id) => f.veiculos[id])]) { const v = fi.visual; if (v && v.modo === 'pintado' && v.pintado) l.push(() => imagem(v.pintado.arquivo)); if (v && v.voador) l.push(() => imagem(v.voador.arquivo)); if (v && v.formiga) l.push(() => imagem(v.formiga.arquivo)); }
  const nt = p.fichaTanque.voo && p.fichaTanque.visual.montagem; if (!nt || !p.mapa.agua) soltarMergulho(); if (!nt) soltarMergulhoAr();   // v0.57.0: a folha inteira do Kit só fica na água
  if (nt) for (const u of imagensDaMontagem(nt, !!p.mapa.agua)) l.push(() => imagem(u));
  if (p.drone && p.drone.artes.pintado) l.push(() => p.drone.artes.pintado.img);
  // v0.23.0: torres desta partida e só a aeronave do tanque escolhido (as outras saem da memória)
  for (const id of torres) { const a = torrePintada(f.torres[id]); if (a) l.push(() => a.img); }
  soltarApoios(apoiosDe(p));
  for (const d of apoiosDe(p)) { const a = apoioPintado(d); if (a) l.push(() => a.img); }
  if (temAbelhas(p)) l.push(() => ({ pronta: !p.abelhas.esperando() }));
  l.push(roboChegou);                                      // v0.39.0: o robô do jogador (piloto)
  l.push(pedirEfeitos);                                    // v0.25.0: explosões, fogo e fumaça
  if (p.base) l.push(() => ({ pronta: p.base.preparar() }));
  const t0 = performance.now();
  const quanto = () => l.map((q) => q()).filter((r) => r.pronta || r.erro).length / l.length;
  for (let q = quanto(); q < 1 && performance.now() - t0 < espera * 1000; q = quanto()) { if (p.preparo) p.preparo.pronto = q; yield; }   // o aviso mostra quanto falta
  if (p.preparo) p.preparo.pronto = 1;
}

// v0.11.1: imagens de uma cena da história (quadros e retratos) baixadas, decodificadas e
// já enviadas à GPU antes de a cena abrir. Sem isto, o primeiro quadro da abertura
// travava ~0,5 s no Xbox (decodificar e subir imagens grandes, tudo fora do JS).
// espera = segundos que vale esperar o download (depois disso a cena carrega sozinha).
export function* passosAquecerCena(p, id, espera) {
  const h = p.f.historia, cena = id && h.cenas[id];
  if (!cena) return;
  const urls = [];
  for (const q of cena.quadros) { const a = h.arquivos.quadros[q.imagem]; if (a) urls.push(a.arquivo); }
  // v0.33.0: filme: as pinturas, os carros e as falas dele (o Polvo e os tentáculos vêm no preparo da fase)
  const roteiro = h.filmes[id];
  if (roteiro) {
    // um roteiro quebrado não pode segurar o preparo da fase (tocarCena cai na cena de reserva)
    try { const l = imagensDoFilme(roteiro, p.f); pedirDoFilme(p, l); urls.push(...l); for (const q of roteiro.falas) { const a = h.arquivos.falas[q.fala]; if (a) p.sons.carregarFala(a.arquivos); } } catch (e) { console.warn('Filme "' + id + '": ' + e); }
    yield;
  }
  for (const pid in h.personagens) for (const ex in h.personagens[pid].retratos || {}) { const a = h.arquivos.retratos[h.personagens[pid].retratos[ex]]; if (a) urls.push(a.arquivo); }
  const lista = [...new Set(urls)].filter((u) => !p.aquecidos.has('img|' + u)).map((u) => [u, imagem(u)]);
  const t0 = performance.now();
  while (lista.some(([, r]) => !r.pronta && !r.erro) && performance.now() - t0 < espera * 1000) yield;
  const ctx = p.tela.ctx;
  for (const [u, r] of lista) {
    if (!r.pronta) continue;
    p.aquecidos.add('img|' + u);
    if (r.img.decode) {
      let ok = false;
      r.img.decode().then(() => { ok = true; }, () => { ok = true; });
      while (!ok && performance.now() - t0 < espera * 1000) yield;
    }
    // desenha minúscula no canto: a imagem inteira vai para a GPU, sem aparecer
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(r.img, 0, 0, 1, 1); ctx.restore();
    yield;
  }
}

// Tudo de uma vez (na troca de resolução).
export function preaquecer(p, equipeInimiga) {
  for (const passo of passosPreaquecer(p, equipeInimiga)) { /* roda até o fim */ }
}
